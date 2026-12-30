import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { app } from '../../src/app.js';
import { sql } from '../../src/db/client.js';
import { BACKUP_TABLES } from '../../src/db/backup-tables.js';
import { runMigrations } from '../../src/db/migrate.js';
import { uuid } from '../../src/lib/uuid.js';
import { registerOwnerStore } from '../helpers/owner-store.js';

/**
 * Contract test Backup (Fitur 1). Butuh Postgres nyata; skip bila tak tersambung.
 * Menguji: push idempotent (tak menggandakan), isolasi tenant, business_id dari
 * JWT, pull cursor (tak lewat/dobel), tombstone, batch terpaginasi, LWW/append,
 * sale tak ditolak.
 */

let dbUp = false;
try {
  await sql`SELECT 1`;
  dbUp = true;
} catch (err) {
  console.warn(`[contract] DB tak tersambung — suite di-skip: ${(err as Error).message}`);
}
const suite = dbUp ? describe : describe.skip;

async function req(method: string, path: string, token?: string, body?: unknown, headers: Record<string, string> = {}) {
  const h: Record<string, string> = { ...headers };
  if (token) h.Authorization = `Bearer ${token}`;
  if (body !== undefined) h['Content-Type'] = 'application/json';
  const res = await app.request(path, {
    method,
    headers: h,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, json: (await res.json()) as any };
}

/** Daftarkan toko baru → { token, businessId }. */
async function newStore() {
  const tag = uuid().slice(0, 8);
  const { json } = await registerOwnerStore({
    business: { name: `Toko ${tag}`, businessType: 'kelontong' },
    owner: { name: `Owner ${tag}`, email: `o-${tag}@toko.id`, password: 'rahasia123' },
  });
  return { token: json.data.accessToken as string, businessId: json.data.business.id as string };
}

const now = () => Date.now();

function product(over: Record<string, unknown> = {}) {
  const ts = now();
  return {
    id: uuid(),
    name: 'Indomie Goreng',
    barcode: '8991002101234',
    costPrice: 2500,
    sellingPrice: 3000,
    stock: 40,
    hasVariants: false,
    isActive: true,
    updatedAt: ts,
    deletedAt: null,
    ...over,
  };
}

function pushBody(tables: Record<string, unknown[]>) {
  return { clientInfo: { deviceId: uuid(), appVersion: '1.4.0', schemaVersion: 3 }, tables };
}

suite('Backup contract', () => {
  beforeAll(async () => {
    await runMigrations(sql);
  });
  afterAll(async () => {
    await sql.end({ timeout: 5 });
  });

  it('dua perangkat menyetel key pengaturan yang sama → push tidak gagal, yang terbaru menang', async () => {
    const { token } = await newStore();
    const ts = now();
    const set = (value: string, updatedAt: number) => ({ id: uuid(), key: 'receipt_logo', value, updatedAt, deletedAt: null });
    const first = set('A', ts);
    expect((await req('POST', '/v1/backup/push', token, pushBody({ app_settings: [first] }))).status).toBe(200);
    // Perangkat lain: id berbeda, sekaligus membawa produk — produknya wajib ikut masuk.
    const p = product();
    const r2 = await req('POST', '/v1/backup/push', token, pushBody({ app_settings: [set('B', ts + 10)], products: [p] }));
    expect(r2.status).toBe(200);
    expect(r2.json.data.applied).toMatchObject({ app_settings: 1, products: 1 });
    // Lebih lama → STALE; key ganda dalam satu batch → satu yang terbaru.
    expect((await req('POST', '/v1/backup/push', token, pushBody({ app_settings: [set('tua', ts - 5)] }))).json.data.skipped).toHaveLength(1);
    expect((await req('POST', '/v1/backup/push', token, pushBody({ app_settings: [set('x', ts + 1), { ...set('y', ts + 2), key: 'lain' }, { ...set('z', ts + 3), key: 'lain' }] }))).status).toBe(200);
    const pulled = (await req('GET', '/v1/backup/pull?limit=500', token)).json.data.tables.app_settings;
    expect(pulled.filter((x: any) => x.key === 'receipt_logo')).toMatchObject([{ id: first.id, value: 'B' }]);
    expect(pulled.filter((x: any) => x.key === 'lain')).toMatchObject([{ value: 'z' }]);
  });

  it('push menyimpan batch; applied benar; butuh auth', async () => {
    const { token } = await newStore();
    const p = product();
    const { status, json } = await req('POST', '/v1/backup/push', token, pushBody({ products: [p] }));
    expect(status).toBe(200);
    expect(json.data.applied.products).toBe(1);
    expect(json.data.rejected).toEqual([]);
    expect(typeof json.data.serverTime).toBe('number');

    const noAuth = await req('POST', '/v1/backup/push', undefined, pushBody({ products: [p] }));
    expect(noAuth.status).toBe(401);
  });

  it('push 2× TAK menggandakan (idempotent) + LWW stale → skipped', async () => {
    const { token } = await newStore();
    const p = product();
    const first = await req('POST', '/v1/backup/push', token, pushBody({ products: [p] }));
    expect(first.json.data.applied.products).toBe(1);

    // Push ulang persis (updatedAt sama) → LWW skip STALE, tak menggandakan.
    const second = await req('POST', '/v1/backup/push', token, pushBody({ products: [p] }));
    expect(second.json.data.applied.products).toBe(0);
    expect(second.json.data.skipped).toContainEqual({ table: 'products', id: p.id, reason: 'STALE' });

    const st = await req('GET', '/v1/backup/status', token);
    expect(st.json.data.counts.products).toBe(1); // hanya 1 baris
  });

  it('LWW: push lebih baru meng-update (mis. void); lebih lama di-skip', async () => {
    const { token } = await newStore();
    const id = uuid();
    const t0 = now();
    await req('POST', '/v1/backup/push', token, pushBody({ transactions: [txn({ id, updatedAt: t0, status: 'paid' })] }));

    const newer = await req('POST', '/v1/backup/push', token, pushBody({ transactions: [txn({ id, updatedAt: t0 + 1000, status: 'void' })] }));
    expect(newer.json.data.applied.transactions).toBe(1);

    const older = await req('POST', '/v1/backup/push', token, pushBody({ transactions: [txn({ id, updatedAt: t0 - 1000, status: 'paid' })] }));
    expect(older.json.data.applied.transactions).toBe(0);

    const pull = await req('GET', `/v1/backup/pull`, token);
    const stored = pull.json.data.tables.transactions.find((r: any) => r.id === id);
    expect(stored.status).toBe('void'); // versi terbaru menang
  });

  it('append-only (payments): re-push tak menggandakan', async () => {
    const { token } = await newStore();
    const pay = { id: uuid(), transactionId: uuid(), method: 'cash', amount: 10000, updatedAt: now(), deletedAt: null };
    await req('POST', '/v1/backup/push', token, pushBody({ payments: [pay] }));
    await req('POST', '/v1/backup/push', token, pushBody({ payments: [{ ...pay, amount: 99999, updatedAt: now() + 1 }] }));
    const st = await req('GET', '/v1/backup/status', token);
    expect(st.json.data.counts.payments).toBe(1); // immutable, tak dobel
  });

  it('isolasi tenant: toko B tak melihat data A; business_id body diabaikan', async () => {
    const a = await newStore();
    const b = await newStore();
    const pA = product({ name: 'Milik A' });
    await req('POST', '/v1/backup/push', a.token, pushBody({ products: [pA] }));

    // B pull → tak ada produk A.
    const bPull = await req('GET', '/v1/backup/pull', b.token);
    expect(bPull.json.data.tables.products ?? []).toEqual([]);

    // B push dengan businessId palsu milik A di body → diabaikan, tersimpan di B.
    const pB = product({ name: 'Milik B', businessId: a.businessId });
    await req('POST', '/v1/backup/push', b.token, pushBody({ products: [pB] }));

    const aPull = await req('GET', '/v1/backup/pull', a.token);
    const aProducts = aPull.json.data.tables.products ?? [];
    expect(aProducts.some((r: any) => r.id === pB.id)).toBe(false); // A tak kebagian baris B
    expect(aProducts.some((r: any) => r.id === pA.id)).toBe(true);
  });

  it('tabrakan id lintas-toko → rejected ID_CONFLICT (bukan STALE), data A utuh', async () => {
    const a = await newStore();
    const b = await newStore();
    const pA = product({ name: 'Milik A' });
    const payA = { id: uuid(), transactionId: uuid(), method: 'cash', amount: 5000, updatedAt: now(), deletedAt: null };
    await req('POST', '/v1/backup/push', a.token, pushBody({ products: [pA], payments: [payA] }));

    // B (mis. "salin produk dari toko A" yang lupa membuat id baru) memakai id A.
    const pOk = product({ name: 'Milik B' });
    const res = await req(
      'POST',
      '/v1/backup/push',
      b.token,
      pushBody({
        products: [{ ...pA, name: 'Salinan B', updatedAt: now() + 10 }, pOk],
        payments: [{ ...payA, amount: 1 }],
      }),
    );
    expect(res.status).toBe(200);
    const { rejected, skipped, applied } = res.json.data;
    expect(rejected).toContainEqual(expect.objectContaining({ table: 'products', id: pA.id, code: 'ID_CONFLICT' }));
    expect(rejected).toContainEqual(expect.objectContaining({ table: 'payments', id: payA.id, code: 'ID_CONFLICT' }));
    expect(skipped.some((s: any) => s.id === pA.id)).toBe(false);
    expect(applied.products).toBe(1); // baris lain dalam batch tetap tersimpan

    const aPull = await req('GET', '/v1/backup/pull', a.token);
    const aRow = (aPull.json.data.tables.products ?? []).find((r: any) => r.id === pA.id);
    expect(aRow.name).toBe('Milik A');
  });

  it('pull cursor: batch terpaginasi, tak lewat/tak dobel', async () => {
    const { token } = await newStore();
    const products = Array.from({ length: 5 }, (_, i) => product({ name: `P${i}` }));
    await req('POST', '/v1/backup/push', token, pushBody({ products }));

    const seen = new Set<string>();
    let cursor: string | undefined;
    let pages = 0;
    for (;;) {
      const url = `/v1/backup/pull?limit=2${cursor ? `&cursor=${encodeURIComponent(cursor)}` : ''}`;
      const { json } = await req('GET', url, token);
      for (const r of json.data.tables.products ?? []) seen.add(r.id);
      pages += 1;
      if (!json.meta.hasMore) break;
      cursor = json.meta.nextCursor;
      if (pages > 10) throw new Error('pull tak konvergen');
    }
    expect(seen.size).toBe(5); // semua unik, tak ada terlewat/dobel
    expect(pages).toBeGreaterThanOrEqual(3);
  });

  it('tombstone (delete) tersimpan & muncul di pull', async () => {
    const { token } = await newStore();
    const p = product({ deletedAt: now() });
    await req('POST', '/v1/backup/push', token, pushBody({ products: [p] }));
    const { json } = await req('GET', '/v1/backup/pull', token);
    const row = (json.data.tables.products ?? []).find((r: any) => r.id === p.id);
    expect(row).toBeDefined();
    expect(row.deletedAt).toBe(p.deletedAt);
  });

  it('sale TAK ditolak; baris cacat struktur → rejected tanpa menggagalkan yang valid', async () => {
    const { token } = await newStore();
    const good = txn({ status: 'paid' });
    const badEnum = txn({ status: 'nonsense' as any }); // enum invalid → rejected
    const { json } = await req('POST', '/v1/backup/push', token, pushBody({ transactions: [good, badEnum] }));
    expect(json.data.applied.transactions).toBe(1); // yang valid tetap tersimpan
    expect(json.data.rejected).toContainEqual(
      expect.objectContaining({ table: 'transactions', id: badEnum.id, code: 'VALIDATION' }),
    );
  });

  it('schemaVersion terlalu baru → 409 UPGRADE_REQUIRED', async () => {
    const { token } = await newStore();
    const body = { clientInfo: { schemaVersion: 999 }, tables: { products: [product()] } };
    const { status, json } = await req('POST', '/v1/backup/push', token, body);
    expect(status).toBe(409);
    expect(json.error.code).toBe('UPGRADE_REQUIRED');
  });

  it('Idempotency-Key: retry mengembalikan hasil identik', async () => {
    const { token } = await newStore();
    const p = product();
    const key = uuid();
    const r1 = await req('POST', '/v1/backup/push', token, pushBody({ products: [p] }), { 'Idempotency-Key': key });
    const r2 = await req('POST', '/v1/backup/push', token, pushBody({ products: [p] }), { 'Idempotency-Key': key });
    expect(r2.json.data.applied).toEqual(r1.json.data.applied); // identik, bukan STALE skip
    expect(r2.json.data.applied.products).toBe(1);
  });

  it('skema app v10: bills + needsPrice/roundingAdjustment/nameSnapshot ter-push & ter-pull', async () => {
    const { token } = await newStore();
    const ts = now();
    const bill = {
      id: uuid(),
      employeeId: uuid(),
      openedAt: ts,
      openingCash: 100000,
      status: 'open',
      updatedAt: ts,
    };
    const p = product({ needsPrice: true });
    const t = txn({ billId: bill.id, roundingAdjustment: -200 });
    const item = { id: uuid(), opnameId: uuid(), nameSnapshot: 'Indomie Goreng', systemQty: 5, physicalQty: 4, diff: -1, updatedAt: ts };
    const body = { clientInfo: { schemaVersion: 10 }, tables: { bills: [bill], products: [p], transactions: [t], stock_opname_items: [item] } };

    const push = await req('POST', '/v1/backup/push', token, body);
    expect(push.status).toBe(200);
    expect(push.json.data.rejected).toEqual([]);
    expect(push.json.data.applied).toMatchObject({ bills: 1, products: 1, transactions: 1, stock_opname_items: 1 });

    const { json } = await req('GET', '/v1/backup/pull', token);
    expect(json.data.tables.bills[0]).toMatchObject({ id: bill.id, openingCash: 100000, status: 'open' });
    expect(json.data.tables.products[0].needsPrice).toBe(true);
    expect(json.data.tables.transactions[0]).toMatchObject({ billId: bill.id, roundingAdjustment: -200 });
    expect(json.data.tables.stock_opname_items[0].nameSnapshot).toBe('Indomie Goreng');

    const status = await req('GET', '/v1/backup/status', token);
    expect(status.json.data.counts.bills).toBe(1);
  });

  it('stok di luar rentang kolom → hanya baris itu ditolak, baris lain & penjualan tetap masuk', async () => {
    const { token } = await newStore();
    const good = product();
    const bad = product({ stock: 9_999_999_999 });
    const trx = { id: uuid(), invoiceNo: 'INV-1', datetime: now(), subtotal: 3000, grandTotal: 3000, paidTotal: 3000, updatedAt: now(), deletedAt: null };
    const r = await req('POST', '/v1/backup/push', token, pushBody({ products: [good, bad], transactions: [trx] }));
    expect(r.status).toBe(200);
    expect(r.json.data.applied).toMatchObject({ products: 1, transactions: 1 });
    expect(r.json.data.rejected).toEqual([{ table: 'products', id: bad.id, code: 'VALIDATION', message: 'stock: Angka terlalu besar' }]);
  });

  it('setiap kolom angka yang di Postgres `integer` ditandai int32 (dan sebaliknya)', async () => {
    const rows = await sql<{ k: string }[]>`
      SELECT table_name || '.' || column_name AS k FROM information_schema.columns
      WHERE table_schema = 'public' AND data_type = 'integer'`;
    const integer = new Set(rows.map((r) => r.k));
    for (const t of BACKUP_TABLES) {
      for (const c of t.cols) {
        if (c.type !== 'int' && c.type !== 'money') continue;
        expect(`${t.db}.${c.db}:${!!c.int32}`).toBe(`${t.db}.${c.db}:${integer.has(`${t.db}.${c.db}`)}`);
      }
    }
  });
});

function txn(over: Record<string, unknown> = {}) {
  const ts = now();
  return {
    id: uuid(),
    invoiceNo: `INV-${ts}`,
    datetime: ts,
    subtotal: 9000,
    discountTotal: 0,
    taxTotal: 0,
    grandTotal: 9000,
    paidTotal: 10000,
    changeTotal: 1000,
    status: 'paid',
    isCredit: false,
    updatedAt: ts,
    deletedAt: null,
    ...over,
  };
}

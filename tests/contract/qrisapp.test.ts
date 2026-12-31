import { describe, it, expect, beforeAll, afterAll, vi } from 'vitest';
import { createHmac } from 'node:crypto';
import { app } from '../../src/app.js';
import { sql } from '../../src/db/client.js';
import { runMigrations } from '../../src/db/migrate.js';
import { uuid } from '../../src/lib/uuid.js';
import { setNotifyTransport, type AdminNotice } from '../../src/lib/notify.js';
import { setMailTransport, type MailMessage } from '../../src/lib/mail.js';
import { setQrisAppConfig, setQrisAppTransport, type QrisInvoice } from '../../src/lib/qrisapp.js';
import * as points from '../../src/services/points.service.js';
import { confirmPayment } from '../../src/services/subscription.service.js';
import { topupPaidEmail } from '../../src/services/payment-mail.service.js';
import { reconcilePaid } from '../../src/services/qris-payment.service.js';
import { registerOwnerStore } from '../helpers/owner-store.js';

/**
 * Contract test pembayaran QRISApp (top-up Poin & langganan Juragan) dengan QRISApp tiruan:
 * invoice dinamis, lunas otomatis lewat webhook / polling / rekonsiliasi, webhook palsu ditolak.
 */

let dbUp = false;
try {
  await sql`SELECT 1`;
  dbUp = true;
} catch (err) {
  console.warn(`[contract] DB tak tersambung — suite di-skip: ${(err as Error).message}`);
}
const suite = dbUp ? describe : describe.skip;

const SECRET = 'whsec-test';
const QRIS_ID = '3f6c2a9e-8b41-4d27-9e5a-1c0b7d4f2e18';

/** QRISApp tiruan dalam memori. */
const invoices = new Map<string, QrisInvoice>();
const calls: string[] = [];
let nextCode = 37;
async function fakeQrisApp(method: string, path: string, body?: any) {
  calls.push(`${method} ${path}`);
  if (method === 'POST' && path === '/invoices') {
    if (body.qris_id !== QRIS_ID) return { status: 404, json: { error: { code: 'not_found', message: 'QRIS tak ada' } } };
    const id = uuid();
    const code = nextCode++;
    const inv: QrisInvoice = {
      id,
      ref_id: body.ref_id,
      qris_id: body.qris_id,
      amount: body.amount,
      unique_code: code,
      total_amount: body.amount + code,
      status: 'pending',
      qr_string: `000201010212-${id}`,
      qr_image_url: `https://qrisapp.test/pay/${id}/qr.png`,
      pay_url: `https://qrisapp.test/pay/${id}`,
      expires_at: new Date(Date.now() + body.expiry_minutes * 60_000).toISOString(),
      paid_at: null,
      metadata: body.metadata,
    };
    invoices.set(id, inv);
    return { status: 201, json: { data: inv } };
  }
  const m = path.match(/^\/invoices\/([^/?]+)(?:\/(cancel|paid))?$/);
  if (m) {
    const inv = invoices.get(decodeURIComponent(m[1]!));
    if (!inv) return { status: 404, json: { error: { code: 'not_found', message: 'tak ada' } } };
    if (m[2] === 'cancel') {
      if (inv.status !== 'pending') return { status: 409, json: { error: { code: 'invalid_state', message: 'x' } } };
      inv.status = 'cancelled';
    }
    if (m[2] === 'paid') inv.status = 'paid';
    return { status: 200, json: { data: inv } };
  }
  if (path.startsWith('/invoices?status=')) {
    const st = new URLSearchParams(path.split('?')[1]).get('status');
    return { status: 200, json: { data: [...invoices.values()].filter((i) => i.status === st) } };
  }
  return { status: 404, json: { error: { code: 'not_found', message: path } } };
}

const pay = (id: string) => {
  invoices.get(id)!.status = 'paid';
  invoices.get(id)!.paid_at = new Date().toISOString();
};

function signed(body: string, secret = SECRET, t = Math.floor(Date.now() / 1000)) {
  return `t=${t},v1=${createHmac('sha256', secret).update(`${t}.${body}`).digest('hex')}`;
}

async function webhook(invoiceId: string, sig?: string) {
  const body = JSON.stringify({ event: 'invoice.paid', created_at: new Date().toISOString(), data: { id: invoiceId, status: 'paid' } });
  const res = await app.request('/v1/webhooks/qrisapp', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'X-QRISApp-Event': 'invoice.paid', 'X-QRISApp-Signature': sig ?? signed(body) },
    body,
  });
  return res.status;
}

async function req(method: string, path: string, token?: string, body?: unknown) {
  const res = await app.request(path, {
    method,
    headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), 'Content-Type': 'application/json' },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  return { status: res.status, json: (await res.json()) as any };
}

suite('Pembayaran QRISApp — top-up Poin & langganan Juragan', () => {
  const tag = uuid().slice(0, 8);
  let token = '';
  let businessId = '';
  let accountId = '';
  const notices: AdminNotice[] = [];
  const mails: MailMessage[] = [];
  let mailDown = false;
  const mailsLike = (s: string) => mails.filter((m) => m.subject.includes(s));
  const restores: Array<() => void> = [];

  beforeAll(async () => {
    await runMigrations(sql);
    await sql`DELETE FROM app_config WHERE key = 'points'`;
    restores.push(setNotifyTransport(async (n) => void notices.push(n)));
    restores.push(
      setMailTransport(async (m) => {
        if (mailDown) throw new Error('Resend mati');
        mails.push(m);
        return { ok: true, id: 'uji' };
      }),
    );
    restores.push(setQrisAppTransport(fakeQrisApp));
    restores.push(setQrisAppConfig({ apiKey: 'qa_live_test', qrisId: QRIS_ID, webhookSecret: SECRET }));
    const { json } = await registerOwnerStore({
      business: { name: `Toko QRIS ${tag}` },
      owner: { name: `Owner ${tag}`, email: `qris-${tag}@toko.id`, password: 'rahasia123' },
    });
    token = json.data.accessToken;
    businessId = json.data.business.id;
    accountId = (await points.ownerAccountId(businessId))!;
  });

  afterAll(async () => {
    for (const r of restores.reverse()) r();
    await sql`ALTER TABLE point_ledger DISABLE TRIGGER trg_point_ledger_immutable`;
    await sql`DELETE FROM point_ledger WHERE account_id = ${accountId}`;
    await sql`DELETE FROM point_topups WHERE account_id = ${accountId}`;
    await sql`DELETE FROM point_accounts WHERE account_id = ${accountId}`;
    await sql`ALTER TABLE point_ledger ENABLE TRIGGER trg_point_ledger_immutable`;
    await sql`DELETE FROM subscriptions WHERE account_id = ${accountId}`;
    await sql`DELETE FROM subscription_payments WHERE account_id = ${accountId}`;
    await sql.end({ timeout: 5 });
  });

  it('top-up → invoice QRISApp: QR dinamis, nominal + biaya admin dari QRISApp, tanpa rekening & tanpa notifikasi "cek mutasi"', async () => {
    const r = await req('POST', '/v1/points/topups', token, { amount: 100_000 });
    expect(r.status).toBe(201);
    const { topup, instructions } = r.json.data;
    const inv = [...invoices.values()].find((i) => i.ref_id === `sirko-topup-${topup.id}`)!;
    expect(inv).toBeTruthy();
    expect(inv.amount).toBe(100_000);
    expect(topup).toMatchObject({ status: 'pending', uniqueCode: inv.unique_code, transferAmount: inv.total_amount, qrisappInvoiceId: inv.id });
    expect(instructions).toMatchObject({
      transferAmount: inv.total_amount,
      qrisImageUrl: inv.qr_image_url,
      payUrl: inv.pay_url,
      qrString: inv.qr_string,
      accountNo: '',
      autoConfirm: true,
    });
    expect(notices.some((n) => n.text.includes('Top-up Poin baru'))).toBe(false);
  });

  it('webhook bertanda tangan salah / tanpa tanda tangan → 401, Poin tak masuk', async () => {
    const t = (await req('POST', '/v1/points/topups', token, { amount: 50_000 })).json.data.topup;
    pay(t.qrisappInvoiceId);
    expect(await webhook(t.qrisappInvoiceId, signed('lain', SECRET))).toBe(401);
    expect(await webhook(t.qrisappInvoiceId, signed('x', 'secret-palsu'))).toBe(401);
    expect((await points.getTopup(t.id))!.status).toBe('pending');
    invoices.get(t.qrisappInvoiceId)!.status = 'pending';
    await req('POST', `/v1/points/topups/${t.id}/cancel`, token);
    expect(invoices.get(t.qrisappInvoiceId)!.status).toBe('cancelled'); // kode bayar dibebaskan
  });

  it('webhook sah tapi invoice di QRISApp BELUM lunas → tak dikredit (isi webhook tak dipercaya)', async () => {
    const t = (await req('POST', '/v1/points/topups', token, { amount: 20_000 })).json.data.topup;
    expect(await webhook(t.qrisappInvoiceId)).toBe(200);
    expect((await points.getTopup(t.id))!.status).toBe('pending');
    await req('POST', `/v1/points/topups/${t.id}/cancel`, token);
  });

  it('webhook lunas → Poin masuk otomatis sebesar nominal top-up (tanpa biaya admin), sekali saja walau webhook berulang', async () => {
    const before = await points.balanceOf(accountId);
    const list = (await req('GET', '/v1/points/topups', token)).json.data as any[];
    const t = list.find((x) => x.amount === 100_000 && x.status === 'pending');
    pay(t.qrisappInvoiceId);
    const statuses = await Promise.all([webhook(t.qrisappInvoiceId), webhook(t.qrisappInvoiceId), webhook(t.qrisappInvoiceId)]);
    expect(statuses.every((s) => s === 200)).toBe(true);
    const after = await points.balanceOf(accountId);
    expect(after - before).toBe(100_000);
    expect(t.transferAmount).toBeGreaterThan(100_000); // dibayar + biaya admin
    const done = (await points.getTopup(t.id))!;
    expect(done).toMatchObject({ status: 'paid', confirmedBy: 'qrisapp' });
    await new Promise((res) => setTimeout(res, 20));
    expect(notices.filter((n) => n.text.includes('Top-up Poin lunas')).length).toBe(1);
    // Pemilik menerima satu email walau webhook datang tiga kali.
    await vi.waitFor(() => expect(mailsLike('Top-up berhasil').length).toBeGreaterThan(0));
    await new Promise((res) => setTimeout(res, 100));
    const [m, ...lain] = mailsLike('Top-up berhasil');
    expect(lain).toHaveLength(0);
    const nf = (v: number) => new Intl.NumberFormat('id-ID').format(v);
    expect(m!.to).toEqual([`qris-${tag}@toko.id`]);
    expect(m!.subject).toBe(`Top-up berhasil, ${nf(t.amount)} Poin sudah masuk`);
    expect(m!.text).toContain(`Biaya admin: Rp${nf(t.uniqueCode)}\nTotal dibayar: Rp${nf(t.transferAmount)}\nPoin masuk: +${nf(t.amount)}`);
    expect(m!.text).toContain(`Saldo setelah top-up: ${nf(after)} Poin`);
  });

  it('email gagal terkirim → Poin tetap masuk', async () => {
    const t = (await req('POST', '/v1/points/topups', token, { amount: 20_000 })).json.data.topup;
    const before = await points.balanceOf(accountId);
    mailDown = true;
    pay(t.qrisappInvoiceId);
    expect(await webhook(t.qrisappInvoiceId)).toBe(200);
    await new Promise((res) => setTimeout(res, 100));
    mailDown = false;
    expect((await points.balanceOf(accountId)) - before).toBe(t.amount);
  });

  it('webhook tak sampai → polling app (GET /topups/:id) mendeteksi lunas', async () => {
    const t = (await req('POST', '/v1/points/topups', token, { amount: 25_000 })).json.data.topup;
    pay(t.qrisappInvoiceId);
    const r = await req('GET', `/v1/points/topups/${t.id}`, token);
    expect(r.json.data.status).toBe('paid');
    expect(r.json.data.instructions).toBeNull();
  });

  it('dibayar setelah kedaluwarsa → rekonsiliasi berkala tetap mengkredit', async () => {
    const t = (await req('POST', '/v1/points/topups', token, { amount: 30_000 })).json.data.topup;
    await sql`UPDATE point_topups SET expires_at = ${Date.now() - 1000} WHERE id = ${t.id}`;
    await points.expireStale();
    expect((await points.getTopup(t.id))!.status).toBe('expired');
    pay(t.qrisappInvoiceId);
    invoices.get(t.qrisappInvoiceId)!.paid_late = true;
    expect(await reconcilePaid()).toBe(1);
    expect((await points.getTopup(t.id))!.status).toBe('paid');
    expect(await reconcilePaid()).toBe(0);
  });

  it('nominal invoice ≠ nominal top-up → tidak dikredit', async () => {
    const t = (await req('POST', '/v1/points/topups', token, { amount: 40_000 })).json.data.topup;
    pay(t.qrisappInvoiceId);
    invoices.get(t.qrisappInvoiceId)!.total_amount = 1;
    expect(await webhook(t.qrisappInvoiceId)).toBe(200);
    expect((await points.getTopup(t.id))!.status).toBe('pending');
  });

  it('webhook invoice yang bukan milik Sirko → 200 diabaikan; id rusak → 400', async () => {
    expect(await webhook(uuid())).toBe(200);
    expect(await webhook('bukan-uuid')).toBe(400);
  });

  it('langganan Juragan: checkout → invoice QRISApp; /v1/plans tanpa rekening/QRIS statis', async () => {
    const plans = await req('GET', '/v1/plans', token);
    expect(plans.json.data.payment).toMatchObject({ qrisUrl: null, accountNo: null });
    const co = await req('POST', '/v1/plan/checkout', token, { period: 'yearly' });
    expect(co.status).toBe(201);
    const c = co.json.data;
    const inv = [...invoices.values()].find((i) => i.ref_id === `sirko-juragan-${c.id}`)!;
    expect(inv.amount).toBe(499_000);
    expect(c).toMatchObject({ status: 'pending', amount: inv.total_amount, uniqueCode: inv.unique_code, qrisUrl: inv.qr_image_url, payUrl: inv.pay_url, autoConfirm: true });

    // checkout ulang → yang lama expired & invoice lamanya dibatalkan di QRISApp
    const co2 = (await req('POST', '/v1/plan/checkout', token, { period: 'monthly' })).json.data;
    expect(invoices.get(inv.id)!.status).toBe('cancelled');
    const inv2 = [...invoices.values()].find((i) => i.ref_id === `sirko-juragan-${co2.id}`)!;

    pay(inv2.id);
    expect(await webhook(inv2.id)).toBe(200);
    expect(await webhook(inv2.id)).toBe(200);
    const st = await req('GET', `/v1/plan/checkout/${co2.id}`, token);
    expect(st.json.data.status).toBe('confirmed');
    expect(st.json.data.plan).toMatchObject({ name: 'juragan' });
    const subs = await sql`SELECT * FROM subscriptions WHERE account_id = ${accountId}`;
    expect(subs).toHaveLength(1);
    await new Promise((res) => setTimeout(res, 20));
    expect(notices.some((n) => n.text.includes('Langganan Juragan lunas'))).toBe(true);
    await vi.waitFor(() => expect(mailsLike('Paket Juragan')).toHaveLength(1));
    expect(mailsLike('Paket Juragan')[0]).toMatchObject({ to: [`qris-${tag}@toko.id`], subject: 'Paket Juragan Anda sudah aktif' });

    // Perpanjangan yang dikonfirmasi admin → email "diperpanjang" dengan tanggal akhir yang disambung.
    const co3 = (await req('POST', '/v1/plan/checkout', token, { period: 'monthly' })).json.data;
    const r3 = await confirmPayment(co3.id, 'admin-uji');
    await vi.waitFor(() => expect(mailsLike('Paket Juragan')).toHaveLength(2));
    const until = new Date(r3.endsAt).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
    expect(mailsLike('Paket Juragan')[1]!.subject).toBe(`Paket Juragan diperpanjang sampai ${until}`);
  });

  it('invoice PDF: tautan di email & Tagihan mengunduh tanpa login; tanda tangan salah / tagihan batal → 404', async () => {
    const items = (await req('GET', '/v1/billing', token)).json.data.items as any[];
    for (const kind of ['topup', 'juragan']) {
      const b = items.find((x) => x.kind === kind && x.status === 'paid');
      const res = await app.request(b.invoicePath);
      expect(res.status).toBe(200);
      expect(res.headers.get('content-type')).toBe('application/pdf');
      expect(res.headers.get('content-disposition')).toBe(`attachment; filename="Invoice-Sirko-${b.invoiceNumber}.pdf"`);
      expect(Buffer.from(await res.arrayBuffer()).subarray(0, 5).toString()).toBe('%PDF-');
      expect(mails.some((m) => m.html.includes(b.invoicePath) && m.text.includes(b.invoicePath))).toBe(true);
      expect((await app.request(b.invoicePath.slice(0, -3) + 'xxx')).status).toBe(404);
      // Tanda tangan milik satu tagihan tak berlaku untuk tagihan lain.
      const other = items.find((x) => x.kind === kind && x.id !== b.id)!;
      expect((await app.request(b.invoicePath.replace(b.id, other.id))).status).toBe(404);
    }
    const t = (await req('POST', '/v1/points/topups', token, { amount: 20_000 })).json.data.topup;
    const live = ((await req('GET', '/v1/billing', token)).json.data.items as any[]).find((x) => x.id === t.id);
    expect((await app.request(live.invoicePath)).status).toBe(200);
    await req('POST', `/v1/points/topups/${t.id}/cancel`, token);
    const off = ((await req('GET', '/v1/billing', token)).json.data.items as any[]).find((x) => x.id === t.id);
    expect(off).toMatchObject({ status: 'cancelled', invoicePath: null });
    expect((await app.request(live.invoicePath)).status).toBe(404);
  });

  it('isi email: nama & toko di-escape', () => {
    const m = topupPaidEmail({ name: '<b>Budi</b>', storeName: 'A & "B"', points: 50_000, fee: 101, total: 50_101, balance: 60_000, paidAt: Date.now(), invoice: 'https://x.test/i' });
    expect(m.html).not.toContain('<b>Budi</b>');
    expect(m.html).toContain('A &#38; &#34;B&#34;');
  });

  it('Tagihan Sirko: gabungan top-up & langganan; yang menunggu membawa QR-nya (lanjut tanpa QR baru); hanya pemilik', async () => {
    const t = (await req('POST', '/v1/points/topups', token, { amount: 35_000 })).json.data.topup;
    const co = (await req('POST', '/v1/plan/checkout', token, { period: 'yearly' })).json.data;
    const callsBefore = calls.filter((c) => c === 'POST /invoices').length;

    const r = await req('GET', '/v1/billing', token);
    expect(r.status).toBe(200);
    const items = r.json.data.items as any[];
    const top = items.find((b) => b.id === t.id);
    const jur = items.find((b) => b.id === co.id);
    expect(top).toMatchObject({ kind: 'topup', status: 'pending', amount: 35_000, total: t.transferAmount, autoConfirm: true });
    expect(top.qrString).toBe(invoices.get(t.qrisappInvoiceId)!.qr_string);
    expect(jur).toMatchObject({ kind: 'juragan', status: 'pending', amount: 499_000, period: 'yearly', total: co.amount });
    expect(jur.qrString).toBeTruthy();
    // sudah lunas sebelumnya → tercatat 'paid'
    expect(items.some((b) => b.kind === 'juragan' && b.status === 'paid')).toBe(true);
    expect(items.some((b) => b.kind === 'topup' && b.status === 'paid')).toBe(true);
    expect(r.json.data.pendingCount).toBe(items.filter((b) => b.status === 'pending').length);
    // terbaru dulu; membaca tagihan tidak membuat invoice baru
    expect(items.map((b) => b.createdAt)).toEqual([...items.map((b) => b.createdAt)].sort((a, b) => b - a));
    expect(calls.filter((c) => c === 'POST /invoices').length).toBe(callsBefore);

    // dibayar di luar (webhook belum sampai) → membuka Tagihan Sirko langsung menampilkan lunas.
    // (Top-up baru: pengecekan ke QRISApp dibatasi sekali per 8 detik per tagihan.)
    const t2 = (await req('POST', '/v1/points/topups', token, { amount: 45_000 })).json.data.topup;
    pay(t2.qrisappInvoiceId);
    const r2 = await req('GET', '/v1/billing', token);
    expect((r2.json.data.items as any[]).find((b) => b.id === t2.id)).toMatchObject({ status: 'paid', qrString: null });

    const { signAccessToken } = await import('../../src/lib/jwt.js');
    const cashier = await signAccessToken({ userId: uuid(), businessId, role: 'cashier' });
    expect((await req('GET', '/v1/billing', cashier)).status).toBe(403);
    expect((await req('GET', '/v1/billing')).status).toBe(401);
  });

  it('QRISApp gagal saat membuat invoice → pesan ramah, tak ada baris yatim', async () => {
    const restore = setQrisAppTransport(async () => ({ status: 500, json: {} }));
    try {
      const r = await req('POST', '/v1/points/topups', token, { amount: 60_000 });
      expect(r.status).toBe(409);
      expect(r.json.error.message).toMatch(/QRIS sedang tidak tersedia/);
      const rows = await sql`SELECT 1 FROM point_topups WHERE account_id = ${accountId} AND amount = 60000`;
      expect(rows).toHaveLength(0);
    } finally {
      restore();
    }
  });
});

import type { Row } from '../db/db';
import { cellText, detect, nameKey, norm, type FieldDef, type Layout, type PlanRow, type Status } from './common';
import type { Cell } from './sheet';

/** Impor pelanggan: cocokkan kolom file → data pelanggan, lalu periksa tiap baris. Murni (tanpa DB/DOM). */
export type CustomerField = 'name' | 'phone' | 'address' | 'birthdate' | 'note';
export const CUSTOMER_FIELDS: Array<FieldDef<CustomerField>> = [
  { key: 'name', label: 'Nama pelanggan', alias: ['namapelanggan', 'namacustomer', 'namapembeli', 'namaanggota', 'namalengkap', 'namamember', 'nama', 'pelanggan', 'customer', 'anggota', 'member', 'customername', 'fullname', 'name'] },
  { key: 'phone', label: 'No. HP / WA', alias: ['nohp', 'nomorhp', 'nohpwa', 'nomorhpwa', 'nowa', 'nomorwa', 'nowhatsapp', 'nomorwhatsapp', 'whatsapp', 'wa', 'hp', 'handphone', 'nohandphone', 'nomorhandphone', 'notelp', 'notelpon', 'notelepon', 'nomortelepon', 'nomortelp', 'nomortelpon', 'telepon', 'telpon', 'telp', 'kontak', 'phone', 'phonenumber', 'mobile'] },
  { key: 'address', label: 'Alamat', alias: ['alamat', 'alamatlengkap', 'alamatrumah', 'address'] },
  { key: 'birthdate', label: 'Tanggal lahir', alias: ['tanggallahir', 'tgllahir', 'ultah', 'ulangtahun', 'birthdate', 'birthday', 'dateofbirth'] },
  { key: 'note', label: 'Catatan', alias: ['catatan', 'keterangan', 'ket', 'note', 'notes'] },
];
export const detectCustomers = (rows: Cell[][]) => detect(rows, CUSTOMER_FIELDS);

/** Kolom hutang di file: tidak diimpor (hutang harus punya nota kasbon), tetapi pengguna perlu diberi tahu. */
export const hasDebtColumn = (rows: Cell[][], header: number) => header >= 0 && (rows[header] ?? []).some((c) => /hutang|utang|kasbon|piutang/.test(norm(c)));

export interface CustomerItem { name: string; phone: string | null; address: string | null; birthdate: number | null; note: string | null }

/** Kunci pembanding nomor: +62 812-3, 62812 3, 812 3 (nol hilang di Excel), dan 0812 3 adalah nomor yang sama. */
export const phoneKey = (s: unknown) => {
  const d = String(s ?? '').replace(/\D/g, '');
  return d.replace(/^(?:0062|62)0?(?=\d{7})/, '0').replace(/^8(?=\d{7})/, '08');
};

function parsePhone(c: Cell): { phone: string | null; error?: string; warning?: string } {
  let s = cellText(c);
  if (!s || /^[-.0\s]+$/.test(s)) return { phone: null };
  if (/^\d([.,]\d+)?e\+?\d+$/i.test(s)) return { phone: null, error: 'No. HP rusak oleh Excel. Ubah kolomnya menjadi Teks, lalu isi ulang' };
  const parts = s.split(/[/,;&]|\bdan\b/i).map((x) => x.trim()).filter((x) => /\d{5}/.test(x.replace(/\D/g, '')));
  const many = parts.length > 1;
  s = parts[0] ?? s;
  const k = phoneKey(s);
  if (/[a-z]/i.test(s) || k.length < 6 || k.length > 15) return { phone: null, warning: `No. HP "${cellText(c)}" tidak dikenali, dikosongkan` };
  return { phone: k, warning: many ? `Ada ${parts.length} nomor, dipakai yang pertama` : undefined };
}

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'mei', 'jun', 'jul', 'agu', 'sep', 'okt', 'nov', 'des'];
const MONTHS_EN: Record<string, number> = { may: 5, aug: 8, oct: 10, dec: 12, ags: 8, agt: 8, nop: 11 };
/** Tanggal Excel (angka seri), 17/8/1990, 1990-08-17, "17 Agustus 1990" → tengah malam waktu setempat. undefined = tidak dikenali. */
export function parseDate(c: Cell, now = Date.now()): number | null | undefined {
  const s = typeof c === 'number' ? '' : cellText(c)?.toLowerCase() ?? '';
  if (typeof c !== 'number' && (!s || /^[-/.\s]+$/.test(s))) return null;
  let y: number, m: number, d: number;
  let r: RegExpExecArray | null;
  if (typeof c === 'number') {
    // 1900–2100 = orang menulis tahunnya saja, bukan tanggal seri Excel.
    if (c < 61 || c > 80_000 || (c >= 1900 && c <= 2100)) return undefined;
    const u = new Date(Date.UTC(1899, 11, 30) + Math.floor(c) * 86_400_000);
    [y, m, d] = [u.getUTCFullYear(), u.getUTCMonth() + 1, u.getUTCDate()];
  } else if ((r = /^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:[t ].*)?$/.exec(s))) [y, m, d] = [Number(r[1]), Number(r[2]), Number(r[3])];
  else if ((r = /^(\d{1,2})[-/. ](\d{1,2})[-/. ](\d{4}|\d{2})(?: .*)?$/.exec(s))) [d, m, y] = [Number(r[1]), Number(r[2]), Number(r[3])];
  else if ((r = /^(\d{1,2})[-/. ]*([a-z]{3,9})[-/., ]*(\d{4}|\d{2})$/.exec(s))) {
    const k = r[2]!.slice(0, 3);
    [d, m, y] = [Number(r[1]), MONTHS.indexOf(k) + 1 || MONTHS_EN[k] || 0, Number(r[3])];
  } else return undefined;
  if (y < 100) y += y + 2000 > new Date(now).getFullYear() ? 1900 : 2000;
  const t = new Date(y, m - 1, d);
  // 31/02 atau bulan 13 bergeser ke tanggal lain → tolak.
  if (y < 1900 || t.getMonth() !== m - 1 || t.getDate() !== d || t.getTime() > now) return undefined;
  return t.getTime();
}

/**
 * Pelanggan yang sudah tercatat. Nomor HP sama = orang yang sama. Nama sama saja juga dianggap sama, kecuali
 * keduanya punya nomor HP yang berbeda (dua "Budi" memang bisa ada).
 */
export class KnownCustomers<T> {
  private phones = new Map<string, { name: string; ref: T }>();
  private names = new Map<string, Array<{ phone: string; ref: T }>>();
  add(name: string, phone: unknown, ref: T): void {
    const p = phoneKey(phone);
    if (p && !this.phones.has(p)) this.phones.set(p, { name, ref });
    const k = nameKey(name);
    this.names.set(k, [...(this.names.get(k) ?? []), { phone: p, ref }]);
  }
  find(name: string, phone: unknown): { by: 'phone' | 'name'; name: string; ref: T } | null {
    const p = phoneKey(phone);
    const hit = p ? this.phones.get(p) : undefined;
    if (hit) return { by: 'phone', ...hit };
    const same = (this.names.get(nameKey(name)) ?? []).find((x) => !p || !x.phone);
    return same ? { by: 'name', name, ref: same.ref } : null;
  }
  hasName(name: string): boolean { return this.names.has(nameKey(name)); }
}
export function knownFrom(customers: Row[]): KnownCustomers<string> {
  const k = new KnownCustomers<string>();
  for (const c of customers) if (c.deletedAt == null) k.add(String(c.name), c.phone, c.id);
  return k;
}

export function planCustomers(rows: Cell[][], { header, mapping }: Layout<CustomerField>, existing: KnownCustomers<string>, now = Date.now()): PlanRow<CustomerItem>[] {
  const out: PlanRow<CustomerItem>[] = [];
  const inFile = new KnownCustomers<number>();
  const at = (r: Cell[], f: CustomerField): Cell => (mapping[f] === null ? null : r[mapping[f]!] ?? null);
  rows.forEach((r, i) => {
    if (i <= header || CUSTOMER_FIELDS.every((f) => at(r, f.key) === null)) return;
    const errors: string[] = [];
    const warnings: string[] = [];
    const name = cellText(at(r, 'name')) ?? '';
    const phone = parsePhone(at(r, 'phone'));
    const born = parseDate(at(r, 'birthdate'), now);
    const item: CustomerItem = { name, phone: phone.phone, address: cellText(at(r, 'address')), birthdate: born ?? null, note: cellText(at(r, 'note')) };
    if (!name) errors.push('Nama pelanggan kosong');
    else if (name.length > 120) errors.push('Nama pelanggan terlalu panjang');
    if (phone.error) errors.push(phone.error);
    if ((item.address?.length ?? 0) > 500) errors.push('Alamat terlalu panjang (maksimal 500 huruf)');
    if ((item.note?.length ?? 0) > 500) errors.push('Catatan terlalu panjang (maksimal 500 huruf)');
    if (phone.warning) warnings.push(phone.warning);
    if (born === undefined) warnings.push(`Tanggal lahir "${cellText(at(r, 'birthdate'))}" tidak dikenali, dikosongkan. Tulis seperti 17/08/1990`);
    const push = (status: Status, reason: string) => out.push({ line: i + 1, status, item, reason, warnings: status === 'ready' ? warnings : [] });
    if (errors.length) return void push('error', errors.join('. '));

    const old = existing.find(name, item.phone);
    if (old) return void push('exists', old.by === 'phone' && nameKey(old.name) !== nameKey(name) ? `No. HP sudah dipakai "${old.name}"` : 'Sudah ada di daftar pelanggan');
    const twin = inFile.find(name, item.phone);
    if (twin) return void push('error', `${twin.by === 'phone' ? 'No. HP' : 'Nama'} sama dengan baris ${twin.ref}, dimasukkan sekali saja`);
    if (existing.hasName(name) || inFile.hasName(name)) warnings.push('Nama sama dengan pelanggan lain, tetapi nomor HP berbeda');
    inFile.add(name, item.phone, i + 1);
    push('ready', '');
  });
  return out;
}

import type { Cell, Sheet } from './sheet';

/** Bagian yang sama untuk semua impor (barang, pelanggan): kenali kolom, baca angka, bentuk hasil periksa. */
export interface FieldDef<F extends string> { key: F; label: string; /** Judul kolom yang dikenali, paling khusus lebih dulu ("Harga Jual" menang atas "Harga"). */ alias: string[] }
export type Mapping<F extends string> = Record<F, number | null>;
export interface Layout<F extends string> { /** Indeks baris judul; -1 = tidak ada. */ header: number; mapping: Mapping<F> }
export type Status = 'ready' | 'exists' | 'error';
export interface PlanRow<I> { /** Nomor baris di file. */ line: number; status: Status; item: I; /** Alasan dilewati / salah. */ reason: string; /** Tetap diimpor, tetapi sebaiknya dicek. */ warnings: string[] }

export const MAX_ROWS = 5000;
export const norm = (c: Cell | undefined) => String(c ?? '').replace(/\(.*?\)/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
export const nameKey = (s: unknown) => String(s ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
export const cellText = (c: Cell | undefined) => {
  const s = String(c ?? '').trim().replace(/\s+/g, ' ');
  return s || null;
};

/** Kolom `name` wajib ada di setiap daftar isian. */
export function detect<F extends string>(rows: Cell[][], fields: Array<FieldDef<F>>): Layout<F> {
  let best: Layout<F> = { header: -1, mapping: Object.fromEntries(fields.map((f) => [f.key, null])) as Mapping<F> };
  let score = 0;
  rows.slice(0, 25).forEach((r, i) => {
    const heads = r.map(norm);
    const used = new Set<number>();
    const mapping = {} as Mapping<F>;
    for (const { key, alias } of fields) {
      const at = alias.map((a) => heads.findIndex((h, c) => h === a && !used.has(c))).find((c) => c >= 0);
      mapping[key] = at ?? null;
      if (at !== undefined) used.add(at);
    }
    if (mapping['name' as F] === null || used.size <= score) return;
    // Baris judul = nama + satu kolom lain, atau daftar yang memang hanya berisi nama (boleh dengan nomor urut).
    if (used.size < 2 && heads.some((h, c) => h && !used.has(c) && !['no', 'nomor', 'nourut'].includes(h))) return;
    score = used.size;
    best = { header: i, mapping };
  });
  return best;
}

/** Huruf kolom ala Excel (0 → A). */
export const colLetter = (i: number): string => (i >= 26 ? colLetter(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));

/** "Rp 12.500", "12,500", "12.500,00", 12500 → angka. undefined = bukan angka. */
export function parseNumber(c: Cell): number | null | undefined {
  if (c === null) return null;
  if (typeof c === 'number') return c;
  let s = c.replace(/rp\.?|idr/gi, '').replace(/[\s\u00a0]/g, '').replace(/,-+$|\.-+$/, '');
  if (!s || /^-+$/.test(s)) return null;
  if (!/^-?\d[\d.,]*$/.test(s)) return undefined;
  const dot = s.lastIndexOf('.');
  const comma = s.lastIndexOf(',');
  if (dot >= 0 && comma >= 0) {
    const dec = dot > comma ? '.' : ',';
    s = s.split(dec === '.' ? ',' : '.').join('').replace(dec, '.');
  } else if (dot >= 0 || comma >= 0) {
    const sep = dot >= 0 ? '.' : ',';
    if (/^-?\d{1,3}([.,]\d{3})+$/.test(s)) s = s.split(sep).join('');
    else s = s.replace(sep, '.');
  }
  const n = Number(s);
  return Number.isFinite(n) ? n : undefined;
}

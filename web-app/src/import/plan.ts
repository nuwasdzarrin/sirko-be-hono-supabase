import type { Row } from '../db/db';
import { MAX_STOCK } from '../pos/repo';
import type { Cell, Sheet } from './sheet';

/** Cocokkan kolom file → data barang, lalu periksa tiap baris. Murni (tanpa DB/DOM) agar mudah diuji. */
export type Field = 'name' | 'price' | 'cost' | 'stock' | 'minStock' | 'category' | 'unit' | 'barcode';
export const FIELDS: Array<{ key: Field; label: string }> = [
  { key: 'name', label: 'Nama barang' },
  { key: 'price', label: 'Harga jual' },
  { key: 'cost', label: 'Harga modal' },
  { key: 'stock', label: 'Stok' },
  { key: 'minStock', label: 'Stok minimum' },
  { key: 'category', label: 'Kategori' },
  { key: 'unit', label: 'Satuan' },
  { key: 'barcode', label: 'Barcode' },
];
/** Judul kolom yang dikenali, paling khusus lebih dulu ("Harga Jual" menang atas "Harga"). */
const ALIAS: Record<Field, string[]> = {
  name: ['namabarang', 'namaproduk', 'namaitem', 'nama', 'barang', 'produk', 'item', 'productname', 'product', 'name', 'deskripsi'],
  price: ['hargajual', 'hargajualrp', 'jual', 'hargapcs', 'hargasatuan', 'hargaecer', 'hargajualecer', 'harga', 'hargarp', 'sellingprice', 'price'],
  cost: ['hargamodal', 'modal', 'hargabeli', 'hargapokok', 'hpp', 'beli', 'hargakulak', 'kulak', 'costprice', 'cost'],
  stock: ['stoksekarang', 'stokawal', 'stokakhir', 'sisastok', 'jumlahstok', 'stok', 'stock', 'qty', 'jumlah', 'sisa'],
  minStock: ['stokminimum', 'stokminimal', 'minimumstok', 'minimalstok', 'minstok', 'stokmin', 'minstock'],
  category: ['kategori', 'kategoribarang', 'kategoriproduk', 'kelompok', 'jenis', 'jenisbarang', 'category'],
  unit: ['satuan', 'unit', 'uom'],
  barcode: ['barcode', 'kodebarcode', 'nobarcode', 'ean', 'kodebarang', 'kodeproduk', 'sku', 'plu', 'kode'],
};
export type Mapping = Record<Field, number | null>;
export interface Layout { /** Indeks baris judul; -1 = tidak ada. */ header: number; mapping: Mapping }

const norm = (c: Cell) => String(c ?? '').replace(/\(.*?\)/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');

export function detectLayout(rows: Cell[][]): Layout {
  let best: Layout = { header: -1, mapping: { name: null, price: null, cost: null, stock: null, minStock: null, category: null, unit: null, barcode: null } };
  let score = 0;
  rows.slice(0, 25).forEach((r, i) => {
    const heads = r.map(norm);
    const used = new Set<number>();
    const mapping = {} as Mapping;
    for (const { key } of FIELDS) {
      const at = ALIAS[key].map((a) => heads.findIndex((h, c) => h === a && !used.has(c))).find((c) => c >= 0);
      mapping[key] = at ?? null;
      if (at !== undefined) used.add(at);
    }
    // Baris judul = minimal nama + satu kolom lain; satu kata "Nama" di judul laporan tidak cukup.
    if (mapping.name !== null && used.size >= 2 && used.size > score) {
      score = used.size;
      best = { header: i, mapping };
    }
  });
  return best;
}

/** Lembar yang dibuka lebih dulu: yang judul kolomnya dikenali. */
export const bestSheet = (sheets: Sheet[]) => Math.max(0, sheets.findIndex((s) => detectLayout(s.rows).header >= 0));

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

export interface ImportItem {
  name: string;
  barcode: string | null;
  category: string | null;
  unit: string | null;
  costPrice: number;
  sellingPrice: number;
  stock: number;
  minStock: number | null;
}
export type Status = 'ready' | 'exists' | 'error';
export interface PlanRow { /** Nomor baris di file. */ line: number; status: Status; item: ImportItem; /** Alasan dilewati / salah. */ reason: string; /** Tetap diimpor, tetapi sebaiknya dicek. */ warnings: string[] }

const MAX_PRICE = 1_000_000_000;
export const MAX_ROWS = 5000;
export const nameKey = (s: unknown) => String(s ?? '').trim().replace(/\s+/g, ' ').toLowerCase();
const rupiah = (n: number) => n.toLocaleString('id-ID');
const text = (c: Cell | undefined) => {
  const s = String(c ?? '').trim().replace(/\s+/g, ' ');
  return s || null;
};

export interface Existing { names: Map<string, string>; barcodes: Map<string, string> }
export function existingFrom(products: Row[], variants: Row[]): Existing {
  const alive = products.filter((p) => p.deletedAt == null);
  const name = new Map(alive.map((p) => [p.id, String(p.name)]));
  const barcodes = new Map<string, string>();
  for (const p of alive) if (p.barcode) barcodes.set(String(p.barcode), String(p.name));
  for (const v of variants) if (v.deletedAt == null && v.barcode && name.has(String(v.productId))) barcodes.set(String(v.barcode), `${name.get(String(v.productId))} — ${v.name}`);
  return { names: new Map(alive.map((p) => [nameKey(p.name), String(p.name)])), barcodes };
}

export function buildPlan(rows: Cell[][], { header, mapping }: Layout, existing: Existing, opts: { withCost: boolean }): PlanRow[] {
  const out: PlanRow[] = [];
  const names = new Map<string, number>();
  const codes = new Map<string, number>();
  const at = (r: Cell[], f: Field): Cell => (mapping[f] === null ? null : r[mapping[f]!] ?? null);
  rows.forEach((r, i) => {
    if (i <= header || FIELDS.every((f) => at(r, f.key) === null)) return;
    const errors: string[] = [];
    const warnings: string[] = [];
    const money = (f: 'price' | 'cost', label: string) => {
      const n = parseNumber(at(r, f));
      if (n === undefined) errors.push(`${label} "${at(r, f)}" bukan angka`);
      else if (n !== null && n < 0) errors.push(`${label} tidak boleh minus`);
      else if (n !== null && n > MAX_PRICE) errors.push(`${label} terlalu besar`);
      // Excel berbahasa Inggris mengubah ketikan "12.500" menjadi 12,5.
      else if (n !== null && n < 1000 && !Number.isInteger(n)) errors.push(`${label} terbaca ${rupiah(n)}. Maksudnya ${rupiah(Math.round(n * 1000))}?`);
      else {
        if (n !== null && n > 0 && n < 100) warnings.push(`${label} hanya Rp${rupiah(n)}`);
        return Math.round(n ?? 0);
      }
      return 0;
    };
    const qty = (f: 'stock' | 'minStock', label: string) => {
      const n = parseNumber(at(r, f));
      if (n === undefined) errors.push(`${label} "${at(r, f)}" bukan angka`);
      else if (n !== null && (!Number.isInteger(n) || n < 0)) errors.push(`${label} harus angka bulat, tidak minus`);
      else if (n !== null && n > MAX_STOCK) errors.push(`${label} maksimal ${rupiah(MAX_STOCK)}`);
      else return n;
      return null;
    };
    const name = text(at(r, 'name')) ?? '';
    const rawCode = text(at(r, 'barcode'));
    const item: ImportItem = {
      name,
      barcode: rawCode,
      category: text(at(r, 'category')),
      unit: text(at(r, 'unit')),
      sellingPrice: money('price', 'Harga jual'),
      costPrice: opts.withCost ? money('cost', 'Harga modal') : 0,
      stock: qty('stock', 'Stok') ?? 0,
      minStock: qty('minStock', 'Stok minimum'),
    };
    if (!name) errors.unshift('Nama barang kosong');
    else if (name.length > 200) errors.push('Nama barang terlalu panjang');
    if (rawCode && /^\d([.,]\d+)?e\+?\d+$/i.test(rawCode)) errors.push('Barcode rusak oleh Excel. Ubah kolomnya menjadi Teks, lalu isi ulang');
    const push = (status: Status, reason: string) => out.push({ line: i + 1, status, item, reason, warnings: status === 'ready' ? warnings : [] });
    if (errors.length) return void push('error', errors.join('. '));

    const key = nameKey(name);
    if (rawCode && existing.barcodes.has(rawCode)) return void push('exists', `Barcode sudah dipakai "${existing.barcodes.get(rawCode)}"`);
    if (existing.names.has(key)) return void push('exists', 'Sudah ada di toko');
    const twin = (rawCode ? codes.get(rawCode) : undefined) ?? names.get(key);
    if (twin !== undefined) return void push('error', `Sama dengan baris ${twin}, dimasukkan sekali saja`);
    names.set(key, i + 1);
    if (rawCode) codes.set(rawCode, i + 1);
    if (!item.sellingPrice) warnings.push('Harga jual kosong, belum bisa dijual');
    else if (item.costPrice > item.sellingPrice) warnings.push('Modal lebih besar dari harga jual');
    push('ready', '');
  });
  return out;
}

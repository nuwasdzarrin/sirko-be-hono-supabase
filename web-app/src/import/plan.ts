import type { Row } from '../db/db';
import { MAX_STOCK } from '../pos/repo';
import { cellText, detect, nameKey, parseNumber, type FieldDef, type Layout, type PlanRow, type Status } from './common';
import type { Cell } from './sheet';

/** Impor barang: cocokkan kolom file → data barang, lalu periksa tiap baris. Murni (tanpa DB/DOM) agar mudah diuji. */
export type Field = 'name' | 'price' | 'cost' | 'stock' | 'minStock' | 'category' | 'unit' | 'barcode';
export const FIELDS: Array<FieldDef<Field>> = [
  { key: 'name', label: 'Nama barang', alias: ['namabarang', 'namaproduk', 'namaitem', 'nama', 'barang', 'produk', 'item', 'productname', 'product', 'name', 'deskripsi'] },
  { key: 'price', label: 'Harga jual', alias: ['hargajual', 'hargajualrp', 'jual', 'hargapcs', 'hargasatuan', 'hargaecer', 'hargajualecer', 'harga', 'hargarp', 'sellingprice', 'price'] },
  { key: 'cost', label: 'Harga modal', alias: ['hargamodal', 'modal', 'hargabeli', 'hargapokok', 'hpp', 'beli', 'hargakulak', 'kulak', 'costprice', 'cost'] },
  { key: 'stock', label: 'Stok', alias: ['stoksekarang', 'stokawal', 'stokakhir', 'sisastok', 'jumlahstok', 'stok', 'stock', 'qty', 'jumlah', 'sisa'] },
  { key: 'minStock', label: 'Stok minimum', alias: ['stokminimum', 'stokminimal', 'minimumstok', 'minimalstok', 'minstok', 'stokmin', 'minstock'] },
  { key: 'category', label: 'Kategori', alias: ['kategori', 'kategoribarang', 'kategoriproduk', 'kelompok', 'jenis', 'jenisbarang', 'category'] },
  { key: 'unit', label: 'Satuan', alias: ['satuan', 'unit', 'uom'] },
  { key: 'barcode', label: 'Barcode', alias: ['barcode', 'kodebarcode', 'nobarcode', 'ean', 'kodebarang', 'kodeproduk', 'sku', 'plu', 'kode'] },
];
export const detectLayout = (rows: Cell[][]) => detect(rows, FIELDS);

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
const MAX_PRICE = 1_000_000_000;
const rupiah = (n: number) => n.toLocaleString('id-ID');

export interface Existing { names: Map<string, string>; barcodes: Map<string, string> }
export function existingFrom(products: Row[], variants: Row[]): Existing {
  const alive = products.filter((p) => p.deletedAt == null);
  const name = new Map(alive.map((p) => [p.id, String(p.name)]));
  const barcodes = new Map<string, string>();
  for (const p of alive) if (p.barcode) barcodes.set(String(p.barcode), String(p.name));
  for (const v of variants) if (v.deletedAt == null && v.barcode && name.has(String(v.productId))) barcodes.set(String(v.barcode), `${name.get(String(v.productId))} — ${v.name}`);
  return { names: new Map(alive.map((p) => [nameKey(p.name), String(p.name)])), barcodes };
}

export function buildPlan(rows: Cell[][], { header, mapping }: Layout<Field>, existing: Existing, opts: { withCost: boolean }): PlanRow<ImportItem>[] {
  const out: PlanRow<ImportItem>[] = [];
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
    const name = cellText(at(r, 'name')) ?? '';
    const rawCode = cellText(at(r, 'barcode'));
    const item: ImportItem = {
      name,
      barcode: rawCode,
      category: cellText(at(r, 'category')),
      unit: cellText(at(r, 'unit')),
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

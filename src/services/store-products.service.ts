import { sql } from '../db/client.js';
import { nowMs } from '../lib/time.js';

/**
 * Dashboard → detail toko → tab Produk: cari, saring, dan urutkan (hanya baca).
 * Aturan stok sama dengan aplikasi: produk bervarian memakai stok varian; "menipis" = stok ≤ stok
 * minimum. Di sini "menipis" tidak memuat yang sudah habis karena habis punya saringan sendiri.
 */

type Row = Record<string, unknown>;

export const STOCK_FILTERS = { habis: 'Stok habis', menipis: 'Stok menipis', ada: 'Stok ada' } as const;
export const FLAG_FILTERS = {
  kedaluwarsa: 'Sudah kedaluwarsa',
  segera: 'Kedaluwarsa ≤ 30 hari',
  tanpa_harga: 'Belum ada harga jual',
  rugi: 'Harga jual di bawah modal',
  tanpa_barcode: 'Tanpa barcode',
  varian: 'Punya varian',
  nonaktif: 'Nonaktif',
} as const;
export const PRODUCT_SORTS = {
  diubah: 'Terakhir diubah',
  baru: 'Terbaru ditambahkan',
  nama: 'Nama A–Z',
  nama_desc: 'Nama Z–A',
  stok: 'Stok paling sedikit',
  stok_desc: 'Stok paling banyak',
  jual: 'Harga jual termurah',
  jual_desc: 'Harga jual termahal',
  modal: 'Modal termurah',
  modal_desc: 'Modal termahal',
  laba_desc: 'Laba per unit terbesar',
  laba: 'Laba per unit terkecil',
  kedaluwarsa: 'Kedaluwarsa terdekat',
} as const;
export type StockFilter = keyof typeof STOCK_FILTERS;
export type FlagFilter = keyof typeof FLAG_FILTERS;
export type ProductSort = keyof typeof PRODUCT_SORTS;
/** Nilai saringan kategori untuk produk tanpa kategori. */
export const NO_CATEGORY = 'tanpa';

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const pick = <T extends object>(map: T, v: string | undefined): keyof T | '' => (v && Object.hasOwn(map, v) ? (v as keyof T) : '');

export interface ProductQuery {
  q: string;
  category: string;
  stock: StockFilter | '';
  flag: FlagFilter | '';
  sort: ProductSort;
  deleted: boolean;
}

/** Query string → saringan sah (nilai asing diabaikan). */
export function parseProductQuery(get: (k: string) => string | undefined): ProductQuery {
  const cat = get('category') ?? '';
  return {
    q: (get('q') ?? '').trim().slice(0, 80),
    category: cat === NO_CATEGORY || UUID_RE.test(cat) ? cat : '',
    stock: pick(STOCK_FILTERS, get('stock')),
    flag: pick(FLAG_FILTERS, get('flag')),
    sort: pick(PRODUCT_SORTS, get('sort')) || 'diubah',
    deleted: get('deleted') === '1',
  };
}

export interface ProductItem {
  id: string;
  name: string | null;
  barcode: string | null;
  category: string | null;
  unit: string | null;
  stock: number;
  minStock: number | null;
  stockState: StockFilter;
  costMin: number;
  costMax: number;
  priceMin: number;
  priceMax: number;
  /** Laba per unit (varian: yang terkecil). null bila harga jual belum ada. */
  profit: number | null;
  expiryDate: number | null;
  variants: number;
  isActive: boolean;
  needsPrice: boolean;
  updatedAt: number;
  deletedAt: number | null;
}

export async function listStoreProducts(businessId: string, f: ProductQuery, opts: { page: number; limit: number }) {
  const now = nowMs();
  const soon = now + 30 * 86_400_000;
  const base = sql`
    WITH p AS (
      SELECT p.id, p.name, p.barcode, p.category_id, p.min_stock, p.expiry_date, p.created_at, p.updated_at, p.deleted_at,
        coalesce(p.is_active, true) AS is_active, coalesce(p.needs_price, false) AS needs_price,
        c.name AS category, u.name AS unit, coalesce(v.n, 0) AS variants, v.search,
        CASE WHEN p.has_variants THEN coalesce(v.stock, 0) ELSE coalesce(p.stock, 0) END AS qty,
        p.min_stock IS NOT NULL AND CASE WHEN p.has_variants THEN coalesce(v.stock_min <= p.min_stock, false) ELSE coalesce(p.stock, 0) <= p.min_stock END AS low,
        CASE WHEN v.n > 0 THEN coalesce(v.cost_min, 0) ELSE coalesce(p.cost_price, 0) END AS cost_min,
        CASE WHEN v.n > 0 THEN coalesce(v.cost_max, 0) ELSE coalesce(p.cost_price, 0) END AS cost_max,
        CASE WHEN v.n > 0 THEN coalesce(v.price_min, 0) ELSE coalesce(p.selling_price, 0) END AS price_min,
        CASE WHEN v.n > 0 THEN coalesce(v.price_max, 0) ELSE coalesce(p.selling_price, 0) END AS price_max,
        CASE WHEN v.n > 0 THEN v.profit WHEN p.selling_price > 0 THEN p.selling_price - coalesce(p.cost_price, 0) END AS profit
      FROM products p
      LEFT JOIN categories c ON c.id = p.category_id AND c.business_id = p.business_id AND c.deleted_at IS NULL
      LEFT JOIN units u ON u.id = p.unit_id AND u.business_id = p.business_id
      LEFT JOIN (
        SELECT product_id, count(*)::int AS n, sum(coalesce(stock, 0)) AS stock, min(coalesce(stock, 0)) AS stock_min,
          min(cost_price) AS cost_min, max(cost_price) AS cost_max, min(selling_price) AS price_min, max(selling_price) AS price_max,
          min(selling_price - coalesce(cost_price, 0)) FILTER (WHERE selling_price > 0) AS profit,
          string_agg(concat_ws(' ', name, barcode), ' ') AS search
        FROM product_variants WHERE business_id = ${businessId} AND deleted_at IS NULL GROUP BY product_id
      ) v ON v.product_id = p.id AND p.has_variants
      WHERE p.business_id = ${businessId} AND ${f.deleted ? sql`p.deleted_at IS NOT NULL` : sql`p.deleted_at IS NULL`}
    )`;
  const stockCond = { habis: sql`qty <= 0`, menipis: sql`low AND qty > 0`, ada: sql`qty > 0` };
  const flagCond = {
    kedaluwarsa: sql`expiry_date < ${now}`,
    segera: sql`expiry_date >= ${now} AND expiry_date <= ${soon}`,
    tanpa_harga: sql`(needs_price OR price_min <= 0)`,
    rugi: sql`profit < 0`,
    tanpa_barcode: sql`coalesce(barcode, '') = ''`,
    varian: sql`variants > 0`,
    nonaktif: sql`NOT is_active`,
  };
  // Tiap kata harus ada (urutan bebas) di nama, barcode, atau varian.
  const words = f.q.split(/\s+/).filter(Boolean).slice(0, 8);
  const search = words.map((w) => sql`AND concat_ws(' ', name, barcode, search) ILIKE ${`%${w.replace(/[\\%_]/g, '\\$&')}%`}`);
  const where = sql`WHERE true
    ${search.length ? search.reduce((a, b) => sql`${a} ${b}`) : sql``}
    ${f.category === NO_CATEGORY ? sql`AND category IS NULL` : f.category ? sql`AND category_id = ${f.category}` : sql``}
    ${f.stock ? sql`AND ${stockCond[f.stock]}` : sql``}
    ${f.flag ? sql`AND ${flagCond[f.flag]}` : sql``}`;
  const order = {
    diubah: sql`updated_at DESC`,
    baru: sql`created_at DESC NULLS LAST`,
    nama: sql`lower(name) ASC NULLS LAST`,
    nama_desc: sql`lower(name) DESC NULLS LAST`,
    stok: sql`qty ASC`,
    stok_desc: sql`qty DESC`,
    jual: sql`price_min ASC`,
    jual_desc: sql`price_max DESC`,
    modal: sql`cost_min ASC`,
    modal_desc: sql`cost_max DESC`,
    laba: sql`profit ASC NULLS LAST`,
    laba_desc: sql`profit DESC NULLS LAST`,
    kedaluwarsa: sql`expiry_date ASC NULLS LAST`,
  }[f.sort];

  const [[total], [stats], categories] = await Promise.all([
    sql<{ c: number }[]>`${base} SELECT count(*)::int AS c FROM p ${where}`,
    sql<Row[]>`${base} SELECT count(*)::int AS semua,
      count(*) FILTER (WHERE ${stockCond.habis})::int AS habis, count(*) FILTER (WHERE ${stockCond.menipis})::int AS menipis,
      count(*) FILTER (WHERE ${flagCond.kedaluwarsa})::int AS kedaluwarsa, count(*) FILTER (WHERE ${flagCond.segera})::int AS segera,
      count(*) FILTER (WHERE ${flagCond.tanpa_harga})::int AS tanpa_harga, count(*) FILTER (WHERE ${flagCond.rugi})::int AS rugi FROM p`,
    sql<{ id: string | null; name: string | null; n: number }[]>`${base}
      SELECT CASE WHEN category IS NULL THEN NULL ELSE category_id END AS id, category AS name, count(*)::int AS n
      FROM p GROUP BY 1, 2 ORDER BY lower(category) NULLS LAST`,
  ]);
  const pages = Math.max(1, Math.ceil((total?.c ?? 0) / opts.limit));
  const page = Math.min(Math.max(1, opts.page), pages);
  const rows = await sql<Row[]>`${base} SELECT * FROM p ${where} ORDER BY ${order}, lower(name), id LIMIT ${opts.limit} OFFSET ${(page - 1) * opts.limit}`;
  const num = (v: unknown) => (v == null ? null : Number(v));
  return {
    filter: f,
    total: total?.c ?? 0,
    page,
    pages,
    now,
    soon,
    stats: Object.fromEntries(Object.entries(stats ?? {}).map(([k, v]) => [k, Number(v)])) as Record<string, number>,
    categories: categories.map((c) => ({ id: c.id ?? NO_CATEGORY, name: c.name ?? 'Tanpa kategori', n: c.n })),
    items: rows.map(
      (r): ProductItem => ({
        id: r.id as string,
        name: (r.name as string) ?? null,
        barcode: (r.barcode as string) || null,
        category: (r.category as string) ?? null,
        unit: (r.unit as string) ?? null,
        stock: Number(r.qty),
        minStock: num(r.min_stock),
        stockState: Number(r.qty) <= 0 ? 'habis' : r.low ? 'menipis' : 'ada',
        costMin: Number(r.cost_min),
        costMax: Number(r.cost_max),
        priceMin: Number(r.price_min),
        priceMax: Number(r.price_max),
        profit: num(r.profit),
        expiryDate: num(r.expiry_date),
        variants: Number(r.variants),
        isActive: r.is_active === true,
        needsPrice: r.needs_price === true,
        updatedAt: Number(r.updated_at),
        deletedAt: num(r.deleted_at),
      }),
    ),
  };
}

export type StoreProductsPage = Awaited<ReturnType<typeof listStoreProducts>>;

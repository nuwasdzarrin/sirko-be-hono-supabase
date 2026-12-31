import type { BusinessDetail } from '../services/dashboard.service.js';
import {
  FLAG_FILTERS, NO_CATEGORY, PRODUCT_SORTS, STOCK_FILTERS,
  type ProductItem, type ProductQuery, type ProductSort, type StoreProductsPage,
} from '../services/store-products.service.js';
import { bizUrl, esc, helpers, pagerHtml, renderBusinessShell } from './dashboard.view.js';

/** Detail toko → tab Produk: pencarian, saringan, dan pengurutan. */

const rp = (v: number) => esc(helpers.fmtRp(v));
const range = (a: number, b: number) => (a === b ? rp(a) : `${rp(a)} – ${rp(b)}`);
const dash = '<span class="mut">—</span>';

const CSS = `<style>
  .pf{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:0 0 10px}
  .pf input[type=search],.pf select{background:var(--card);border:1px solid var(--line);color:var(--tx);border-radius:8px;padding:9px 10px;font:inherit;font-size:13px}
  .pf input[type=search]{flex:1 1 240px;min-width:0}
  .pf select{flex:0 1 auto;max-width:210px}
  .pf input:focus,.pf select:focus{outline:0;border-color:var(--acc);box-shadow:0 0 0 3px var(--acc-soft)}
  .pf select.on{border-color:var(--acc)}
  .prod td{white-space:nowrap} .prod th,.prod td{padding-left:10px;padding-right:10px} .prod td.nm{white-space:normal;min-width:190px} .prod td.nm small{display:block;color:var(--mut);font-size:12px}
  .prod th a{color:inherit} .prod th a:hover,.prod th a.on{color:var(--acc)}
  .prod .neg{color:var(--bad)}
  @media (max-width:640px){.pf input[type=search]{flex-basis:100%}.pf select{flex:1 1 calc(50% - 4px);max-width:none;min-width:0}}
</style>`;

const FILTER_JS = `<script>(function(){var f=document.getElementById('prod-filter');if(f)f.addEventListener('change',function(e){if(e.target.tagName==='SELECT')f.requestSubmit()})})();</script>`;

export function renderStoreProducts(d: BusinessDetail, pg: StoreProductsPage): string {
  const id = String(d.business.id);
  const f = pg.filter;
  const url = (o: Partial<ProductQuery> & { page?: number } = {}) => {
    const x = { ...f, ...o };
    return esc(
      bizUrl(id, {
        tab: 'products', q: x.q, category: x.category, stock: x.stock, flag: x.flag,
        sort: x.sort === 'diubah' ? '' : x.sort, deleted: x.deleted ? 1 : undefined, page: o.page,
      }),
    );
  };
  const clear = { q: '', category: '', stock: '', flag: '' } as const;
  const filtered = Boolean(f.q || f.category || f.stock || f.flag);

  const options = (map: Record<string, string>, cur: string) =>
    Object.entries(map).map(([k, v]) => `<option value="${esc(k)}"${k === cur ? ' selected' : ''}>${esc(v)}</option>`).join('');
  const categories = Object.fromEntries(pg.categories.map((c) => [c.id, `${c.name} (${helpers.fmtNum(c.n)})`]));
  if (f.category && !categories[f.category]) categories[f.category] = f.category === NO_CATEGORY ? 'Tanpa kategori' : 'Kategori tidak ditemukan';

  // Pintasan masalah stok/harga; yang nol tak ditampilkan kecuali sedang dipakai.
  const chip = (label: string, key: string, on: boolean, o: Partial<ProductQuery>) =>
    on || (pg.stats[key] ?? 0) > 0 ? `<a class="chip ${on ? 'on' : ''}" href="${url(on ? { stock: '', flag: '' } : { ...clear, ...o })}">${esc(label)} <span class="c">${helpers.fmtNum(pg.stats[key] ?? 0)}</span></a>` : '';
  const chips = [
    `<a class="chip ${filtered ? '' : 'on'}" href="${url(clear)}">Semua <span class="c">${helpers.fmtNum(pg.stats.semua ?? 0)}</span></a>`,
    chip(STOCK_FILTERS.habis, 'habis', f.stock === 'habis', { stock: 'habis' }),
    chip(STOCK_FILTERS.menipis, 'menipis', f.stock === 'menipis', { stock: 'menipis' }),
    ...(['kedaluwarsa', 'segera', 'tanpa_harga', 'rugi'] as const).map((k) => chip(FLAG_FILTERS[k], k, f.flag === k, { flag: k })),
  ].join('');

  /** Judul kolom yang bisa diklik untuk mengurutkan; klik lagi membalik arah. */
  const th = (label: string, first: ProductSort, second: ProductSort | null, cls = '') => {
    const on = f.sort === first || f.sort === second;
    const arrow = on ? (f.sort.endsWith('_desc') || f.sort === 'diubah' ? ' ↓' : ' ↑') : '';
    return `<th class="${cls}"><a class="${on ? 'on' : ''}" href="${url({ sort: f.sort === first && second ? second : first })}" title="Urutkan">${esc(label)}${arrow}</a></th>`;
  };

  const row = (p: ProductItem) => {
    const stock =
      p.stockState === 'habis' ? ' <span class="pill bad">Habis</span>' : p.stockState === 'menipis' ? ' <span class="pill warn">Menipis</span>' : '';
    const exp =
      p.expiryDate == null
        ? dash
        : `${esc(helpers.fmtDate(p.expiryDate))}${p.expiryDate < pg.now ? ' <span class="pill bad">Lewat</span>' : p.expiryDate <= pg.soon ? ' <span class="pill warn">Segera</span>' : ''}`;
    return `<tr>
  <td class="nm"><b>${esc(p.name ?? '—')}</b>${p.isActive ? '' : ' <span class="pill">Nonaktif</span>'}${p.variants ? ` <span class="pill">${p.variants} varian</span>` : ''}<small>${p.barcode ? esc(p.barcode) : 'Tanpa barcode'}</small></td>
  <td>${p.category ? esc(p.category) : dash}</td>
  <td class="num">${helpers.fmtNum(p.stock)}${p.unit ? ` <span class="mut">${esc(p.unit)}</span>` : ''}${stock}</td>
  <td class="num mut">${p.minStock == null ? '—' : helpers.fmtNum(p.minStock)}</td>
  <td class="num">${range(p.costMin, p.costMax)}</td>
  <td class="num">${p.needsPrice || p.priceMax <= 0 ? '<span class="pill warn">Belum ada harga</span>' : range(p.priceMin, p.priceMax)}</td>
  <td class="num ${p.profit != null && p.profit < 0 ? 'neg' : ''}">${p.profit == null ? dash : rp(p.profit)}</td>
  <td>${exp}</td>
  <td class="mut" title="${esc(helpers.fmtDateTime(p.deletedAt ?? p.updatedAt))}">${esc(helpers.fmtDate(p.deletedAt ?? p.updatedAt))}</td></tr>`;
  };

  const main = `${CSS}<div class="h2row"><h2>Produk${f.deleted ? ' — dihapus' : ''}</h2>${
    f.deleted ? `<a class="btn-link" href="${url({ ...clear, deleted: false })}">← Data aktif</a>` : `<a class="btn-link" href="${url({ ...clear, deleted: true })}">🗑 Lihat yang dihapus</a>`
  }</div>
<form class="pf" id="prod-filter" method="get" action="/dashboard/businesses/${esc(id)}">
  <input type="hidden" name="tab" value="products">${f.deleted ? '<input type="hidden" name="deleted" value="1">' : ''}
  <input type="search" name="q" value="${esc(f.q)}" placeholder="Cari nama, barcode, atau varian…" aria-label="Cari produk">
  <select name="category" aria-label="Kategori" class="${f.category ? 'on' : ''}"><option value="">Semua kategori</option>${options(categories, f.category)}</select>
  <select name="stock" aria-label="Stok" class="${f.stock ? 'on' : ''}"><option value="">Semua stok</option>${options(STOCK_FILTERS, f.stock)}</select>
  <select name="flag" aria-label="Kondisi lain" class="${f.flag ? 'on' : ''}"><option value="">Semua kondisi</option>${options(FLAG_FILTERS, f.flag)}</select>
  <select name="sort" aria-label="Urutkan">${options(PRODUCT_SORTS, f.sort)}</select>
  <button class="btn primary" type="submit">Cari</button>
</form>
<div class="chips" style="margin-bottom:12px">${chips}</div>
${filtered ? `<div class="active-filters">${helpers.fmtNum(pg.total)} produk cocok <a href="${url(clear)}">Hapus saringan</a></div>` : ''}
<div class="tablewrap prod">${
    pg.items.length
      ? `<table><thead><tr>${th('Produk', 'nama', 'nama_desc')}<th>Kategori</th>${th('Stok', 'stok', 'stok_desc', 'num')}<th class="num">Stok min</th>${th('Modal', 'modal', 'modal_desc', 'num')}${th('Harga jual', 'jual', 'jual_desc', 'num')}${th('Laba/unit', 'laba_desc', 'laba', 'num')}${th('Kedaluwarsa', 'kedaluwarsa', null)}${f.deleted ? '<th>Dihapus</th>' : th('Diubah', 'diubah', null)}</tr></thead><tbody>${pg.items.map(row).join('')}</tbody></table>`
      : `<div class="empty">${filtered ? 'Tidak ada produk yang cocok. Coba kata lain atau hapus saringan.' : f.deleted ? 'Tidak ada produk terhapus.' : 'Belum ada produk.'}</div>`
  }</div>
${pagerHtml(pg.page, pg.pages, pg.total, (p) => url({ page: p }))}`;
  return renderBusinessShell(d, 'products', main, `Produk · ${String(d.business.name ?? 'Toko')}`, FILTER_JS);
}

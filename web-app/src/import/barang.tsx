import { A } from '@solidjs/router';
import { Show } from 'solid-js';
import { importProducts } from '../manage/repo';
import { num, rp } from '../pos/calc';
import { can } from '../state';
import { ImportDialog, type ImportKind } from './dialog';
import { buildPlan, existingFrom, FIELDS, type Existing, type Field, type ImportItem } from './plan';
import templateUrl from './template-impor-barang.xlsx?url&no-inline';

const noStock = (items: ImportItem[]) => items.filter((i) => !i.stock).length;

/** Produk → Impor. */
export default function ImportBarang(props: { onClose: () => void }) {
  const withCost = can('viewCostProfit');
  const kind: ImportKind<Field, ImportItem, Existing> = {
    noun: 'barang',
    place: 'toko',
    template: { url: templateUrl, file: 'Template Impor Barang Sirko.xlsx' },
    fields: FIELDS,
    hidden: withCost ? [] : ['cost'],
    empty: { names: new Map(), barcodes: new Map() },
    existing: async (d) => existingFrom(await d.t('products').toArray(), await d.t('product_variants').toArray()),
    plan: (rows, layout, ex) => buildPlan(rows, layout, ex, { withCost }),
    save: importProducts,
    detail: (i) => [i.category, i.barcode, withCost && i.costPrice ? `modal ${rp(i.costPrice)}` : ''].filter(Boolean).join(' · '),
    side: (i) => <><b>{i.sellingPrice ? rp(i.sellingPrice) : '—'}</b><span class="small mut">Stok {num(i.stock)}{i.unit ? ` ${i.unit}` : ''}</span></>,
    notice: (ready) => {
      const n = noStock(ready);
      return n ? `${n === ready.length ? 'Semua' : num(n)} barang stoknya 0, jadi belum bisa dijual di Kasir. Stok bisa diisi setelah impor.` : '';
    },
    after: (saved) => <Show when={noStock(saved)}>{(n) => <><span class="small">{num(n())} barang stoknya masih 0. Isi lewat Stok Opname supaya bisa dijual.</span><A class="btn" href="/pembelian/opname">Buka Stok Opname</A></>}</Show>,
  };
  return <ImportDialog kind={kind} onClose={props.onClose} />;
}

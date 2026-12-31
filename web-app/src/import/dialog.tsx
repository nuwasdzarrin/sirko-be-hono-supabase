import { batch, createMemo, createSignal, For, Show } from 'solid-js';
import { A } from '@solidjs/router';
import { createLive } from '../lib/live';
import { importProducts } from '../manage/repo';
import { Modal } from '../pages/ui';
import { num, rp } from '../pos/calc';
import { PosError } from '../pos/repo';
import { can, db, syncNow } from '../state';
import { Icon } from '../ui/icon';
import { bestSheet, buildPlan, colLetter, detectLayout, existingFrom, FIELDS, MAX_ROWS, type Existing, type Field, type Layout, type Status } from './plan';
import { MAX_FILE, readTable, SheetError, type Sheet } from './sheet';
import templateUrl from './template-impor-barang.xlsx?url&no-inline';

const SHOWN = 200;
type Tab = Status | 'warn';

/** Impor barang dari Excel/CSV: pilih file → cocokkan kolom → periksa → simpan. Bekerja tanpa internet. */
export default function ImportDialog(props: { onClose: () => void }) {
  let input!: HTMLInputElement;
  const [file, setFile] = createSignal('');
  const [sheets, setSheets] = createSignal<Sheet[]>([]);
  const [at, setAt] = createSignal(0);
  const [layout, setLayout] = createSignal<Layout | null>(null);
  const [tab, setTab] = createSignal<Tab>('ready');
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [over, setOver] = createSignal(false);
  const [done, setDone] = createSignal<{ created: number; skipped: number; noStock: number } | null>(null);
  const withCost = can('viewCostProfit');
  const fields = FIELDS.filter((f) => f.key !== 'cost' || withCost);

  const existing = createLive(db, async (d) => existingFrom(await d.t('products').toArray(), await d.t('product_variants').toArray()), { names: new Map(), barcodes: new Map() } as Existing);
  const rows = () => sheets()[at()]?.rows ?? [];
  const plan = createMemo(() => (layout() && !done() ? buildPlan(rows(), layout()!, existing(), { withCost }) : []));
  const of = (t: Tab) => plan().filter((r) => (t === 'warn' ? r.warnings.length > 0 : r.status === t));
  const ready = createMemo(() => of('ready'));
  const noStock = () => ready().filter((r) => !r.item.stock).length;
  const TABS: Array<[Tab, string]> = [['ready', 'Siap diimpor'], ['warn', 'Perlu dicek'], ['exists', 'Dilewati'], ['error', 'Bermasalah']];

  // Lembar & susunan kolomnya harus berganti bersamaan (tampilan membaca keduanya).
  const openSheet = (i: number, list = sheets()) => batch(() => {
    setSheets(list);
    setAt(i);
    setLayout(detectLayout(list[i]!.rows));
    setTab('ready');
    setDone(null);
  });
  const load = async (f: File | undefined) => {
    if (!f) return;
    setError('');
    setBusy(true);
    try {
      if (f.size > MAX_FILE) throw new SheetError('File terlalu besar (maksimal 5 MB). Hapus gambar di dalamnya atau bagi menjadi beberapa file.');
      const s = readTable(f.name, new Uint8Array(await f.arrayBuffer()));
      setFile(f.name);
      openSheet(bestSheet(s), s);
    } catch (e) {
      setError(e instanceof SheetError ? e.message : 'File ini tidak bisa dibaca. Coba simpan ulang sebagai .xlsx.');
    } finally {
      setBusy(false);
    }
  };
  const map = (f: Field, col: number | null) => {
    const l = layout()!;
    const mapping = { ...l.mapping, [f]: col };
    // Satu kolom hanya untuk satu isian.
    if (col !== null) for (const k of FIELDS) if (k.key !== f && mapping[k.key] === col) mapping[k.key] = null;
    setLayout({ ...l, mapping });
  };
  const columns = createMemo(() => {
    const width = Math.max(0, ...rows().slice(0, 200).map((r) => r.length));
    const head = rows()[layout()?.header ?? -1] ?? [];
    return Array.from({ length: width }, (_, i) => ({ i, label: head[i] != null ? `${colLetter(i)}: ${head[i]}` : `Kolom ${colLetter(i)}` }));
  });
  const save = async () => {
    setBusy(true);
    setError('');
    try {
      const n = noStock();
      const r = await importProducts(db()!, ready().map((x) => x.item));
      setDone({ ...r, noStock: Math.min(n, r.created) });
      void syncNow();
    } catch (e) {
      setError(e instanceof PosError ? e.message : `Gagal menyimpan: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };
  const again = () => batch(() => { setSheets([]); setLayout(null); setDone(null); setError(''); });

  return (
    <Modal title="Impor barang" onClose={props.onClose} wide>
      <input ref={input} type="file" hidden accept=".xlsx,.csv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" onChange={(e) => { const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''; void load(f); }} />
      <Show when={error()}><div class="alert err" role="alert">{error()}</div></Show>

      <Show when={!sheets().length}>
        <p>Masukkan banyak barang sekaligus dari file Excel atau CSV.</p>
        <button
          type="button" class="imp-drop" classList={{ over: over() }} disabled={busy()} onClick={() => input.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); void load(e.dataTransfer?.files[0]); }}
        >
          <Icon name="uploadFile" size={40} />
          <b>{busy() ? 'Membaca file…' : 'Pilih file'}</b>
          <span class="small mut">.xlsx atau .csv, maksimal 5 MB</span>
        </button>
        <a class="btn block" href={templateUrl} download="Template Impor Barang Sirko.xlsx"><Icon name="download" size={18} />Unduh template Excel</a>
        <p class="small mut">Sudah punya daftar sendiri? Langsung pilih filenya, tidak harus memakai template. Barang yang sudah ada di toko tidak akan diubah.</p>
      </Show>

      <Show when={sheets().length && !done()}>
        <div class="imp-file"><Icon name="tableView" /><b>{file()}</b><button class="btn text sm" disabled={busy()} onClick={() => input.click()}>Ganti file</button></div>
        <Show when={sheets().length > 1}>
          <div class="field"><label for="impsheet">Lembar</label>
            <select id="impsheet" value={at()} onChange={(e) => openSheet(Number(e.currentTarget.value))}><For each={sheets()}>{(s, i) => <option value={i()}>{s.name}</option>}</For></select>
          </div>
        </Show>
        <details class="imp-map" open={layout()!.header < 0}>
          <summary>Kolom yang dibaca</summary>
          <div class="form-grid">
            <For each={fields}>
              {(f) => (
                <div class="field"><label for={`imp-${f.key}`}>{f.label}</label>
                  <select id={`imp-${f.key}`} onChange={(e) => map(f.key, e.currentTarget.value === '' ? null : Number(e.currentTarget.value))}>
                    <option value="" selected={layout()!.mapping[f.key] === null}>Tidak ada</option>
                    <For each={columns()}>{(c) => <option value={c.i} selected={layout()!.mapping[f.key] === c.i}>{c.label}</option>}</For>
                  </select>
                </div>
              )}
            </For>
          </div>
        </details>
        <Show when={layout()!.mapping.name !== null} fallback={<div class="alert warn">Kolom nama barang belum dikenali. Pilih dulu kolomnya di atas.</div>}>
          <div class="chips imp-tabs" role="tablist">
            <For each={TABS}>{([k, label]) => <Show when={k === 'ready' || of(k).length}><button class={`chip ${tab() === k ? 'on' : ''}`} role="tab" aria-selected={tab() === k} onClick={() => setTab(k)}>{label} <b>{num(of(k).length)}</b></button></Show>}</For>
          </div>
          <ul class="imp-list">
            <For each={of(tab()).slice(0, SHOWN)} fallback={<li class="mut">Tidak ada barang di bagian ini.</li>}>
              {(r) => (
                <li>
                  <span class="imp-line" title={`Baris ${r.line} di file`}>{r.line}</span>
                  <span class="imp-main">
                    <b>{r.item.name || '(tanpa nama)'}</b>
                    <span class="small mut">{[r.item.category, r.item.barcode, withCost && r.item.costPrice ? `modal ${rp(r.item.costPrice)}` : ''].filter(Boolean).join(' · ')}</span>
                    <Show when={r.reason}><span class={`small ${r.status === 'error' ? 'bad-t' : 'mut'}`}>{r.reason}</span></Show>
                    <For each={r.warnings}>{(w) => <span class="small imp-warn">{w}</span>}</For>
                  </span>
                  <Show when={r.status !== 'error'}><span class="imp-num"><b>{r.item.sellingPrice ? rp(r.item.sellingPrice) : '—'}</b><span class="small mut">Stok {num(r.item.stock)}{r.item.unit ? ` ${r.item.unit}` : ''}</span></span></Show>
                </li>
              )}
            </For>
          </ul>
          <Show when={of(tab()).length > SHOWN}><p class="small mut">Menampilkan {SHOWN} dari {num(of(tab()).length)} barang.{tab() === 'ready' ? ' Semuanya tetap diimpor.' : ''}</p></Show>
          <Show when={ready().length && noStock()}><div class="alert warn">{noStock() === ready().length ? 'Semua' : num(noStock())} barang stoknya 0, jadi belum bisa dijual di Kasir. Stok bisa diisi setelah impor.</div></Show>
          <Show when={ready().length > MAX_ROWS}><div class="alert err">Maksimal {num(MAX_ROWS)} barang sekali impor. Bagi menjadi beberapa file.</div></Show>
          <div class="imp-foot"><button class="btn primary block big" disabled={busy() || !ready().length || ready().length > MAX_ROWS} onClick={() => void save()}>{busy() ? 'Menyimpan…' : ready().length ? `Impor ${num(ready().length)} barang` : 'Tidak ada barang baru'}</button></div>
        </Show>
      </Show>

      <Show when={done()}>
        {(d) => (
          <div class="m-empty">
            <Icon name="checkCircle" size={56} />
            <b>{num(d().created)} barang berhasil diimpor</b>
            <Show when={d().skipped}><span class="small">{num(d().skipped)} dilewati karena sudah ada.</span></Show>
            <Show when={d().noStock}><span class="small">{num(d().noStock)} barang stoknya masih 0. Isi lewat Stok Opname supaya bisa dijual.</span><A class="btn" href="/pembelian/opname">Buka Stok Opname</A></Show>
            <div class="row-btns"><button class="btn" onClick={again}>Impor file lain</button><button class="btn primary" onClick={() => props.onClose()}>Selesai</button></div>
          </div>
        )}
      </Show>
    </Modal>
  );
}

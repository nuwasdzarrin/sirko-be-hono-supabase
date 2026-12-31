import { batch, createMemo, createSignal, For, Show, type JSX } from 'solid-js';
import type { StoreDb } from '../db/db';
import { createLive } from '../lib/live';
import { Modal } from '../pages/ui';
import { num } from '../pos/calc';
import { PosError } from '../pos/repo';
import { db, syncNow } from '../state';
import { Icon } from '../ui/icon';
import { colLetter, detect, MAX_ROWS, type FieldDef, type Layout, type PlanRow, type Status } from './common';
import { MAX_FILE, readTable, SheetError, type Cell, type Sheet } from './sheet';

const SHOWN = 200;
type Tab = Status | 'warn';

/** Yang membedakan satu impor dengan lainnya; alur & tampilannya sama. */
export interface ImportKind<F extends string, I extends { name: string }, X> {
  /** Kata bendanya: "barang", "pelanggan". */
  noun: string;
  /** Tempat datanya tersimpan: "toko", "daftar pelanggan". */
  place: string;
  template: { url: string; file: string };
  /** Semua isian yang dikenali; `hidden` tidak ditampilkan (mis. modal tanpa izin). */
  fields: Array<FieldDef<F>>;
  hidden?: F[];
  empty: X;
  existing: (d: StoreDb) => Promise<X>;
  plan: (rows: Cell[][], layout: Layout<F>, existing: X) => PlanRow<I>[];
  save: (d: StoreDb, items: I[]) => Promise<{ created: number; skipped: number }>;
  detail: (i: I) => string;
  side: (i: I) => JSX.Element;
  /** Pemberitahuan sebelum menyimpan. */
  notice?: (ready: I[], rows: Cell[][], layout: Layout<F>) => string;
  /** Langkah lanjutan setelah berhasil. */
  after?: (saved: I[]) => JSX.Element;
}

/** Impor dari Excel/CSV: pilih file → cocokkan kolom → periksa → simpan. Bekerja tanpa internet. */
export function ImportDialog<F extends string, I extends { name: string }, X>(props: { kind: ImportKind<F, I, X>; onClose: () => void }) {
  const k = props.kind;
  const Noun = k.noun.charAt(0).toUpperCase() + k.noun.slice(1);
  let input!: HTMLInputElement;
  const [file, setFile] = createSignal('');
  const [sheets, setSheets] = createSignal<Sheet[]>([]);
  const [at, setAt] = createSignal(0);
  const [layout, setLayout] = createSignal<Layout<F> | null>(null);
  const [tab, setTab] = createSignal<Tab>('ready');
  const [error, setError] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const [over, setOver] = createSignal(false);
  const [done, setDone] = createSignal<{ created: number; skipped: number; items: I[] } | null>(null);
  const fields = k.fields.filter((f) => !k.hidden?.includes(f.key));

  const existing = createLive(db, k.existing, k.empty);
  const rows = () => sheets()[at()]?.rows ?? [];
  const plan = createMemo(() => (layout() && !done() ? k.plan(rows(), layout()!, existing() as X) : []));
  const of = (t: Tab) => plan().filter((r) => (t === 'warn' ? r.warnings.length > 0 : r.status === t));
  const ready = createMemo(() => of('ready'));
  const notice = createMemo(() => (ready().length && layout() ? k.notice?.(ready().map((r) => r.item), rows(), layout()!) ?? '' : ''));
  const TABS: Array<[Tab, string]> = [['ready', 'Siap diimpor'], ['warn', 'Perlu dicek'], ['exists', 'Dilewati'], ['error', 'Bermasalah']];

  // Lembar & susunan kolomnya harus berganti bersamaan (tampilan membaca keduanya).
  const openSheet = (i: number, list = sheets()) => batch(() => {
    setSheets(list);
    setAt(i);
    setLayout(detect(list[i]!.rows, k.fields));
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
      openSheet(Math.max(0, s.findIndex((x) => detect(x.rows, k.fields).header >= 0)), s); // buka lembar yang judul kolomnya dikenali
    } catch (e) {
      setError(e instanceof SheetError ? e.message : 'File ini tidak bisa dibaca. Coba simpan ulang sebagai .xlsx.');
    } finally {
      setBusy(false);
    }
  };
  const map = (f: F, col: number | null) => {
    const l = layout()!;
    const mapping: Record<F, number | null> = { ...l.mapping };
    mapping[f] = col;
    // Satu kolom hanya untuk satu isian.
    if (col !== null) for (const x of k.fields) if (x.key !== f && mapping[x.key] === col) mapping[x.key] = null;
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
      const items = ready().map((x) => x.item);
      setDone({ ...(await k.save(db()!, items)), items });
      void syncNow();
    } catch (e) {
      setError(e instanceof PosError ? e.message : `Gagal menyimpan: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };
  const again = () => batch(() => { setSheets([]); setLayout(null); setDone(null); setError(''); });

  return (
    <Modal title={`Impor ${k.noun}`} onClose={props.onClose} wide>
      <input ref={input} type="file" hidden accept=".xlsx,.csv,.txt,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,text/csv" onChange={(e) => { const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''; void load(f); }} />
      <Show when={error()}><div class="alert err" role="alert">{error()}</div></Show>

      <Show when={!sheets().length}>
        <p>Masukkan banyak {k.noun} sekaligus dari file Excel atau CSV.</p>
        <button
          type="button" class="imp-drop" classList={{ over: over() }} disabled={busy()} onClick={() => input.click()}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)}
          onDrop={(e) => { e.preventDefault(); setOver(false); void load(e.dataTransfer?.files[0]); }}
        >
          <Icon name="uploadFile" size={40} />
          <b>{busy() ? 'Membaca file…' : 'Pilih file'}</b>
          <span class="small mut">.xlsx atau .csv, maksimal 5 MB</span>
        </button>
        <a class="btn block" href={k.template.url} download={k.template.file}><Icon name="download" size={18} />Unduh template Excel</a>
        <p class="small mut">Sudah punya daftar sendiri? Langsung pilih filenya, tidak harus memakai template. {Noun} yang sudah ada di {k.place} tidak akan diubah.</p>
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
        <Show when={layout()!.mapping['name' as F] !== null} fallback={<div class="alert warn">Kolom nama {k.noun} belum dikenali. Pilih dulu kolomnya di atas.</div>}>
          <div class="chips imp-tabs" role="tablist">
            <For each={TABS}>{([t, label]) => <Show when={t === 'ready' || of(t).length}><button class={`chip ${tab() === t ? 'on' : ''}`} role="tab" aria-selected={tab() === t} onClick={() => setTab(t)}>{label} <b>{num(of(t).length)}</b></button></Show>}</For>
          </div>
          <ul class="imp-list">
            <For each={of(tab()).slice(0, SHOWN)} fallback={<li class="mut">Tidak ada {k.noun} di bagian ini.</li>}>
              {(r) => (
                <li>
                  <span class="imp-line" title={`Baris ${r.line} di file`}>{r.line}</span>
                  <span class="imp-main">
                    <b>{r.item.name || '(tanpa nama)'}</b>
                    <span class="small mut">{k.detail(r.item)}</span>
                    <Show when={r.reason}><span class={`small ${r.status === 'error' ? 'bad-t' : 'mut'}`}>{r.reason}</span></Show>
                    <For each={r.warnings}>{(w) => <span class="small imp-warn">{w}</span>}</For>
                  </span>
                  <Show when={r.status !== 'error'}><span class="imp-num">{k.side(r.item)}</span></Show>
                </li>
              )}
            </For>
          </ul>
          <Show when={of(tab()).length > SHOWN}><p class="small mut">Menampilkan {SHOWN} dari {num(of(tab()).length)} {k.noun}.{tab() === 'ready' ? ' Semuanya tetap diimpor.' : ''}</p></Show>
          <Show when={notice()}><div class="alert warn">{notice()}</div></Show>
          <Show when={ready().length > MAX_ROWS}><div class="alert err">Maksimal {num(MAX_ROWS)} {k.noun} sekali impor. Bagi menjadi beberapa file.</div></Show>
          <div class="imp-foot"><button class="btn primary block big" disabled={busy() || !ready().length || ready().length > MAX_ROWS} onClick={() => void save()}>{busy() ? 'Menyimpan…' : ready().length ? `Impor ${num(ready().length)} ${k.noun}` : `Tidak ada ${k.noun} baru`}</button></div>
        </Show>
      </Show>

      <Show when={done()}>
        {(d) => (
          <div class="m-empty">
            <Icon name="checkCircle" size={56} />
            <b>{num(d().created)} {k.noun} berhasil diimpor</b>
            <Show when={d().skipped}><span class="small">{num(d().skipped)} dilewati karena sudah ada.</span></Show>
            {d().created ? k.after?.(d().items) : null}
            <div class="row-btns"><button class="btn" onClick={again}>Impor file lain</button><button class="btn primary" onClick={() => props.onClose()}>Selesai</button></div>
          </div>
        )}
      </Show>
    </Modal>
  );
}

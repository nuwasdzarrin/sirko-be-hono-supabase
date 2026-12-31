import { strFromU8, unzipSync } from 'fflate';

/**
 * Baca file tabel (.xlsx / .csv) di browser → baris sel mentah. Tidak ada yang diunggah ke server.
 * Hanya nilai sel yang diambil (hasil rumus = nilai tersimpan); format, gambar & makro diabaikan.
 */
export type Cell = string | number | null;
export interface Sheet { name: string; rows: Cell[][] }

/** Galat yang pesannya aman ditampilkan ke pengguna. */
export class SheetError extends Error {}

export const MAX_FILE = 5 * 1024 * 1024;
const MAX_UNZIPPED = 60 * 1024 * 1024; // file zip kecil yang mengembang sangat besar → tolak
const MAX_COLS = 60;

const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
const unesc = (s: string) => s.replace(/&(?:#x([0-9a-f]+)|#(\d+)|(\w+));/gi, (m, h, d, n) => {
  if (n) return ENT[n] ?? m;
  const c = parseInt(h ?? d, h ? 16 : 10);
  return c <= 0x10ffff ? String.fromCodePoint(c) : m;
});
/** Awalan namespace (`<x:row>`) dipakai sebagian aplikasi ekspor. */
const tag = (n: string) => new RegExp(`<(?:\\w+:)?${n}(\\s[^>]*?)?(?:/>|>([\\s\\S]*?)</(?:\\w+:)?${n}>)`, 'g');
const attr = (s: string | undefined, n: string) => {
  const m = new RegExp(`(?:^|\\s)(?:\\w+:)?${n}\\s*=\\s*(?:"([^"]*)"|'([^']*)')`).exec(s ?? '');
  return m ? unesc(m[1] ?? m[2] ?? '') : undefined;
};
/** Gabungan semua <t> (teks kaya terpecah beberapa bagian); panduan fonetik dibuang. */
const texts = (xml: string) => [...xml.replace(tag('rPh'), '').matchAll(tag('t'))].map((m) => unesc(m[2] ?? '')).join('');
const colOf = (ref: string) => [...ref.replace(/\d+$/, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1;

function readSheet(xml: string, shared: string[]): Cell[][] {
  const rows: Cell[][] = [];
  for (const r of xml.matchAll(tag('row'))) {
    const row: Cell[] = [];
    let next = 0;
    for (const c of (r[2] ?? '').matchAll(tag('c'))) {
      const ref = attr(c[1], 'r');
      const col = ref ? colOf(ref) : next;
      next = col + 1;
      if (col < 0 || col >= MAX_COLS) continue;
      const type = attr(c[1], 't');
      const body = c[2] ?? '';
      const v = tag('v').exec(body)?.[2];
      let val: Cell = null;
      if (type === 'inlineStr') val = texts(body);
      else if (v === undefined) val = null;
      else if (type === 's') val = shared[Number(v)] ?? null;
      else if (type === 'str' || type === 'e' || type === 'd') val = unesc(v);
      else if (type === 'b') val = v === '1' ? 'YA' : 'TIDAK';
      else val = v.trim() !== '' && Number.isFinite(Number(v)) ? Number(v) : unesc(v);
      row[col] = typeof val === 'string' && !val.trim() ? null : val;
    }
    const at = Number(attr(r[1], 'r'));
    // Nomor baris asli dipertahankan (ditampilkan ke pengguna); nomor ngawur diabaikan.
    if (at > rows.length + 1 && at < 20_000) while (rows.length < at - 1) rows.push([]);
    rows.push(Array.from(row, (x) => x ?? null));
  }
  return rows;
}

function readXlsx(bytes: Uint8Array): Sheet[] {
  let total = 0;
  let files: Record<string, Uint8Array>;
  try {
    files = unzipSync(bytes, {
      filter: (f) => {
        if (!/^\/?xl\/(workbook\.xml|sharedStrings\.xml|_rels\/workbook\.xml\.rels|worksheets\/[^/]+\.xml)$/i.test(f.name)) return false;
        total += f.originalSize;
        if (total > MAX_UNZIPPED) throw new SheetError('Isi file terlalu besar. Bagi menjadi beberapa file.');
        return true;
      },
    });
  } catch (e) {
    if (e instanceof SheetError) throw e;
    throw new SheetError('File Excel ini rusak atau tidak bisa dibaca. Coba simpan ulang sebagai .xlsx.');
  }
  const get = (p: string) => {
    const k = Object.keys(files).find((f) => f.replace(/^\//, '').toLowerCase() === p.toLowerCase());
    return k ? strFromU8(files[k]!) : '';
  };
  const wb = get('xl/workbook.xml');
  if (!wb) throw new SheetError('Ini bukan file Excel .xlsx. Buka filenya, lalu simpan sebagai .xlsx.');
  const shared = [...get('xl/sharedStrings.xml').matchAll(tag('si'))].map((m) => texts(m[2] ?? ''));
  const rels = new Map([...get('xl/_rels/workbook.xml.rels').matchAll(tag('Relationship'))].map((m) => [attr(m[1], 'Id'), attr(m[1], 'Target') ?? '']));
  return [...wb.matchAll(tag('sheet'))]
    .filter((m) => !/hidden/i.test(attr(m[1], 'state') ?? ''))
    .map((m) => {
      const target = (rels.get(attr(m[1], 'id')) ?? '').replace(/^\/?(xl\/)?/, 'xl/');
      return { name: attr(m[1], 'name') ?? 'Lembar', rows: readSheet(get(target), shared) };
    });
}

/** CSV: pemisah (; , atau tab) ditebak dari baris-baris awal; kutip ganda & baris baru dalam sel didukung. */
export function readCsv(text: string): Cell[][] {
  const s = text.replace(/^\uFEFF/, '');
  const head = s.split(/\r?\n/, 10).join('\n').replace(/"[^"]*"/g, '');
  const sep = [';', '\t', ','].map((c) => [c, head.split(c).length] as const).sort((a, b) => b[1] - a[1])[0]![0];
  const rows: Cell[][] = [];
  let row: Cell[] = [];
  let cur = '';
  let quoted = false;
  const cell = () => { row.push(cur.trim() ? cur.trim() : null); cur = ''; };
  const line = () => { cell(); rows.push(row.slice(0, MAX_COLS)); row = []; };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]!;
    if (quoted) {
      if (ch !== '"') cur += ch;
      else if (s[i + 1] === '"') { cur += '"'; i++; } else quoted = false;
    } else if (ch === '"' && !cur.trim()) { quoted = true; cur = ''; } else if (ch === sep) cell();
    else if (ch === '\n') line();
    else if (ch !== '\r') cur += ch;
  }
  if (cur || row.length) line();
  return rows;
}

export function readTable(name: string, bytes: Uint8Array): Sheet[] {
  if (bytes.length > MAX_FILE) throw new SheetError('File terlalu besar (maksimal 5 MB). Hapus gambar di dalamnya atau bagi menjadi beberapa file.');
  if (!bytes.length) throw new SheetError('File ini kosong.');
  let sheets: Sheet[];
  if (bytes[0] === 0x50 && bytes[1] === 0x4b) sheets = readXlsx(bytes);
  else if (bytes[0] === 0xd0 && bytes[1] === 0xcf) throw new SheetError('Ini format Excel lama (.xls) atau file berpassword. Buka filenya, lalu simpan sebagai .xlsx tanpa password.');
  else if (/\.(csv|txt|tsv)$/i.test(name)) {
    let text: string;
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(bytes); } catch { text = new TextDecoder('windows-1252').decode(bytes); }
    sheets = [{ name: 'CSV', rows: readCsv(text) }];
  } else throw new SheetError('Pilih file Excel (.xlsx) atau CSV.');
  sheets = sheets.filter((s) => s.rows.some((r) => r.some((c) => c !== null)));
  if (!sheets.length) throw new SheetError('File ini tidak berisi data.');
  return sheets;
}

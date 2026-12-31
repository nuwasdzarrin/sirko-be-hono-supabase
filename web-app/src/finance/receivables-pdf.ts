import { fmtDate, fmtWhen } from '../lib/format';
import { PAGE_H, PAGE_W, Pdf, type TextOpts } from '../lib/pdf';
import { num, rp } from '../pos/calc';
import type { Debtor } from './receivables';

export interface StoreHead { name: string; address: string | null; phone: string | null }

const L = 42;
const R = PAGE_W - 42;
const BOTTOM = PAGE_H - 62;
const SOFT = '#5f6784';
const RED = '#b3261e';
const PANEL = '#f3f5f9';

interface Col extends TextOpts { x: number; width: number; label: string }

function head(pdf: Pdf, store: StoreHead, title: string, now: number): number {
  pdf.text(store.name, L, 56, { size: 16, bold: true, width: 290 });
  let y = 72;
  for (const s of [store.address, store.phone]) if (s) { pdf.text(s, L, y, { size: 9, color: SOFT, width: 290 }); y += 13; }
  pdf.text(title, R - 215, 56, { size: 16, bold: true, width: 215, align: 'right' });
  pdf.text(`Per ${fmtWhen(now)}`, R - 215, 72, { size: 9, color: SOFT, width: 215, align: 'right' });
  pdf.line(L, R, 98, '#151a2d', 1);
  return 122;
}

const header = (pdf: Pdf, cols: Col[], y: number) => {
  pdf.rect(L, y, R - L, 22, PANEL);
  for (const c of cols) pdf.text(c.label, c.x, y + 14.5, { size: 9, bold: true, color: SOFT, width: c.width, align: c.align });
  return y + 22;
};

/** Pindah halaman bila `need` tak muat; judul kolom diulang. */
const room = (pdf: Pdf, cols: Col[], y: number, need: number) => {
  if (y + need <= BOTTOM) return y;
  pdf.addPage();
  return header(pdf, cols, 42);
};

function foot(pdf: Pdf, note: string) {
  const n = pdf.pageCount;
  for (let i = 0; i < n; i++) {
    pdf.text(note, L, PAGE_H - 34, { size: 8, color: SOFT, width: 400 }, i);
    pdf.text(`Halaman ${i + 1} dari ${n}`, R - 100, PAGE_H - 34, { size: 8, color: SOFT, width: 100, align: 'right' }, i);
  }
}

/** Rekap semua pelanggan yang masih berhutang. */
export function recapPdf(store: StoreHead, debtors: Debtor[], now: number): Uint8Array<ArrayBuffer> {
  const pdf = new Pdf(`Rekap piutang ${store.name}`);
  const total = debtors.reduce((s, d) => s + d.debt, 0);
  let y = head(pdf, store, 'Rekap Piutang', now);
  pdf.text('Total piutang', L, y, { size: 9, color: SOFT });
  pdf.text(rp(total), L, y + 20, { size: 17, bold: true, color: RED });
  pdf.text('Pelanggan berhutang', L + 220, y, { size: 9, color: SOFT });
  pdf.text(num(debtors.length), L + 220, y + 20, { size: 17, bold: true });
  const cols: Col[] = [
    { label: 'No', x: L + 6, width: 24 },
    { label: 'Pelanggan', x: L + 34, width: 176 },
    { label: 'No. HP', x: L + 218, width: 88 },
    { label: 'Nota', x: L + 308, width: 34, align: 'right' },
    { label: 'Nota tertua', x: L + 354, width: 66 },
    { label: 'Sisa hutang', x: R - 90, width: 84, align: 'right' },
  ];
  y = header(pdf, cols, y + 38);
  debtors.forEach((d, i) => {
    y = room(pdf, cols, y, 20);
    const cell = [String(i + 1), d.name, d.phone ?? '-', d.notes.length ? String(d.notes.length) : '-', d.notes[0] ? fmtDate(d.notes[0].datetime) : '-', rp(d.debt)];
    cols.forEach((c, k) => pdf.text(cell[k]!, c.x, y + 13.5, { size: 9.5, width: c.width, align: c.align, bold: k === 5 }));
    y += 20;
    pdf.line(L, R, y);
  });
  y = room(pdf, cols, y, 28);
  pdf.text('Total', L + 34, y + 18, { size: 11, bold: true });
  pdf.text(rp(total), R - 206, y + 18, { size: 11, bold: true, width: 200, align: 'right' });
  foot(pdf, 'Dibuat dengan Sirko');
  return pdf.output();
}

/** Tagihan satu pelanggan: nota yang belum lunas beserta sisanya. */
export function billPdf(store: StoreHead, d: Debtor, now: number): Uint8Array<ArrayBuffer> {
  const pdf = new Pdf(`Tagihan ${d.name}`);
  let y = head(pdf, store, 'Tagihan', now);
  pdf.text('Ditagihkan kepada', L, y, { size: 9, color: SOFT });
  pdf.text(d.name, L, y + 17, { size: 13, bold: true, width: 290 });
  let py = y + 32;
  for (const s of [d.phone, d.address]) if (s) { pdf.text(s, L, py, { size: 9.5, color: SOFT, width: 290 }); py += 13; }
  pdf.text('Sisa yang harus dibayar', R - 200, y, { size: 9, color: SOFT, width: 200, align: 'right' });
  pdf.text(rp(d.debt), R - 200, y + 21, { size: 18, bold: true, color: RED, width: 200, align: 'right' });
  const cols: Col[] = [
    { label: 'Tanggal', x: L + 6, width: 74 },
    { label: 'No. nota', x: L + 84, width: 166 },
    { label: 'Total nota', x: L + 254, width: 78, align: 'right' },
    { label: 'Sudah dibayar', x: L + 338, width: 78, align: 'right' },
    { label: 'Sisa', x: R - 88, width: 82, align: 'right' },
  ];
  y = header(pdf, cols, y + 68);
  const row = (cell: string[]) => cols.forEach((c, k) => pdf.text(cell[k]!, c.x, y + 14, { size: 9.5, width: c.width, align: c.align, bold: k === 4 }));
  for (const t of d.notes) {
    y = room(pdf, cols, y, 21);
    row([fmtDate(t.datetime), t.invoiceNo, rp(t.total), rp(t.paid), rp(t.outstanding)]);
    y += 21;
    for (const i of t.due) {
      y = room(pdf, cols, y, 15);
      const late = i.dueDate < now;
      pdf.text(`Cicilan ${rp(i.amount)}, jatuh tempo ${fmtDate(i.dueDate)}${late ? ' (lewat tempo)' : ''}`, L + 84, y + 8, { size: 8.5, color: late ? RED : SOFT, width: 330 });
      y += 15;
    }
    pdf.line(L, R, y);
  }
  if (d.unlinked !== 0) {
    y = room(pdf, cols, y, 21);
    pdf.text(d.unlinked > 0 ? 'Hutang lain (tanpa nota)' : 'Pembayaran lain (tanpa nota)', L + 6, y + 14, { size: 9.5, width: 330 });
    pdf.text(rp(d.unlinked), R - 88, y + 14, { size: 9.5, bold: true, width: 82, align: 'right' });
    y += 21;
    pdf.line(L, R, y);
  }
  y = room(pdf, cols, y, 60);
  pdf.text('Total sisa hutang', L + 6, y + 19, { size: 11, bold: true });
  pdf.text(rp(d.debt), R - 206, y + 19, { size: 11, bold: true, width: 200, align: 'right' });
  pdf.text('Pembayaran setelah tanggal di atas belum tercatat di tagihan ini. Terima kasih.', L + 6, y + 46, { size: 9, color: SOFT });
  foot(pdf, 'Dibuat dengan Sirko');
  return pdf.output();
}

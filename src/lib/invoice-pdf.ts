import PDFDocument from 'pdfkit';
import { fileURLToPath } from 'node:url';

/** Invoice Sirko (A4, satu halaman) — dipakai tombol unduh di Tagihan Sirko & tautan di email. */

export interface InvoiceData {
  number: string;
  paid: boolean;
  issuedAt: number;
  /** Batas bayar (belum lunas). */
  dueAt: number;
  paidAt: number | null;
  method: string;
  customer: { name: string | null; email: string | null; store: string | null };
  issuer: { name: string; site: string; phone: string | null };
  items: Array<{ title: string; note?: string; amount: number }>;
  total: number;
  /** Kotak "yang didapat" di bawah rincian. */
  benefit: { title: string; lines: string[] };
  payUrl: string | null;
}

const asset = (f: string) => fileURLToPath(new URL(`../assets/invoice/${f}`, import.meta.url));

const INK = '#151a2d';
const SOFT = '#5f6784';
const LINE = '#e2e6ef';
const PANEL = '#f5f7fb';
const GREEN = '#0b7a5b';
const GREEN_SOFT = '#e3f4ed';
const AMBER = '#8a5300';
const AMBER_SOFT = '#fff0d9';

const rp = (v: number) => `Rp${new Intl.NumberFormat('id-ID').format(v)}`;
const day = (ms: number) => new Date(ms).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
const when = (ms: number) =>
  `${day(ms)}, ${new Date(ms).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' })} WIB`;
/** Font hanya memuat huruf Latin; emoji & aksara lain dibuang supaya tidak jadi kotak kosong. */
const clean = (s: string) => s.normalize('NFC').replace(/[^\x20-\x7e\u00a0-\u00ff\u2013\u2014\u2018\u2019\u201c\u201d\u2022\u2026]/g, '').replace(/\s+/g, ' ').trim();

export function renderInvoicePdf(d: InvoiceData): Promise<Buffer> {
  const doc = new PDFDocument({
    size: 'A4',
    margin: 0,
    info: { Title: `Invoice ${d.number}`, Author: d.issuer.name, Subject: d.items[0]?.title ?? 'Invoice Sirko' },
  });
  const chunks: Buffer[] = [];
  const done = new Promise<Buffer>((resolve, reject) => {
    doc.on('data', (c: Buffer) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
  });
  doc.registerFont('r', asset('roboto-400.woff')).registerFont('m', asset('roboto-500.woff')).registerFont('b', asset('roboto-700.woff'));

  const W = doc.page.width;
  const H = doc.page.height;
  const L = 48;
  const R = W - 48;
  const CW = R - L;

  /** Satu baris teks; kepanjangan → dipotong "…". */
  const text = (s: string, x: number, y: number, o: { font?: 'r' | 'm' | 'b'; size?: number; color?: string; width?: number; align?: 'left' | 'right' | 'center' } = {}) => {
    const size = o.size ?? 10;
    doc.font(o.font ?? 'r').fontSize(size).fillColor(o.color ?? INK);
    doc.text(clean(s), x, y, { width: o.width ?? CW, align: o.align ?? 'left', height: size * 1.3, ellipsis: true, lineBreak: true });
  };
  const label = (s: string, x: number, y: number, width?: number, align?: 'left' | 'right') => text(s, x, y, { font: 'm', size: 9, color: SOFT, width, align });

  // ── Kepala ──
  doc.rect(0, 0, W, 8).fill(GREEN);
  doc.image(asset('logo.png'), L - 4, 38, { height: 42 });
  text('Invoice', L, 36, { font: 'b', size: 28, align: 'right' });
  text(d.number, L, 70, { font: 'm', size: 11, color: SOFT, align: 'right' });

  // ── Pihak & tanggal ──
  let y = 118;
  const party = (x: number, col: number, title: string, main: string, rest: Array<string | null>) => {
    label(title, x, y, col - 16);
    text(main, x, y + 15, { font: 'b', size: 11.5, width: col - 16 });
    rest.filter((s): s is string => !!s && !!clean(s)).forEach((s, i) => text(s, x, y + 32 + i * 14, { size: 9.5, color: SOFT, width: col - 16 }));
  };
  const c = d.customer;
  const main = [c.name, c.store, c.email].find((s) => s && clean(s)) ?? 'Pelanggan Sirko';
  party(L, 220, 'Ditagihkan kepada', main, [c.store !== main ? c.store : null, c.email !== main ? c.email : null]);
  party(L + 220, 172, 'Diterbitkan oleh', d.issuer.name, ['Sirko, aplikasi kasir warung', d.issuer.site, d.issuer.phone]);
  party(L + 392, CW - 376, 'Tanggal invoice', day(d.issuedAt), []);

  // ── Status ──
  y = 206;
  const [bg, fg] = d.paid ? [GREEN_SOFT, GREEN] : [AMBER_SOFT, AMBER];
  doc.roundedRect(L, y, CW, 64, 10).fill(bg);
  const icon = { x: L + 34, y: y + 32 };
  doc.circle(icon.x, icon.y, 14).fill(fg);
  doc.lineWidth(2.4).lineCap('round').lineJoin('round').strokeColor('#ffffff');
  if (d.paid) doc.moveTo(icon.x - 6, icon.y + 0.5).lineTo(icon.x - 1.5, icon.y + 5).lineTo(icon.x + 6.5, icon.y - 4.5).stroke();
  else doc.moveTo(icon.x, icon.y - 7).lineTo(icon.x, icon.y + 0.5).lineTo(icon.x + 5, icon.y + 4).stroke();
  text(d.paid ? 'Lunas' : 'Belum dibayar', L + 62, y + 15, { font: 'b', size: 14, color: fg, width: CW / 2 });
  text(d.paid && d.paidAt ? `Diterima ${when(d.paidAt)}` : `Bayar sebelum ${when(d.dueAt)}`, L + 62, y + 35, { size: 10, width: CW / 2 });
  text(rp(d.total), L, y + 20, { font: 'b', size: 20, color: fg, width: CW - 20, align: 'right' });

  // ── Rincian ──
  y = 300;
  label('Rincian', L, y);
  label('Jumlah', L, y, CW, 'right');
  y += 18;
  doc.lineWidth(1).strokeColor(INK).moveTo(L, y).lineTo(R, y).stroke();
  for (const it of d.items) {
    text(it.title, L, y + 13, { font: 'm', size: 11.5, width: CW - 130 });
    text(rp(it.amount), L, y + 13, { font: 'm', size: 11.5, align: 'right' });
    if (it.note) text(it.note, L, y + 30, { size: 9.5, color: SOFT, width: CW - 130 });
    y += it.note ? 56 : 40;
    doc.lineWidth(0.8).strokeColor(LINE).moveTo(L, y).lineTo(R, y).stroke();
  }
  y += 16;
  text(d.paid ? 'Total dibayar' : 'Total yang harus dibayar', L, y + 3, { font: 'm', size: 11, color: SOFT, width: CW - 150, align: 'right' });
  text(rp(d.total), L, y, { font: 'b', size: 16, align: 'right' });
  y += 22;
  text(`Metode pembayaran: ${d.method}`, L, y + 2, { size: 9.5, color: SOFT, align: 'right' });

  // ── Yang didapat ──
  y += 42;
  const boxH = 44 + d.benefit.lines.length * 17;
  doc.roundedRect(L, y, CW, boxH, 10).fill(PANEL);
  text(d.benefit.title, L + 20, y + 15, { font: 'b', size: 11.5, width: CW - 40 });
  d.benefit.lines.forEach((s, i) => {
    const ly = y + 36 + i * 17;
    doc.circle(L + 23, ly + 6, 1.8).fill(GREEN);
    text(s, L + 34, ly, { size: 10, color: '#3c435c', width: CW - 54 });
  });
  y += boxH + 24;

  if (!d.paid && d.payUrl) {
    doc.roundedRect(L, y, 132, 34, 8).fill(GREEN);
    text('Bayar sekarang', L, y + 11, { font: 'b', size: 11, color: '#ffffff', width: 132, align: 'center' });
    doc.link(L, y, 132, 34, d.payUrl);
  }

  // ── Kaki ──
  doc.lineWidth(0.8).strokeColor(LINE).moveTo(L, H - 76).lineTo(R, H - 76).stroke();
  text('Invoice ini dibuat otomatis oleh sistem Sirko dan tidak memerlukan tanda tangan.', L, H - 62, { size: 9, color: SOFT });
  text(`Ada yang tidak sesuai? Hubungi kami${d.issuer.phone ? ` di WhatsApp ${d.issuer.phone}` : ' lewat menu Bantuan di Sirko'}.`, L, H - 47, { size: 9, color: SOFT });
  doc.end();
  return done;
}

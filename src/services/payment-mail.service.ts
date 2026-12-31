import { env } from '../config/env.js';
import { sql } from '../db/client.js';
import { invoiceUrl } from './invoice.service.js';
import { htmlEsc, sendMail, type MailMessage } from '../lib/mail.js';

/**
 * Email ke pemilik saat pembayaran ke Sirko diterima (Paket Juragan & top-up Poin). Dikirim SETELAH
 * transaksi konfirmasi berhasil, dari jalur mana pun (QRISApp maupun admin); konfirmasi hanya bisa
 * berhasil sekali, jadi emailnya juga sekali. Gagal kirim tak pernah membatalkan paket/Poin.
 */

const nf = (v: number) => new Intl.NumberFormat('id-ID').format(v);
const rp = (v: number) => `Rp${nf(v)}`;
const day = (ms: number) => new Date(ms).toLocaleDateString('id-ID', { timeZone: 'Asia/Jakarta', day: 'numeric', month: 'long', year: 'numeric' });
const when = (ms: number) =>
  `${day(ms)}, ${new Date(ms).toLocaleTimeString('id-ID', { timeZone: 'Asia/Jakarta', hour: '2-digit', minute: '2-digit' })} WIB`;

interface Content {
  subject: string;
  /** Cuplikan di daftar inbox. */
  preview: string;
  title: string;
  greeting: string;
  intro: string;
  rows: Array<[label: string, value: string]>;
  list?: { title: string; items: string[] };
  button: { label: string; path: string };
  /** URL unduh invoice PDF. */
  invoice: string;
  closing: string;
}

function render(c: Content): Omit<MailMessage, 'to'> {
  const site = env.SITE_URL.replace(/\/$/, '');
  const url = site + c.button.path;
  const font = "font-family:Roboto,'Segoe UI',Arial,sans-serif";
  const rows = c.rows
    .map(([k, v], i) => {
      const line = i ? 'border-top:1px solid #e2e6ef;' : '';
      return `<tr><td style="${line}padding:10px 0;font-size:14px;color:#5f6784;white-space:nowrap">${htmlEsc(k)}</td><td align="right" style="${line}padding:10px 0 10px 12px;font-size:14px;font-weight:600;color:#151a2d">${htmlEsc(v)}</td></tr>`;
    })
    .join('');
  const list = c.list
    ? `<p style="margin:20px 0 6px;font-size:15px;font-weight:600">${htmlEsc(c.list.title)}</p><ul style="margin:0;padding-left:20px;font-size:14px;line-height:22px;color:#3c435c">${c.list.items.map((x) => `<li>${htmlEsc(x)}</li>`).join('')}</ul>`
    : '';
  return {
    subject: c.subject,
    text: [
      c.title,
      `${c.greeting}\n${c.intro}`,
      c.rows.map(([k, v]) => `${k}: ${v}`).join('\n'),
      ...(c.list ? [`${c.list.title}\n${c.list.items.map((x) => `- ${x}`).join('\n')}`] : []),
      `${c.button.label}: ${url}`,
      `Unduh invoice (PDF): ${c.invoice}`,
      c.closing,
      '— Sirko',
    ].join('\n\n'),
    html: `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"></head>
<body style="margin:0;padding:0;background:#f3f5fa">
<div style="display:none;max-height:0;overflow:hidden">${htmlEsc(c.preview)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f5fa"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;background:#ffffff;border:1px solid #e2e6ef;border-radius:12px"><tr><td style="padding:24px;${font};color:#151a2d">
<img src="${htmlEsc(site)}/app/lockup.png" alt="Sirko" height="32" style="display:block;height:32px;width:auto;border:0;margin:0 0 20px">
<h1 style="margin:0 0 12px;font-size:21px;line-height:28px">${htmlEsc(c.title)}</h1>
<p style="margin:0 0 16px;font-size:15px;line-height:23px;color:#3c435c">${htmlEsc(c.greeting)}<br>${htmlEsc(c.intro)}</p>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f8f9fd;border-radius:10px"><tr><td style="padding:4px 16px"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${font}">${rows}</table></td></tr></table>
${list}
<table role="presentation" cellpadding="0" cellspacing="0" style="margin:24px 0"><tr><td style="background:#0b7a5b;border-radius:10px"><a href="${htmlEsc(url)}" style="display:inline-block;padding:12px 22px;font-size:15px;font-weight:600;color:#ffffff;text-decoration:none">${htmlEsc(c.button.label)}</a></td></tr></table>
<p style="margin:0 0 16px;padding:14px 16px;border:1px solid #e2e6ef;border-radius:10px;font-size:14px;line-height:21px;color:#3c435c">Ingin menyimpan tagihannya? <a href="${htmlEsc(c.invoice)}" style="color:#0b7a5b;font-weight:600;text-decoration:underline">Klik di sini untuk mengunduh invoice (PDF)</a></p>
<p style="margin:0;font-size:13px;line-height:20px;color:#5f6784">${htmlEsc(c.closing)}</p>
</td></tr></table>
<p style="margin:14px 0 0;${font};font-size:12px;color:#7a819a">Email otomatis dari Sirko, aplikasi kasir warung.</p>
</td></tr></table></body></html>`,
  };
}

const feeRow = (fee: number): Array<[string, string]> => (fee > 0 ? [['Biaya admin', rp(fee)]] : []);
const hello = (name: string | null) => (name?.trim() ? `Halo ${name.trim()},` : 'Halo,');
const HELP = 'Ada yang tidak sesuai? Hubungi kami lewat menu Bantuan di Sirko.';

export interface PlanPaidData {
  name: string | null;
  period: 'monthly' | 'yearly';
  total: number;
  /** Biaya admin (sudah termasuk di total). */
  fee: number;
  paidAt: number;
  endsAt: number;
  maxStores: number;
  /** true = disambung dari langganan yang masih aktif. */
  renewal: boolean;
  invoice: string;
}

export function planPaidEmail(d: PlanPaidData): Omit<MailMessage, 'to'> {
  const until = day(d.endsAt);
  return render({
    subject: d.renewal ? `Paket Juragan diperpanjang sampai ${until}` : 'Paket Juragan Anda sudah aktif',
    preview: `Pembayaran ${rp(d.total)} diterima. Berlaku sampai ${until}.`,
    title: d.renewal ? 'Paket Juragan sudah diperpanjang' : 'Paket Juragan Anda sudah aktif',
    greeting: hello(d.name),
    intro: d.renewal
      ? 'Pembayaran Anda sudah kami terima. Masa aktif ditambahkan setelah masa aktif sebelumnya, jadi tidak ada hari yang hangus.'
      : 'Pembayaran Anda sudah kami terima. Semua fitur Paket Juragan bisa langsung dipakai.',
    rows: [
      ['Paket', `Juragan ${d.period === 'yearly' ? 'Tahunan' : 'Bulanan'}`],
      ['Harga paket', rp(d.total - d.fee)],
      ...feeRow(d.fee),
      ['Total dibayar', rp(d.total)],
      ['Waktu diterima', when(d.paidAt)],
      ['Berlaku sampai', until],
    ],
    list: {
      title: d.renewal ? 'Yang tetap bisa Anda pakai' : 'Yang sekarang bisa Anda pakai',
      items: [
        `Sampai ${d.maxStores} toko dalam satu akun, dengan laporan gabungan dan transfer stok`,
        'Akun karyawan dengan PIN dan hak akses masing-masing',
        'Unduh laporan Excel dan PDF',
        'Logo toko di struk',
      ],
    },
    button: { label: 'Buka Sirko', path: '/app' },
    invoice: d.invoice,
    closing: HELP,
  });
}

export interface TopupPaidData {
  name: string | null;
  storeName: string | null;
  /** Poin yang masuk = nominal top-up (tanpa biaya admin). */
  points: number;
  fee: number;
  total: number;
  balance: number;
  paidAt: number;
  invoice: string;
}

export function topupPaidEmail(d: TopupPaidData): Omit<MailMessage, 'to'> {
  return render({
    subject: `Top-up berhasil, ${nf(d.points)} Poin sudah masuk`,
    preview: `Saldo Poin Sirko Anda sekarang ${nf(d.balance)}.`,
    title: `${nf(d.points)} Poin sudah masuk`,
    greeting: hello(d.name),
    intro: 'Pembayaran top-up Anda sudah kami terima.',
    rows: [
      ['Nominal top-up', rp(d.points)],
      ...feeRow(d.fee),
      ['Total dibayar', rp(d.total)],
      ['Poin masuk', `+${nf(d.points)}`],
      ['Saldo setelah top-up', `${nf(d.balance)} Poin`],
      ...(d.storeName ? ([['Toko', d.storeName]] as Array<[string, string]>) : []),
      ['Waktu diterima', when(d.paidAt)],
    ],
    button: { label: 'Lihat tagihan', path: '/app/tagihan' },
    invoice: d.invoice,
    closing: `Poin dipakai untuk menjual pulsa, paket data, dan token listrik dari kasir. ${HELP}`,
  });
}

/** Kirim ke email akun pemilik. Tak pernah melempar. */
async function sendToOwner(accountId: string, what: string, build: (name: string | null) => Promise<Omit<MailMessage, 'to'>> | Omit<MailMessage, 'to'>): Promise<void> {
  try {
    const [a] = await sql<{ email: string | null; name: string | null }[]>`SELECT email::text AS email, name FROM accounts WHERE id = ${accountId}`;
    if (!a?.email) return;
    const r = await sendMail({ to: [a.email], ...(await build(a.name)) });
    if (!r.ok && !r.skipped) console.error(`[mail] ${what} tidak terkirim: ${r.error ?? ''}`);
  } catch (e) {
    console.error(`[mail] ${what}:`, (e as Error).message);
  }
}

export const mailPlanPaid = (accountId: string, paymentId: string, d: Omit<PlanPaidData, 'name' | 'maxStores' | 'invoice'>) =>
  sendToOwner(accountId, `langganan ${paymentId}`, async (name) => {
    const [p] = await sql<{ max_stores: number }[]>`SELECT max_stores FROM plan_prices WHERE plan = 'juragan' AND period = ${d.period}`;
    return planPaidEmail({ ...d, name, maxStores: p?.max_stores ?? 3, invoice: invoiceUrl('juragan', paymentId) });
  });

export const mailTopupPaid = (accountId: string, topupId: string, d: Omit<TopupPaidData, 'name' | 'invoice'>) =>
  sendToOwner(accountId, `top-up ${topupId}`, (name) => topupPaidEmail({ ...d, name, invoice: invoiceUrl('topup', topupId) }));

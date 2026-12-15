import { createSignal, For, Show } from 'solid-js';
import { rp } from '../pos/calc';
import { fmtDateTime } from '../pos/receipt';
import { Icon } from './icon';
import { qrCanvas, QrImage } from './qr';

/**
 * Blok pembayaran QRIS dinamis (invoice QRISApp) untuk top-up Poin & Paket Juragan:
 * QR + tombol unduh (gambar berisi QR, nama penerima, untuk pembelian apa, total) + cara bayar
 * + penjelasan kenapa penerimanya "Tanotif Global".
 */

const OPERATOR = 'PT Tanotif Global Tech';

/** Nama penerima (merchant) dari isi QRIS — tag EMV 59 (+ kota tag 60). */
export function qrisMerchant(qr: string): { name: string; city: string } {
  const out: Record<string, string> = {};
  for (let i = 0; i + 4 <= qr.length; ) {
    const tag = qr.slice(i, i + 2);
    const len = Number(qr.slice(i + 2, i + 4));
    if (!Number.isFinite(len)) break;
    out[tag] = qr.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  return { name: (out['59'] ?? '').trim() || 'Tanotif Global', city: (out['60'] ?? '').trim() };
}

export interface QrisPayProps {
  qrString: string;
  /** Untuk pembelian apa, mis. "Top-up Poin Sirko Rp20.000". */
  product: string;
  total: number;
  uniqueCode: number;
  expiresAt: number;
  payUrl?: string | null;
  /** Kalimat hasil setelah bayar, mis. "Poin masuk otomatis". */
  outcome: string;
  /** Nama file unduhan (tanpa .png). */
  fileName: string;
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number): string[] {
  const lines: string[] = [];
  let cur = '';
  for (const w of text.split(/\s+/)) {
    const next = cur ? `${cur} ${w}` : w;
    if (ctx.measureText(next).width > maxW && cur) {
      lines.push(cur);
      cur = w;
    } else cur = next;
  }
  if (cur) lines.push(cur);
  return lines;
}

/** Gambar unduhan: kartu putih berisi QR + rincian pembayaran. */
async function renderDownload(p: QrisPayProps): Promise<Blob> {
  await document.fonts?.ready;
  const W = 1080;
  const PAD = 72;
  const qr = await qrCanvas(p.qrString, 760, 2);
  const merchant = qrisMerchant(p.qrString);
  const c = document.createElement('canvas');
  c.width = W;
  c.height = 1720;
  const ctx = c.getContext('2d')!;
  const font = (w: number, px: number) => `${w} ${px}px Roboto, "Helvetica Neue", Arial, sans-serif`;
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, W, c.height);

  // Kepala: QRIS merah + Sirko POS
  ctx.fillStyle = '#e3241b';
  ctx.fillRect(0, 0, W, 132);
  ctx.fillStyle = '#ffffff';
  ctx.font = font(800, 64);
  ctx.textBaseline = 'middle';
  ctx.fillText('QRIS', PAD, 68);
  ctx.font = font(500, 30);
  ctx.textAlign = 'right';
  ctx.fillText('Pembayaran Sirko POS', W - PAD, 68);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  let y = 200;
  ctx.fillStyle = '#5f6368';
  ctx.font = font(500, 28);
  ctx.fillText('Untuk pembelian', PAD, y);
  y += 50;
  ctx.fillStyle = '#1b1b1f';
  ctx.font = font(700, 42);
  for (const line of wrap(ctx, p.product, W - PAD * 2)) {
    ctx.fillText(line, PAD, y);
    y += 52;
  }

  y += 20;
  const qx = (W - qr.width) / 2;
  ctx.drawImage(qr, qx, y);
  ctx.strokeStyle = '#dadce0';
  ctx.lineWidth = 2;
  ctx.strokeRect(qx - 1, y - 1, qr.width + 2, qr.height + 2);
  y += qr.height + 70;

  const row = (label: string, value: string, big = false) => {
    ctx.fillStyle = '#5f6368';
    ctx.font = font(500, 28);
    ctx.fillText(label, PAD, y);
    ctx.fillStyle = big ? '#0b57d0' : '#1b1b1f';
    ctx.font = font(big ? 800 : 600, big ? 52 : 34);
    ctx.textAlign = 'right';
    ctx.fillText(value, W - PAD, y + (big ? 6 : 0));
    ctx.textAlign = 'left';
    y += big ? 84 : 64;
  };
  row('Atas nama (penerima)', merchant.name);
  row('Total bayar', rp(p.total), true);
  ctx.fillStyle = '#5f6368';
  ctx.font = font(400, 26);
  ctx.fillText(`Termasuk kode unik ${p.uniqueCode}. Nominal sudah terisi otomatis saat di-scan.`, PAD, y);
  y += 44;
  ctx.fillText(`Bayar sebelum ${fmtDateTime(p.expiresAt)}.`, PAD, y);
  y += 56;

  // Catatan keamanan
  ctx.fillStyle = '#e8f0fe';
  const noteLines = (() => {
    ctx.font = font(400, 26);
    return wrap(ctx, `Sirko POS adalah produk ${OPERATOR}. Penerima "${merchant.name}" adalah rekening resmi Sirko — aman dilanjutkan.`, W - PAD * 2 - 48);
  })();
  const boxH = 40 + noteLines.length * 38;
  ctx.fillRect(PAD, y, W - PAD * 2, boxH);
  ctx.fillStyle = '#174ea6';
  ctx.font = font(400, 26);
  let ny = y + 46;
  for (const l of noteLines) {
    ctx.fillText(l, PAD + 24, ny);
    ny += 38;
  }
  y += boxH + 50;

  ctx.fillStyle = '#9aa0a6';
  ctx.font = font(400, 22);
  ctx.textAlign = 'center';
  ctx.fillText('sirkopos.com', W / 2, y);
  ctx.textAlign = 'left';

  // Potong tinggi kanvas sesuai isi
  const out = document.createElement('canvas');
  out.width = W;
  out.height = Math.min(c.height, y + 40);
  out.getContext('2d')!.drawImage(c, 0, 0);
  return new Promise((res, rej) => out.toBlob((b) => (b ? res(b) : rej(new Error('Gagal membuat gambar'))), 'image/png'));
}

export function QrisPay(props: QrisPayProps) {
  const [busy, setBusy] = createSignal(false);
  const [err, setErr] = createSignal('');
  const merchant = () => qrisMerchant(props.qrString);
  const download = async () => {
    setBusy(true);
    setErr('');
    try {
      const blob = await renderDownload(props);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${props.fileName}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 10_000);
    } catch (e) {
      setErr(`Gagal mengunduh: ${(e as Error).message}`);
    } finally {
      setBusy(false);
    }
  };
  const steps = () => [
    'Buka aplikasi m-banking atau e-wallet apa pun (DANA, GoPay, OVO, ShopeePay, BCA mobile, Livin’, BRImo, dll.), lalu pilih menu Scan / Bayar QRIS.',
    'Scan QR di atas. Bila membayar dari HP yang sama, tekan “Unduh QR” lalu pilih gambarnya dari galeri di menu scan.',
    `Pastikan penerima “${merchant().name}” dan nominal ${rp(props.total)} (sudah terisi otomatis), lalu konfirmasi pembayaran.`,
    `Selesai — ${props.outcome} dalam beberapa detik. Halaman ini memperbarui statusnya sendiri.`,
  ];
  return (
    <div class="qris-pay">
      <div class="qris-pay-qr">
        <QrImage text={props.qrString} alt={`QRIS ${props.product}`} />
        <div class="qris-pay-meta">
          <div class="small mut">Atas nama</div>
          <b>{merchant().name}</b>
          <div class="small mut" style={{ 'margin-top': '8px' }}>Untuk</div>
          <b>{props.product}</b>
          <div class="small mut" style={{ 'margin-top': '8px' }}>Total bayar</div>
          <b class="big-amt">{rp(props.total)}</b>
          <div class="small mut">termasuk kode unik {props.uniqueCode} · bayar sebelum {fmtDateTime(props.expiresAt)}</div>
          <div class="row-btns" style={{ 'margin-top': '12px' }}>
            <button type="button" class="btn primary sm" disabled={busy()} onClick={() => void download()}>
              <Icon name="download" size={18} />{busy() ? 'Menyiapkan…' : 'Unduh QR'}
            </button>
            <Show when={props.payUrl}>
              <a class="btn sm" href={props.payUrl!} target="_blank" rel="noopener">Halaman bayar ↗</a>
            </Show>
          </div>
          <Show when={err()}><div class="alert err small">{err()}</div></Show>
        </div>
      </div>
      <div class="qris-pay-howto">
        <b>Cara bayar</b>
        <ol>
          <For each={steps()}>{(s) => <li>{s}</li>}</For>
        </ol>
      </div>
      <div class="alert info qris-pay-trust">
        <Icon name="verified" size={20} />
        <span>
          <b>Kenapa penerimanya “{merchant().name}”?</b> Sirko POS adalah produk dan dikelola oleh {OPERATOR}. Pembayaran ke{' '}
          “{merchant().name}” masuk ke rekening resmi Sirko, jadi aman dilanjutkan.
        </span>
      </div>
    </div>
  );
}

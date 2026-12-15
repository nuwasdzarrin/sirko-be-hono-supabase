import { createResource, Show } from 'solid-js';

/**
 * Gambar QR dari teks (mis. isi QRIS invoice QRISApp) di browser.
 * Gambar QR milik QRISApp tak bisa ditampilkan lintas situs (Cross-Origin-Resource-Policy:
 * same-origin), jadi QR digambar sendiri. ZXing dimuat hanya saat dipakai (sudah ada untuk scanner).
 */
export async function qrCanvas(text: string, px = 480, margin = 2): Promise<HTMLCanvasElement> {
  const { QRCodeWriter, BarcodeFormat, EncodeHintType } = await import('@zxing/library');
  const hints = new Map();
  hints.set(EncodeHintType.MARGIN, margin);
  const m = new QRCodeWriter().encode(text, BarcodeFormat.QR_CODE, 0, 0, hints);
  const n = m.getWidth();
  const scale = Math.max(1, Math.floor(px / n));
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = n * scale;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#000';
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (m.get(x, y)) ctx.fillRect(x * scale, y * scale, scale, scale);
  return canvas;
}

/** QR dari `text`; bila gagal digambar → `fallbackSrc` (mis. QRIS statis lama). */
export function QrImage(props: { text: string | null; fallbackSrc?: string | null; alt: string; class?: string }) {
  const [src] = createResource(
    () => props.text || null,
    (t) => qrCanvas(t).then((c) => c.toDataURL('image/png')).catch(() => null),
  );
  const url = () => (props.text ? src() : null) ?? (src.loading ? null : props.fallbackSrc ?? null);
  return (
    <Show when={url()}>
      <img class={props.class ?? 'qris'} src={url()!} alt={props.alt} />
    </Show>
  );
}

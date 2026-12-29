/**
 * Logo struk: gambar apa pun → PNG 1-bit (hitam/putih saja) siap printer thermal.
 * Lebar maks. 240 titik = 30 mm di printer 203 dpi (sama dengan `StoreLogoStorage.maxWidth` aplikasi HP).
 * Inti pengolahan = fungsi murni (diuji di tests/logo.test.ts); canvas hanya untuk baca & tulis gambar.
 */

export const LOGO_MAX_W = 240;
export const LOGO_MAX_H = 160;
/** Batas aman ukuran setelan yang ikut sinkron (PNG 1-bit 240×160 normalnya 1–8 KB). */
export const LOGO_MAX_CHARS = 60_000;

/** `tegas` = ambang otomatis (logo garis/tulisan) · `halus` = titik-titik (foto/gradasi). */
export type LogoMode = 'tegas' | 'halus';

/** RGBA → keabuan 0–255 di atas kertas putih. Gambar putih berlatar transparan → siluetnya yang dicetak. */
export function toGray(rgba: Uint8ClampedArray | Uint8Array, n: number): Float32Array {
  const g = new Float32Array(n);
  let min = 255;
  let transparent = false;
  for (let i = 0; i < n; i++) {
    const a = rgba[i * 4 + 3]! / 255;
    if (a < 0.5) transparent = true;
    const l = 0.299 * rgba[i * 4]! + 0.587 * rgba[i * 4 + 1]! + 0.114 * rgba[i * 4 + 2]!;
    g[i] = l * a + 255 * (1 - a);
    if (g[i]! < min) min = g[i]!;
  }
  if (transparent && min > 200) for (let i = 0; i < n; i++) g[i] = 255 - rgba[i * 4 + 3]!;
  return g;
}

/** Ambang Otsu: pemisah gelap/terang terbaik untuk gambar ini. */
export function otsu(g: Float32Array): number {
  const h = new Array<number>(256).fill(0);
  for (const v of g) h[Math.max(0, Math.min(255, Math.round(v)))]!++;
  let sum = 0;
  for (let i = 0; i < 256; i++) sum += i * h[i]!;
  let wB = 0, sB = 0, best = -1, lo = 127, hi = 127;
  for (let t = 0; t < 256; t++) {
    wB += h[t]!;
    if (!wB) continue;
    const wF = g.length - wB;
    if (!wF) break;
    sB += t * h[t]!;
    const d = sB / wB - (sum - sB) / wF;
    const v = wB * wF * d * d;
    if (v > best) { best = v; lo = hi = t; } else if (v === best) hi = t;
  }
  return (lo + hi) / 2;
}

/** Keabuan → 1 = titik hitam, 0 = kertas. */
export function toMono(gray: Float32Array, w: number, h: number, mode: LogoMode): Uint8Array {
  const out = new Uint8Array(w * h);
  if (mode === 'tegas') {
    const t = otsu(gray);
    for (let i = 0; i < out.length; i++) out[i] = gray[i]! <= t ? 1 : 0;
    return out;
  }
  const g = Float32Array.from(gray); // Floyd–Steinberg
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = y * w + x;
      const black = g[i]! < 128;
      out[i] = black ? 1 : 0;
      const err = g[i]! - (black ? 0 : 255);
      if (x + 1 < w) g[i + 1]! += (err * 7) / 16;
      if (y + 1 < h) {
        if (x > 0) g[i + w - 1]! += (err * 3) / 16;
        g[i + w]! += (err * 5) / 16;
        if (x + 1 < w) g[i + w + 1]! += err / 16;
      }
    }
  }
  return out;
}

/** Kotak isi (buang tepi kosong) — null bila gambar seluruhnya kosong. */
export function inkBox(gray: Float32Array, w: number, h: number): { x: number; y: number; w: number; h: number } | null {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (gray[y * w + x]! < 235) {
    if (x < x0) x0 = x;
    if (x > x1) x1 = x;
    if (y < y0) y0 = y;
    if (y > y1) y1 = y;
  }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

export const isLogoData = (s: unknown): s is string => typeof s === 'string' && s.startsWith('data:image/png;base64,') && s.length <= LOGO_MAX_CHARS;

const canvas = (w: number, h: number) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const x = c.getContext('2d', { willReadFrequently: true });
  if (!x) throw new Error('Browser ini tidak bisa mengolah gambar.');
  return { c, x };
};

/** File gambar → PNG hitam-putih (data URI). Melempar Error berpesan jelas bila tak bisa dipakai. */
export async function makeLogo(file: Blob, mode: LogoMode): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = new Image();
    img.src = url;
    await img.decode().catch(() => { throw new Error('File ini bukan gambar yang bisa dibaca. Pakai JPG, PNG, atau WebP.'); });
    // SVG tanpa ukuran → 0; pakai ukuran kerja.
    const iw = img.naturalWidth || 600, ih = img.naturalHeight || 600;
    const k = Math.min(1, 1000 / Math.max(iw, ih));
    const w = Math.max(1, Math.round(iw * k)), h = Math.max(1, Math.round(ih * k));
    const a = canvas(w, h);
    a.x.drawImage(img, 0, 0, w, h);
    const box = inkBox(toGray(a.x.getImageData(0, 0, w, h).data, w * h), w, h);
    if (!box) throw new Error('Gambar ini kosong atau terlalu terang untuk dicetak. Pakai logo berwarna gelap.');
    const s = Math.min(LOGO_MAX_W / box.w, LOGO_MAX_H / box.h, 1);
    const tw = Math.max(1, Math.round(box.w * s)), th = Math.max(1, Math.round(box.h * s));
    const b = canvas(tw, th);
    b.x.imageSmoothingQuality = 'high';
    b.x.drawImage(a.c, box.x, box.y, box.w, box.h, 0, 0, tw, th);
    const d = b.x.getImageData(0, 0, tw, th);
    const mono = toMono(toGray(d.data, tw * th), tw, th, mode);
    for (let i = 0; i < mono.length; i++) {
      const v = mono[i] ? 0 : 255;
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v;
      d.data[i * 4 + 3] = 255;
    }
    b.x.putImageData(d, 0, 0);
    const out = b.c.toDataURL('image/png');
    if (!isLogoData(out)) throw new Error('Logo terlalu rumit untuk struk. Coba pilihan "Tegas" atau gambar yang lebih sederhana.');
    return out;
  } finally {
    URL.revokeObjectURL(url);
  }
}

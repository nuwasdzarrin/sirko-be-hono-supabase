import { createSignal } from 'solid-js';

/**
 * Pasang Sirko sebagai aplikasi (PWA).
 *  - Chrome/Edge (Android, Windows, Mac, Linux): browser mengirim `beforeinstallprompt` → kita simpan dan
 *    munculkan dialog pasang resmi browser saat tombol "Pasang" ditekan.
 *  - iPhone/iPad: tidak ada dialog otomatis → tampilkan langkah "Bagikan → Tambah ke Layar Utama".
 *  - Browser lain (mis. Firefox desktop): tidak bisa memasang → ajakan tidak ditampilkan.
 * Setelah terpasang, tombol "Buka di aplikasi" di bilah alamat disediakan oleh browser sendiri.
 */

interface InstallEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}
export type InstallWay = 'prompt' | 'ios' | null;

const DISMISS_KEY = 'sirko.installLater';
export const LATER_MS = 14 * 86_400_000;

/** iPhone/iPad (iPadOS mengaku sebagai Mac, tetapi punya layar sentuh). */
export const isIos = (ua: string, touchPoints: number) => /iPhone|iPad|iPod/.test(ua) || (/Macintosh/.test(ua) && touchPoints > 1);

/** Ajakan otomatis boleh muncul? Tidak di Kasir (jangan mengganggu jualan) & tidak dalam 14 hari setelah "Nanti saja". */
export const mayInvite = (path: string, dismissedAt: number, now: number) => !path.startsWith('/app/kasir') && now - dismissedAt >= LATER_MS;

const browser = typeof window !== 'undefined';
const standalone = () => browser && (matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true);

const [event, setEvent] = createSignal<InstallEvent | null>(null);
const [installed, setInstalled] = createSignal(standalone());
const ios = browser && isIos(navigator.userAgent, navigator.maxTouchPoints);

/** Cara memasang di perangkat ini; null = sudah terpasang / tidak didukung. */
export const installWay = (): InstallWay => (installed() ? null : event() ? 'prompt' : ios ? 'ios' : null);

export function dismissedAt(): number {
  try {
    return Number(localStorage.getItem(DISMISS_KEY)) || 0;
  } catch {
    return 0;
  }
}
export function installLater(): void {
  try {
    localStorage.setItem(DISMISS_KEY, String(Date.now()));
  } catch {
    /* mode privat: cukup untuk kunjungan ini */
  }
}

/** Dipanggil sekali saat aplikasi mulai — event browser bisa datang sebelum halaman selesai tampil. */
export function watchInstall(): void {
  addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault(); // ajakan bawaan browser diganti ajakan Sirko
    setEvent(e as InstallEvent);
  });
  addEventListener('appinstalled', () => {
    setEvent(null);
    setInstalled(true);
  });
}

/** Buka dialog pasang resmi browser. Event hanya bisa dipakai sekali. */
export async function promptInstall(): Promise<boolean> {
  const e = event();
  if (!e) return false;
  setEvent(null);
  await e.prompt();
  const ok = (await e.userChoice).outcome === 'accepted';
  if (!ok) installLater();
  return ok;
}

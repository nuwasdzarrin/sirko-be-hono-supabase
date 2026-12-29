/**
 * Pengaman server lokal berisi salinan data production: proses ini hanya boleh menghubungi laptop
 * sendiri. Semua koneksi keluar (Telegram, Resend, Digiflazz, QRISApp, R2, IndexNow, …) ditolak di
 * level soket, jadi customer asli tak mungkin menerima notifikasi walau ada kunci yang salah pasang.
 * Dipakai lewat `node --import ./scripts/no-outbound.mjs …` (lihat `npm run dev:salinan`).
 */
import net from 'node:net';

const LOCAL = new Set(['localhost', '127.0.0.1', '::1', '::ffff:127.0.0.1']);
const connect = net.Socket.prototype.connect;
net.Socket.prototype.connect = function (...args) {
  const first = Array.isArray(args[0]) ? args[0][0] : args[0];
  const opt = typeof first === 'object' && first ? first : { port: first, host: typeof args[1] === 'string' ? args[1] : 'localhost' };
  const host = opt.path ? 'localhost' : (opt.host ?? 'localhost');
  if (!LOCAL.has(host)) {
    console.warn(`[no-outbound] DITOLAK: ${host}:${opt.port}`);
    process.nextTick(() => this.destroy(new Error(`Koneksi keluar ditolak (lokal): ${host}`)));
    return this;
  }
  return connect.apply(this, args);
};
console.log('[no-outbound] aktif — hanya koneksi ke laptop ini yang diizinkan');

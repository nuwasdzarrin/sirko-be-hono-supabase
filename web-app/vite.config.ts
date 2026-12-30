import { defineConfig } from 'vite';
import solid from 'vite-plugin-solid';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { expandMedia } from './src/lib/breakpoints';

/**
 * Sirko web app disajikan backend di https://sirkopos.com/app (lihat src/routes/web-app.ts).
 * Hasil build → ../public/app (di-gitignore; dibangun scripts/update.sh di VPS).
 * `@shared/*` = kode backend tanpa dependensi yang dipakai bersama (registry tabel sync).
 */
/** Tulis `assets.json` (daftar semua aset build) → service worker menyimpan semuanya saat dipasang. */
const assetManifest = {
  name: 'sirko-asset-manifest',
  generateBundle(_: unknown, bundle: Record<string, unknown>) {
    const files = Object.keys(bundle).filter((f) => f.startsWith('assets/')).map((f) => `/app/${f}`);
    (this as unknown as { emitFile: (f: object) => void }).emitFile({ type: 'asset', fileName: 'assets.json', source: JSON.stringify(files) });
  },
};

/** `@media (--hp)` / `(--desktop)` di .css → batas dari src/lib/breakpoints.ts. */
const breakpoints = {
  name: 'sirko-breakpoints',
  enforce: 'pre' as const,
  transform: (code: string, id: string) => (/\.css($|\?)/.test(id) ? expandMedia(code) : undefined),
};

export default defineConfig({
  base: '/app/',
  plugins: [breakpoints, solid(), assetManifest],
  // Id build → URL service worker berubah tiap rilis → browser memasang SW baru & menyimpan aset baru.
  define: {
    __BUILD_ID__: JSON.stringify(Date.now().toString(36)),
    __APP_VERSION__: JSON.stringify(JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')).version),
    __BUILD_DATE__: JSON.stringify(new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Asia/Jakarta' })),
  },
  resolve: {
    alias: { '@shared': fileURLToPath(new URL('../src/db', import.meta.url)) },
  },
  server: {
    port: 5180,
    fs: { allow: ['..'] },
    // Dev: API ke backend lokal.
    proxy: { '/v1': 'http://localhost:47321' },
  },
  build: {
    outDir: '../public/app',
    emptyOutDir: true,
    target: 'es2022',
    sourcemap: false,
  },
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
  },
} as never);

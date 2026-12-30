/**
 * Versi web app. Nomor = `version` di web-app/package.json (naikkan saat rilis fitur); tanggal = saat
 * build, jadi selalu berubah tiap deploy walau nomornya lupa dinaikkan.
 */
declare const __APP_VERSION__: string;
declare const __BUILD_DATE__: string;

export const VERSION = __APP_VERSION__;
/** Dikirim ke server saat sinkron (`clientInfo.appVersion`). */
export const APP_VERSION = `web-${VERSION}`;
/** "Versi 1.0.0 · 30 Des 2026" */
export const VERSION_LABEL = `Versi ${VERSION} · ${__BUILD_DATE__}`;

/** Tanggal di layar: satu bentuk di semua halaman ("29 Des 2026"). Struk tetap 29/12/2026 (lebar kertas). */
export const fmtDate = (ms: number) => new Date(ms).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' });
/** Nomor nota di daftar: tanpa tanggal (tanggalnya sudah ada di baris bawah). INV-QXF-20261229-0001 → INV-QXF-0001. */
export const shortInvoice = (no: string) => no.replace(/-\d{8}-(\d+)$/, '-$1');
export const fmtTime = (ms: number) => {
  const d = new Date(ms);
  return `${String(d.getHours()).padStart(2, '0')}.${String(d.getMinutes()).padStart(2, '0')}`;
};
export const fmtWhen = (ms: number) => `${fmtDate(ms)}, ${fmtTime(ms)}`;

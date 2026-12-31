import { useNavigate } from '@solidjs/router';
import { hasFeature, user } from '../state';
import { ask } from './ask';

/** Unduh & cetak laporan = Paket Juragan (sama dengan requireFeature advancedReports di aplikasi HP). */
export function useExportGate(what: { staff: string; owner: string }) {
  const nav = useNavigate();
  const allowed = () => hasFeature('advanced_reports');
  const gated = (run: () => unknown) => async () => {
    if (allowed()) return void run();
    if (!user()?.isOwner) return void (await ask({ title: 'Butuh Paket Juragan', text: `${what.staff} Minta pemilik toko berlangganan.`, ok: 'Mengerti', cancel: 'Tutup' }));
    if (await ask({ title: 'Butuh Paket Juragan', text: what.owner, ok: 'Lihat Paket Juragan', cancel: 'Nanti saja' })) nav('/langganan');
  };
  return { allowed, gated };
}

import { createResource, createSignal, Show } from 'solid-js';
import { activeStore, db } from '../state';
import { rp } from '../pos/calc';
import { storeInfo } from '../pos/repo';
import { download } from '../finance/report';
import { loadDebtors } from '../finance/receivables';
import { billPdf, recapPdf } from '../finance/receivables-pdf';
import { Modal } from '../pages/ui';
import { Icon } from './icon';

/** Rekap piutang (tanpa `customerId`) atau tagihan satu pelanggan → PDF: unduh / bagikan. */
export default function DebtPdfDialog(props: { customerId?: string; onClose: () => void }) {
  const [error, setError] = createSignal('');
  const [doc] = createResource(async () => {
    try {
      const d = db()!;
      const now = Date.now();
      const [info, debtors] = await Promise.all([storeInfo(d, activeStore()?.name ?? 'Toko'), loadDebtors(d, props.customerId)]);
      if (!debtors.length) return void setError('Tidak ada hutang yang perlu ditagih.');
      const one = props.customerId ? debtors[0]! : null;
      const t = new Date(now);
      const ymd = `${t.getFullYear()}-${String(t.getMonth() + 1).padStart(2, '0')}-${String(t.getDate()).padStart(2, '0')}`;
      const slug = one ? one.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'pelanggan' : '';
      const bytes = one ? billPdf(info, one, now) : recapPdf(info, debtors, now);
      const file = new File([bytes], one ? `tagihan-${slug}-${ymd}.pdf` : `rekap-piutang-${ymd}.pdf`, { type: 'application/pdf' });
      return { file, one, count: debtors.length, total: debtors.reduce((s, x) => s + x.debt, 0) };
    } catch (e) {
      setError(`Gagal membuat PDF: ${(e as Error).message}`);
    }
  });
  const canShare = () => !!doc() && !!navigator.canShare?.({ files: [doc()!.file] });
  const share = async () => {
    try {
      await navigator.share({ files: [doc()!.file], title: doc()!.file.name });
    } catch (e) {
      if ((e as Error).name !== 'AbortError') setError('Tidak bisa membagikan dari perangkat ini. Unduh PDF-nya lalu kirim sebagai lampiran.');
    }
  };
  return (
    <Modal title={props.customerId ? 'Tagihan pelanggan' : 'Rekap piutang'} onClose={props.onClose}>
      <Show when={error()}><div class="alert err">{error()}</div></Show>
      <Show when={doc()} fallback={<Show when={!error()}><p class="mut">Menyiapkan PDF…</p></Show>}>
        {(d) => (
          <>
            <div class="paysum">
              <div class="kv"><span>{d().one ? d().one!.name : `${d().count} pelanggan berhutang`}</span><b class="bad-t">{rp(d().total)}</b></div>
            </div>
            <p class="small mut">{d().one ? 'Berisi nota yang belum lunas, yang sudah dibayar, dan sisanya.' : 'Berisi nama, nomor HP, jumlah nota, nota tertua, dan sisa hutang tiap pelanggan.'}</p>
            <Show when={canShare()}><button class="btn primary block" onClick={() => void share()}><Icon name="send" size={18} />{d().one ? 'Kirim lewat WhatsApp / lainnya' : 'Bagikan PDF'}</button></Show>
            <button class={`btn block ${canShare() ? '' : 'primary'}`} style={{ 'margin-top': '8px' }} onClick={() => download(d().file.name, d().file, 'application/pdf')}><Icon name="download" size={18} />Unduh PDF</button>
          </>
        )}
      </Show>
    </Modal>
  );
}

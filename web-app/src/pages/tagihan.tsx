import { fmtWhen } from '../lib/format';
import { ask } from '../ui/ask';
import { createSignal, For, onMount, Show } from 'solid-js';
import { A } from '@solidjs/router';
import { bills, billsError, payableBills, refreshBills, type Bill, type BillStatus } from '../cloud/billing';
import { cancelTopup } from '../cloud/ppob';
import { online } from '../state';
import { rp } from '../pos/calc';
import { ApiError } from '../lib/api';
import { Icon } from '../ui/icon';
import { QrisPay } from '../ui/qris-pay';
import { Modal } from './ui';

/**
 * Tagihan Sirko (pemilik): pembayaran akun ke Sirko — top-up Poin & Paket Juragan. Tagihan yang
 * masih menunggu tampil lengkap dengan QR-nya → bisa dilanjutkan kapan saja tanpa membuat QR baru.
 * Terpisah dari "Riwayat Transaksi" (penjualan toko ke pelanggan).
 */

const errText = (e: unknown) => (e instanceof ApiError ? e.message : 'Gagal. Periksa internet.');

export const STATUS_LABEL: Record<BillStatus, string> = {
  pending: 'Menunggu pembayaran',
  paid: 'Lunas',
  expired: 'Kedaluwarsa',
  cancelled: 'Dibatalkan',
  rejected: 'Ditolak',
};
const STATUS_CLASS: Record<BillStatus, string> = { pending: 'warn', paid: 'ok', expired: 'off', cancelled: 'off', rejected: 'bad' };

export function StatusBadge(props: { status: BillStatus }) {
  return <span class={`bill-status ${STATUS_CLASS[props.status]}`}>{STATUS_LABEL[props.status]}</span>;
}

const sub = (b: Bill) => [b.kind === 'topup' ? b.storeName ?? 'Poin Sirko' : 'Langganan akun', fmtWhen(b.createdAt)].join(' · ');

/** Unduhan biasa dari server (Content-Disposition: attachment) → jalan juga di HP & aplikasi terpasang. */
function InvoiceLink(props: { b: Bill; class: string }) {
  return (
    <Show when={props.b.invoicePath}>
      {(path) => <a class={props.class} href={path()} download=""><Icon name="download" size={18} />Unduh invoice (PDF)</a>}
    </Show>
  );
}

function BillDetail(props: { b: Bill; onClose: () => void }) {
  const b = () => props.b;
  const rows = (): Array<[string, string]> => [
    ['Nomor invoice', b().invoiceNumber],
    ['Dibuat', fmtWhen(b().createdAt)],
    ...(b().paidAt ? ([['Dibayar', fmtWhen(b().paidAt!)]] as Array<[string, string]>) : []),
    ...(b().storeName ? ([['Toko', b().storeName!]] as Array<[string, string]>) : []),
    ['Metode', b().autoConfirm ? 'QRIS' : 'QRIS / transfer bank'],
  ];
  return (
    <Modal title="Detail tagihan" onClose={props.onClose}>
      <div class="bill-detail">
        <div class="bill-detail-top">
          <StatusBadge status={b().status} />
          <b class="bill-detail-total">{rp(b().total)}</b>
          <span>{b().title}</span>
        </div>
        <Show when={b().note && b().status === 'rejected'}><div class="alert err small">{b().note}</div></Show>
        <dl><For each={rows()}>{([k, v]) => <div><dt>{k}</dt><dd>{v}</dd></div>}</For></dl>
        <dl>
          <div><dt>{b().kind === 'topup' ? 'Nominal top-up' : 'Harga paket'}</dt><dd>{rp(b().amount)}</dd></div>
          <Show when={b().uniqueCode}><div><dt>Kode unik</dt><dd>{rp(b().uniqueCode)}</dd></div></Show>
          <div class="bill-sum"><dt>Total</dt><dd>{rp(b().total)}</dd></div>
        </dl>
        <Show when={b().status === 'paid' && b().kind === 'topup'}><p class="small mut">Kode unik ikut masuk menjadi Poin.</p></Show>
        <InvoiceLink b={b()} class="btn primary block" />
        <Show when={!b().invoicePath}><p class="small mut">Tagihan ini tidak dibayar, jadi tidak ada invoice untuk diunduh.</p></Show>
      </div>
    </Modal>
  );
}

function PendingBill(props: { b: Bill }) {
  const [err, setErr] = createSignal('');
  const [busy, setBusy] = createSignal(false);
  const cancel = async () => {
    if (!(await ask({ title: 'Batalkan tagihan top-up ini?', text: 'QR-nya tidak bisa dipakai lagi.', ok: 'Batalkan tagihan', cancel: 'Kembali', danger: true }))) return;
    setBusy(true);
    try {
      await cancelTopup(props.b.id);
      await refreshBills();
    } catch (e) {
      setErr(errText(e));
    } finally {
      setBusy(false);
    }
  };
  return (
    <div class="card topup bill-card" id={`tagihan-${props.b.id}`}>
      <div class="row-btns">
        <Icon name={props.b.kind === 'juragan' ? 'workspacePremium' : 'bolt'} />
        <h2 style={{ margin: 0 }}>{props.b.title}</h2>
        <StatusBadge status="pending" />
      </div>
      <Show when={err()}><div class="alert err small">{err()}</div></Show>
      <Show
        when={props.b.qrString}
        fallback={
          <p class="small">
            Tagihan transfer manual {rp(props.b.total)} (kode unik {props.b.uniqueCode}) — menunggu konfirmasi admin Sirko. Hubungi bantuan bila sudah membayar.
          </p>
        }
      >
        <QrisPay
          qrString={props.b.qrString!}
          product={props.b.kind === 'topup' ? `Top-up Poin Sirko ${rp(props.b.amount)}` : `Sirko ${props.b.title}`}
          total={props.b.total}
          uniqueCode={props.b.uniqueCode}
          expiresAt={props.b.expiresAt}
          payUrl={props.b.payUrl}
          outcome={props.b.kind === 'topup' ? 'Poin masuk otomatis ke saldo' : 'Paket Juragan aktif otomatis'}
          fileName={`qris-sirko-${props.b.kind}-${props.b.total}`}
        />
      </Show>
      <p class="small mut">Status dicek otomatis. Tagihan ini tetap tersimpan di sini sampai lunas atau kedaluwarsa.</p>
      <div class="row-btns">
        <button class="btn sm" disabled={busy()} onClick={() => void refreshBills()}>Cek status</button>
        <InvoiceLink b={props.b} class="btn sm" />
        <Show when={props.b.kind === 'topup'}>
          <button class="btn sm bad" disabled={busy()} onClick={() => void cancel()}>Batalkan</button>
        </Show>
        <Show when={props.b.kind === 'juragan'}>
          <A class="btn sm" href="/langganan?pilih=1">Pilih paket lain</A>
        </Show>
      </div>
    </div>
  );
}

export function TagihanPage() {
  const [openId, setOpenId] = createSignal<string | null>(null);
  const opened = () => (bills() ?? []).find((b) => b.id === openId());
  onMount(() => {
    void refreshBills().then(() => {
      const id = location.hash.replace(/^#tagihan-/, '');
      if (id) document.getElementById(`tagihan-${id}`)?.scrollIntoView({ block: 'start' });
    });
  });
  const history = () => (bills() ?? []).filter((b) => !(b.status === 'pending' && payableBills().some((p) => p.id === b.id)));
  return (
    <div class="tagihan-page">
      <p class="mut">
        Pembayaran Anda ke Sirko: top-up Poin dan langganan Paket Juragan. Bukan transaksi penjualan toko — itu ada di{' '}
        <A href="/transaksi">Riwayat Transaksi</A>.
      </p>
      <Show when={!online()}><div class="alert warn">Tagihan Sirko butuh internet.</div></Show>
      <Show when={billsError() && !bills()}><div class="alert err">{billsError()}</div></Show>
      <Show when={bills()} fallback={<p class="mut">{online() ? 'Memuat…' : ''}</p>}>
        <Show when={payableBills().length}>
          <h2 class="m-section">Menunggu pembayaran</h2>
          <For each={payableBills()}>{(b) => <PendingBill b={b} />}</For>
        </Show>
        <h2 class="m-section">Riwayat</h2>
        <div class="m-list bill-list">
          <For
            each={history()}
            fallback={
              <p class="m-caption">
                Belum ada tagihan. Top-up Poin di <A href="/ppob/poin">Poin Sirko</A> atau berlangganan di <A href="/langganan">Paket Juragan</A>.
              </p>
            }
          >
            {(b) => (
              <button type="button" class="m-row" onClick={() => setOpenId(b.id)}>
                <Icon name={b.kind === 'juragan' ? 'workspacePremium' : 'bolt'} class="lead" />
                <span class="m-row-text">
                  <span class="m-row-title">{b.title}</span>
                  <span class="m-row-sub">
                    {sub(b)}
                    {b.paidAt ? ` · lunas ${fmtWhen(b.paidAt)}` : ''}
                    {b.note && b.status === 'rejected' ? ` · ${b.note}` : ''}
                  </span>
                </span>
                <span class="m-row-end">
                  <b>{rp(b.total)}</b>
                  <StatusBadge status={b.status} />
                </span>
                <Icon name="chevronRight" class="go" />
              </button>
            )}
          </For>
        </div>
        <Show when={opened()}>{(b) => <BillDetail b={b()} onClose={() => setOpenId(null)} />}</Show>
      </Show>
    </div>
  );
}

import { ask } from './ask';
import { createSignal, Show } from 'solid-js';
import { A } from '@solidjs/router';
import { createLive } from '../lib/live';
import { isLogoData, makeLogo, type LogoMode } from '../lib/logo';
import { getSetting, setSetting, storeInfo } from '../pos/repo';
import { KEY_RECEIPT_LOGO, printReceipt, Receipt, type ReceiptData } from '../pos/receipt';
import { activeStore, db, hasFeature, syncNow } from '../state';
import { Icon } from './icon';

/** Pengaturan → Logo di struk: pilih gambar, langsung jadi hitam-putih, lihat & cetak contohnya. */
export function LogoStrukCard(props: { onSaved: (m: string) => void }) {
  const allowed = () => hasFeature('receipt_branding');
  const logo = createLive(db, async (d) => { const v = await getSetting(d, KEY_RECEIPT_LOGO); return isLogoData(v) ? v : null; }, null as string | null);
  const info = createLive(db, (d) => storeInfo(d, activeStore()?.name ?? 'Toko'), null as Awaited<ReturnType<typeof storeInfo>> | null);
  const [file, setFile] = createSignal<File | null>(null);
  const [mode, setMode] = createSignal<LogoMode>('tegas');
  const [busy, setBusy] = createSignal(false);
  const [error, setError] = createSignal('');
  let input: HTMLInputElement | undefined;

  const save = async (value: string, m: string) => {
    await setSetting(db()!, KEY_RECEIPT_LOGO, value);
    void syncNow();
    props.onSaved(m);
  };
  const apply = async (f: File, m: LogoMode) => {
    setError('');
    setBusy(true);
    try {
      await save(await makeLogo(f, m), 'Logo struk disimpan.');
      setFile(f);
      setMode(m);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const remove = async () => {
    if (!(await ask({ title: 'Hapus logo dari struk?', ok: 'Hapus logo', danger: true }))) return;
    setFile(null);
    await save('', 'Logo struk dihapus.');
  };
  const sample = (): ReceiptData => ({
    logo: allowed() ? logo() : null,
    storeName: info()?.name ?? activeStore()?.name ?? 'Toko', storeAddress: info()?.address ?? null, storePhone: info()?.phone ?? null,
    invoiceNo: 'CONTOH', datetime: Date.now(), status: 'paid',
    lines: [{ name: 'Contoh barang', qty: 2, unitPrice: 5000, discount: 0, lineTotal: 10000 }],
    subtotal: 10000, discountTotal: 0, taxTotal: 0, taxInclusive: false, roundingAdjustment: 0, grandTotal: 10000,
    payments: [{ method: 'cash', amount: 10000 }], paidTotal: 10000, changeTotal: 0, customerName: null, footerText: 'Terima kasih', paper: 'mm58',
  });

  return (
    <div class="card logo-card">
      <h2>Logo di struk</h2>
      <Show
        when={allowed()}
        fallback={
          <>
            <p class="mut">Cetak logo toko di bagian atas struk. Fitur ini termasuk dalam <b>Paket Juragan</b>.</p>
            <A class="btn primary" href="/langganan"><Icon name="workspacePremium" size={18} />Lihat Paket Juragan</A>
          </>
        }
      >
        <div class="logo-grid">
          <div class="logo-ctl">
            <p class="mut">Logo otomatis diubah jadi hitam-putih supaya jelas di printer struk. Pakai gambar JPG atau PNG, paling bagus logo berwarna gelap.</p>
            <input ref={input} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => { const f = e.currentTarget.files?.[0]; e.currentTarget.value = ''; if (f) void apply(f, mode()); }} />
            <button class="btn primary" disabled={busy()} onClick={() => input?.click()}>
              <Icon name="photoLibrary" size={18} />{busy() ? 'Mengolah…' : logo() ? 'Ganti logo' : 'Pilih logo'}
            </button>
            <Show when={file()}>
              {(f) => (
                <div class="field">
                  <label>Hasil cetak</label>
                  <div class="seg" role="group" aria-label="Hasil cetak logo">
                    <button type="button" class={mode() === 'tegas' ? 'on' : ''} aria-pressed={mode() === 'tegas'} onClick={() => void apply(f(), 'tegas')}>Tegas (tulisan)</button>
                    <button type="button" class={mode() === 'halus' ? 'on' : ''} aria-pressed={mode() === 'halus'} onClick={() => void apply(f(), 'halus')}>Halus (foto)</button>
                  </div>
                </div>
              )}
            </Show>
            <Show when={error()}><div class="alert err" role="alert">{error()}</div></Show>
            <Show when={logo()}>
              <div class="row-btns">
                <button class="btn" onClick={() => printReceipt(sample())}><Icon name="receiptLong" size={18} />Cetak contoh</button>
                <button class="btn text bad" onClick={() => void remove()}>Hapus logo</button>
              </div>
            </Show>
          </div>
          <div class="done-receipt" aria-label="Contoh struk"><Receipt data={sample()} /></div>
        </div>
      </Show>
    </div>
  );
}

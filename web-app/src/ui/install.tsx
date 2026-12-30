import { createEffect, createSignal, onCleanup, Show, untrack } from 'solid-js';
import { useLocation } from '@solidjs/router';
import { dismissedAt, installLater, installWay, mayInvite, promptInstall } from '../lib/install';
import { isMobile } from '../lib/media';
import { modalOpen, Modal } from '../pages/ui';
import { Icon } from './icon';

const [iosHelp, setIosHelp] = createSignal(false);
const [invite, setInvite] = createSignal(false);

/** Pasang sekarang: dialog resmi browser, atau panduan untuk iPhone/iPad. */
export function startInstall(): void {
  setInvite(false);
  if (installWay() === 'ios') setIosHelp(true);
  else void promptInstall();
}

/** Ajakan pasang (muncul sendiri beberapa detik setelah halaman dibuka) + panduan iPhone/iPad. */
export function InstallHost() {
  const loc = useLocation();
  createEffect(() => {
    const path = loc.pathname;
    if (!installWay() || !mayInvite(path, dismissedAt(), Date.now())) {
      setInvite(false);
      return;
    }
    if (untrack(invite)) return;
    const t = setTimeout(() => !modalOpen() && setInvite(true), 4000);
    onCleanup(() => clearTimeout(t));
  });
  const later = () => {
    installLater();
    setInvite(false);
  };
  return (
    <>
      <Show when={invite()}>
        <div class="install-card" role="region" aria-label="Pasang aplikasi Sirko">
          <img src="/app/icon-192.png" alt="" width="48" height="48" />
          <div class="install-text">
            <b>Pasang Sirko di {isMobile() ? 'perangkat ini' : 'komputer ini'}</b>
            <span>Buka kasir langsung dari ikon Sirko, layar lebih lega, dan tetap jalan tanpa internet.</span>
          </div>
          <div class="install-btns">
            <button class="btn text" onClick={later}>Nanti saja</button>
            <button class="btn primary" onClick={startInstall}>{installWay() === 'ios' ? 'Lihat caranya' : 'Pasang'}</button>
          </div>
        </div>
      </Show>
      <Show when={iosHelp()}>
        <Modal title="Pasang di iPhone / iPad" onClose={() => { installLater(); setIosHelp(false); }}>
          <ol class="install-steps">
            <li>Ketuk tombol <b>Bagikan</b> <Icon name="iosShare" size={20} /> di browser.</li>
            <li>Pilih <b>Tambah ke Layar Utama</b>.</li>
            <li>Ketuk <b>Tambah</b>, lalu buka Sirko dari ikonnya dan masuk sekali lagi.</li>
          </ol>
        </Modal>
      </Show>
    </>
  );
}

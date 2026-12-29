import { fmtWhen } from '../lib/format';
import { createMemo, createSignal, For, onCleanup, onMount, Show } from 'solid-js';
import { useNavigate } from '@solidjs/router';
import { bills, payableBills, refreshBills, startBillsPolling } from '../cloud/billing';
import { session, user } from '../state';
import { daysLeft } from '../lib/plan';
import { rp } from '../pos/calc';
import { Icon, type IconName } from './icon';

/**
 * Lonceng notifikasi (pemilik): tagihan Sirko yang menunggu pembayaran (klik → lanjut bayar dengan
 * QR yang sama), pembayaran yang baru lunas, dan Paket Juragan yang akan berakhir.
 */

interface Notice {
  key: string;
  icon: IconName;
  tone: 'warn' | 'ok' | 'info';
  title: string;
  body: string;
  at: number;
  href: string;
  action: boolean; // perlu tindakan → selalu dihitung di lencana
}

const SEEN_KEY = 'sirko.notifSeenAt';
const readSeen = () => Number(localStorage.getItem(SEEN_KEY) ?? 0) || 0;
const [seenAt, setSeenAt] = createSignal(typeof localStorage === 'undefined' ? 0 : readSeen());

export function NotifBell() {
  const nav = useNavigate();
  const [open, setOpen] = createSignal(false);
  let root!: HTMLDivElement;

  onMount(() => startBillsPolling());
  const onDoc = (e: MouseEvent) => {
    if (open() && !root.contains(e.target as Node)) setOpen(false);
  };
  const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
  document.addEventListener('click', onDoc);
  document.addEventListener('keydown', onKey);
  onCleanup(() => {
    document.removeEventListener('click', onDoc);
    document.removeEventListener('keydown', onKey);
  });

  const notices = createMemo<Notice[]>(() => {
    const now = Date.now();
    const out: Notice[] = payableBills().map((b) => ({
      key: `p-${b.id}`,
      icon: 'hourglassTop',
      tone: 'warn',
      title: `Menunggu pembayaran · ${rp(b.total)}`,
      body: `${b.title} — bayar sebelum ${fmtWhen(b.expiresAt)}. Ketuk untuk membuka QR-nya.`,
      at: b.createdAt,
      href: `/tagihan#tagihan-${b.id}`,
      action: true,
    }));
    for (const b of bills() ?? []) {
      if (b.status === 'paid' && b.paidAt && now - b.paidAt < 7 * 86_400_000) {
        out.push({
          key: `d-${b.id}`,
          icon: 'checkCircle',
          tone: 'ok',
          title: 'Pembayaran diterima',
          body: `${b.title} · ${rp(b.total)} — ${b.kind === 'topup' ? 'Poin sudah masuk' : 'Paket Juragan aktif'}.`,
          at: b.paidAt,
          href: '/tagihan',
          action: false,
        });
      }
    }
    const p = session()?.plan;
    const left = p ? daysLeft(p, now) : null;
    if (left !== null && left <= 7) {
      out.push({
        key: 'plan-exp',
        icon: 'workspacePremium',
        tone: 'info',
        title: left > 0 ? `Paket Juragan berakhir ${left} hari lagi` : 'Paket Juragan sudah berakhir',
        body: 'Perpanjang agar multi-cabang, karyawan, dan laporan lengkap tetap aktif.',
        at: p?.expiresAt ?? now,
        href: '/langganan',
        action: true,
      });
    }
    return out.sort((a, b) => Number(b.action) - Number(a.action) || b.at - a.at);
  });

  const unread = () => notices().filter((x) => x.action || x.at > seenAt()).length;

  const toggle = () => {
    const next = !open();
    setOpen(next);
    if (next) {
      void refreshBills();
      const now = Date.now();
      localStorage.setItem(SEEN_KEY, String(now));
      setSeenAt(now);
    }
  };
  const go = (href: string) => {
    setOpen(false);
    nav(href);
    // Pindah ke tagihan yang sama di halaman yang sudah terbuka → gulir ke kartunya.
    const id = href.split('#')[1];
    if (id) setTimeout(() => document.getElementById(id)?.scrollIntoView({ block: 'start', behavior: 'smooth' }), 300);
  };

  return (
    <Show when={user()?.isOwner}>
      <div class="notif" ref={root}>
        <button
          class="m-icon-btn notif-btn"
          title="Notifikasi"
          aria-label={unread() ? `Notifikasi, ${unread()} baru` : 'Notifikasi'}
          aria-expanded={open()}
          onClick={toggle}
        >
          <Icon name="notifications" />
          <Show when={unread()}><span class="notif-dot">{unread() > 9 ? '9+' : unread()}</span></Show>
        </button>
        <Show when={open()}>
          <div class="notif-panel" role="dialog" aria-label="Notifikasi" tabindex="-1" ref={(el) => queueMicrotask(() => el.focus())} onKeyDown={(e) => { if (e.key === 'Escape') { setOpen(false); root?.querySelector<HTMLElement>('.notif-btn')?.focus(); } }}>
            <div class="notif-head">
              <b>Notifikasi</b>
              <button class="btn text sm" onClick={() => go('/tagihan')}>Tagihan Sirko</button>
            </div>
            <For each={notices()} fallback={<p class="notif-empty">Belum ada notifikasi.</p>}>
              {(x) => (
                <button class={`notif-item ${x.tone}`} onClick={() => go(x.href)}>
                  <Icon name={x.icon} size={22} />
                  <span>
                    <b>{x.title}</b>
                    <span>{x.body}</span>
                  </span>
                </button>
              )}
            </For>
          </div>
        </Show>
      </div>
    </Show>
  );
}

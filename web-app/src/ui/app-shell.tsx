import { createEffect, createMemo, createResource, createSignal, For, Show } from 'solid-js';
import { A, useLocation, useNavigate } from '@solidjs/router';
import { Icon } from './icon';
import { allowed, GROUPS, isActive, RAIL, pageTitle, TABS, type NavItem } from './nav';
import { ppobStatus } from '../cloud/ppob';
import { rp } from '../pos/calc';
import { PlanBadge } from './plan-badge';
import { NotifBell } from './notif-bell';
import { VERSION, VERSION_LABEL } from '../lib/version';
import { installWay } from '../lib/install';
import { startInstall } from './install';
import { activeStore, can, hasFeature, lockToUserPicker, online, sync, syncNow, user } from '../state';

/**
 * Kerangka aplikasi — satu sistem untuk HP & desktop (tata letak adaptif Material 3):
 *  - HP & tablet: app bar + bar turunan "← Judul" + NavigationBar bawah (AppShell Flutter).
 *  - Desktop: navigation drawer (sidebar) berisi menu yang SAMA + app bar judul halaman.
 * Elemen keduanya dirender; CSS memilih yang tampil (theme.css / mobile.css).
 */

/** Path relatif router (tanpa basis /app). */
export function usePath() {
  const loc = useLocation();
  return () => loc.pathname.replace(/^\/app(?=\/|$)/, '') || '/';
}

const LAINNYA: NavItem = { path: '/lainnya', label: 'Lainnya', icon: 'moreHoriz' };
const tabOf = (p: string) => TABS.find((t) => isActive(t, p))?.path ?? '/lainnya';
export const isFocusMode = (path: string) => path.startsWith('/kasir');
const isOwner = () => !!user()?.isOwner;
const ok = (i: NavItem) => allowed(i, can, isOwner());

/** Chip saldo Poin (PointsBalanceChip): ⚡ Rp… · "…" saat memuat · "–" saat offline. */
export function PointsChip() {
  const nav = useNavigate();
  const [st] = createResource(
    () => (online() && (can('ppobSell') || can('pointTopup')) ? sync.lastAt || 1 : false),
    async () => (await ppobStatus()).points.balance,
  );
  const label = () => (!online() ? '–' : st.loading && st() === undefined ? '…' : st.error ? '–' : rp(st() ?? 0));
  return (
    <Show when={can('ppobSell') || can('pointTopup')}>
      <button class="m-chip" onClick={() => nav('/ppob/poin')} title="Poin Sirko">
        <Icon name="bolt" size={18} />
        {label()}
      </button>
    </Show>
  );
}

/** Status sinkron — seperti aplikasi HP hanya muncul saat perlu perhatian (offline / sesi habis / ditolak). */
function SyncIcon() {
  const nav = useNavigate();
  const state = () => (!online() ? 'off' : sync.needsLogin || sync.rejected ? 'bad' : '');
  return (
    <Show when={state()}>
      <button
        class={`m-icon-btn sync-${state()}`}
        title={!online() ? `Offline — ${sync.dirty} perubahan menunggu dikirim` : sync.needsLogin ? 'Perlu masuk lagi' : `${sync.rejected} ditolak server`}
        onClick={() => (online() ? void syncNow({ full: true }) : nav('/data'))}
      >
        <Icon name={online() ? 'cloudSync' : 'cloudOff'} />
      </button>
    </Show>
  );
}

// ── HP ─────────────────────────────────────────────────────────────────────

/** App bar HP: tab utama = judul tab; halaman di dalamnya = "← Judul" (satu bar saja, tidak bertumpuk). */
export function MobileAppBar() {
  const nav = useNavigate();
  const path = usePath();
  const tab = createMemo(() => [...TABS, LAINNYA].find((t) => t.path === path()) ?? null);
  const firstTab = () => TABS.find(ok)?.path ?? '/lainnya';
  const back = () => {
    const parent = pageTitle(path())?.parent;
    if (parent) nav(parent);
    else if (history.length > 1) history.back();
    else nav('/lainnya');
  };
  return (
    <header class="m-appbar">
      <Show
        when={isFocusMode(path())}
        fallback={<Show when={!tab()}><button class="m-icon-btn" title="Kembali" aria-label="Kembali" onClick={back}><Icon name="arrowBack" /></button></Show>}
      >
        <button class="m-icon-btn" title="Beranda" aria-label="Ke Beranda" onClick={() => nav(firstTab())}><Icon name="home" /></button>
      </Show>
      <h1 class="m-title">{tab()?.label ?? pageTitle(path())?.title ?? 'Sirko'}</h1>
      <span class="spacer" />
      <SyncIcon />
      <NotifBell />
      <PointsChip />
    </header>
  );
}

export function MobileNav() {
  const nav = useNavigate();
  const path = usePath();
  const tabs = () => [...TABS.filter(ok), LAINNYA];
  return (
    <Show when={!isFocusMode(path())}>
      <nav class="m-nav" style={{ 'grid-template-columns': `repeat(${tabs().length}, 1fr)` }}>
        <For each={tabs()}>
          {(t) => {
            const on = () => tabOf(path()) === t.path;
            return (
              <button class={`m-nav-item ${on() ? 'on' : ''}`} aria-current={on() ? 'page' : undefined} onClick={() => nav(t.path)}>
                <span class="m-nav-pill"><Icon name={on() ? t.iconOn ?? t.icon : t.icon} /></span>
                <span class="m-nav-label">{t.label}</span>
              </button>
            );
          }}
        </For>
      </nav>
    </Show>
  );
}

export function useFocusClass() {
  const path = usePath();
  return () => isFocusMode(path());
}

// ── Desktop ────────────────────────────────────────────────────────────────

/**
 * Sidebar desktop: lebar (ikon + nama) atau ringkas (rel ikon bernama kecil) lewat hamburger; menu tidak
 * pernah hilang. Bawaan: ringkas di layar < 1280px supaya isi halaman lega. Pilihan diingat di browser ini.
 */
const SIDEBAR_KEY = 'sirko.sidebar';
function initialSidebar(): boolean {
  if (typeof localStorage === 'undefined') return true;
  const v = localStorage.getItem(SIDEBAR_KEY);
  return v ? v !== 'closed' : window.innerWidth >= 1280;
}
const [sidebarOpen, setSidebarOpen] = createSignal(initialSidebar());
export { sidebarOpen };
export function toggleSidebar() {
  const next = !sidebarOpen();
  setSidebarOpen(next);
  try {
    localStorage.setItem(SIDEBAR_KEY, next ? 'open' : 'closed');
  } catch {
    /* mode privat: cukup di memori */
  }
}

function DrawerLink(props: { item: NavItem; path: string }) {
  const on = () => isActive(props.item, props.path);
  return (
    <A href={props.item.path} class={`d-nav-item ${on() ? 'on' : ''}`} aria-current={on() ? 'page' : undefined} end={props.item.exact} title={sidebarOpen() ? undefined : props.item.label}>
      <Icon name={on() ? props.item.iconOn ?? props.item.icon : props.item.icon} />
      <span>{props.item.label}</span>
    </A>
  );
}

/** Navigation drawer desktop: menu sama dengan tab + halaman Lainnya aplikasi HP. */
export function DesktopSidebar(props: { onLogout: () => void }) {
  const nav = useNavigate();
  const path = usePath();
  let navEl: HTMLElement | undefined;
  // Menu panjang di layar pendek: halaman yang sedang dibuka selalu terlihat di menu.
  createEffect(() => {
    path();
    if (sidebarOpen()) queueMicrotask(() => navEl?.querySelector('.on')?.scrollIntoView({ block: 'nearest' }));
  });
  return (
    <aside class="side" id="sidebar">
      <div class="d-brand">
        <Show when={sidebarOpen()} fallback={<img src="/app/icon.svg" alt="Sirko" title={activeStore()?.name} />}>
          <img src="/app/lockup.png" alt="Sirko" />
          <span class="d-store">{activeStore()?.name}</span>
        </Show>
        <PlanBadge href={isOwner() ? '/langganan' : undefined} />
      </div>
      <nav class="d-nav" aria-label="Menu" ref={navEl}>
        <For each={TABS.filter(ok)}>{(i) => <DrawerLink item={i} path={path()} />}</For>
        <Show when={!sidebarOpen()}>
          <For each={RAIL.filter(ok)}>{(i) => <DrawerLink item={i} path={path()} />}</For>
          <DrawerLink item={LAINNYA} path={[...TABS, ...RAIL].some((t) => isActive(t, path())) ? '' : '/lainnya'} />
        </Show>
        <For each={sidebarOpen() ? GROUPS.filter((g) => g.items.some(ok)) : []}>
          {(g) => (
            <>
              <div class="d-nav-head">{g.title}</div>
              <For each={g.items.filter(ok)}>{(i) => <DrawerLink item={i} path={path()} />}</For>
            </>
          )}
        </For>
      </nav>
      <Show when={sidebarOpen()}>
      <div class="grow" />
      <div class="d-user">
        <span class="m-avatar">{(user()?.name ?? '?').trim().charAt(0).toUpperCase()}</span>
        <span class="m-row-text">
          <span class="m-row-title">{user()?.name}</span>
          <span class="m-row-sub">Masuk sebagai {isOwner() ? 'pemilik' : user()?.role}</span>
        </span>
      </div>
      <Show when={hasFeature('staff')}>
        <button class="d-nav-item" onClick={async () => { await lockToUserPicker(); nav('/pengguna'); }}>
          <Icon name="switchAccount" /><span>Ganti pengguna</span>
        </button>
      </Show>
      <a class="d-nav-item" href="/tutorial-penggunaan" target="_blank" rel="noopener"><Icon name="menuBook" /><span>Tutorial</span></a>
      <a class="d-nav-item" href="/kontak" target="_blank" rel="noopener"><Icon name="supportAgent" /><span>Bantuan</span></a>
      <Show when={isOwner()}>
        <button class="d-nav-item" onClick={() => props.onLogout()}><Icon name="logout" /><span>Keluar</span></button>
      </Show>
      </Show>
      <div class="d-version" title={VERSION_LABEL}>{sidebarOpen() ? VERSION_LABEL : `v${VERSION}`}</div>
    </aside>
  );
}

const fmtTime = (ms: number) => (ms ? new Date(ms).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : 'belum pernah');

/** Chip status sinkron desktop (ruang cukup → selalu tampil; klik = sinkron penuh). */
function SyncChip() {
  const state = () =>
    !online() ? { cls: 'off', text: 'Offline' }
    : sync.needsLogin ? { cls: 'bad', text: 'Perlu masuk lagi' }
    : sync.running ? { cls: 'warn', text: 'Menyinkron…' }
    : sync.rejected ? { cls: 'bad', text: `${sync.rejected} ditolak server` }
    : sync.dirty ? { cls: 'warn', text: `${sync.dirty} belum tersinkron` }
    : { cls: '', text: 'Tersinkron' };
  return (
    <button class="m-chip d-sync" title={`Sinkron terakhir: ${fmtTime(sync.lastAt)}`} onClick={() => void syncNow({ full: true })}>
      <span class={`dot ${state().cls}`} />
      {state().text}
    </button>
  );
}

/** App bar desktop: judul halaman (sama dengan aplikasi) + status sinkron + chip Poin. */
export function DesktopTopBar() {
  const path = usePath();
  const nav = useNavigate();
  const kasir = TABS.find((t) => t.path === '/kasir')!;
  return (
    <header class="top">
      <button
        class="m-icon-btn d-menu"
        title={sidebarOpen() ? 'Ringkas menu' : 'Lebarkan menu'}
        aria-label={sidebarOpen() ? 'Ringkas menu' : 'Lebarkan menu'}
        aria-expanded={sidebarOpen()}
        aria-controls="sidebar"
        onClick={toggleSidebar}
      >
        <Icon name={sidebarOpen() ? 'menuOpen' : 'menu'} />
      </button>
      <h1 class="m-title">{pageTitle(path())?.title ?? 'Sirko'}</h1>
      <span class="spacer" />
      <Show when={!isFocusMode(path()) && ok(kasir)}>
        <button class="btn tonal d-kasir" onClick={() => nav('/kasir')}><Icon name="pointOfSale" size={20} />Buka Kasir</button>
      </Show>
      <Show when={installWay() && !isFocusMode(path())}>
        <button class="m-chip" title="Pasang Sirko sebagai aplikasi di komputer ini" onClick={startInstall}><Icon name="installDesktop" size={18} />Pasang aplikasi</button>
      </Show>
      <SyncChip />
      <NotifBell />
      <PointsChip />
    </header>
  );
}

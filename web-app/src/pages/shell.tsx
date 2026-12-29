import { ask } from '../ui/ask';
import { createEffect, createResource, ErrorBoundary, For, on, onCleanup, onMount, Show, type ParentProps } from 'solid-js';
import { A, useLocation, useNavigate } from '@solidjs/router';
import { SYNC_TABLES } from '../db/db';
import { DesktopSidebar, DesktopTopBar, MobileAppBar, MobileNav, sidebarOpen, useFocusClass } from '../ui/app-shell';
import { Icon } from '../ui/icon';
import { Beranda } from './beranda';
import { db, online, signOut, sync, syncNow, unsyncedEverywhere, user } from '../state';

const fmtTime = (ms: number) => (ms ? new Date(ms).toLocaleString('id-ID', { dateStyle: 'medium', timeStyle: 'short' }) : 'belum pernah');

/** Keluar akun: peringatkan perubahan yang belum tersinkron, lalu hapus data toko dari browser. */
export async function confirmLogout(nav: (to: string, o?: { replace?: boolean }) => void): Promise<void> {
  const n = await unsyncedEverywhere();
  const warn = n
    ? `Masih ada ${n} perubahan yang BELUM tersinkron${online() ? ' (akan dicoba dikirim dulu)' : ' dan tidak ada internet — perubahan itu akan HILANG'}.\n\n`
    : '';
  if (!(await ask({ title: 'Keluar dari Sirko?', text: `${warn}Data toko di browser ini dihapus dan diambil lagi saat Anda masuk.`, ok: 'Keluar', danger: true }))) return;
  await signOut();
  nav('/masuk', { replace: true });
}

/** Satu halaman rusak tidak boleh mengosongkan aplikasi: jelaskan, beri jalan keluar, menu tetap hidup.
 * Reset ditunda satu putaran: halaman baru harus sudah terpasang, bukan halaman rusak yang dicoba lagi. */
function PageError(props: { err: unknown; reset: () => void }) {
  const loc = useLocation();
  createEffect(on(() => loc.pathname, () => setTimeout(props.reset, 0), { defer: true }));
  onMount(() => console.error(props.err));
  return (
    <div class="m-empty" role="alert">
      <Icon name="warningAmber" size={56} />
      <b>Halaman ini gagal dibuka</b>
      <span>Data dan transaksi Anda tetap aman di perangkat ini. Muat ulang untuk mencoba lagi; pilihan tampilan Kasir ikut dikembalikan ke awal.</span>
      <button class="btn primary big" onClick={() => {
        // Pilihan tampilan (chip, keranjang kecil) dikembalikan ke awal; data toko tidak disentuh.
        for (const k of ['sirko.terlaris', 'sirko.cartMin']) try { localStorage.removeItem(k); } catch { /* mode privat */ }
        location.reload();
      }}><Icon name="sync" size={18} />Muat ulang</button>
    </div>
  );
}

export function Shell(props: ParentProps) {
  const nav = useNavigate();
  const focus = useFocusClass();
  // HP: tombol tambah mengecil jadi ikon saat daftar digulir, supaya tidak menutupi isi baris.
  const onScroll = () => document.body.classList.toggle('scrolled', scrollY > 24);
  onMount(() => addEventListener('scroll', onScroll, { passive: true }));
  onCleanup(() => removeEventListener('scroll', onScroll));
  return (
    <div class="shell" classList={{ 'm-focus': focus(), 'd-collapsed': !sidebarOpen() }}>
      <DesktopSidebar onLogout={() => void confirmLogout(nav)} />
      <div class="main">
        <DesktopTopBar />
        <MobileAppBar />
        <Show when={sync.needsLogin}>
          <div class="alert warn">
            Sesi toko ini di server berakhir. Data tetap aman di browser, tapi belum bisa sinkron.{' '}
            <Show when={user()?.isOwner}><A href="/masuk">Masuk lagi</A></Show>
          </div>
        </Show>
        <Show when={online() && sync.running && !sync.lastAt}>
          <div class="first-sync" role="status"><span class="spin" />Mengambil data toko… Sebentar ya, produk dan transaksi segera tampil.</div>
        </Show>
        <main class="content"><ErrorBoundary fallback={(err, reset) => <PageError err={err} reset={reset} />}>{props.children}</ErrorBoundary></main>
        <MobileNav />
      </div>
    </div>
  );
}

/** Beranda — satu tampilan untuk HP & desktop (sama dengan DashboardPage aplikasi). */
export function HomePage() {
  return <Beranda />;
}

/** Nama tabel sinkron dalam bahasa sehari-hari. */
const TABLE_LABEL: Record<string, string> = {
  business: 'Data toko', users: 'Karyawan', units: 'Satuan', categories: 'Kategori', customers: 'Pelanggan', suppliers: 'Supplier',
  products: 'Produk', product_variants: 'Varian produk', wholesale_prices: 'Harga grosir', wallets: 'Dompet kas', wallet_transactions: 'Mutasi kas',
  app_settings: 'Pengaturan', transactions: 'Transaksi', transaction_items: 'Barang terjual', payments: 'Pembayaran', stock_logs: 'Catatan stok',
  bills: 'Shift kasir', credit_payments: 'Pembayaran hutang', installments: 'Cicilan', purchases: 'Pembelian', purchase_items: 'Barang dibeli',
  stock_opnames: 'Stok opname', stock_opname_items: 'Hitungan opname', receipt_presets: 'Format struk',
};
const tableLabel = (t: string) => TABLE_LABEL[t] ?? t.replace(/_/g, ' ');

/** Isi data toko di browser + status sinkron per tabel. */
export function DataPage() {
  const [rows] = createResource(
    () => [db(), sync.lastAt, sync.dirty] as const,
    async ([d]) => {
      if (!d) return [];
      const out: Array<{ table: string; total: number; dirty: number; rejected: number }> = [];
      for (const t of SYNC_TABLES) {
        const total = await d.t(t).count();
        if (!total) continue;
        out.push({ table: t, total, dirty: await d.t(t).where('_dirty').equals(1).count(), rejected: await d.t(t).where('_dirty').equals(2).count() });
      }
      return out;
    },
  );
  const [errors] = createResource(
    () => [db(), sync.rejected] as const,
    async ([d]) => {
      if (!d) return [];
      const out: Array<{ table: string; id: string; err: string }> = [];
      for (const t of SYNC_TABLES) for (const r of await d.t(t).where('_dirty').equals(2).limit(20).toArray()) out.push({ table: t, id: r.id, err: String(r._syncError ?? '') });
      return out;
    },
  );
  const [quota] = createResource(async () => {
    const e = await navigator.storage?.estimate?.();
    const persisted = await navigator.storage?.persisted?.();
    return e ? { used: (e.usage ?? 0) / 1048576, quota: (e.quota ?? 0) / 1048576, persisted } : null;
  });
  return (
    <>
      <h1>Data & sinkron</h1>
      <div class="card sync-hero">
        <Icon name={!online() ? 'cloudOff' : sync.running || sync.dirty || sync.rejected ? 'cloudSync' : 'checkCircle'} size={40} />
        <span class="m-row-text">
          <b>{!online() ? 'Sedang offline' : sync.running ? 'Sedang menyinkron…' : sync.rejected ? `${sync.rejected} data ditolak server` : sync.dirty ? `${sync.dirty} perubahan menunggu dikirim` : 'Semua data sudah tersinkron'}</b>
          <span class="mut">Terakhir: {fmtTime(sync.lastAt)}. Aplikasi tetap jalan tanpa internet; perubahan dikirim otomatis saat online.</span>
        </span>
        <button class="btn primary" disabled={sync.running || !online()} onClick={() => void syncNow({ full: true })}>
          {sync.running ? 'Menyinkron…' : 'Sinkron sekarang'}
        </button>
      </div>
      <Show when={sync.error}><div class="alert err">{sync.error}</div></Show>
      <Show when={(errors() ?? []).length}>
        <div class="alert err">
          <b>Ditolak server</b> (tidak dikirim ulang otomatis):
          <ul>
            <For each={errors()}>{(e) => <li class="small">{tableLabel(e.table)} · {e.id.slice(0, 8)} — {e.err}</li>}</For>
          </ul>
        </div>
      </Show>
      <div class="card">
        <h2>Isi data di browser ini</h2>
        <table class="list">
          <thead><tr><th>Data</th><th class="num">Jumlah</th><th class="num">Belum terkirim</th><th class="num">Ditolak</th></tr></thead>
          <tbody>
            <For each={rows()} fallback={<tr><td colspan="4" class="mut">Belum ada data.</td></tr>}>
              {(r) => <tr><td>{tableLabel(r.table)}</td><td class="num">{r.total}</td><td class="num">{r.dirty || '—'}</td><td class="num">{r.rejected || '—'}</td></tr>}
            </For>
          </tbody>
        </table>
      </div>
      <Show when={quota()}>
        <p class="mut small" style={{ 'margin-top': '12px' }}>
          Penyimpanan browser: {quota()!.used.toFixed(1)} MB dipakai dari ±{Math.round(quota()!.quota)} MB ·{' '}
          {quota()!.persisted ? 'permanen (tidak dibersihkan otomatis)' : 'belum permanen — browser bisa membersihkannya saat ruang penuh'}
        </p>
      </Show>
    </>
  );
}

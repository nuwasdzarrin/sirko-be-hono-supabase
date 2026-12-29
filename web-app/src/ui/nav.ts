import type { IconName } from './icon';
import type { Permission } from '../lib/permissions';

/**
 * Satu sumber menu untuk HP & desktop — label, ikon & izin sama dengan aplikasi Flutter
 * (AppConstants.destinations + MorePage). HP: TABS = NavigationBar bawah, OWNER + MORE = halaman
 * Lainnya. Desktop: semuanya di sidebar (tanpa halaman Lainnya, tanpa Pintasan ganda di Beranda).
 */
export interface NavItem {
  path: string;
  label: string;
  icon: IconName;
  iconOn?: IconName;
  perm?: Permission;
  ownerOnly?: boolean;
  /** Keterangan (kartu di halaman Lainnya HP). */
  sub?: string;
  /** Aktif hanya bila path persis sama (mis. /pembelian vs /pembelian/supplier). */
  exact?: boolean;
}

/** Tab utama (NavigationBar HP). "Lainnya" ditambahkan oleh kerangka HP. */
export const TABS: NavItem[] = [
  { path: '/', label: 'Beranda', icon: 'home', iconOn: 'homeFilled', perm: 'dashboardAccess', exact: true },
  { path: '/kasir', label: 'Kasir', icon: 'pointOfSale', iconOn: 'pointOfSaleFilled', perm: 'transactionList' },
  { path: '/produk', label: 'Produk', icon: 'inventory2', iconOn: 'inventory2Filled', perm: 'productManagement' },
  { path: '/laporan', label: 'Laporan', icon: 'barChart', iconOn: 'barChartFilled', perm: 'transactionExport' },
];

/** Kartu khusus pemilik di atas grid Lainnya. */
export const OWNER: NavItem[] = [
  { path: '/langganan', label: 'Paket Juragan', icon: 'workspacePremium', ownerOnly: true, sub: 'Multi-cabang, karyawan, laporan Excel/PDF, logo struk' },
  { path: '/ppob/poin', label: 'Poin Sirko', icon: 'bolt', ownerOnly: true, sub: 'Saldo, top-up & mutasi Poin untuk PPOB' },
  { path: '/tagihan', label: 'Tagihan Sirko', icon: 'requestQuote', ownerOnly: true, sub: 'Pembayaran top-up & langganan: lanjut bayar & riwayat' },
  { path: '/toko', label: 'Toko Saya', icon: 'storefront', ownerOnly: true, sub: 'Pindah toko, tambah cabang, laporan gabungan' },
];

/** Grid menu Lainnya (urutan aplikasi HP; item yang belum ada di web dilewati). */
export const MORE: NavItem[] = [
  { path: '/transaksi', label: 'Riwayat Transaksi', icon: 'receiptLong', perm: 'transactionList' },
  { path: '/katalog', label: 'Katalog Umum', icon: 'menuBook', perm: 'productManagement' },
  { path: '/pelanggan', label: 'Pelanggan', icon: 'peopleAlt', perm: 'customerManagement' },
  { path: '/shift', label: 'Shift Kasir', icon: 'schedule', perm: 'transactionList' },
  { path: '/kas', label: 'Kas & Dompet', icon: 'wallet', perm: 'walletView' },
  { path: '/pembelian/supplier', label: 'Supplier', icon: 'storefront', perm: 'productManagement', exact: true },
  { path: '/pembelian', label: 'Pembelian', icon: 'localShipping', perm: 'productManagement', exact: true },
  { path: '/pembelian/opname', label: 'Stok Opname', icon: 'factCheck', perm: 'productManagement', exact: true },
  { path: '/ringkasan-karyawan', label: 'Ringkasan Karyawan', icon: 'badge', perm: 'employeeSummary' },
  { path: '/karyawan', label: 'Karyawan', icon: 'manageAccounts', perm: 'userService' },
  { path: '/data', label: 'Sinkronisasi', icon: 'cloudSync', perm: 'settingCompany' },
  { path: '/pengaturan', label: 'Pengaturan', icon: 'settings', perm: 'settingCompany' },
];

/** Kelompok menu di sidebar komputer (isi = MORE + OWNER, dikelompokkan agar cepat dicari). */
const pick = (...paths: string[]) => paths.map((p) => [...MORE, ...OWNER].find((i) => i.path === p)!);
export const GROUPS: Array<{ title: string; items: NavItem[] }> = [
  { title: 'Penjualan', items: pick('/transaksi', '/pelanggan', '/shift') },
  { title: 'Barang', items: pick('/pembelian', '/pembelian/supplier', '/pembelian/opname', '/katalog') },
  { title: 'Keuangan & tim', items: pick('/kas', '/karyawan', '/ringkasan-karyawan') },
  { title: 'Akun Sirko', items: pick('/toko', '/langganan', '/ppob/poin', '/tagihan') },
  { title: 'Lainnya', items: pick('/pengaturan', '/data') },
];

/** Menu di rel ringkas (layar laptop/tablet): muat tanpa digulir; sisanya lewat "Lainnya". */
export const RAIL: NavItem[] = pick('/transaksi', '/shift', '/pelanggan', '/pembelian', '/kas', '/pengaturan')
  .map((i) => (i.path === '/pembelian' ? { ...i, exact: false } : i)); // Supplier & Stok opname = tab di Pembelian

export const allowed = (i: NavItem, can: (p: Permission) => boolean, isOwner: boolean) =>
  (!i.ownerOnly || isOwner) && (!i.perm || can(i.perm));

export const isActive = (i: NavItem, path: string) =>
  i.exact || i.path === '/' ? path === i.path : path === i.path || path.startsWith(`${i.path}/`);

/** Judul halaman (app bar desktop & bar turunan HP), sama dengan judul layar aplikasi HP. */
const TITLES: Array<[RegExp, string, string]> = [
  [/^\/$/, 'Beranda', ''],
  [/^\/kasir/, 'Kasir', ''],
  [/^\/produk\/baru$/, 'Produk Baru', '/produk'],
  [/^\/produk\/.+/, 'Edit Produk', '/produk'],
  [/^\/produk$/, 'Produk', ''],
  [/^\/laporan/, 'Laporan', ''],
  [/^\/lainnya$/, 'Lainnya', ''],
  [/^\/transaksi\/.+/, 'Detail Transaksi', '/transaksi'],
  [/^\/transaksi$/, 'Riwayat Transaksi', ''],
  [/^\/pelanggan\/baru$/, 'Pelanggan Baru', '/pelanggan'],
  [/^\/pelanggan\/.+/, 'Detail Pelanggan', '/pelanggan'],
  [/^\/pelanggan$/, 'Pelanggan', ''],
  [/^\/kas\/.+/, 'Detail Kas', '/kas'],
  [/^\/kas$/, 'Kas & Dompet', ''],
  [/^\/karyawan$/, 'Karyawan', ''],
  [/^\/shift$/, 'Shift Kasir', ''],
  [/^\/katalog\/usulan$/, 'Usulan Saya', '/katalog'],
  [/^\/katalog$/, 'Katalog Umum', ''],
  [/^\/ringkasan-karyawan$/, 'Ringkasan Karyawan', ''],
  [/^\/pembelian\/supplier$/, 'Supplier', ''],
  [/^\/pembelian\/opname$/, 'Stok Opname', ''],
  [/^\/pembelian/, 'Pembelian', ''],
  [/^\/ppob\/poin$/, 'Poin Sirko', ''],
  [/^\/ppob\/riwayat$/, 'Riwayat PPOB', ''],
  [/^\/ppob/, 'Poin Sirko', ''],
  [/^\/toko\/laporan/, 'Laporan Gabungan', '/toko'],
  [/^\/toko\/transfer/, 'Transfer Stok', '/toko'],
  [/^\/toko/, 'Toko Saya', ''],
  [/^\/langganan$/, 'Paket Juragan', ''],
  [/^\/tagihan$/, 'Tagihan Sirko', ''],
  [/^\/data$/, 'Sinkronisasi', ''],
  [/^\/pengaturan$/, 'Pengaturan', ''],
];

export function pageTitle(path: string): { title: string; parent: string } | null {
  const hit = TITLES.find(([re]) => re.test(path));
  return hit ? { title: hit[1], parent: hit[2] } : null;
}

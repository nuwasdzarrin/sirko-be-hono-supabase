import postgres from 'postgres';

/**
 * Sekali sebelum semua test: hapus sisa hitungan login gagal (IP test = "unknown") di DB uji.
 * Tanpa ini, menjalankan ulang test beberapa kali dalam 15 menit berujung 429 di suite acak.
 */
export default async function setup() {
  const url = process.env.TEST_DATABASE_URL ?? 'postgresql://postgres:postgres@localhost:5432/sirko_test';
  if (/supabase\.(co|com)/i.test(url)) return; // env.setup.ts menolak DB ini
  const sql = postgres(url, { max: 1, connect_timeout: 3, onnotice: () => {} });
  try {
    await sql`DELETE FROM auth_throttle WHERE key IN ('ip:unknown', 'adm-ip:unknown')`;
  } catch {
    // DB mati / belum dimigrasi → contract test men-skip dirinya sendiri.
  } finally {
    await sql.end({ timeout: 2 });
  }
}

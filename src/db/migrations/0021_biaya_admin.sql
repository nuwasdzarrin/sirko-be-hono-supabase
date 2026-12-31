-- 0021_biaya_admin.sql — label "kode unik" → "biaya admin" pada teks yang tersimpan (catatan pembayaran
-- & artikel). Biaya admin tidak lagi menjadi Poin; ledger lama (append-only) sengaja tidak diubah.
UPDATE app_config
SET value = replace(replace(value::text, '3 digit kode unik', 'biaya admin'), 'kode unik', 'biaya admin')::jsonb
WHERE value::text LIKE '%kode unik%';

UPDATE site_posts
SET body_md = replace(replace(body_md, 'kode uniknya', 'biaya adminnya'), 'kode unik', 'biaya admin')
WHERE body_md LIKE '%kode unik%';

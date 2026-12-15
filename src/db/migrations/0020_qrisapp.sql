-- 0020_qrisapp.sql — Pembayaran QRIS dinamis via QRISApp untuk top-up Poin & langganan Juragan.
-- Tiap permintaan bayar punya invoice QRISApp sendiri (QR berisi nominal + kode unik dari QRISApp);
-- lunas → dikonfirmasi otomatis (webhook / rekonsiliasi). Baris lama (tanpa invoice) = mode manual.

ALTER TABLE point_topups
  ADD COLUMN IF NOT EXISTS qrisapp_invoice_id text,
  ADD COLUMN IF NOT EXISTS qr_string text,
  ADD COLUMN IF NOT EXISTS qr_image_url text,
  ADD COLUMN IF NOT EXISTS pay_url text;

ALTER TABLE subscription_payments
  ADD COLUMN IF NOT EXISTS qrisapp_invoice_id text,
  ADD COLUMN IF NOT EXISTS qr_string text,
  ADD COLUMN IF NOT EXISTS qr_image_url text,
  ADD COLUMN IF NOT EXISTS pay_url text;

CREATE UNIQUE INDEX IF NOT EXISTS uq_point_topups_qrisapp
  ON point_topups (qrisapp_invoice_id) WHERE qrisapp_invoice_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS uq_sub_payments_qrisapp
  ON subscription_payments (qrisapp_invoice_id) WHERE qrisapp_invoice_id IS NOT NULL;

-- Kode unik QRISApp bisa 0..(max_codes); keunikan nominal dijamin QRISApp per QRIS, jadi indeks
-- "nominal pending unik" lokal hanya berlaku untuk mode manual (tanpa invoice).
ALTER TABLE point_topups DROP CONSTRAINT IF EXISTS point_topups_unique_code_check;
ALTER TABLE point_topups ADD CONSTRAINT point_topups_unique_code_check CHECK (unique_code BETWEEN 0 AND 999);
ALTER TABLE subscription_payments DROP CONSTRAINT IF EXISTS subscription_payments_unique_code_check;
ALTER TABLE subscription_payments ADD CONSTRAINT subscription_payments_unique_code_check CHECK (unique_code BETWEEN 0 AND 999);

DROP INDEX IF EXISTS uq_point_topups_pending_amount;
CREATE UNIQUE INDEX IF NOT EXISTS uq_point_topups_pending_amount
  ON point_topups (transfer_amount) WHERE status = 'pending' AND qrisapp_invoice_id IS NULL;
DROP INDEX IF EXISTS uq_sub_payments_pending_amount;
CREATE UNIQUE INDEX IF NOT EXISTS uq_sub_payments_pending_amount
  ON subscription_payments (amount) WHERE status = 'pending' AND qrisapp_invoice_id IS NULL;

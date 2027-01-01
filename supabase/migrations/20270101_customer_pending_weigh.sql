-- =============================================================================
-- Migration: Alur Pelanggan (member) dengan status 'menunggu_ditimbang'
-- =============================================================================
-- PENTING:
-- - Jalankan file ini di Supabase SQL Editor SETELAH backup database.
-- - Rollback tersedia di:
--   supabase/migrations/20270101_customer_pending_weigh.rollback.sql
-- =============================================================================

BEGIN;

-- 1. Izinkan status 'menunggu_ditimbang' pada orders.status
ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check
  CHECK (
    status IN (
      'menunggu_ditimbang',
      'antri',
      'dicuci',
      'setrika',
      'siap_diambil',
      'selesai'
    )
  );

-- 2. Izinkan weight_or_qty NULL saat pesanan masih 'menunggu_ditimbang'
ALTER TABLE public.orders
  ALTER COLUMN weight_or_qty DROP NOT NULL;

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_weight_or_qty_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_weight_or_qty_check
  CHECK (weight_or_qty IS NULL OR weight_or_qty > 0);

-- 3. Perbarui trigger integritas pesanan:
--    - Member (pelanggan) saat INSERT: paksa customer_id = auth.uid(),
--      status = 'menunggu_ditimbang', weight_or_qty = NULL, total_price = 0.
--    - Staff (kasir/admin) saat INSERT: wajib weight_or_qty > 0,
--      paksa status = 'antri', hitung total_price & due_at dari DB.
--    - Staff saat UPDATE (menimbang / koreksi): hitung ulang total_price
--      dan otomatis ubah 'menunggu_ditimbang' -> 'antri' begitu berat diisi.
CREATE OR REPLACE FUNCTION public.enforce_order_integrity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_price INTEGER;
  v_duration_hours INTEGER;
  v_is_staff BOOLEAN;
BEGIN
  SELECT price, duration_hours
    INTO v_price, v_duration_hours
  FROM public.services
  WHERE id = NEW.service_id;

  IF v_price IS NULL THEN
    RAISE EXCEPTION 'Layanan tidak ditemukan.';
  END IF;

  v_is_staff := (auth.uid() IS NULL) OR public.is_staff();

  IF TG_OP = 'INSERT' THEN
    IF NOT v_is_staff THEN
      -- Pesanan dari pelanggan (member): belum ditimbang
      NEW.customer_id := auth.uid();
      NEW.status := 'menunggu_ditimbang';
      NEW.weight_or_qty := NULL;
      NEW.total_price := 0;
      NEW.due_at := NULL;
    ELSE
      -- Pesanan dari kasir/admin: wajib sudah ada berat/jumlah
      IF NEW.weight_or_qty IS NULL OR NEW.weight_or_qty <= 0 THEN
        RAISE EXCEPTION 'Berat atau jumlah cucian harus lebih dari 0.';
      END IF;
      NEW.status := 'antri';
      NEW.total_price := ROUND(v_price * NEW.weight_or_qty)::INTEGER;
      IF NEW.due_at IS NULL THEN
        NEW.due_at := NOW() + make_interval(hours => v_duration_hours);
      END IF;
    END IF;
    RETURN NEW;
  END IF;

  -- UPDATE: hanya staff (dijaga RLS), hitung ulang total di database
  IF OLD.status = 'menunggu_ditimbang'
     AND NEW.weight_or_qty IS NOT NULL
     AND NEW.weight_or_qty > 0 THEN
    NEW.total_price := ROUND(v_price * NEW.weight_or_qty)::INTEGER;
    IF NEW.status = 'menunggu_ditimbang' THEN
      NEW.status := 'antri';
    END IF;
    IF NEW.due_at IS NULL THEN
      NEW.due_at := NOW() + make_interval(hours => v_duration_hours);
    END IF;
  ELSIF NEW.weight_or_qty IS NOT NULL
     AND (NEW.service_id IS DISTINCT FROM OLD.service_id
          OR NEW.weight_or_qty IS DISTINCT FROM OLD.weight_or_qty) THEN
    NEW.total_price := ROUND(v_price * NEW.weight_or_qty)::INTEGER;
  END IF;

  RETURN NEW;
END;
$$;

COMMIT;

-- =============================================================================
-- Rollback: Kembalikan orders sebelum status 'menunggu_ditimbang'
-- =============================================================================

BEGIN;

-- Pastikan tidak ada data menunggu_ditimbang sebelum mengembalikan constraint
UPDATE public.orders
  SET status = 'antri'
  WHERE status = 'menunggu_ditimbang';

UPDATE public.orders
  SET weight_or_qty = 1
  WHERE weight_or_qty IS NULL;

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_status_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_status_check
  CHECK (status IN ('antri', 'dicuci', 'setrika', 'siap_diambil', 'selesai'));

ALTER TABLE public.orders
  DROP CONSTRAINT IF EXISTS orders_weight_or_qty_check;

ALTER TABLE public.orders
  ADD CONSTRAINT orders_weight_or_qty_check
  CHECK (weight_or_qty > 0);

ALTER TABLE public.orders
  ALTER COLUMN weight_or_qty SET NOT NULL;

CREATE OR REPLACE FUNCTION public.enforce_order_integrity()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_price INTEGER;
  v_duration_hours INTEGER;
BEGIN
  SELECT price, duration_hours
    INTO v_price, v_duration_hours
  FROM public.services
  WHERE id = NEW.service_id;

  IF v_price IS NULL THEN
    RAISE EXCEPTION 'Layanan tidak ditemukan.';
  END IF;

  IF TG_OP = 'INSERT' THEN
    NEW.status := 'antri';
    NEW.total_price := ROUND(v_price * NEW.weight_or_qty)::INTEGER;
    IF NEW.due_at IS NULL THEN
      NEW.due_at := NOW() + make_interval(hours => v_duration_hours);
    END IF;
  ELSIF NEW.service_id IS DISTINCT FROM OLD.service_id
     OR NEW.weight_or_qty IS DISTINCT FROM OLD.weight_or_qty THEN
    NEW.total_price := ROUND(v_price * NEW.weight_or_qty)::INTEGER;
  END IF;

  RETURN NEW;
END;
$$;

COMMIT;

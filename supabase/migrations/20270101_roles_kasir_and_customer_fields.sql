-- =============================================================================
-- Migration: Peran kasir, proteksi profiles.role, proteksi admin terakhir,
--            dan kolom customer_name / customer_phone pada orders.
-- =============================================================================
-- PENTING:
-- - Jalankan file ini di Supabase SQL Editor SETELAH backup database.
-- - Kolom order_code, due_at, dan status 'selesai' sudah ada di schema.sql
--   sehingga tidak perlu diubah.
-- - Rollback tersedia di:
--   supabase/migrations/20270101_roles_kasir_and_customer_fields.rollback.sql
-- =============================================================================

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Tambah nilai peran 'kasir' pada profiles.role (default tetap 'member')
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('admin', 'kasir', 'member'));

-- -----------------------------------------------------------------------------
-- 2. Tambah customer_name dan customer_phone (nullable agar data lama aman)
--    Validasi wajib diisi untuk kasir dilakukan di form & server action.
-- -----------------------------------------------------------------------------
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS customer_name TEXT,
  ADD COLUMN IF NOT EXISTS customer_phone TEXT;

-- -----------------------------------------------------------------------------
-- 3. Helper functions dengan SECURITY DEFINER & search_path terkunci
--    (mencegah rekursi RLS pada public.profiles)
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

CREATE OR REPLACE FUNCTION public.is_staff()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('admin', 'kasir')
  );
$$;

-- -----------------------------------------------------------------------------
-- 4. Trigger: Cegah eskalasi role saat INSERT maupun UPDATE
--            & cegah turunkan admin terakhir
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.guard_profile_role_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  remaining_admins INTEGER;
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      NEW.role := 'member';
    END IF;
    RETURN NEW;
  END IF;

  IF NEW.role IS DISTINCT FROM OLD.role THEN
    -- Izinkan perubahan langsung dari service_role / postgres (SQL Editor)
    IF auth.uid() IS NOT NULL AND NOT public.is_admin() THEN
      RAISE EXCEPTION 'Hanya admin yang dapat mengubah peran pengguna.';
    END IF;

    -- Cegah admin terakhir menurunkan perannya sendiri
    IF OLD.role = 'admin' AND NEW.role <> 'admin' THEN
      SELECT COUNT(*) INTO remaining_admins
      FROM public.profiles
      WHERE role = 'admin' AND id <> OLD.id;

      IF remaining_admins = 0 THEN
        RAISE EXCEPTION 'Tidak dapat menurunkan peran admin terakhir.';
      END IF;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_guard_profile_role_change ON public.profiles;
CREATE TRIGGER trg_guard_profile_role_change
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW
  EXECUTE FUNCTION public.guard_profile_role_change();

-- -----------------------------------------------------------------------------
-- 4b. Trigger: Hitung total_price & paksa status awal 'antri' di database
--              (mencegah manipulasi lewat Supabase client API langsung)
-- -----------------------------------------------------------------------------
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

DROP TRIGGER IF EXISTS trg_enforce_order_integrity ON public.orders;
CREATE TRIGGER trg_enforce_order_integrity
  BEFORE INSERT OR UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.enforce_order_integrity();

-- -----------------------------------------------------------------------------
-- 5. Perbarui RLS public.profiles
--    - User hanya bisa update profil miliknya (role tetap dijaga trigger)
--    - Admin bisa update profil/role user lain (Kelola kasir)
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "profiles_update_admin" ON public.profiles;
CREATE POLICY "profiles_update_admin" ON public.profiles
  FOR UPDATE USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- -----------------------------------------------------------------------------
-- 6. Perbarui RLS public.orders agar admin & kasir bisa kelola pesanan,
--    dan hanya admin yang bisa menghapus/membatalkan pesanan.
-- -----------------------------------------------------------------------------
DROP POLICY IF EXISTS "orders_select_own_or_admin" ON public.orders;
CREATE POLICY "orders_select_own_or_admin" ON public.orders
  FOR SELECT USING (auth.uid() = customer_id OR public.is_staff());

DROP POLICY IF EXISTS "orders_insert_own_or_admin" ON public.orders;
CREATE POLICY "orders_insert_own_or_admin" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = customer_id OR public.is_staff());

DROP POLICY IF EXISTS "orders_update_admin_only" ON public.orders;
DROP POLICY IF EXISTS "orders_update_admin_or_own" ON public.orders;
CREATE POLICY "orders_update_staff" ON public.orders
  FOR UPDATE USING (public.is_staff())
  WITH CHECK (public.is_staff());

DROP POLICY IF EXISTS "orders_delete_admin" ON public.orders;
CREATE POLICY "orders_delete_admin" ON public.orders
  FOR DELETE USING (public.is_admin());

-- order_tags: izinkan staff (admin & kasir) mengelola label pesanan
DROP POLICY IF EXISTS "order_tags_select_own_or_admin" ON public.order_tags;
CREATE POLICY "order_tags_select_own_or_admin" ON public.order_tags
  FOR SELECT USING (
    public.is_staff() OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.customer_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "order_tags_write_own_or_admin" ON public.order_tags;
CREATE POLICY "order_tags_write_own_or_admin" ON public.order_tags
  FOR ALL USING (
    public.is_staff() OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.customer_id = auth.uid()
    )
  );

COMMIT;

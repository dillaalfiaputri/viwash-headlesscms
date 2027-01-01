-- =============================================================================
-- Rollback Migration: Kembalikan ke schema.sql sebelum dukungan peran 'kasir'
-- =============================================================================
-- CATATAN: Jika ada user yang sudah diberi role 'kasir', turunkan dulu ke
-- 'member' sebelum menjalankan constraint CHECK lama.
-- =============================================================================

BEGIN;

-- 1. Kembalikan RLS orders & order_tags ke versi admin-only
DROP POLICY IF EXISTS "orders_select_own_or_admin" ON public.orders;
CREATE POLICY "orders_select_own_or_admin" ON public.orders
  FOR SELECT USING (auth.uid() = customer_id OR public.is_admin());

DROP POLICY IF EXISTS "orders_insert_own_or_admin" ON public.orders;
CREATE POLICY "orders_insert_own_or_admin" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = customer_id OR public.is_admin());

DROP POLICY IF EXISTS "orders_update_staff" ON public.orders;
DROP POLICY IF EXISTS "orders_update_admin_only" ON public.orders;
CREATE POLICY "orders_update_admin_only" ON public.orders
  FOR UPDATE USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "order_tags_select_own_or_admin" ON public.order_tags;
CREATE POLICY "order_tags_select_own_or_admin" ON public.order_tags
  FOR SELECT USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.customer_id = auth.uid()
    )
  );

DROP POLICY IF EXISTS "order_tags_write_own_or_admin" ON public.order_tags;
CREATE POLICY "order_tags_write_own_or_admin" ON public.order_tags
  FOR ALL USING (
    public.is_admin() OR EXISTS (
      SELECT 1 FROM public.orders o
      WHERE o.id = order_id AND o.customer_id = auth.uid()
    )
  );

-- 2. Hapus policy & trigger baru pada profiles & orders
DROP POLICY IF EXISTS "profiles_update_admin" ON public.profiles;
DROP TRIGGER IF EXISTS trg_guard_profile_role_change ON public.profiles;
DROP FUNCTION IF EXISTS public.guard_profile_role_change();
DROP TRIGGER IF EXISTS trg_enforce_order_integrity ON public.orders;
DROP FUNCTION IF EXISTS public.enforce_order_integrity();
DROP FUNCTION IF EXISTS public.is_staff();

-- 3. Ubah 'kasir' kembali ke 'member' lalu kembalikan CHECK constraint
UPDATE public.profiles SET role = 'member' WHERE role = 'kasir';

ALTER TABLE public.profiles
  DROP CONSTRAINT IF EXISTS profiles_role_check;

ALTER TABLE public.profiles
  ADD CONSTRAINT profiles_role_check
  CHECK (role IN ('admin', 'member'));

-- 4. Hapus kolom customer_name & customer_phone dari orders
--    (PERINGATAN: data di kedua kolom ini akan ikut terhapus)
ALTER TABLE public.orders
  DROP COLUMN IF EXISTS customer_name,
  DROP COLUMN IF EXISTS customer_phone;

COMMIT;

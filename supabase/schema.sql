-- =============================================================================
-- ViWash — Supabase PostgreSQL Relational Schema (Minggu 4 & 5)
-- =============================================================================
-- Jalankan file ini di Supabase SQL Editor.
-- Semua Primary Key menggunakan UUID v4 (gen_random_uuid()), BUKAN SERIAL.
-- =============================================================================

CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- -----------------------------------------------------------------------------
-- 1. PROFILES (terhubung 1:1 ke auth.users)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT NOT NULL DEFAULT 'Pengguna Baru',
  phone TEXT,
  role TEXT NOT NULL DEFAULT 'member' CHECK (role IN ('admin', 'member')),
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 2. SERVICES (katalog layanan laundry)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.services (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  unit TEXT NOT NULL CHECK (unit IN ('kg', 'pcs')),
  price INTEGER NOT NULL CHECK (price > 0),
  duration_hours INTEGER NOT NULL DEFAULT 24 CHECK (duration_hours > 0),
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 3. ORDERS (pesanan laundry, relasi 1:N ke profiles & services)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_code TEXT NOT NULL UNIQUE,
  customer_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  service_id UUID NOT NULL REFERENCES public.services(id) ON DELETE CASCADE,
  weight_or_qty NUMERIC(10, 2) NOT NULL CHECK (weight_or_qty > 0),
  total_price INTEGER NOT NULL CHECK (total_price >= 0),
  status TEXT NOT NULL DEFAULT 'antri' CHECK (
    status IN ('antri', 'dicuci', 'setrika', 'siap_diambil', 'selesai')
  ),
  notes TEXT,
  due_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 4. TAGS (label khusus pesanan)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.tags (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL UNIQUE,
  color TEXT NOT NULL DEFAULT '#0ea5e9',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- -----------------------------------------------------------------------------
-- 5. ORDER_TAGS (M:N Junction Table dengan Composite Primary Key)
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS public.order_tags (
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  tag_id UUID NOT NULL REFERENCES public.tags(id) ON DELETE CASCADE,
  PRIMARY KEY (order_id, tag_id)
);

-- -----------------------------------------------------------------------------
-- B-TREE INDEXES (Minggu 4 — Optimasi pencarian & filter)
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_orders_customer_id ON public.orders(customer_id);
CREATE INDEX IF NOT EXISTS idx_orders_status ON public.orders(status);
CREATE INDEX IF NOT EXISTS idx_orders_order_code ON public.orders(order_code);
CREATE INDEX IF NOT EXISTS idx_orders_created_at ON public.orders(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_order_tags_tag_id ON public.order_tags(tag_id);

-- -----------------------------------------------------------------------------
-- TRIGGER: Sinkronisasi updated_at otomatis pada orders
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trg_orders_updated_at ON public.orders;
CREATE TRIGGER trg_orders_updated_at
  BEFORE UPDATE ON public.orders
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- -----------------------------------------------------------------------------
-- TRIGGER (Minggu 5): Auto-create profile saat user baru daftar di auth.users
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url, role)
  VALUES (
    NEW.id,
    COALESCE(
      NEW.raw_user_meta_data->>'full_name',
      NEW.raw_user_meta_data->>'name',
      split_part(NEW.email, '@', 1),
      'Pelanggan ViWash'
    ),
    NEW.raw_user_meta_data->>'avatar_url',
    'member'
  )
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();

-- -----------------------------------------------------------------------------
-- HELPER FUNCTION: Cek apakah user saat ini adalah admin
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

-- -----------------------------------------------------------------------------
-- ROW LEVEL SECURITY (RLS)
-- -----------------------------------------------------------------------------
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.services ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.tags ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.order_tags ENABLE ROW LEVEL SECURITY;

-- PROFILES
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles
  FOR SELECT USING (auth.uid() = id OR public.is_admin());

DROP POLICY IF EXISTS "profiles_update_own" ON public.profiles;
CREATE POLICY "profiles_update_own" ON public.profiles
  FOR UPDATE USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

-- SERVICES (semua user login & publik dapat melihat katalog, hanya admin yang ubah)
DROP POLICY IF EXISTS "services_select_all" ON public.services;
CREATE POLICY "services_select_all" ON public.services
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "services_admin_all" ON public.services;
CREATE POLICY "services_admin_all" ON public.services
  FOR ALL USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ORDERS (member hanya lihat/buat miliknya; admin kelola semua)
DROP POLICY IF EXISTS "orders_select_own_or_admin" ON public.orders;
CREATE POLICY "orders_select_own_or_admin" ON public.orders
  FOR SELECT USING (auth.uid() = customer_id OR public.is_admin());

DROP POLICY IF EXISTS "orders_insert_own_or_admin" ON public.orders;
CREATE POLICY "orders_insert_own_or_admin" ON public.orders
  FOR INSERT WITH CHECK (auth.uid() = customer_id OR public.is_admin());

DROP POLICY IF EXISTS "orders_update_admin_or_own" ON public.orders;
DROP POLICY IF EXISTS "orders_update_admin_only" ON public.orders;
CREATE POLICY "orders_update_admin_only" ON public.orders
  FOR UPDATE USING (public.is_admin())
  WITH CHECK (public.is_admin());

DROP POLICY IF EXISTS "orders_delete_admin" ON public.orders;
CREATE POLICY "orders_delete_admin" ON public.orders
  FOR DELETE USING (public.is_admin());

-- TAGS
DROP POLICY IF EXISTS "tags_select_all" ON public.tags;
CREATE POLICY "tags_select_all" ON public.tags
  FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "tags_admin_all" ON public.tags;
CREATE POLICY "tags_admin_all" ON public.tags
  FOR ALL USING (public.is_admin())
  WITH CHECK (public.is_admin());

-- ORDER_TAGS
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

-- -----------------------------------------------------------------------------
-- SEED DATA: Katalog Layanan & Tag Laundry
-- -----------------------------------------------------------------------------
INSERT INTO public.services (name, description, unit, price, duration_hours)
VALUES
  ('Cuci Kering', 'Cuci bersih dan kering siap lipat, cocok untuk pakaian harian.', 'kg', 7000, 48),
  ('Cuci Setrika', 'Cuci bersih, pengeringan higienis, setrika uap, dan lipat rapi.', 'kg', 10000, 48),
  ('Express 6 Jam', 'Layanan kilat cuci setrika selesai di hari yang sama.', 'kg', 18000, 6),
  ('Dry Clean Jas/Gaun', 'Perawatan khusus bahan sensitif, jas, gaun, dan kebaya.', 'pcs', 35000, 72),
  ('Cuci Bed Cover', 'Pencucian menyeluruh untuk bed cover ukuran queen/king.', 'pcs', 25000, 48)
ON CONFLICT (name) DO NOTHING;

INSERT INTO public.tags (name, color)
VALUES
  ('Express', '#ef4444'),
  ('Pakaian Halus', '#8b5cf6'),
  ('Pisah Warna', '#f59e0b'),
  ('Wangi Premium', '#10b981')
ON CONFLICT (name) DO NOTHING;

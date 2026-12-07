/*
# Role-based Auth (Customer + Admin), Site Settings CMS, and Order Tracking

1. Schema & Security Architecture:
- `private` schema (not exposed via Data API) holds SECURITY DEFINER role helpers.
- `public.profiles`: Stores user role (`customer` | `admin`) and saved customer shipping details.
- `public.site_settings`: Stores live Admin-editable website settings (hero copy, announcement bar, promo banner, shipping/contact config).
- `public.orders`: Adds optional `user_id` linking orders to logged-in customers.

2. Security (RLS):
- Uses `(select auth.uid())` initPlan caching across all RLS policies.
- `profiles`: Users read/update own profile only; non-admins cannot change `role`.
- `site_settings`: Public read (`anon, authenticated`); only `(select private.is_admin())` can write.
- `products`: Public read; only `(select private.is_admin())` can insert, update, or delete.
- `orders`: Existing checkout insert/select preserved; only `(select private.is_admin())` can update order status.
*/

-- 1. Non-exposed private schema for SECURITY DEFINER helpers
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

-- 2. Profiles table
CREATE TABLE IF NOT EXISTS public.profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text NOT NULL,
  full_name text,
  phone text,
  role text NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  address text,
  city text,
  state text,
  pincode text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.profiles TO authenticated;
GRANT INSERT, UPDATE ON TABLE public.profiles TO authenticated;

-- 3. Admin helper inside private schema (never exposed as public RPC)
CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT (select auth.uid()) IS NOT NULL
    AND EXISTS (
      SELECT 1
      FROM public.profiles
      WHERE id = (select auth.uid()) AND role = 'admin'
    );
$$;

REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;

-- 4. Auto-create customer profile when a user signs up
CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name, phone, role)
  VALUES (
    NEW.id,
    COALESCE(NEW.email, ''),
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'full_name', '')), ''),
    NULLIF(TRIM(COALESCE(NEW.raw_user_meta_data ->> 'phone', '')), ''),
    'customer'
  )
  ON CONFLICT (id) DO UPDATE SET
    email = EXCLUDED.email,
    full_name = COALESCE(EXCLUDED.full_name, public.profiles.full_name),
    phone = COALESCE(EXCLUDED.phone, public.profiles.phone),
    updated_at = now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.handle_new_user() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION private.handle_new_user();

-- 5. Prevent non-admins from elevating their own role
CREATE OR REPLACE FUNCTION private.prevent_non_admin_role_change()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $$
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role THEN
    IF (select auth.uid()) IS NOT NULL AND NOT private.is_admin() THEN
      RAISE EXCEPTION 'Only administrators can change account roles.';
    END IF;
  END IF;
  NEW.updated_at := now();
  RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.prevent_non_admin_role_change() FROM PUBLIC, anon, authenticated;

DROP TRIGGER IF EXISTS protect_profile_role ON public.profiles;
CREATE TRIGGER protect_profile_role
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION private.prevent_non_admin_role_change();

-- Clean up any legacy public functions if upgrading from an earlier draft
DROP FUNCTION IF EXISTS public.is_admin() CASCADE;
DROP FUNCTION IF EXISTS public.handle_new_user() CASCADE;
DROP FUNCTION IF EXISTS public.prevent_non_admin_role_change() CASCADE;

-- Backfill any existing auth.users rows cleanly as customers
INSERT INTO public.profiles (id, email, full_name, phone, role)
SELECT
  id,
  COALESCE(email, ''),
  NULLIF(TRIM(COALESCE(raw_user_meta_data ->> 'full_name', '')), ''),
  NULLIF(TRIM(COALESCE(raw_user_meta_data ->> 'phone', '')), ''),
  'customer'
FROM auth.users
ON CONFLICT (id) DO NOTHING;

-- Profiles RLS policies
DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin"
  ON public.profiles FOR SELECT
  TO authenticated
  USING ((select auth.uid()) = id OR (select private.is_admin()));

DROP POLICY IF EXISTS "profiles_insert_own_customer" ON public.profiles;
CREATE POLICY "profiles_insert_own_customer"
  ON public.profiles FOR INSERT
  TO authenticated
  WITH CHECK ((select auth.uid()) = id AND role = 'customer');

DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin"
  ON public.profiles FOR UPDATE
  TO authenticated
  USING ((select auth.uid()) = id OR (select private.is_admin()))
  WITH CHECK ((select auth.uid()) = id OR (select private.is_admin()));

-- 6. Website CMS Settings table
CREATE TABLE IF NOT EXISTS public.site_settings (
  key text PRIMARY KEY,
  value jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id) ON DELETE SET NULL
);

ALTER TABLE public.site_settings ENABLE ROW LEVEL SECURITY;

GRANT SELECT ON TABLE public.site_settings TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.site_settings TO authenticated;

DROP POLICY IF EXISTS "public_select_site_settings" ON public.site_settings;
CREATE POLICY "public_select_site_settings"
  ON public.site_settings FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "admin_manage_site_settings" ON public.site_settings;
DROP POLICY IF EXISTS "admin_insert_site_settings" ON public.site_settings;
CREATE POLICY "admin_insert_site_settings"
  ON public.site_settings FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

DROP POLICY IF EXISTS "admin_update_site_settings" ON public.site_settings;
CREATE POLICY "admin_update_site_settings"
  ON public.site_settings FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

DROP POLICY IF EXISTS "admin_delete_site_settings" ON public.site_settings;
CREATE POLICY "admin_delete_site_settings"
  ON public.site_settings FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- 7. Admin write access on products
GRANT SELECT ON TABLE public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.products TO authenticated;

DROP POLICY IF EXISTS "admin_insert_products" ON public.products;
CREATE POLICY "admin_insert_products"
  ON public.products FOR INSERT
  TO authenticated
  WITH CHECK ((select private.is_admin()));

DROP POLICY IF EXISTS "admin_update_products" ON public.products;
CREATE POLICY "admin_update_products"
  ON public.products FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

DROP POLICY IF EXISTS "admin_delete_products" ON public.products;
CREATE POLICY "admin_delete_products"
  ON public.products FOR DELETE
  TO authenticated
  USING ((select private.is_admin()));

-- 8. Link orders optionally to customer auth user & let admins update order status
ALTER TABLE public.orders
  ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_orders_user_id ON public.orders(user_id);
CREATE INDEX IF NOT EXISTS idx_order_items_product_id ON public.order_items(product_id);

GRANT UPDATE ON TABLE public.orders TO authenticated;

DROP POLICY IF EXISTS "admin_update_orders" ON public.orders;
CREATE POLICY "admin_update_orders"
  ON public.orders FOR UPDATE
  TO authenticated
  USING ((select private.is_admin()))
  WITH CHECK ((select private.is_admin()));

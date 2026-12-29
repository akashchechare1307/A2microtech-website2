import { Fragment, useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ShieldCheck,
  Package,
  Sliders,
  ClipboardList,
  Search,
  Plus,
  Save,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  LogOut,
  Edit3,
  X,
  Copy,
  Database,
  ExternalLink,
  Users,
  UserCheck,
  ChevronDown,
  ChevronUp,
  MapPin,
  Phone,
  Mail,
  Send,
  FileText,
  MessageSquare,
} from 'lucide-react';
import type { Product } from '@/types';
import { useAuth } from '@/hooks/useAuth';
import { useStoreConfig } from '@/hooks/useStoreConfig';
import { CATEGORIES } from '@/lib/products';
import { formatINR } from '@/lib/format';
import type { ProductUpsertInput, SiteConfig } from '@/lib/storeConfig';
import { fetchOrdersWithItems, type FullOrderRecord } from '@/lib/orders';
import {
  notifyAdminsOfNewOrder,
  notifyCustomerOrderStatus,
  parseAdminAlertEmails,
  type CustomerStatusNotificationResult,
} from '@/lib/orderNotifications';
import { supabase, SUPABASE_URL } from '@/lib/supabase';
import { usePageMeta } from '@/hooks/usePageMeta';

type AdminTab = 'products' | 'website' | 'orders' | 'users';

interface UserAccountRow {
  id: string;
  email: string;
  full_name: string | null;
  phone: string | null;
  role: 'customer' | 'admin';
  created_at: string;
}

const ORDER_STATUSES = [
  'Pending',
  'Order Placed',
  'Order Confirm',
  'Paid',
  'Out for delivery',
  'Delivered',
];

function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const EMPTY_PRODUCT_FORM: ProductUpsertInput = {
  name: '',
  slug: '',
  category: 'Development Boards',
  subcategory: 'Development Boards',
  brand: 'A2 Microtech',
  sku: '',
  price: 0,
  old_price: null,
  stock: 25,
  image: '',
  description: '',
  featured: false,
};

function ProductEditorModal({
  initial,
  onClose,
  onSave,
}: {
  initial: Product | null;
  onClose: () => void;
  onSave: (input: ProductUpsertInput) => Promise<{ error: string | null }>;
}) {
  const [form, setForm] = useState<ProductUpsertInput>(() =>
    initial
      ? {
          name: initial.name,
          slug: initial.slug,
          category: initial.category,
          subcategory: initial.subcategory || initial.category,
          brand: initial.brand || 'A2 Microtech',
          sku: initial.sku || '',
          price: Number(initial.price),
          old_price: initial.old_price ? Number(initial.old_price) : null,
          stock: Number(initial.stock),
          image: initial.image || '',
          description: initial.description || '',
          specifications: initial.specifications || {},
          featured: Boolean(initial.featured),
        }
      : EMPTY_PRODUCT_FORM,
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      setError('Product name is required.');
      return;
    }
    const finalSlug = form.slug.trim() || slugify(form.name);
    if (!finalSlug) {
      setError('Valid slug is required.');
      return;
    }
    setSaving(true);
    setError(null);
    const res = await onSave({ ...form, slug: finalSlug });
    setSaving(false);
    if (res.error) {
      setError(res.error);
    } else {
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
          <h2 className="text-lg font-black text-slate-900">
            {initial ? `Edit Product: ${initial.name}` : 'Add New Product'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {error && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Product Name *</label>
              <input
                type="text"
                value={form.name}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    name: e.target.value,
                    slug: initial ? p.slug : slugify(e.target.value),
                  }))
                }
                className="input-field"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">URL Slug *</label>
              <input
                type="text"
                value={form.slug}
                onChange={(e) => setForm((p) => ({ ...p, slug: e.target.value }))}
                className="input-field font-mono"
                disabled={Boolean(initial)}
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Selling Price (₹) *</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => setForm((p) => ({ ...p, price: Number(e.target.value) }))}
                className="input-field font-mono font-bold"
                required
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">MRP / Old Price (₹)</label>
              <input
                type="number"
                step="0.01"
                min="0"
                value={form.old_price ?? ''}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    old_price: e.target.value ? Number(e.target.value) : null,
                  }))
                }
                placeholder="Optional"
                className="input-field font-mono"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Stock Qty *</label>
              <input
                type="number"
                min="0"
                value={form.stock}
                onChange={(e) => setForm((p) => ({ ...p, stock: Number(e.target.value) }))}
                className="input-field font-mono"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Category</label>
              <select
                value={form.category}
                onChange={(e) => setForm((p) => ({ ...p, category: e.target.value }))}
                className="input-field"
              >
                {CATEGORIES.filter((c) => c !== 'All').map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">Brand</label>
              <input
                type="text"
                value={form.brand || ''}
                onChange={(e) => setForm((p) => ({ ...p, brand: e.target.value }))}
                className="input-field"
              />
            </div>
            <div>
              <label className="block font-bold text-slate-700 mb-1">SKU</label>
              <input
                type="text"
                value={form.sku || ''}
                onChange={(e) => setForm((p) => ({ ...p, sku: e.target.value }))}
                className="input-field font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Image URL</label>
            <input
              type="text"
              value={form.image || ''}
              onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
              placeholder="/products/gsm-motor-controller.jpg or https://..."
              className="input-field"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-700 mb-1">Description</label>
            <textarea
              rows={3}
              value={form.description || ''}
              onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
              className="input-field"
            />
          </div>

          <label className="inline-flex items-center gap-2 font-bold text-slate-800 cursor-pointer">
            <input
              type="checkbox"
              checked={form.featured}
              onChange={(e) => setForm((p) => ({ ...p, featured: e.target.checked }))}
              className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
            />
            <span>Feature this product on Store Home</span>
          </label>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button type="button" onClick={onClose} className="btn-secondary !py-2.5 text-xs">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="btn-primary !py-2.5 text-xs">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
              <span>{saving ? 'Saving...' : 'Save Changes Live'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function getSupabaseSqlEditorUrl(): string | null {
  try {
    const host = new URL(SUPABASE_URL).hostname;
    const ref = host.split('.')[0];
    if (!ref || ref === 'placeholder') return null;
    return `https://supabase.com/dashboard/project/${ref}/sql/new`;
  } catch {
    return null;
  }
}

function buildCompleteAdminSetupSql(userEmail: string): string {
  const safeEmail = userEmail.replace(/'/g, "''").trim().toLowerCase();
  return `-- Complete A2 Microtech Store, Auth & Admin CMS Setup
CREATE TABLE IF NOT EXISTS public.products (
  id serial PRIMARY KEY,
  name text NOT NULL,
  slug text UNIQUE NOT NULL,
  category text NOT NULL DEFAULT 'Electronic Components',
  subcategory text,
  brand text,
  sku text UNIQUE,
  price numeric(10,2) NOT NULL,
  old_price numeric(10,2),
  stock integer NOT NULL DEFAULT 0,
  image text,
  description text,
  specifications jsonb DEFAULT '{}'::jsonb,
  featured boolean NOT NULL DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_select_products" ON public.products;
CREATE POLICY "public_select_products" ON public.products FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text UNIQUE NOT NULL,
  first_name text NOT NULL,
  last_name text NOT NULL,
  email text NOT NULL,
  phone text NOT NULL,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  payment_method text NOT NULL DEFAULT 'Cash on Delivery',
  total_amount numeric(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'Pending',
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_insert_orders" ON public.orders;
CREATE POLICY "public_insert_orders" ON public.orders FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_select_orders" ON public.orders;
CREATE POLICY "public_select_orders" ON public.orders FOR SELECT TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS public.order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id uuid NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  product_id integer REFERENCES public.products(id) ON DELETE SET NULL,
  product_name text NOT NULL,
  product_image text,
  unit_price numeric(10,2) NOT NULL,
  quantity integer NOT NULL DEFAULT 1,
  subtotal numeric(10,2) NOT NULL,
  created_at timestamptz DEFAULT now()
);
ALTER TABLE public.order_items ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_insert_order_items" ON public.order_items;
CREATE POLICY "public_insert_order_items" ON public.order_items FOR INSERT TO anon, authenticated WITH CHECK (true);
DROP POLICY IF EXISTS "public_select_order_items" ON public.order_items;
CREATE POLICY "public_select_order_items" ON public.order_items FOR SELECT TO anon, authenticated USING (true);

CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO authenticated;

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
GRANT SELECT, INSERT, UPDATE ON TABLE public.profiles TO authenticated;

CREATE OR REPLACE FUNCTION private.is_admin()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $$
  SELECT (select auth.uid()) IS NOT NULL
    AND EXISTS (SELECT 1 FROM public.profiles WHERE id = (select auth.uid()) AND role = 'admin');
$$;
REVOKE ALL ON FUNCTION private.is_admin() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION private.is_admin() TO authenticated;

CREATE OR REPLACE FUNCTION private.handle_new_user()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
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
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = now();
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION private.handle_new_user() FROM PUBLIC, anon, authenticated;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION private.handle_new_user();

CREATE OR REPLACE FUNCTION private.prevent_non_admin_role_change()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = ''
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
CREATE TRIGGER protect_profile_role BEFORE UPDATE ON public.profiles FOR EACH ROW EXECUTE FUNCTION private.prevent_non_admin_role_change();

DROP POLICY IF EXISTS "profiles_select_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_select_own_or_admin" ON public.profiles FOR SELECT TO authenticated USING ((select auth.uid()) = id OR (select private.is_admin()));
DROP POLICY IF EXISTS "profiles_insert_own_customer" ON public.profiles;
CREATE POLICY "profiles_insert_own_customer" ON public.profiles FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) = id AND role = 'customer');
DROP POLICY IF EXISTS "profiles_update_own_or_admin" ON public.profiles;
CREATE POLICY "profiles_update_own_or_admin" ON public.profiles FOR UPDATE TO authenticated USING ((select auth.uid()) = id OR (select private.is_admin())) WITH CHECK ((select auth.uid()) = id OR (select private.is_admin()));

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
CREATE POLICY "public_select_site_settings" ON public.site_settings FOR SELECT TO anon, authenticated USING (true);
DROP POLICY IF EXISTS "admin_insert_site_settings" ON public.site_settings;
CREATE POLICY "admin_insert_site_settings" ON public.site_settings FOR INSERT TO authenticated WITH CHECK ((select private.is_admin()));
DROP POLICY IF EXISTS "admin_update_site_settings" ON public.site_settings;
CREATE POLICY "admin_update_site_settings" ON public.site_settings FOR UPDATE TO authenticated USING ((select private.is_admin())) WITH CHECK ((select private.is_admin()));
DROP POLICY IF EXISTS "admin_delete_site_settings" ON public.site_settings;
CREATE POLICY "admin_delete_site_settings" ON public.site_settings FOR DELETE TO authenticated USING ((select private.is_admin()));

GRANT SELECT ON TABLE public.products TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON TABLE public.products TO authenticated;
DROP POLICY IF EXISTS "admin_insert_products" ON public.products;
CREATE POLICY "admin_insert_products" ON public.products FOR INSERT TO authenticated WITH CHECK ((select private.is_admin()));
DROP POLICY IF EXISTS "admin_update_products" ON public.products;
CREATE POLICY "admin_update_products" ON public.products FOR UPDATE TO authenticated USING ((select private.is_admin())) WITH CHECK ((select private.is_admin()));
DROP POLICY IF EXISTS "admin_delete_products" ON public.products;
CREATE POLICY "admin_delete_products" ON public.products FOR DELETE TO authenticated USING ((select private.is_admin()));

ALTER TABLE public.orders ADD COLUMN IF NOT EXISTS user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL;
GRANT UPDATE ON TABLE public.orders TO authenticated;
DROP POLICY IF EXISTS "admin_update_orders" ON public.orders;
CREATE POLICY "admin_update_orders" ON public.orders FOR UPDATE TO authenticated USING ((select private.is_admin())) WITH CHECK ((select private.is_admin()));

INSERT INTO public.profiles (id, email, full_name, phone, role)
SELECT
  id,
  COALESCE(email, ''),
  NULLIF(TRIM(COALESCE(raw_user_meta_data ->> 'full_name', '')), ''),
  NULLIF(TRIM(COALESCE(raw_user_meta_data ->> 'phone', '')), ''),
  CASE WHEN LOWER(email) = '${safeEmail}' THEN 'admin' ELSE 'customer' END
FROM auth.users
ON CONFLICT (id) DO UPDATE SET
  role = CASE WHEN LOWER(public.profiles.email) = '${safeEmail}' THEN 'admin' ELSE public.profiles.role END;`;
}

export function AdminPage() {
  usePageMeta({
    title: 'Admin Control Center | A2 Microtech',
    description: 'Administrator dashboard for editing product prices, inventory, orders, and website settings.',
    canonicalPath: '/admin',
    noindex: true,
  });

  const { user, profile, loading, isAdmin, schemaMissing, signOut, refreshProfile } = useAuth();
  const {
    products,
    siteConfig,
    settingsTableMissing,
    upsertProduct,
    deleteProductBySlug,
    syncCatalogToSupabase,
    saveSiteSetting,
    refreshStore,
  } = useStoreConfig();

  const [tab, setTab] = useState<AdminTab>('products');
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  const [inlineDrafts, setInlineDrafts] = useState<
    Record<string, { price: string; old_price: string; stock: string }>
  >({});
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isCreatingProduct, setIsCreatingProduct] = useState(false);

  const [cmsForm, setCmsForm] = useState<SiteConfig>(siteConfig);
  const [orders, setOrders] = useState<FullOrderRecord[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [orderSearch, setOrderSearch] = useState('');
  const [testingEmail, setTestingEmail] = useState(false);
  const [testEmailFeedback, setTestEmailFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);
  const [customerNotifyFeedback, setCustomerNotifyFeedback] =
    useState<CustomerStatusNotificationResult | null>(null);
  const [usersList, setUsersList] = useState<UserAccountRow[]>([]);
  const [loadingUsers, setLoadingUsers] = useState(false);
  const [promoteEmail, setPromoteEmail] = useState('');

  const [busyKey, setBusyKey] = useState<string | null>(null);
  const [toast, setToast] = useState<{ type: 'ok' | 'err'; msg: string } | null>(null);
  const [copiedSql, setCopiedSql] = useState(false);
  const [copiedScript, setCopiedScript] = useState(false);

  useEffect(() => {
    setCmsForm(siteConfig);
  }, [siteConfig]);

  const showToast = (type: 'ok' | 'err', msg: string) => {
    setToast({ type, msg });
    setTimeout(() => setToast(null), 5500);
  };

  const loadOrders = useCallback(async () => {
    setLoadingOrders(true);
    try {
      const { orders: fetched, error } = await fetchOrdersWithItems({ limit: 100 });
      if (!error) {
        setOrders(fetched);
      }
    } catch {
      // Handled gracefully
    } finally {
      setLoadingOrders(false);
    }
  }, []);

  const loadUsers = useCallback(async () => {
    setLoadingUsers(true);
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('id, email, full_name, phone, role, created_at')
        .order('created_at', { ascending: false })
        .limit(200);
      if (!error && data) {
        setUsersList(data as UserAccountRow[]);
      }
    } catch {
      // Handled gracefully
    } finally {
      setLoadingUsers(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin && tab === 'orders') {
      void loadOrders();
    } else if (isAdmin && tab === 'users') {
      void loadUsers();
    }
  }, [isAdmin, tab, loadOrders, loadUsers]);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'All' && p.category.toLowerCase() !== categoryFilter.toLowerCase()) {
        return false;
      }
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        (p.sku || '').toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    });
  }, [products, search, categoryFilter]);

  const filteredOrders = useMemo(() => {
    const q = orderSearch.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.orderNumber.toLowerCase().includes(q) ||
        `${o.firstName} ${o.lastName}`.toLowerCase().includes(q) ||
        o.phone.toLowerCase().includes(q) ||
        o.email.toLowerCase().includes(q) ||
        o.address.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.pincode.toLowerCase().includes(q) ||
        o.items.some((it) => it.productName.toLowerCase().includes(q)),
    );
  }, [orders, orderSearch]);

  if (loading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-amber-500" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-[75vh] bg-slate-50 py-16 px-4 flex items-center justify-center">
        <div className="max-w-md w-full rounded-3xl border border-slate-200 bg-white p-8 text-center shadow-sm space-y-5">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-900 text-amber-400">
            <ShieldCheck className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-black text-slate-900">Admin Control Center</h1>
            <p className="text-xs sm:text-sm text-slate-500 mt-1.5">
              Sign in with an administrator account to edit product prices, inventory, orders, and website banners.
            </p>
          </div>
          <Link
            to="/login?tab=admin&redirect=/admin"
            className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-amber-400 py-3.5 text-xs sm:text-sm font-black transition-colors"
          >
            <ShieldCheck className="h-4 w-4" />
            <span>Sign In as Admin</span>
          </Link>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    const setupSql = buildCompleteAdminSetupSql(user.email || 'admin@example.com');
    const sqlEditorUrl = getSupabaseSqlEditorUrl();

    return (
      <div className="min-h-[75vh] bg-slate-50 py-14 px-4">
        <div className="container-app max-w-2xl rounded-3xl border border-slate-200 bg-white p-8 shadow-sm space-y-6">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-700">
              <AlertCircle className="h-6 w-6" />
            </div>
            <div>
              <span className="inline-flex rounded-full bg-slate-100 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-slate-600">
                Customer Account Signed In
              </span>
              <h1 className="mt-1.5 text-xl sm:text-2xl font-black text-slate-900">
                Administrator Privileges Required
              </h1>
              <p className="mt-1 text-xs sm:text-sm text-slate-600">
                You are signed in as <strong>{user.email}</strong> (role:{' '}
                <code className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs">
                  {profile?.role || 'customer'}
                </code>
                ). Customer accounts can shop, save addresses, and view their orders, while only verified Admin accounts can modify website prices and settings.
              </p>
            </div>
          </div>

          {(schemaMissing || settingsTableMissing) && (
            <div className="rounded-2xl border border-amber-300 bg-amber-50 p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-black text-amber-950">
                <Database className="h-4 w-4 text-amber-700" />
                <span>Initial Supabase Admin Setup Needed</span>
              </div>
              <p className="text-xs text-amber-900 leading-relaxed">
                Your Supabase database tables have not been created yet. Click <strong>Copy Complete Setup SQL</strong>, open your Supabase SQL Editor, paste and click <strong>Run</strong>, then click <strong>Re-check Admin Role</strong>:
              </p>
              <pre className="max-h-40 overflow-auto rounded-xl bg-slate-950 p-3 text-[11px] font-mono text-emerald-300">
                {setupSql}
              </pre>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard.writeText(setupSql);
                    setCopiedSql(true);
                    setTimeout(() => setCopiedSql(false), 2000);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-slate-900 text-white px-3.5 py-2 text-xs font-bold hover:bg-slate-800"
                >
                  <Copy className="h-3.5 w-3.5" />
                  <span>{copiedSql ? 'Copied Full SQL!' : 'Copy Complete Setup SQL'}</span>
                </button>
                {sqlEditorUrl && (
                  <a
                    href={sqlEditorUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3.5 py-2 text-xs font-bold"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Open Supabase SQL Editor</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={async () => {
                    await refreshProfile();
                    await refreshStore();
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-amber-400 bg-white px-3.5 py-2 text-xs font-bold text-amber-950 hover:bg-amber-100"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Re-check Admin Role</span>
                </button>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-slate-100">
            <Link to="/account" className="btn-primary text-xs">
              Go to My Customer Account
            </Link>
            <Link to="/electronics" className="btn-secondary text-xs">
              Browse Electronics Store
            </Link>
            <button
              type="button"
              onClick={() => void signOut()}
              className="ml-auto inline-flex items-center gap-1.5 text-xs font-bold text-rose-600 hover:text-rose-700"
            >
              <LogOut className="h-4 w-4" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const getDraft = (p: Product) =>
    inlineDrafts[p.slug] ?? {
      price: String(p.price),
      old_price: p.old_price ? String(p.old_price) : '',
      stock: String(p.stock),
    };

  const setDraftField = (
    p: Product,
    field: 'price' | 'old_price' | 'stock',
    val: string,
  ) => {
    setInlineDrafts((prev) => ({
      ...prev,
      [p.slug]: {
        ...(prev[p.slug] ?? {
          price: String(p.price),
          old_price: p.old_price ? String(p.old_price) : '',
          stock: String(p.stock),
        }),
        [field]: val,
      },
    }));
  };

  const handleSaveInline = async (p: Product) => {
    const draft = getDraft(p);
    setBusyKey(p.slug);
    const { error } = await upsertProduct({
      name: p.name,
      slug: p.slug,
      category: p.category,
      subcategory: p.subcategory,
      brand: p.brand,
      sku: p.sku,
      price: Number(draft.price),
      old_price: draft.old_price ? Number(draft.old_price) : null,
      stock: Number(draft.stock),
      image: p.image,
      description: p.description,
      specifications: p.specifications,
      featured: p.featured,
    });
    setBusyKey(null);
    if (error) {
      showToast('err', `Update failed: ${error}`);
    } else {
      setInlineDrafts((prev) => {
        const next = { ...prev };
        delete next[p.slug];
        return next;
      });
      showToast('ok', `Saved ${p.name} (₹${draft.price}) live on the website!`);
    }
  };

  const handleSyncCatalog = async (overwritePrices = false) => {
    setBusyKey(overwritePrices ? 'sync-robu-prices' : 'sync-catalog');
    const res = await syncCatalogToSupabase(overwritePrices);
    setBusyKey(null);
    if (res.error) {
      showToast('err', `Catalog sync failed: ${res.error}`);
    } else {
      showToast(
        'ok',
        overwritePrices
          ? `Updated ${res.count} catalog products in Supabase to match Robu reference pricing.`
          : `Synced ${res.count} missing catalog products with Supabase database.`,
      );
    }
  };

  const handleSaveCmsSection = async <K extends keyof SiteConfig>(
    key: K,
    label: string,
  ) => {
    setBusyKey(`cms-${key}`);
    const { error } = await saveSiteSetting(key, cmsForm[key]);
    setBusyKey(null);
    if (error) {
      showToast('err', `Could not save ${label}: ${error}`);
    } else {
      showToast('ok', `${label} updated live across the website!`);
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: string) => {
    const targetOrder = orders.find((o) => o.id === orderId);
    setBusyKey(`order-${orderId}`);
    const { error } = await supabase
      .from('orders')
      .update({ status })
      .eq('id', orderId);

    if (error) {
      setBusyKey(null);
      showToast('err', `Status update failed: ${error.message}`);
      return;
    }

    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, status } : o)));

    if (status === 'Pending') {
      setBusyKey(null);
      showToast('ok', `Order status updated to "${status}".`);
      return;
    }

    const notifyRes = await notifyCustomerOrderStatus(
      orderId,
      targetOrder?.orderNumber || '',
      status,
    );
    setBusyKey(null);
    setCustomerNotifyFeedback(notifyRes);

    if (notifyRes.email.sent && notifyRes.sms.sent) {
      showToast(
        'ok',
        `Order ${targetOrder?.orderNumber || ''} set to "${status}". Customer updated via Email & SMS.`,
      );
    } else if (notifyRes.email.sent || notifyRes.sms.sent) {
      showToast('ok', notifyRes.summary);
    } else {
      showToast('err', notifyRes.summary);
    }
  };

  const handleSetUserRole = async (targetEmail: string, nextRole: 'admin' | 'customer') => {
    const cleanEmail = targetEmail.trim().toLowerCase();
    if (!cleanEmail) return;
    if (cleanEmail === (user?.email || '').toLowerCase() && nextRole !== 'admin') {
      showToast('err', 'You cannot remove your own admin role while signed in.');
      return;
    }

    setBusyKey(`role-${cleanEmail}`);
    const { data, error } = await supabase
      .from('profiles')
      .update({ role: nextRole })
      .ilike('email', cleanEmail)
      .select('id, email, full_name, phone, role, created_at');
    setBusyKey(null);

    if (error) {
      showToast('err', `Role update failed: ${error.message}`);
      return;
    }
    if (!data || data.length === 0) {
      showToast(
        'err',
        `No registered account found for "${cleanEmail}". Ask them to sign up on /login first.`,
      );
      return;
    }

    setPromoteEmail('');
    setUsersList((prev) => {
      const updatedMap = new Map(prev.map((u) => [u.id, u]));
      for (const row of data as UserAccountRow[]) {
        updatedMap.set(row.id, row);
      }
      return Array.from(updatedMap.values());
    });
    showToast(
      'ok',
      `${cleanEmail} is now ${nextRole === 'admin' ? 'an Administrator' : 'a Customer'}.`,
    );
  };

  const handleTestOrderEmail = async () => {
    setTestingEmail(true);
    setTestEmailFeedback(null);
    try {
      const res = await notifyAdminsOfNewOrder({
        orderNumber: 'A2-TEST-EMAIL',
        orderDate: new Date().toLocaleDateString('en-IN'),
        status: 'Test Alert',
        customerName: profile?.full_name || 'A2 Microtech Test Customer',
        customerEmail: user?.email || 'support@a2microtech.in',
        customerPhone: cmsForm.commerce.supportPhone,
        fullAddress: 'Talwade Technical Center, Pimpri-Chinchwad, Pune - 411062, Maharashtra',
        paymentMethod: 'Cash on Delivery',
        subtotal: 3499,
        shipping: 0,
        total: 3499,
        items: [
          {
            name: 'A2 Microtech GSM Smart Motor Controller (Test Item)',
            price: 3499,
            quantity: 1,
            subtotal: 3499,
          },
        ],
        recipientEmails: parseAdminAlertEmails(cmsForm.commerce.orderAlertEmails),
        isTest: true,
      });
      setTestEmailFeedback({ ok: res.sent, msg: res.message });
      if (res.sent) {
        showToast('ok', res.message);
      } else {
        showToast('err', res.message);
      }
    } catch {
      const msg = 'Failed to send test order notification.';
      setTestEmailFeedback({ ok: false, msg });
      showToast('err', msg);
    } finally {
      setTestingEmail(false);
    }
  };

  const dbSyncedCount = products.filter((p) => Boolean(p.dbId)).length;

  return (
    <div className="min-h-screen bg-slate-50 py-6 sm:py-8">
      <div className="container-app space-y-5">
        {/* Top Admin Banner */}
        <div className="rounded-3xl bg-slate-950 text-white p-5 sm:p-8 border border-slate-800 shadow-lg flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="min-w-0">
            <div className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-amber-300 mb-2">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">Admin Control Center · {user.email}</span>
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-black tracking-tight">
              Website, Pricing &amp; Order Management
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 mt-1">
              Every change saved here updates the live customer storefront immediately.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              to="/electronics"
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3.5 py-2.5 text-xs font-bold text-slate-200 whitespace-nowrap"
            >
              <ExternalLink className="h-3.5 w-3.5 text-emerald-400" />
              <span>View Storefront</span>
            </Link>
            <button
              type="button"
              onClick={() => void refreshStore()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 hover:bg-slate-800 px-3.5 py-2.5 text-xs font-bold text-slate-200 whitespace-nowrap"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              <span>Refresh</span>
            </button>
            <button
              type="button"
              onClick={() => void signOut()}
              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600/20 border border-rose-500/40 hover:bg-rose-600/30 px-3.5 py-2.5 text-xs font-bold text-rose-300 whitespace-nowrap"
            >
              <LogOut className="h-3.5 w-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Executive Overview Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Catalog Items</p>
            <p className="mt-1 text-xl sm:text-2xl font-black text-slate-900 font-mono">{products.length}</p>
            <p className="text-[11px] text-slate-400 mt-0.5">Storefront listings</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Live in Database</p>
            <p
              className={`mt-1 text-xl sm:text-2xl font-black font-mono ${
                dbSyncedCount > 0 ? 'text-emerald-600' : 'text-amber-600'
              }`}
            >
              {dbSyncedCount}/{products.length}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              {dbSyncedCount > 0 ? 'Supabase cloud synced' : 'Click Sync Catalog below'}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Shipping Rule</p>
            <p className="mt-1 text-xl sm:text-2xl font-black text-slate-900 font-mono">
              ₹{cmsForm.commerce.shippingFee}
            </p>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Free over ₹{cmsForm.commerce.freeShippingAbove}
            </p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Active Admin</p>
            <p className="mt-1 text-sm sm:text-base font-black text-slate-900 truncate">
              {profile?.full_name || user.email?.split('@')[0] || 'Administrator'}
            </p>
            <p className="text-[11px] text-emerald-600 font-semibold mt-0.5 truncate">{user.email}</p>
          </div>
        </div>

        {dbSyncedCount === 0 && !schemaMissing && (
          <div className="rounded-2xl border border-blue-200 bg-blue-50/90 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-blue-950 min-w-0">
              <p className="font-black">First-Time Store Sync Recommended ({products.length} products)</p>
              <p className="text-blue-800 mt-0.5">
                Your Supabase database tables are ready! Click <strong>Sync Catalog to DB</strong> so all product prices and inventory sync live across every visitor&apos;s browser.
              </p>
            </div>
            <button
              type="button"
              disabled={busyKey === 'sync-catalog'}
              onClick={() => void handleSyncCatalog()}
              className="btn-primary !py-2 !px-4 text-xs whitespace-nowrap shrink-0"
            >
              <Database className="h-3.5 w-3.5" />
              <span>
                {busyKey === 'sync-catalog'
                  ? 'Syncing...'
                  : `Sync All ${products.length} Products`}
              </span>
            </button>
          </div>
        )}

        {/* Live Toast Notification */}
        {toast && (
          <div
            className={`flex items-center gap-2.5 rounded-2xl border p-4 text-xs sm:text-sm font-bold shadow-md ${
              toast.type === 'ok'
                ? 'border-emerald-300 bg-emerald-50 text-emerald-900'
                : 'border-rose-300 bg-rose-50 text-rose-900'
            }`}
          >
            {toast.type === 'ok' ? (
              <CheckCircle2 className="h-5 w-5 text-emerald-600 shrink-0" />
            ) : (
              <AlertCircle className="h-5 w-5 text-rose-600 shrink-0" />
            )}
            <span className="min-w-0 break-words">{toast.msg}</span>
          </div>
        )}

        {/* Tab Bar */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 rounded-2xl border border-slate-200 bg-white p-1.5 sm:p-2 shadow-2xs">
          <button
            type="button"
            onClick={() => setTab('products')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              tab === 'products'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Package className="h-4 w-4 text-emerald-400" />
            <span>Products &amp; Prices ({products.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('website')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              tab === 'website'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Sliders className="h-4 w-4 text-blue-400" />
            <span>Website Text, Banners &amp; Shipping</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('orders')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              tab === 'orders'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <ClipboardList className="h-4 w-4 text-amber-400" />
            <span>Customer Orders</span>
          </button>

          <button
            type="button"
            onClick={() => setTab('users')}
            className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-bold transition-all ${
              tab === 'users'
                ? 'bg-slate-900 text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            <Users className="h-4 w-4 text-purple-400" />
            <span>Users &amp; Admin Access</span>
          </button>
        </div>

        {/* ── TAB 1: PRODUCTS & PRICING ── */}
        {tab === 'products' && (
          <div className="space-y-4">
            {/* Toolbar */}
            <div className="rounded-2xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3 shadow-2xs">
              <div className="flex flex-wrap items-center gap-3 flex-1 min-w-0 sm:min-w-[260px]">
                <div className="relative w-full sm:flex-1 sm:min-w-[200px] sm:max-w-md">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search product name, SKU, slug..."
                    className="input-field !pl-9 !py-2 text-xs"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="input-field !w-auto !py-2 text-xs"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={busyKey === 'sync-catalog'}
                  onClick={() => void handleSyncCatalog(false)}
                  className="btn-secondary !py-2 text-xs"
                  title="Insert any new catalog products into Supabase without overwriting existing prices"
                >
                  <Database className="h-3.5 w-3.5 text-blue-600" />
                  <span>
                    {busyKey === 'sync-catalog'
                      ? 'Syncing...'
                      : `Sync Missing (${dbSyncedCount}/${products.length})`}
                  </span>
                </button>

                <button
                  type="button"
                  disabled={busyKey === 'sync-robu-prices'}
                  onClick={() => void handleSyncCatalog(true)}
                  className="btn-secondary !py-2 text-xs border-orange-300 text-orange-700 hover:bg-orange-50"
                  title="Update all component prices in Supabase to match the latest Robu-aligned catalog prices"
                >
                  <RefreshCw className="h-3.5 w-3.5 text-orange-600" />
                  <span>
                    {busyKey === 'sync-robu-prices'
                      ? 'Updating DB...'
                      : 'Apply Robu Prices to Live DB'}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsCreatingProduct(true)}
                  className="btn-primary !py-2 text-xs"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Product</span>
                </button>
              </div>
            </div>

            {/* Product Price Table */}
            <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="py-3.5 px-4">Product</th>
                      <th className="py-3.5 px-3">Category</th>
                      <th className="py-3.5 px-3 w-28">Price (₹)</th>
                      <th className="py-3.5 px-3 w-28">MRP (₹)</th>
                      <th className="py-3.5 px-3 w-24">Stock</th>
                      <th className="py-3.5 px-4 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredProducts.slice(0, 60).map((p) => {
                      const draft = getDraft(p);
                      const isDirty =
                        draft.price !== String(p.price) ||
                        draft.old_price !== (p.old_price ? String(p.old_price) : '') ||
                        draft.stock !== String(p.stock);
                      const isBusy = busyKey === p.slug;

                      return (
                        <tr key={p.slug} className="hover:bg-slate-50/70">
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3">
                              <img
                                src={p.image || '/products/gsm-motor-controller.jpg'}
                                alt={p.name}
                                className="h-10 w-10 rounded-lg border border-slate-200 bg-white object-contain p-1 shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="font-bold text-slate-900 truncate max-w-[240px]">
                                  {p.name}
                                </p>
                                <div className="flex items-center gap-2 text-[10px] text-slate-400 font-mono">
                                  <span>{p.sku || p.slug}</span>
                                  {p.dbId && (
                                    <span className="rounded bg-emerald-50 px-1.5 py-0.2 text-emerald-700 font-sans font-bold">
                                      Live DB
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          </td>
                          <td className="py-3 px-3 text-slate-600">{p.category}</td>
                          <td className="py-3 px-3">
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={draft.price}
                              onChange={(e) => setDraftField(p, 'price', e.target.value)}
                              className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 font-mono font-bold text-slate-900 focus:border-emerald-500 focus:outline-none"
                              aria-label={`Price for ${p.name}`}
                            />
                          </td>
                          <td className="py-3 px-3">
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={draft.old_price}
                              placeholder="-"
                              onChange={(e) => setDraftField(p, 'old_price', e.target.value)}
                              className="w-24 rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-slate-600 focus:border-emerald-500 focus:outline-none"
                              aria-label={`MRP for ${p.name}`}
                            />
                          </td>
                          <td className="py-3 px-3">
                            <input
                              type="number"
                              min="0"
                              value={draft.stock}
                              onChange={(e) => setDraftField(p, 'stock', e.target.value)}
                              className="w-20 rounded-lg border border-slate-300 px-2 py-1.5 font-mono text-slate-800 focus:border-emerald-500 focus:outline-none"
                              aria-label={`Stock for ${p.name}`}
                            />
                          </td>
                          <td className="py-3 px-4 text-right">
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={isBusy}
                                onClick={() => void handleSaveInline(p)}
                                className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[11px] font-bold transition-colors ${
                                  isDirty
                                    ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                                }`}
                              >
                                {isBusy ? (
                                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                                ) : (
                                  <Save className="h-3.5 w-3.5" />
                                )}
                                <span>Save</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setEditingProduct(p)}
                                className="rounded-lg border border-slate-200 bg-white p-1.5 text-slate-600 hover:border-blue-400 hover:text-blue-700"
                                title="Edit full product details"
                              >
                                <Edit3 className="h-3.5 w-3.5" />
                              </button>

                              {p.dbId && (
                                <button
                                  type="button"
                                  onClick={async () => {
                                    if (!window.confirm(`Remove "${p.name}" from database?`)) return;
                                    const res = await deleteProductBySlug(p.slug);
                                    if (res.error) showToast('err', res.error);
                                    else showToast('ok', `Removed "${p.name}" from database.`);
                                  }}
                                  className="rounded-lg border border-slate-200 bg-white p-1.5 text-rose-500 hover:border-rose-300 hover:bg-rose-50"
                                  title="Delete DB row"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                </button>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {filteredProducts.length > 60 && (
                <div className="border-t border-slate-100 bg-slate-50 px-4 py-3 text-center text-xs text-slate-500">
                  Showing first 60 of {filteredProducts.length} products. Use search or category filter to jump to any item.
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── TAB 2: WEBSITE CONTENT & SETTINGS ── */}
        {tab === 'website' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* 1. Corporate Hero Editor */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h2 className="text-base font-black text-slate-900">Homepage Hero Text</h2>
                <button
                  type="button"
                  disabled={busyKey === 'cms-corporateHero'}
                  onClick={() => void handleSaveCmsSection('corporateHero', 'Homepage Hero')}
                  className="btn-primary !py-2 !px-4 text-xs"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>{busyKey === 'cms-corporateHero' ? 'Saving...' : 'Save Hero'}</span>
                </button>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Top Hero Badge</label>
                  <input
                    type="text"
                    value={cmsForm.corporateHero.badgeText}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        corporateHero: { ...p.corporateHero, badgeText: e.target.value },
                      }))
                    }
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Main H1 Headline</label>
                  <input
                    type="text"
                    value={cmsForm.corporateHero.headline}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        corporateHero: { ...p.corporateHero, headline: e.target.value },
                      }))
                    }
                    className="input-field font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Hero Subheadline</label>
                  <textarea
                    rows={3}
                    value={cmsForm.corporateHero.subheadline}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        corporateHero: { ...p.corporateHero, subheadline: e.target.value },
                      }))
                    }
                    className="input-field"
                  />
                </div>
              </div>
            </div>

            {/* 2. Store Promo & Announcement Bar */}
            <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5 min-w-0">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="text-base font-black text-slate-900">Announcement Ticker Bar</h2>
                  <button
                    type="button"
                    disabled={busyKey === 'cms-announcement'}
                    onClick={() => void handleSaveCmsSection('announcement', 'Announcement Bar')}
                    className="btn-primary !py-2 !px-4 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Bar</span>
                  </button>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={cmsForm.announcement.enabled}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        announcement: { ...p.announcement, enabled: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                  />
                  <span>Show top store announcement bar</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <input
                    type="text"
                    value={cmsForm.announcement.badge}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        announcement: { ...p.announcement, badge: e.target.value },
                      }))
                    }
                    placeholder="Badge (e.g. A2 Microtech:)"
                    className="input-field"
                  />
                  <input
                    type="text"
                    value={cmsForm.announcement.promoText}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        announcement: { ...p.announcement, promoText: e.target.value },
                      }))
                    }
                    placeholder="Main promo ticker message"
                    className="input-field sm:col-span-2"
                  />
                </div>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-black text-slate-900">Storewide Promo Banner</h3>
                  <button
                    type="button"
                    disabled={busyKey === 'cms-storeBanner'}
                    onClick={() => void handleSaveCmsSection('storeBanner', 'Promo Banner')}
                    className="btn-secondary !py-1.5 !px-3 text-xs"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>Save Banner</span>
                  </button>
                </div>
                <label className="inline-flex items-center gap-2 text-xs font-bold text-slate-700">
                  <input
                    type="checkbox"
                    checked={cmsForm.storeBanner.enabled}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        storeBanner: { ...p.storeBanner, enabled: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                  />
                  <span>Show highlight promo banner at top of Electronics Store</span>
                </label>
                <input
                  type="text"
                  value={cmsForm.storeBanner.text}
                  onChange={(e) =>
                    setCmsForm((p) => ({
                      ...p,
                      storeBanner: { ...p.storeBanner, text: e.target.value },
                    }))
                  }
                  className="input-field text-xs"
                  placeholder="Banner announcement text"
                />
              </div>
            </div>

            {/* 3. Commerce, Shipping & Contact */}
            <div className="lg:col-span-2 rounded-3xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4 min-w-0">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    Checkout Shipping, Payment Methods &amp; Support Contacts
                  </h2>
                  <p className="text-xs text-slate-500">
                    Control shipping fee, free-shipping threshold, and enabled payment modes across Checkout.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={busyKey === 'cms-commerce'}
                  onClick={() => void handleSaveCmsSection('commerce', 'Commerce & Shipping Settings')}
                  className="btn-primary !py-2 !px-4 text-xs"
                >
                  <Save className="h-3.5 w-3.5" />
                  <span>Save Commerce Config</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Shipping Fee (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={cmsForm.commerce.shippingFee}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        commerce: { ...p.commerce, shippingFee: Number(e.target.value) },
                      }))
                    }
                    className="input-field font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Free Shipping Above (₹)</label>
                  <input
                    type="number"
                    min="0"
                    value={cmsForm.commerce.freeShippingAbove}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        commerce: { ...p.commerce, freeShippingAbove: Number(e.target.value) },
                      }))
                    }
                    className="input-field font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Support Phone</label>
                  <input
                    type="text"
                    value={cmsForm.commerce.supportPhone}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        commerce: { ...p.commerce, supportPhone: e.target.value },
                      }))
                    }
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">WhatsApp Digits</label>
                  <input
                    type="text"
                    value={cmsForm.commerce.whatsappNumber}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        commerce: { ...p.commerce, whatsappNumber: e.target.value },
                      }))
                    }
                    className="input-field font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Support Email</label>
                  <input
                    type="email"
                    value={cmsForm.commerce.supportEmail}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        commerce: { ...p.commerce, supportEmail: e.target.value },
                      }))
                    }
                    className="input-field"
                  />
                </div>
              </div>

              <div className="flex flex-wrap gap-6 pt-2 text-xs font-bold text-slate-700">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cmsForm.commerce.codEnabled}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        commerce: { ...p.commerce, codEnabled: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                  />
                  <span>Cash on Delivery (COD)</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cmsForm.commerce.upiEnabled}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        commerce: { ...p.commerce, upiEnabled: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                  />
                  <span>Direct UPI / QR Code</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={cmsForm.commerce.razorpayEnabled}
                    onChange={(e) =>
                      setCmsForm((p) => ({
                        ...p,
                        commerce: { ...p.commerce, razorpayEnabled: e.target.checked },
                      }))
                    }
                    className="h-4 w-4 rounded border-slate-300 text-emerald-600"
                  />
                  <span>Razorpay Online Gateway</span>
                </label>
              </div>

              <div className="border-t border-slate-100 pt-4 space-y-2 text-xs">
                <label className="block font-bold text-slate-700">
                  Admin Order Email Notifications (comma-separated recipients)
                </label>
                <div className="flex flex-wrap items-center gap-2.5">
                  <div className="relative w-full sm:flex-1 sm:min-w-[260px]">
                    <Mail className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                    <input
                      type="text"
                      value={
                        cmsForm.commerce.orderAlertEmails ??
                        'akashchechare9937@gmail.com, avinashghalme8@gmail.com'
                      }
                      onChange={(e) =>
                        setCmsForm((p) => ({
                          ...p,
                          commerce: { ...p.commerce, orderAlertEmails: e.target.value },
                        }))
                      }
                      placeholder="admin1@gmail.com, admin2@gmail.com"
                      className="input-field !pl-10"
                    />
                  </div>
                  <button
                    type="button"
                    disabled={testingEmail}
                    onClick={() => void handleTestOrderEmail()}
                    className="btn-secondary !py-2.5 !px-4 text-xs whitespace-nowrap"
                  >
                    {testingEmail ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      <Send className="h-3.5 w-3.5 text-emerald-600" />
                    )}
                    <span>{testingEmail ? 'Sending...' : 'Send Test Order Alert'}</span>
                  </button>
                </div>
                <p className="text-[11px] text-slate-500">
                  Every new order calls Supabase Edge Function <code className="rounded bg-slate-100 px-1 py-0.5">send-order-email</code> to notify these admin emails with ordered products, quantities, customer phone, and delivery address.{' '}
                  <a
                    href={`https://supabase.com/dashboard/project/${new URL(SUPABASE_URL).hostname.split('.')[0]}/functions/secrets`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-bold text-emerald-700 hover:underline"
                  >
                    Open Supabase Edge Function Secrets →
                  </a>{' '}
                  to add a free <code className="rounded bg-slate-100 px-1 py-0.5">BREVO_API_KEY</code>, <code className="rounded bg-slate-100 px-1 py-0.5">RESEND_API_KEY</code>, or <code className="rounded bg-slate-100 px-1 py-0.5">ORDER_WEBHOOK_URL</code>.
                </p>
                {testEmailFeedback && (
                  <div
                    className={`rounded-xl border p-3.5 text-xs space-y-2 ${
                      testEmailFeedback.ok
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-900 font-semibold'
                        : 'border-amber-300 bg-amber-50 text-amber-950'
                    }`}
                  >
                    <div className="flex items-start gap-2 font-semibold">
                      {testEmailFeedback.ok ? (
                        <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                      )}
                      <span>{testEmailFeedback.msg}</span>
                    </div>
                    {!testEmailFeedback.ok && (
                      <div className="rounded-lg border border-amber-200 bg-white p-3 space-y-2 text-[11px] text-slate-700">
                        <p className="font-bold text-slate-900">
                          Quick 1-Minute Free Gmail Activation (No API Account Needed):
                        </p>
                        <ol className="list-decimal pl-4 space-y-1">
                          <li>
                            Open{' '}
                            <a
                              href="https://script.google.com/home/start"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-emerald-700 hover:underline"
                            >
                              script.google.com
                            </a>{' '}
                            → click <strong>New project</strong> → click <strong>Copy Gmail Script</strong> below and paste it.
                          </li>
                          <li>
                            Click <strong>Deploy → New deployment → Web app</strong> → set <strong>Execute as: Me</strong> and <strong>Who has access: Anyone</strong> → click <strong>Deploy</strong> and copy the Web App URL.
                          </li>
                          <li>
                            Open{' '}
                            <a
                              href={`https://supabase.com/dashboard/project/${new URL(SUPABASE_URL).hostname.split('.')[0]}/functions/secrets`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="font-bold text-emerald-700 hover:underline"
                            >
                              Supabase Edge Function Secrets
                            </a>{' '}
                            → add secret <code className="rounded bg-slate-100 px-1 py-0.5 font-mono">ORDER_WEBHOOK_URL</code> = that URL, then re-test above.
                          </li>
                        </ol>
                        <div className="flex flex-wrap gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              const gasCode = `function doPost(e) {\n  const data = JSON.parse(e.postData.contents);\n  MailApp.sendEmail({\n    to: data.to || 'akashchechare9937@gmail.com, avinashghalme8@gmail.com',\n    subject: data.subject,\n    htmlBody: data.html,\n  });\n  return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);\n}`;
                              navigator.clipboard.writeText(gasCode);
                              setCopiedScript(true);
                              setTimeout(() => setCopiedScript(false), 2500);
                            }}
                            className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 text-white px-3 py-1.5 font-bold hover:bg-slate-800"
                          >
                            <Copy className="h-3 w-3" />
                            <span>{copiedScript ? 'Copied Gmail Script!' : 'Copy Gmail Script'}</span>
                          </button>
                          <a
                            href="https://script.google.com/home/start"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 font-bold text-slate-800 hover:bg-slate-50"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>Open script.google.com</span>
                          </a>
                          <a
                            href={`https://supabase.com/dashboard/project/${new URL(SUPABASE_URL).hostname.split('.')[0]}/functions/secrets`}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 text-white px-3 py-1.5 font-bold hover:bg-emerald-700"
                          >
                            <ExternalLink className="h-3 w-3" />
                            <span>Open Supabase Secrets</span>
                          </a>
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ── TAB 3: ORDERS MANAGEMENT ── */}
        {tab === 'orders' && (
          <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 p-4 sm:p-5">
              <div>
                <h2 className="text-base font-black text-slate-900">
                  Customer Orders ({filteredOrders.length}
                  {orderSearch.trim() ? ` of ${orders.length}` : ''})
                </h2>
                <p className="text-[11px] text-slate-500">
                  Shows ordered products, quantities, full delivery address, customer phone, and invoice details.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
                <div className="relative flex-1 sm:w-64 min-w-[200px]">
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400" />
                  <input
                    type="text"
                    value={orderSearch}
                    onChange={(e) => setOrderSearch(e.target.value)}
                    placeholder="Search order ID, product, customer, pincode..."
                    className="input-field !pl-9 !py-2 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={() => void loadOrders()}
                  className="btn-secondary !py-2 !px-3 text-xs whitespace-nowrap"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Reload Orders</span>
                </button>
              </div>
            </div>

            <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
              <div className="flex items-center gap-2 text-slate-700">
                <MessageSquare className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                <span>
                  Updating any status to <strong>Order Confirm</strong>, <strong>Paid</strong>,{' '}
                  <strong>Out for delivery</strong>, or <strong>Delivered</strong> automatically sends an{' '}
                  <strong>Email &amp; SMS</strong> update to the customer.
                </span>
              </div>
              <a
                href={`https://supabase.com/dashboard/project/${new URL(SUPABASE_URL).hostname.split('.')[0]}/functions/secrets`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline whitespace-nowrap"
              >
                <span>SMS Secrets (Telegram Bot / Fast2SMS / Twilio / Webhook)</span>
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>

            {customerNotifyFeedback && (
              <div
                className={`border-b px-4 py-3 sm:px-5 flex flex-wrap items-center justify-between gap-2 text-xs ${
                  customerNotifyFeedback.email.sent && customerNotifyFeedback.sms.sent
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                    : 'border-amber-200 bg-amber-50 text-amber-950'
                }`}
              >
                <div className="flex items-start gap-2">
                  {customerNotifyFeedback.email.sent ? (
                    <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                  ) : (
                    <AlertCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                  )}
                  <span className="font-semibold">{customerNotifyFeedback.summary}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setCustomerNotifyFeedback(null)}
                  className="text-slate-500 hover:text-slate-800 p-1"
                  aria-label="Dismiss notification status"
                >
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            {loadingOrders ? (
              <div className="p-12 flex justify-center">
                <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
              </div>
            ) : filteredOrders.length === 0 ? (
              <div className="p-12 text-center text-xs text-slate-500">
                No matching orders found in Supabase.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                    <tr>
                      <th className="py-3.5 px-4">Order #</th>
                      <th className="py-3.5 px-4">Ordered Products</th>
                      <th className="py-3.5 px-4">Customer &amp; Full Address</th>
                      <th className="py-3.5 px-4">Total &amp; Payment</th>
                      <th className="py-3.5 px-4">Status</th>
                      <th className="py-3.5 px-4 text-right">Details</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredOrders.map((o) => {
                      const isExpanded = expandedOrderId === o.id;
                      const fullAddress = [
                        o.address,
                        o.city,
                        o.state,
                        o.pincode ? `- ${o.pincode}` : '',
                      ]
                        .filter(Boolean)
                        .join(', ');
                      const firstItem = o.items[0];
                      return (
                        <Fragment key={o.id}>
                          <tr className="hover:bg-slate-50/70 align-top">
                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <span className="font-mono font-bold text-emerald-800">
                                {o.orderNumber}
                              </span>
                              <p className="text-[10px] text-slate-400 mt-0.5">
                                {o.dateFormatted}
                              </p>
                            </td>

                            <td className="py-3.5 px-4 min-w-[220px] max-w-[280px]">
                              {firstItem ? (
                                <div className="flex items-start gap-2.5">
                                  <img
                                    src={firstItem.productImage}
                                    alt={firstItem.productName}
                                    className="h-9 w-9 rounded-lg border border-slate-200 bg-white object-contain p-0.5 shrink-0"
                                    onError={(e) => {
                                      (e.target as HTMLImageElement).src =
                                        '/products/gsm-motor-controller.jpg';
                                    }}
                                  />
                                  <div className="min-w-0">
                                    <p className="font-bold text-slate-900 line-clamp-2 leading-snug">
                                      {firstItem.quantity}× {firstItem.productName}
                                    </p>
                                    <p className="text-[11px] text-slate-500 font-mono mt-0.5">
                                      {formatINR(firstItem.unitPrice)} each
                                      {o.items.length > 1 && (
                                        <span className="ml-1.5 rounded bg-blue-50 px-1.5 py-0.5 font-sans font-bold text-blue-700">
                                          +{o.items.length - 1} more item
                                          {o.items.length - 1 > 1 ? 's' : ''}
                                        </span>
                                      )}
                                    </p>
                                  </div>
                                </div>
                              ) : (
                                <span className="text-[11px] text-slate-400 italic">
                                  No item rows recorded
                                </span>
                              )}
                            </td>

                            <td className="py-3.5 px-4 min-w-[240px] max-w-[300px]">
                              <p className="font-bold text-slate-900">
                                {o.firstName} {o.lastName}
                              </p>
                              <div className="mt-0.5 flex flex-wrap items-center gap-2 text-[11px]">
                                <a
                                  href={`tel:${o.phone}`}
                                  className="inline-flex items-center gap-1 font-mono font-semibold text-blue-700 hover:underline"
                                >
                                  <Phone className="h-3 w-3" />
                                  {o.phone}
                                </a>
                                <span className="text-slate-400 truncate max-w-[170px]">
                                  {o.email}
                                </span>
                              </div>
                              <p className="mt-1 flex items-start gap-1 text-[11px] text-slate-600 leading-snug">
                                <MapPin className="h-3.5 w-3.5 text-emerald-600 shrink-0 mt-0.5" />
                                <span>{fullAddress}</span>
                              </p>
                            </td>

                            <td className="py-3.5 px-4 whitespace-nowrap">
                              <p className="font-mono font-black text-slate-900 text-sm">
                                {formatINR(o.totalAmount)}
                              </p>
                              <p className="text-[11px] text-slate-500 max-w-[160px] truncate mt-0.5">
                                {o.paymentMethod}
                              </p>
                            </td>

                            <td className="py-3.5 px-4">
                              <div className="flex flex-col gap-1.5">
                                <select
                                  value={o.status}
                                  disabled={busyKey === `order-${o.id}`}
                                  onChange={(e) => void handleUpdateOrderStatus(o.id, e.target.value)}
                                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:border-emerald-500 focus:outline-none"
                                  aria-label={`Order status for ${o.orderNumber}`}
                                >
                                  {ORDER_STATUSES.map((st) => (
                                    <option key={st} value={st}>
                                      {st}
                                    </option>
                                  ))}
                                </select>
                                {(o.status === 'Pending' || o.status === 'Order Placed') && (
                                  <button
                                    type="button"
                                    disabled={busyKey === `order-${o.id}`}
                                    onClick={() =>
                                      void handleUpdateOrderStatus(o.id, 'Order Confirm')
                                    }
                                    className="inline-flex items-center justify-center gap-1 rounded-lg bg-emerald-600 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                                  >
                                    {busyKey === `order-${o.id}` ? (
                                      <Loader2 className="h-3 w-3 animate-spin" />
                                    ) : (
                                      <CheckCircle2 className="h-3 w-3" />
                                    )}
                                    <span>Confirm &amp; Notify</span>
                                  </button>
                                )}
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-right whitespace-nowrap">
                              <div className="inline-flex items-center gap-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setExpandedOrderId(isExpanded ? null : o.id)
                                  }
                                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-[11px] font-bold text-slate-700 hover:border-emerald-500 hover:text-emerald-700"
                                >
                                  <span>{isExpanded ? 'Hide' : 'Details'}</span>
                                  {isExpanded ? (
                                    <ChevronUp className="h-3.5 w-3.5" />
                                  ) : (
                                    <ChevronDown className="h-3.5 w-3.5" />
                                  )}
                                </button>
                                <Link
                                  to={`/order/${o.orderNumber}`}
                                  className="inline-flex items-center gap-1 rounded-lg bg-slate-900 px-2.5 py-1.5 text-[11px] font-bold text-white hover:bg-slate-800"
                                  title="Open Printable Invoice"
                                >
                                  <FileText className="h-3.5 w-3.5 text-emerald-400" />
                                  <span>Invoice</span>
                                </Link>
                              </div>
                            </td>
                          </tr>

                          {isExpanded && (
                            <tr className="bg-slate-50/90">
                              <td colSpan={6} className="px-4 sm:px-6 py-4 border-t border-slate-200/70">
                                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                                  {/* Itemized Products List */}
                                  <div className="lg:col-span-7 rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
                                    <div className="flex items-center justify-between">
                                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                                        Ordered Products ({o.items.length})
                                      </h3>
                                      <span className="font-mono text-xs font-bold text-emerald-700">
                                        {o.orderNumber}
                                      </span>
                                    </div>
                                    {o.items.length === 0 ? (
                                      <p className="text-xs text-slate-500 italic">
                                        No line items were inserted in `order_items` for this order.
                                      </p>
                                    ) : (
                                      <div className="divide-y divide-slate-100">
                                        {o.items.map((item, idx) => (
                                          <div
                                            key={idx}
                                            className="flex items-center justify-between gap-3 py-2.5"
                                          >
                                            <div className="flex items-center gap-3 min-w-0">
                                              <img
                                                src={item.productImage}
                                                alt={item.productName}
                                                className="h-11 w-11 rounded-lg border border-slate-200 bg-white object-contain p-1 shrink-0"
                                                onError={(e) => {
                                                  (e.target as HTMLImageElement).src =
                                                    '/products/gsm-motor-controller.jpg';
                                                }}
                                              />
                                              <div className="min-w-0">
                                                <p className="font-bold text-slate-900 truncate">
                                                  {item.productName}
                                                </p>
                                                <p className="text-[11px] text-slate-500 font-mono">
                                                  Qty: {item.quantity} × {formatINR(item.unitPrice)}
                                                </p>
                                              </div>
                                            </div>
                                            <span className="font-mono font-bold text-slate-900 shrink-0">
                                              {formatINR(item.subtotal)}
                                            </span>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                    <div className="border-t border-slate-100 pt-2.5 flex flex-wrap justify-between gap-2 text-xs">
                                      <span className="text-slate-500">
                                        Items Subtotal: <strong className="text-slate-800">{formatINR(o.subtotalAmount)}</strong> · Shipping:{' '}
                                        <strong className="text-slate-800">
                                          {o.shippingFee === 0 ? 'FREE' : formatINR(o.shippingFee)}
                                        </strong>
                                      </span>
                                      <span className="font-mono font-black text-emerald-700 text-sm">
                                        Total: {formatINR(o.totalAmount)}
                                      </span>
                                    </div>
                                  </div>

                                  {/* Full Shipping & Contact Card */}
                                  <div className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-4 flex flex-col justify-between space-y-3">
                                    <div className="space-y-1.5 text-xs">
                                      <h3 className="text-xs font-black uppercase tracking-wider text-slate-700">
                                        Shipping Address &amp; Contact
                                      </h3>
                                      <p className="text-sm font-black text-slate-900 pt-1">
                                        {o.firstName} {o.lastName}
                                      </p>
                                      <p className="text-slate-700 leading-relaxed">{fullAddress}</p>
                                      <p className="text-slate-700">
                                        Mobile: <strong className="font-mono">{o.phone}</strong>
                                      </p>
                                      <p className="text-slate-600">
                                        Email: <span className="font-mono">{o.email}</span>
                                      </p>
                                      <p className="text-slate-600">
                                        Payment: <strong>{o.paymentMethod}</strong>
                                      </p>
                                    </div>

                                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const shippingText = `${o.firstName} ${o.lastName}\n${fullAddress}\nPhone: ${o.phone}\nOrder: ${o.orderNumber}`;
                                          navigator.clipboard.writeText(shippingText);
                                          showToast('ok', `Copied shipping label for ${o.orderNumber}.`);
                                        }}
                                        className="btn-secondary !py-1.5 !px-3 text-[11px]"
                                      >
                                        <Copy className="h-3.5 w-3.5" />
                                        <span>Copy Shipping Label</span>
                                      </button>
                                      <a
                                        href={`https://wa.me/91${o.phone.replace(/\D/g, '').slice(-10)}?text=${encodeURIComponent(`Namaste ${o.firstName}, update for your A2 Microtech order ${o.orderNumber} (${formatINR(o.totalAmount)}): Status is ${o.status}.`)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-3 py-1.5 text-[11px] font-bold"
                                      >
                                        <span>WhatsApp Customer</span>
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              </td>
                            </tr>
                          )}
                        </Fragment>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* ── TAB 4: USERS & ADMIN ACCESS ── */}
        {tab === 'users' && (
          <div className="space-y-4">
            <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-xs space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-base font-black text-slate-900">
                    Grant Admin Access by Email
                  </h2>
                  <p className="text-xs text-slate-500">
                    The person must first create an account on <code className="rounded bg-slate-100 px-1 py-0.5">/login</code>, then enter their email below to grant Admin access.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadUsers()}
                  className="btn-secondary !py-1.5 !px-3 text-xs"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                  <span>Reload Users</span>
                </button>
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void handleSetUserRole(promoteEmail, 'admin');
                }}
                className="flex flex-wrap gap-2.5 pt-1"
              >
                <input
                  type="email"
                  required
                  value={promoteEmail}
                  onChange={(e) => setPromoteEmail(e.target.value)}
                  placeholder="Enter registered user email (e.g. partner@a2microtech.in)"
                  className="input-field w-full sm:flex-1 sm:min-w-[240px] text-xs"
                />
                <button
                  type="submit"
                  disabled={Boolean(busyKey)}
                  className="btn-primary !py-2.5 px-5 text-xs"
                >
                  <UserCheck className="h-4 w-4" />
                  <span>Grant Admin Access</span>
                </button>
              </form>
            </div>

            <div className="rounded-3xl border border-slate-200 bg-white overflow-hidden shadow-xs">
              <div className="border-b border-slate-100 p-5">
                <h3 className="text-sm font-black text-slate-900">
                  Registered Users ({usersList.length})
                </h3>
              </div>

              {loadingUsers ? (
                <div className="p-12 flex justify-center">
                  <Loader2 className="h-7 w-7 animate-spin text-emerald-600" />
                </div>
              ) : usersList.length === 0 ? (
                <div className="p-10 text-center text-xs text-slate-500">
                  No user profiles found yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                      <tr>
                        <th className="py-3 px-4">User</th>
                        <th className="py-3 px-4">Phone</th>
                        <th className="py-3 px-4">Role</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {usersList.map((u) => {
                        const isSelf = u.id === user.id;
                        const rowBusy = busyKey === `role-${u.email.toLowerCase()}`;
                        return (
                          <tr key={u.id} className="hover:bg-slate-50/70">
                            <td className="py-3 px-4">
                              <p className="font-bold text-slate-900">
                                {u.full_name || u.email.split('@')[0]}
                                {isSelf && (
                                  <span className="ml-1.5 text-[10px] font-bold text-blue-600">
                                    (You)
                                  </span>
                                )}
                              </p>
                              <p className="text-[11px] text-slate-500">{u.email}</p>
                            </td>
                            <td className="py-3 px-4 font-mono text-slate-600">
                              {u.phone || '—'}
                            </td>
                            <td className="py-3 px-4">
                              <span
                                className={`inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                                  u.role === 'admin'
                                    ? 'bg-amber-100 text-amber-900 border border-amber-300'
                                    : 'bg-slate-100 text-slate-700'
                                }`}
                              >
                                {u.role}
                              </span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              {isSelf ? (
                                <span className="text-[11px] text-slate-400">Active Admin</span>
                              ) : u.role === 'admin' ? (
                                <button
                                  type="button"
                                  disabled={rowBusy}
                                  onClick={() => void handleSetUserRole(u.email, 'customer')}
                                  className="rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 px-3 py-1.5 text-[11px] font-bold"
                                >
                                  Demote to Customer
                                </button>
                              ) : (
                                <button
                                  type="button"
                                  disabled={rowBusy}
                                  onClick={() => void handleSetUserRole(u.email, 'admin')}
                                  className="rounded-lg bg-slate-900 hover:bg-slate-800 text-amber-400 px-3 py-1.5 text-[11px] font-bold"
                                >
                                  Make Admin
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Product Modal (Edit / Create) */}
      {(editingProduct || isCreatingProduct) && (
        <ProductEditorModal
          initial={editingProduct}
          onClose={() => {
            setEditingProduct(null);
            setIsCreatingProduct(false);
          }}
          onSave={async (input) => {
            const res = await upsertProduct(input);
            if (!res.error) {
              showToast('ok', `Saved "${input.name}" live!`);
            }
            return res;
          }}
        />
      )}
    </div>
  );
}

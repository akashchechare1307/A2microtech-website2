import { useMemo, useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  SlidersHorizontal,
  Search,
  X,
  ChevronRight,
  ShieldCheck,
  Truck,
  FileSpreadsheet,
  CreditCard,
} from 'lucide-react';
import { ProductCard } from '@/components/ProductCard';
import { CATEGORIES, matchesCategoryFilter } from '@/lib/products';
import { usePageMeta } from '@/hooks/usePageMeta';
import { BomModal } from '@/components/BomModal';
import { buildBreadcrumbSchema, SITE_URL, toAbsoluteUrl } from '@/lib/seo';
import { productPath } from '@/lib/routes';
import { useStoreConfig } from '@/hooks/useStoreConfig';

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'name';

export function ProductsPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const category = searchParams.get('category') || '';
  const query = searchParams.get('q') || '';

  const { products: allProducts } = useStoreConfig();
  const products = useMemo(() => {
    if (category && category !== 'All') {
      return allProducts.filter((p) => matchesCategoryFilter(p.category, category));
    }
    return allProducts;
  }, [allProducts, category]);
  const loading = false;
  const [showFilters, setShowFilters] = useState(false);
  const [sort, setSort] = useState<SortOption>('featured');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [maxPrice, setMaxPrice] = useState('');
  const [brands, setBrands] = useState<string[]>([]);
  const [loadError] = useState(false);
  const [bomModalOpen, setBomModalOpen] = useState(false);

  usePageMeta({
    title: category
      ? `Buy ${category} Online in India | Best Prices | A2 Microtech Electronics`
      : `Buy ${allProducts.length}+ Electronic Components Online in India | A2 Microtech`,
    description: `Shop ${category || `${allProducts.length}+ tested electronic components, Arduino, ESP32, Raspberry Pi, sensors, motors & GSM controllers`} online at best prices from A2 Microtech Electronics with Cash on Delivery across India.`,
    keywords: `${category || 'electronic components India'}, buy Arduino online India, ESP32 price India, Raspberry Pi India, sensors modules, A2 Microtech Electronics`,
    canonicalPath: '/products',
    noindex: Boolean(query),
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'CollectionPage',
        name: category ? `${category} — A2 Microtech Electronics` : 'Electronic Components Catalog — A2 Microtech',
        url: `${SITE_URL}/products`,
        mainEntity: {
          '@type': 'ItemList',
          numberOfItems: products.length,
          itemListElement: products.slice(0, 30).map((item, idx) => ({
            '@type': 'ListItem',
            position: idx + 1,
            url: `${SITE_URL}${productPath(item)}`,
            name: item.name,
            image: toAbsoluteUrl(item.image || '/a2microtech-logo.jpg'),
          })),
        },
      },
      buildBreadcrumbSchema([
        { name: 'Home', path: '/' },
        { name: 'Electronics Store', path: '/electronics' },
        { name: category || 'Products', path: '/products' },
      ]),
    ],
  });

  const filtered = useMemo(() => {
    let result = [...products];
    if (query) {
      const q = query.toLowerCase();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description?.toLowerCase().includes(q) ||
          p.category.toLowerCase().includes(q) ||
          p.brand?.toLowerCase().includes(q) ||
          p.sku?.toLowerCase().includes(q),
      );
    }
    if (inStockOnly) result = result.filter((p) => p.stock > 0);
    if (maxPrice && !Number.isNaN(Number(maxPrice)))
      result = result.filter((p) => Number(p.price) <= Number(maxPrice));
    if (brands.length) result = result.filter((p) => p.brand && brands.includes(p.brand));
    switch (sort) {
      case 'price-asc':
        result.sort((a, b) => Number(a.price) - Number(b.price));
        break;
      case 'price-desc':
        result.sort((a, b) => Number(b.price) - Number(a.price));
        break;
      case 'name':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
      default:
        result.sort((a, b) => Number(b.featured) - Number(a.featured));
    }
    return result;
  }, [products, query, sort, inStockOnly, maxPrice, brands]);

  const brandOptions = useMemo(
    () => Array.from(new Set(products.map((p) => p.brand).filter((b): b is string => !!b))).sort(),
    [products],
  );

  const setCategory = (cat: string) => {
    const next = new URLSearchParams(searchParams);
    if (cat && cat !== 'All') next.set('category', cat);
    else next.delete('category');
    setSearchParams(next);
    setShowFilters(false);
  };

  const clearFilters = () => {
    setSearchParams(new URLSearchParams());
    setInStockOnly(false);
    setMaxPrice('');
    setBrands([]);
  };

  return (
    <div className="animate-fade-in bg-slate-50 dark:bg-[#020617] min-h-screen text-slate-900 dark:text-slate-100 transition-colors">
      {/* Top Banner */}
      <div className="bg-orange-50 dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-b border-orange-200 dark:border-slate-800 text-xs py-2">
        <div className="container-app flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 text-[11px] font-medium">
            <span className="flex items-center gap-1.5 text-orange-700 dark:text-orange-400 font-bold">
              <ShieldCheck className="h-3.5 w-3.5" /> {allProducts.length} Verified Genuine Electronics
            </span>
            <span className="hidden sm:inline text-slate-300 dark:text-slate-700">•</span>
            <span className="hidden sm:flex items-center gap-1.5 text-emerald-700 dark:text-emerald-400 font-semibold">
              <Truck className="h-3.5 w-3.5" /> ₹30 Standard / Free Delivery &gt; ₹999
            </span>
            <span className="hidden md:inline text-slate-300 dark:text-slate-700">•</span>
            <span className="hidden md:flex items-center gap-1.5 text-slate-900 dark:text-white font-bold">
              <CreditCard className="h-3.5 w-3.5 text-orange-600 dark:text-orange-400" /> Cash on Delivery &amp; UPI
            </span>
          </div>

          <button
            onClick={() => setBomModalOpen(true)}
            className="text-[11px] font-bold text-orange-700 dark:text-orange-400 hover:text-orange-900 dark:hover:text-orange-300 flex items-center gap-1.5 uppercase ml-auto"
          >
            <FileSpreadsheet className="h-3.5 w-3.5" /> Bulk Order / Project Parts BOM →
          </button>
        </div>
      </div>

      {/* Breadcrumb */}
      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
        <div className="container-app flex items-center gap-1.5 py-3 text-xs text-slate-500 dark:text-slate-400">
          <Link to="/" className="hover:text-orange-600 dark:hover:text-orange-400">
            Home
          </Link>
          <ChevronRight className="h-3.5 w-3.5" />
          <Link to="/products" className="hover:text-orange-600 dark:hover:text-orange-400">
            Products
          </Link>
          {category && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-bold text-slate-900 dark:text-white">{category}</span>
            </>
          )}
        </div>
      </div>

      {/* Horizontal Category Strip */}
      <div className="bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 py-3 overflow-x-auto no-scrollbar">
        <div className="container-app flex items-center gap-2">
          <button
            onClick={() => setCategory('')}
            className={`flex-shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${!category
              ? 'bg-orange-600 text-white shadow-sm'
              : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
          >
            All Products ({products.length})
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`flex-shrink-0 rounded-xl px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider transition-colors ${category === cat
                ? 'bg-orange-600 text-white shadow-sm'
                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      <div className="container-app py-8">
        {/* Header Title & Sorting */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-900 dark:text-white">
              {category || 'Electronic Components & Hardware'}
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-slate-400 font-mono">
              {loading
                ? 'Loading products...'
                : `${filtered.length} product${filtered.length !== 1 ? 's' : ''} found`}
              {query && ` matching "${query}"`}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
              className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold uppercase text-slate-700 dark:text-slate-200 hover:border-orange-500 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
            <select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => setSort(e.target.value as SortOption)}
              className="col-span-1 w-full sm:w-auto rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs font-bold uppercase text-slate-700 dark:text-slate-200 focus:border-orange-500 focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="name">Name: A to Z</option>
            </select>
          </div>
        </div>

        <div className="flex gap-8">
          {/* Sidebar */}
          <aside
            className={`${showFilters ? 'fixed inset-0 z-50 lg:relative lg:z-auto' : 'hidden lg:block'
              }`}
          >
            {showFilters && (
              <div
                className="absolute inset-0 bg-slate-900/60 backdrop-blur-sm lg:hidden"
                onClick={() => setShowFilters(false)}
              />
            )}
            <div
              className={`relative w-64 max-w-[80vw] flex-shrink-0 overflow-y-auto bg-white dark:bg-slate-900 p-5 lg:sticky lg:top-24 lg:rounded-2xl lg:border lg:border-slate-200 dark:lg:border-slate-800 shadow-sm ${showFilters ? 'absolute right-0 top-0 h-full' : ''
                }`}
            >
              <div className="mb-4 flex items-center justify-between lg:hidden">
                <h3 className="text-sm font-bold uppercase text-slate-900 dark:text-white">Filters</h3>
                <button
                  onClick={() => setShowFilters(false)}
                  className="text-slate-500 dark:text-slate-400"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              {/* Categories list */}
              <div className="mb-6">
                <h3 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Categories
                </h3>
                <ul className="space-y-1 text-xs font-medium">
                  <li>
                    <button
                      onClick={() => setCategory('')}
                      className={`w-full rounded-lg px-2.5 py-1.5 text-left transition-colors ${!category
                        ? 'bg-orange-50 dark:bg-orange-950 font-bold text-orange-700 dark:text-orange-300'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                    >
                      All Products
                    </button>
                  </li>
                  {CATEGORIES.map((cat) => (
                    <li key={cat}>
                      <button
                        onClick={() => setCategory(cat)}
                        className={`w-full rounded-lg px-2.5 py-1.5 text-left transition-colors ${category === cat
                          ? 'bg-orange-50 dark:bg-orange-950 font-bold text-orange-700 dark:text-orange-300'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                      >
                        {cat}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* In stock filter */}
              <div className="mb-6">
                <h3 className="mb-3 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                  Availability
                </h3>
                <label className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-200 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={inStockOnly}
                    onChange={(e) => setInStockOnly(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                  />
                  In stock only
                </label>
              </div>

              {/* Max price */}
              <div className="mb-6">
                <label
                  htmlFor="max-price"
                  className="mb-2 block text-[11px] font-bold uppercase tracking-wider text-slate-400"
                >
                  Max Price (₹)
                </label>
                <input
                  id="max-price"
                  type="number"
                  min="0"
                  inputMode="numeric"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="e.g. 500"
                  className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono focus:border-amber-500 focus:outline-none"
                />
              </div>

              {/* Brands */}
              {brandOptions.length > 0 && (
                <fieldset className="mb-6">
                  <legend className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Brand
                  </legend>
                  <div className="max-h-44 space-y-1.5 overflow-y-auto text-xs text-slate-700">
                    {brandOptions.map((b) => (
                      <label key={b} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={brands.includes(b)}
                          onChange={() =>
                            setBrands((prev) =>
                              prev.includes(b) ? prev.filter((x) => x !== b) : [...prev, b],
                            )
                          }
                          className="h-3.5 w-3.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
                        />
                        <span>{b}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              )}

              {(category || query || inStockOnly || maxPrice || brands.length > 0) && (
                <button
                  onClick={clearFilters}
                  className="w-full rounded-lg border border-slate-300 py-2 text-xs font-bold uppercase text-slate-600 hover:bg-slate-50 transition-colors"
                >
                  Clear Filters
                </button>
              )}

              {/* Bulk inquiry banner in sidebar */}
              <div className="mt-8 rounded-xl border border-orange-200 dark:border-orange-900/60 bg-orange-50/80 dark:bg-slate-800/80 p-4 text-slate-900 dark:text-slate-100 text-center">
                <FileSpreadsheet className="h-6 w-6 text-orange-600 dark:text-orange-400 mx-auto mb-2" />
                <p className="text-xs font-bold uppercase text-slate-900 dark:text-white">Bulk Project Inquiry</p>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-1">
                  Need a list of components for your project or college?
                </p>
                <button
                  type="button"
                  onClick={() => setBomModalOpen(true)}
                  className="mt-3 w-full rounded-lg bg-orange-600 hover:bg-orange-700 text-white font-bold text-[10px] py-2 uppercase transition-colors shadow-xs"
                >
                  Send List
                </button>
              </div>
            </div>
          </aside>

          {/* Products grid */}
          <div className="flex-1">
            {loadError ? (
              <p
                role="alert"
                className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-800"
              >
                Could not load products. Please check your connection and refresh.
              </p>
            ) : loading ? (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div
                    key={i}
                    className="h-64 sm:h-80 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800"
                  />
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-16 px-4 text-center">
                <Search className="h-12 w-12 text-slate-300 dark:text-slate-600" />
                <h3 className="mt-4 text-lg font-bold uppercase text-slate-900 dark:text-white">
                  No products found
                </h3>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  Try adjusting your filters or search query
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-3">
                  <button onClick={clearFilters} className="btn-density-dark !py-2.5 !text-xs">
                    Clear Filters
                  </button>
                  <button
                    onClick={() => setBomModalOpen(true)}
                    className="btn-density-orange !py-2.5 !text-xs"
                  >
                    Inquire About A Product
                  </button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 lg:gap-6">
                {filtered.map((p, index) => (
                  <div
                    key={p.id}
                    className="animate-fade-in-up"
                    style={{ animationDelay: `${Math.min(index * 0.04, 0.8)}s`, animationFillMode: 'both' }}
                  >
                    <ProductCard product={p} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <BomModal isOpen={bomModalOpen} onClose={() => setBomModalOpen(false)} />
    </div>
  );
}

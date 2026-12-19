import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Banknote,
  Truck,
  Mail,
  ShieldCheck,
  ShoppingCart,
  ArrowRight,
} from 'lucide-react';
import { listProductsApi } from '../../api/product.api';
import { listCategoriesApi } from '../../api/category.api';
import { getImageUrl } from '../../api/axios';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import ProductCard from '../../components/ProductCard';
import SearchFilter from '../../components/SearchFilter';
import Pagination from '../../components/Pagination';
import { CardSkeletonGrid } from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

const SERVICE_TILES = [
  {
    icon: Banknote,
    title: 'Cash on Delivery',
    desc: 'Pay in cash when your order arrives at your door.',
  },
  {
    icon: Truck,
    title: 'Order Tracking',
    desc: 'Follow every step from Pending to Delivered.',
  },
  {
    icon: Mail,
    title: 'Email Updates',
    desc: 'Instant confirmation and status change alerts.',
  },
  {
    icon: ShieldCheck,
    title: 'Secure Account',
    desc: 'Verified email access and protected sessions.',
  },
];

export default function Home() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { add } = useCart();
  const toast = useToast();

  const [categories, setCategories] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [featuredLoading, setFeaturedLoading] = useState(true);
  const [slideIdx, setSlideIdx] = useState(0);

  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));
  const [activeTab, setActiveTab] = useState('newest');

  useEffect(() => {
    listCategoriesApi()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});

    listProductsApi({ limit: 5, sort: 'newest' })
      .then((res) => setFeatured(res.data?.products || []))
      .catch(() => {})
      .finally(() => setFeaturedLoading(false));
  }, []);

  useEffect(() => {
    if (category) {
      setActiveTab(category);
    } else if (sort === 'newest' && !search) {
      setActiveTab('newest');
    } else {
      setActiveTab('all');
    }
  }, [category, sort, search]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    listProductsApi({ search, category, sort, page, limit: 8 })
      .then((res) => {
        if (!active) return;
        setProducts(res.data.products || []);
        setTotal(res.data.total || 0);
        setPages(res.data.pages || 1);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.response?.data?.message || 'Failed to load products');
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [search, category, sort, page]);

  const sliderItems = useMemo(() => featured.slice(0, 4), [featured]);
  const currentSlide = sliderItems[slideIdx] || null;
  const sideProduct = featured[4] || featured[0] || null;

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const handleTabClick = (tab) => {
    setActiveTab(tab);
    const next = new URLSearchParams(searchParams);
    next.delete('page');
    if (tab === 'newest') {
      next.delete('category');
      next.set('sort', 'newest');
    } else if (tab === 'all') {
      next.delete('category');
      next.delete('sort');
    } else {
      next.set('category', tab);
    }
    setSearchParams(next);
  };

  return (
    <div className="container" style={{ paddingTop: 8, paddingBottom: 32 }}>
      {/* 4. Hero Grid: 2/3 slider + 1/3 stacked tiles */}
      <section className="hero-grid" aria-label="Featured electronics">
        <div
          className="neu-card"
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            minHeight: 340,
            position: 'relative',
          }}
        >
          {currentSlide ? (
            <>
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
                  gap: 24,
                  alignItems: 'center',
                  flex: 1,
                }}
              >
                <div>
                  <span className="status-badge status-badge--info" style={{ marginBottom: 12 }}>
                    {currentSlide.category?.name || 'Featured'}
                  </span>
                  <h1
                    className="headline-light"
                    style={{ fontSize: '2.1rem', margin: '0 0 10px', lineHeight: 1.15 }}
                  >
                    {currentSlide.name}
                  </h1>
                  <p className="text-muted" style={{ margin: '0 0 18px', fontSize: '0.96rem' }}>
                    {currentSlide.description.slice(0, 120)}
                    {currentSlide.description.length > 120 ? '...' : ''}
                  </p>
                  <div
                    className="price-heavy"
                    style={{ fontSize: '2rem', color: 'var(--primary-dark)', marginBottom: 18 }}
                  >
                    ${Number(currentSlide.price).toFixed(2)}
                  </div>
                  <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
                    <button
                      type="button"
                      className="btn btn-primary"
                      disabled={currentSlide.quantity < 1}
                      onClick={() => {
                        add(currentSlide, 1);
                        toast.success(`Added "${currentSlide.name}" to cart`);
                      }}
                    >
                      <ShoppingCart size={16} />
                      <span>{currentSlide.quantity < 1 ? 'Out of Stock' : 'Add to Cart'}</span>
                    </button>
                    <Link to={`/products/${currentSlide._id}`} className="btn btn-secondary">
                      View Details
                    </Link>
                  </div>
                </div>

                <div
                  style={{
                    background: '#F5F7FA',
                    borderRadius: 16,
                    boxShadow: 'var(--shadow-inset)',
                    padding: 16,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    height: 240,
                  }}
                >
                  <img
                    src={getImageUrl(currentSlide.image?.url)}
                    alt={currentSlide.name}
                    style={{ maxHeight: '100%', objectFit: 'contain' }}
                  />
                </div>
              </div>

              {sliderItems.length > 1 && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginTop: 18,
                  }}
                >
                  <div style={{ display: 'flex', gap: 8 }}>
                    {sliderItems.map((item, idx) => (
                      <button
                        key={item._id}
                        type="button"
                        onClick={() => setSlideIdx(idx)}
                        aria-label={`Show featured slide ${idx + 1}`}
                        style={{
                          width: idx === slideIdx ? 26 : 10,
                          height: 10,
                          borderRadius: 9999,
                          border: 'none',
                          cursor: 'pointer',
                          background:
                            idx === slideIdx ? 'var(--primary-dark)' : 'var(--shadow-dark)',
                          transition: 'width 0.2s ease',
                        }}
                      />
                    ))}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      type="button"
                      className="btn btn-icon btn-sm"
                      aria-label="Previous slide"
                      onClick={() =>
                        setSlideIdx((i) => (i - 1 + sliderItems.length) % sliderItems.length)
                      }
                    >
                      <ChevronLeft size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-icon btn-sm"
                      aria-label="Next slide"
                      onClick={() => setSlideIdx((i) => (i + 1) % sliderItems.length)}
                    >
                      <ChevronRight size={16} />
                    </button>
                  </div>
                </div>
              )}
            </>
          ) : featuredLoading ? (
            <div className="skeleton" style={{ height: 280 }} />
          ) : (
            <div style={{ padding: '24px 8px' }}>
              <span className="status-badge status-badge--info" style={{ marginBottom: 12 }}>
                SmartStock Storefront
              </span>
              <h1 className="headline-light" style={{ fontSize: '2.1rem', margin: '0 0 10px' }}>
                No Products Listed Yet
              </h1>
              <p className="text-muted" style={{ margin: '0 0 20px', maxWidth: 460 }}>
                Add categories and products from the Admin Panel to showcase featured items and start accepting orders.
              </p>
              <Link to="/products" className="btn btn-primary">
                <span>Open Products Page</span>
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>

        <div className="hero-side">
          {/* Top right: Real product tile */}
          <div
            className="neu-card-sm"
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 14,
              flex: 1,
            }}
          >
            {sideProduct ? (
              <>
                <img
                  src={getImageUrl(sideProduct.image?.url)}
                  alt={sideProduct.name}
                  style={{
                    width: 88,
                    height: 88,
                    objectFit: 'contain',
                    borderRadius: 12,
                    background: '#F5F7FA',
                    padding: 6,
                    flexShrink: 0,
                  }}
                />
                <div style={{ minWidth: 0 }}>
                  <div
                    className="text-muted"
                    style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}
                  >
                    In Stock Now
                  </div>
                  <Link
                    to={`/products/${sideProduct._id}`}
                    style={{
                      fontWeight: 700,
                      color: 'var(--text)',
                      display: 'block',
                      margin: '4px 0',
                    }}
                  >
                    {sideProduct.name}
                  </Link>
                  <div className="price-heavy" style={{ color: 'var(--primary-dark)' }}>
                    ${Number(sideProduct.price).toFixed(2)}
                  </div>
                </div>
              </>
            ) : featuredLoading ? (
              <div className="skeleton" style={{ width: '100%', height: 90 }} />
            ) : (
              <div>
                <div
                  className="text-muted"
                  style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase' }}
                >
                  Inventory Status
                </div>
                <div style={{ fontWeight: 700, margin: '4px 0' }}>
                  Ready for New Stock
                </div>
                <div className="text-muted" style={{ fontSize: '0.84rem' }}>
                  Products added by admin appear here automatically.
                </div>
              </div>
            )}
          </div>

          {/* Bottom right: Solid blue promo tile */}
          <div
            className="neu-blue-card"
            style={{
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              flex: 1,
            }}
          >
            <div>
              <span
                style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  textTransform: 'uppercase',
                  letterSpacing: '0.06em',
                  opacity: 0.9,
                }}
              >
                SmartStock Catalog
              </span>
              <h2 className="headline-light" style={{ margin: '6px 0 8px', fontSize: '1.45rem' }}>
                Live Inventory &amp; Cash on Delivery
              </h2>
              <p style={{ margin: '0 0 14px', fontSize: '0.88rem', opacity: 0.92 }}>
                Every item is stock-verified at checkout with instant order tracking.
              </p>
            </div>
            <Link to="/products" className="btn btn-on-blue btn-sm" style={{ alignSelf: 'flex-start' }}>
              <span>Browse Catalog</span>
              <ArrowRight size={15} />
            </Link>
          </div>
        </div>
      </section>

      {/* 5. Four Service Tiles */}
      <section className="service-grid" aria-label="Store services">
        {SERVICE_TILES.map(({ icon: Icon, title, desc }) => (
          <div
            key={title}
            className="neu-card-sm"
            style={{ display: 'flex', alignItems: 'flex-start', gap: 14 }}
          >
            <span
              style={{
                width: 42,
                height: 42,
                borderRadius: 12,
                boxShadow: 'var(--shadow-inset)',
                color: 'var(--primary-dark)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                flexShrink: 0,
              }}
            >
              <Icon size={20} aria-hidden="true" />
            </span>
            <div>
              <div style={{ fontWeight: 700, fontSize: '0.96rem', marginBottom: 2 }}>
                {title}
              </div>
              <div className="text-muted" style={{ fontSize: '0.84rem' }}>
                {desc}
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* 6. Product Tabs + Filter + Grid */}
      <section id="catalog" style={{ marginTop: 32 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            marginBottom: 18,
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10 }} role="tablist">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'newest'}
              className={`btn btn-sm ${activeTab === 'newest' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => handleTabClick('newest')}
            >
              Newest
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'all'}
              className={`btn btn-sm ${activeTab === 'all' ? 'btn-primary' : 'btn-secondary'}`}
              onClick={() => handleTabClick('all')}
            >
              All Products
            </button>
            {categories.slice(0, 4).map((cat) => (
              <button
                key={cat._id}
                type="button"
                role="tab"
                aria-selected={activeTab === cat._id}
                className={`btn btn-sm ${activeTab === cat._id ? 'btn-primary' : 'btn-secondary'}`}
                onClick={() => handleTabClick(cat._id)}
              >
                {cat.name}
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span className="text-muted" style={{ fontSize: '0.88rem', fontWeight: 700 }}>
              {total} {total === 1 ? 'product' : 'products'} found
            </span>
            <Link to="/products" className="btn btn-secondary btn-sm">
              <span>View All Products</span>
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        <SearchFilter
          search={search}
          onSearchChange={(val) => updateParam('search', val)}
          category={category}
          onCategoryChange={(val) => updateParam('category', val)}
          categories={categories}
          sort={sort}
          onSortChange={(val) => updateParam('sort', val)}
        />

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <CardSkeletonGrid count={8} />
        ) : products.length === 0 ? (
          <EmptyState
            title="No matching products"
            description="Try clearing your search or selecting another category."
            action={
              <button
                type="button"
                className="btn btn-primary btn-sm"
                onClick={() => setSearchParams({})}
              >
                Reset Filters
              </button>
            }
          />
        ) : (
          <>
            <div className="product-grid">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
            <Pagination
              page={page}
              pages={pages}
              onPageChange={(p) => updateParam('page', String(p))}
            />
          </>
        )}
      </section>
    </div>
  );
}

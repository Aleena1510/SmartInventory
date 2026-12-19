import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Home as HomeIcon, ChevronRight, SlidersHorizontal, X } from 'lucide-react';
import { listProductsApi } from '../../api/product.api';
import { listCategoriesApi } from '../../api/category.api';
import ProductCard from '../../components/ProductCard';
import SearchFilter from '../../components/SearchFilter';
import Pagination from '../../components/Pagination';
import { CardSkeletonGrid } from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function Products() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [total, setTotal] = useState(0);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const search = searchParams.get('search') || '';
  const category = searchParams.get('category') || '';
  const sort = searchParams.get('sort') || 'newest';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10));

  useEffect(() => {
    listCategoriesApi()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    listProductsApi({ search, category, sort, page, limit: 12 })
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

  const updateParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (val) next.set(key, val);
    else next.delete(key);
    if (key !== 'page') next.delete('page');
    setSearchParams(next);
  };

  const activeCategoryObj = categories.find((c) => c._id === category);
  const hasFilters = Boolean(search || category || (sort && sort !== 'newest'));

  return (
    <div className="container" style={{ padding: '24px 20px 56px' }}>
      {/* Breadcrumb */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb-item">
          <HomeIcon size={14} aria-hidden="true" />
          <span>Home</span>
        </Link>
        <ChevronRight size={14} className="text-muted" aria-hidden="true" />
        <span className="breadcrumb-current">Products</span>
      </nav>

      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 14,
          marginBottom: 20,
        }}
      >
        <div>
          <h1 className="headline-light" style={{ margin: '0 0 6px', fontSize: '2.1rem' }}>
            {activeCategoryObj ? activeCategoryObj.name : 'All Products'}
          </h1>
          <p className="text-muted" style={{ margin: 0, fontSize: '0.94rem' }}>
            {activeCategoryObj?.description ||
              'Browse our full inventory with live stock counts and cash-on-delivery checkout.'}
          </p>
        </div>
        <div
          className="neu-card-sm"
          style={{
            padding: '8px 16px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontSize: '0.88rem',
            fontWeight: 700,
          }}
        >
          <SlidersHorizontal size={15} color="var(--primary-dark)" aria-hidden="true" />
          <span>
            {total} {total === 1 ? 'product' : 'products'}
          </span>
        </div>
      </div>

      {/* Interactive Category Pills */}
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: 10,
          marginBottom: 18,
        }}
        role="tablist"
        aria-label="Filter by category"
      >
        <button
          type="button"
          role="tab"
          aria-selected={!category}
          className={`btn btn-sm ${!category ? 'btn-primary' : 'btn-secondary'}`}
          onClick={() => updateParam('category', '')}
        >
          All Categories
        </button>
        {categories.map((cat) => (
          <button
            key={cat._id}
            type="button"
            role="tab"
            aria-selected={category === cat._id}
            className={`btn btn-sm ${category === cat._id ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => updateParam('category', cat._id)}
          >
            <span>{cat.name}</span>
            {typeof cat.productCount === 'number' && (
              <span
                style={{
                  opacity: 0.8,
                  fontSize: '0.78rem',
                  marginLeft: 2,
                }}
              >
                ({cat.productCount})
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Search, Category Dropdown & Sort */}
      <SearchFilter
        search={search}
        onSearchChange={(val) => updateParam('search', val)}
        category={category}
        onCategoryChange={(val) => updateParam('category', val)}
        categories={categories}
        sort={sort}
        onSortChange={(val) => updateParam('sort', val)}
      />

      {hasFilters && (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            flexWrap: 'wrap',
            marginBottom: 18,
          }}
        >
          <span className="text-muted" style={{ fontSize: '0.84rem', fontWeight: 700 }}>
            Active filters:
          </span>
          {search && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => updateParam('search', '')}
            >
              Search: &ldquo;{search}&rdquo; <X size={13} />
            </button>
          )}
          {activeCategoryObj && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => updateParam('category', '')}
            >
              {activeCategoryObj.name} <X size={13} />
            </button>
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setSearchParams({})}
          >
            Clear all
          </button>
        </div>
      )}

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
    </div>
  );
}

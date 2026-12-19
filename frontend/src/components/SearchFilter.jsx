import { Search, X } from 'lucide-react';

export default function SearchFilter({
  search,
  onSearchChange,
  category,
  onCategoryChange,
  categories = [],
  sort,
  onSortChange,
  placeholder = 'Search products...',
}) {
  return (
    <div
      className="neu-card-sm"
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: 12,
        alignItems: 'center',
        marginBottom: 20,
      }}
    >
      <div style={{ position: 'relative', flex: '2 1 220px' }}>
        <Search
          size={17}
          aria-hidden="true"
          style={{
            position: 'absolute',
            left: 13,
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--muted)',
          }}
        />
        <input
          type="search"
          className="form-control"
          style={{ paddingLeft: 38, paddingRight: search ? 36 : 14 }}
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
        />
        {search && (
          <button
            type="button"
            onClick={() => onSearchChange('')}
            aria-label="Clear search"
            style={{
              position: 'absolute',
              right: 10,
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: 'var(--muted)',
              display: 'inline-flex',
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {onCategoryChange && (
        <select
          className="form-control"
          style={{ flex: '1 1 180px' }}
          value={category}
          onChange={(e) => onCategoryChange(e.target.value)}
          aria-label="Filter by category"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat._id} value={cat._id}>
              {cat.name}
            </option>
          ))}
        </select>
      )}

      {onSortChange && (
        <select
          className="form-control"
          style={{ flex: '1 1 160px' }}
          value={sort}
          onChange={(e) => onSortChange(e.target.value)}
          aria-label="Sort products"
        >
          <option value="newest">Newest First</option>
          <option value="price_asc">Price: Low to High</option>
          <option value="price_desc">Price: High to Low</option>
          <option value="name_asc">Name: A to Z</option>
        </select>
      )}
    </div>
  );
}

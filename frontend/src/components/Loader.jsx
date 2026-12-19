export function PageLoader({ text = 'Loading...' }) {
  return (
    <div
      className="container"
      style={{ padding: '48px 20px', textAlign: 'center' }}
      role="status"
      aria-live="polite"
    >
      <div className="neu-card" style={{ maxWidth: 420, margin: '0 auto' }}>
        <div
          className="skeleton"
          style={{ height: 22, width: '60%', margin: '0 auto 14px' }}
        />
        <div
          className="skeleton"
          style={{ height: 14, width: '85%', margin: '0 auto' }}
        />
        <p className="text-muted" style={{ marginTop: 16, fontSize: '0.9rem' }}>
          {text}
        </p>
      </div>
    </div>
  );
}

export function CardSkeletonGrid({ count = 4 }) {
  return (
    <div className="product-grid" aria-label="Loading products">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className="neu-card-sm">
          <div className="skeleton" style={{ height: 180, marginBottom: 14 }} />
          <div
            className="skeleton"
            style={{ height: 18, width: '75%', marginBottom: 10 }}
          />
          <div
            className="skeleton"
            style={{ height: 14, width: '50%', marginBottom: 16 }}
          />
          <div className="skeleton" style={{ height: 38, width: '100%' }} />
        </div>
      ))}
    </div>
  );
}

export function TableSkeleton({ rows = 5 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {Array.from({ length: rows }).map((_, idx) => (
        <div
          key={idx}
          className="neu-card-sm"
          style={{ display: 'flex', gap: 16, alignItems: 'center' }}
        >
          <div className="skeleton" style={{ height: 20, flex: 2 }} />
          <div className="skeleton" style={{ height: 20, flex: 1 }} />
          <div className="skeleton" style={{ height: 20, flex: 1 }} />
        </div>
      ))}
    </div>
  );
}

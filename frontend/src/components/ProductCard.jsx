import { Link } from 'react-router-dom';
import { ShoppingCart, Eye } from 'lucide-react';
import { getImageUrl } from '../api/axios';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import StatusBadge from './StatusBadge';

export default function ProductCard({ product }) {
  const { add } = useCart();
  const toast = useToast();

  const stockStatus =
    product.quantity <= 0
      ? 'Out of Stock'
      : product.quantity <= 5
        ? 'Low Stock'
        : 'In Stock';

  const handleAdd = () => {
    if (product.quantity < 1) return;
    add(product, 1);
    toast.success(`Added "${product.name}" to cart`);
  };

  return (
    <article
      className="neu-card-sm"
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        gap: 12,
      }}
    >
      <div>
        <Link
          to={`/products/${product._id}`}
          style={{
            display: 'block',
            borderRadius: '14px',
            overflow: 'hidden',
            background: '#F5F7FA',
            boxShadow: 'var(--shadow-inset)',
            marginBottom: 12,
            aspectRatio: '5 / 4',
          }}
        >
          <img
            src={getImageUrl(product.image?.url)}
            alt={product.name}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'contain',
              padding: 8,
            }}
          />
        </Link>

        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
            marginBottom: 6,
          }}
        >
          <span
            className="text-muted"
            style={{
              fontSize: '0.78rem',
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '0.03em',
            }}
          >
            {product.category?.name || 'Electronics'}
          </span>
          <StatusBadge
            status={stockStatus}
            label={
              product.quantity > 0
                ? `${stockStatus} (${product.quantity})`
                : 'Out of Stock'
            }
          />
        </div>

        <Link
          to={`/products/${product._id}`}
          style={{
            color: 'var(--text)',
            fontWeight: 700,
            fontSize: '1.02rem',
            display: 'block',
            marginBottom: 8,
          }}
        >
          {product.name}
        </Link>
      </div>

      <div>
        <div
          className="price-heavy"
          style={{ fontSize: '1.35rem', color: 'var(--primary-dark)', marginBottom: 12 }}
        >
          ${Number(product.price).toFixed(2)}
        </div>

        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            style={{ flex: 1 }}
            disabled={product.quantity < 1}
            onClick={handleAdd}
          >
            <ShoppingCart size={15} aria-hidden="true" />
            <span>{product.quantity < 1 ? 'Unavailable' : 'Add to Cart'}</span>
          </button>
          <Link
            to={`/products/${product._id}`}
            className="btn btn-secondary btn-icon btn-sm"
            aria-label={`View ${product.name}`}
            title="View details"
          >
            <Eye size={16} />
          </Link>
        </div>
      </div>
    </article>
  );
}

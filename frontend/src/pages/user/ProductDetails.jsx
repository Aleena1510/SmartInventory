import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, Minus, Plus } from 'lucide-react';
import { getProductApi } from '../../api/product.api';
import { getImageUrl } from '../../api/axios';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import { PageLoader } from '../../components/Loader';

export default function ProductDetails() {
  const { id } = useParams();
  const { add } = useCart();
  const toast = useToast();

  const [product, setProduct] = useState(null);
  const [qty, setQty] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    getProductApi(id)
      .then((res) => {
        setProduct(res.data);
        setQty(1);
      })
      .catch((err) => {
        setError(err.response?.data?.message || 'Product not found');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader text="Loading product details..." />;

  if (error || !product) {
    return (
      <div className="container" style={{ padding: '40px 20px' }}>
        <div className="alert alert-error">{error || 'Product not found'}</div>
        <Link to="/" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Storefront
        </Link>
      </div>
    );
  }

  const stockStatus =
    product.quantity <= 0
      ? 'Out of Stock'
      : product.quantity <= 5
        ? 'Low Stock'
        : 'In Stock';

  const handleAdd = () => {
    if (product.quantity < 1) return;
    add(product, qty);
    toast.success(`Added ${qty} × "${product.name}" to cart`);
  };

  return (
    <div className="container" style={{ padding: '28px 20px 48px' }}>
      <Link
        to="/"
        className="btn btn-secondary btn-sm"
        style={{ marginBottom: 22 }}
      >
        <ArrowLeft size={16} /> Back to Catalog
      </Link>

      <div
        className="neu-card"
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 32,
          alignItems: 'center',
        }}
      >
        <div
          style={{
            background: '#F5F7FA',
            borderRadius: 18,
            boxShadow: 'var(--shadow-inset)',
            padding: 24,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            minHeight: 320,
          }}
        >
          <img
            src={getImageUrl(product.image?.url)}
            alt={product.name}
            style={{ maxHeight: 320, objectFit: 'contain' }}
          />
        </div>

        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <span className="status-badge status-badge--info">
              {product.category?.name || 'Electronics'}
            </span>
            <StatusBadge
              status={stockStatus}
              label={
                product.quantity > 0
                  ? `${stockStatus} (${product.quantity} left)`
                  : 'Out of Stock'
              }
            />
          </div>

          <h1 className="headline-light" style={{ fontSize: '2.2rem', margin: '0 0 12px' }}>
            {product.name}
          </h1>

          <div
            className="price-heavy"
            style={{ fontSize: '2.1rem', color: 'var(--primary-dark)', marginBottom: 16 }}
          >
            ${Number(product.price).toFixed(2)}
          </div>

          <p className="text-muted" style={{ margin: '0 0 24px', lineHeight: 1.65 }}>
            {product.description}
          </p>

          {product.quantity > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              <div
                className="neu-inset"
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  padding: 4,
                }}
              >
                <button
                  type="button"
                  className="btn btn-icon btn-sm"
                  aria-label="Decrease quantity"
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  disabled={qty <= 1}
                >
                  <Minus size={14} />
                </button>
                <span style={{ minWidth: 32, textAlign: 'center', fontWeight: 700 }}>
                  {qty}
                </span>
                <button
                  type="button"
                  className="btn btn-icon btn-sm"
                  aria-label="Increase quantity"
                  onClick={() => setQty((q) => Math.min(product.quantity, q + 1))}
                  disabled={qty >= product.quantity}
                >
                  <Plus size={14} />
                </button>
              </div>

              <button type="button" className="btn btn-primary" onClick={handleAdd}>
                <ShoppingCart size={18} />
                <span>Add to Cart</span>
              </button>
            </div>
          )}

          {product.quantity <= 0 && (
            <div className="alert alert-error" style={{ marginTop: 12 }}>
              This product is currently out of stock.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

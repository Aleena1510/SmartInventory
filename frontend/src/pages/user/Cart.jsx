import { Link, useNavigate } from 'react-router-dom';
import {
  Home as HomeIcon,
  ChevronRight,
  ShoppingCart,
  Tag,
  Banknote,
  AlertTriangle,
  CheckCircle2,
  Trash2,
  ArrowLeft,
} from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { getImageUrl } from '../../api/axios';
import EmptyState from '../../components/EmptyState';

export default function Cart() {
  const { items, setQty, remove, clear, total } = useCart();
  const navigate = useNavigate();

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '32px 20px 56px' }}>
        <nav className="breadcrumb" aria-label="Breadcrumb">
          <Link to="/" className="breadcrumb-item">
            <HomeIcon size={14} aria-hidden="true" />
            <span>Home</span>
          </Link>
          <ChevronRight size={14} className="text-muted" aria-hidden="true" />
          <Link to="/products" className="breadcrumb-item">
            Products
          </Link>
          <ChevronRight size={14} className="text-muted" aria-hidden="true" />
          <span className="breadcrumb-current">Cart</span>
        </nav>

        <EmptyState
          icon={ShoppingCart}
          title="Your cart is empty"
          description="Browse our electronics catalog and add items to get started."
          action={
            <Link to="/products" className="btn btn-primary">
              Browse Products
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '24px 20px 64px' }}>
      {/* Breadcrumb matching reference */}
      <nav className="breadcrumb" aria-label="Breadcrumb">
        <Link to="/" className="breadcrumb-item">
          <HomeIcon size={14} aria-hidden="true" />
          <span>Home</span>
        </Link>
        <ChevronRight size={14} className="text-muted" aria-hidden="true" />
        <Link to="/products" className="breadcrumb-item">
          Products
        </Link>
        <ChevronRight size={14} className="text-muted" aria-hidden="true" />
        <span className="breadcrumb-current">Cart</span>
      </nav>

      {/* Centered Cart Hero Header matching reference */}
      <div style={{ textAlign: 'center', margin: '18px 0 32px' }}>
        <h1 style={{ margin: '0 0 8px', fontSize: '2rem', fontWeight: 900 }}>
          Your cart total is ${total.toFixed(2)}
        </h1>
        <p className="text-muted" style={{ margin: '0 0 20px', fontSize: '1rem' }}>
          Cash on delivery · Real-time stock verified at checkout
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 12, flexWrap: 'wrap' }}>
          <button
            type="button"
            className="btn btn-primary"
            style={{ minWidth: 160 }}
            onClick={() => navigate('/checkout')}
          >
            Check out
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={clear}
          >
            Clear cart
          </button>
        </div>
      </div>

      {/* Clean Cart Items List + Bottom Summary */}
      <div className="neu-card" style={{ padding: '8px 28px 28px' }}>
        {items.map((item) => {
          const maxQty = Math.min(Math.max(1, item.quantity || 1), 20);
          const qtyOptions = Array.from({ length: maxQty }, (_, i) => i + 1);
          const lowStock = item.quantity <= 8;

          return (
            <div key={item._id} className="cart-ref-row">
              {/* Thumbnail */}
              <Link
                to={`/products/${item._id}`}
                className="cart-ref-thumb"
              >
                <img
                  src={getImageUrl(item.image?.url)}
                  alt={item.name}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                />
              </Link>

              {/* Title & Meta */}
              <div className="cart-ref-info">
                <Link
                  to={`/products/${item._id}`}
                  style={{
                    fontWeight: 700,
                    fontSize: '1.1rem',
                    color: 'var(--text)',
                    display: 'inline-block',
                    marginBottom: 8,
                  }}
                >
                  {item.name}
                </Link>
                <div className="cart-ref-meta">
                  <span>
                    <Tag size={13} aria-hidden="true" />
                    {item.category?.name || 'Electronics'}
                  </span>
                  <span>
                    <Banknote size={13} aria-hidden="true" />
                    Cash on delivery · ${Number(item.price).toFixed(2)} each
                  </span>
                  <span style={{ color: lowStock ? 'var(--warn-text)' : 'var(--success-text)' }}>
                    {lowStock ? (
                      <AlertTriangle size={13} aria-hidden="true" />
                    ) : (
                      <CheckCircle2 size={13} aria-hidden="true" />
                    )}
                    {lowStock
                      ? `Only ${item.quantity} Available`
                      : `${item.quantity} Available`}
                  </span>
                </div>
              </div>

              {/* Quantity Dropdown */}
              <div className="cart-ref-qty">
                <label className="sr-only" htmlFor={`qty-${item._id}`}>
                  Quantity for {item.name}
                </label>
                <select
                  id={`qty-${item._id}`}
                  className="form-control"
                  style={{ width: 84, padding: '8px 10px', fontWeight: 700 }}
                  value={item.qty}
                  onChange={(e) => setQty(item._id, Number(e.target.value))}
                >
                  {qtyOptions.map((n) => (
                    <option key={n} value={n}>
                      {n}
                    </option>
                  ))}
                </select>
              </div>

              {/* Price & Remove */}
              <div className="cart-ref-price-col">
                <div className="price-heavy" style={{ fontSize: '1.15rem' }}>
                  ${(item.price * item.qty).toFixed(2)}
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  style={{
                    color: 'var(--danger-text)',
                    padding: '4px 10px',
                    fontSize: '0.78rem',
                  }}
                  onClick={() => remove(item._id)}
                  aria-label={`Remove ${item.name}`}
                >
                  <Trash2 size={12} aria-hidden="true" />
                  <span>Remove</span>
                </button>
              </div>
            </div>
          );
        })}

        {/* Summary section matching reference */}
        <div className="cart-ref-summary">
          <div className="cart-ref-summary-rows">
            <div className="cart-ref-summary-line">
              <span>Subtotal</span>
              <strong>${total.toFixed(2)}</strong>
            </div>
            <div className="cart-ref-summary-line">
              <span>Delivery</span>
              <strong>Free (Cash on Delivery)</strong>
            </div>
            <div className="cart-ref-summary-total">
              <span>Total</span>
              <span>${total.toFixed(2)}</span>
            </div>

            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 12,
                marginTop: 18,
                flexWrap: 'wrap',
              }}
            >
              <Link to="/products" className="btn btn-secondary btn-sm">
                <ArrowLeft size={14} /> Continue Shopping
              </Link>
              <button
                type="button"
                className="btn btn-primary"
                style={{ minWidth: 160 }}
                onClick={() => navigate('/checkout')}
              >
                Check out
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

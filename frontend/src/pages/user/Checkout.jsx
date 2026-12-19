import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Check,
  Banknote,
  Lock,
  CheckCircle2,
  ArrowLeft,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';
import { getImageUrl } from '../../api/axios';
import { placeOrderApi } from '../../api/order.api';
import EmptyState from '../../components/EmptyState';
import PhoneInput, { isPhoneComplete } from '../../components/PhoneInput';

export default function Checkout() {
  const { user } = useAuth();
  const { items, total, clear } = useCart();
  const toast = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState(user?.name || '');
  const [street, setStreet] = useState(user?.address || '');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [phone, setPhone] = useState(user?.phone || '');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (items.length === 0) {
    return (
      <div className="container" style={{ padding: '40px 20px' }}>
        <EmptyState
          title="No items to checkout"
          description="Your cart is currently empty."
          action={
            <Link to="/products" className="btn btn-primary">
              Browse Products
            </Link>
          }
        />
      </div>
    );
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isPhoneComplete(phone)) {
      const msg = 'Phone number must include a country code and exactly 10 digits';
      setError(msg);
      toast.error(msg);
      return;
    }
    setSubmitting(true);
    try {
      const addressParts = [
        fullName.trim() ? `Recipient: ${fullName.trim()}` : '',
        street.trim(),
        city.trim(),
        postalCode.trim(),
      ].filter(Boolean);

      const payload = {
        items: items.map((i) => ({ productId: i._id, quantity: i.qty })),
        shippingAddress: addressParts.join(', '),
        phone: phone.trim(),
      };
      const { data } = await placeOrderApi(payload);
      clear();
      toast.success('Order placed successfully! Check your email for confirmation.');
      navigate(`/orders/${data._id}`);
    } catch (err) {
      const msg = err.response?.data?.message || 'Failed to place order';
      setError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container" style={{ padding: '24px 20px 64px' }}>
      {/* Top Checkout Header + Stepper matching reference */}
      <div className="neu-card-sm checkout-topbar">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Link
            to="/cart"
            className="btn btn-icon btn-sm"
            aria-label="Back to cart"
            title="Back to cart"
          >
            <ArrowLeft size={16} />
          </Link>
          <span
            style={{
              fontWeight: 900,
              fontSize: '1.15rem',
              letterSpacing: '0.04em',
              color: 'var(--primary-dark)',
            }}
          >
            SMARTSTOCK CHECKOUT
          </span>
        </div>

        <ol className="checkout-stepper" aria-label="Checkout progress">
          <li className="checkout-step done">
            <span className="checkout-step-dot">
              <Check size={12} aria-hidden="true" />
            </span>
            <Link to="/cart" style={{ color: 'inherit' }}>
              Cart
            </Link>
          </li>
          <li className="checkout-step-sep" aria-hidden="true" />
          <li className="checkout-step done">
            <span className="checkout-step-dot">
              <Check size={12} aria-hidden="true" />
            </span>
            <span>Review</span>
          </li>
          <li className="checkout-step-sep" aria-hidden="true" />
          <li className="checkout-step active" aria-current="step">
            <span className="checkout-step-dot">3</span>
            <span>Checkout</span>
          </li>
        </ol>
      </div>

      {/* Two-Column Split Layout matching reference */}
      <form className="checkout-grid" onSubmit={handleSubmit}>
        {/* Left Column: Delivery Details & Payment Information */}
        <div className="neu-card">
          {error && (
            <div className="alert alert-error" role="alert">
              {error}
            </div>
          )}

          <h1 style={{ margin: '0 0 18px', fontSize: '1.35rem', fontWeight: 900 }}>
            Delivery Details
          </h1>

          <div className="form-group">
            <label className="form-label" htmlFor="co-fullname">
              Full Name
            </label>
            <input
              id="co-fullname"
              className="form-control"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              placeholder="Full Name"
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="co-address">
              Shipping Address
            </label>
            <input
              id="co-address"
              className="form-control"
              value={street}
              onChange={(e) => setStreet(e.target.value)}
              required
              placeholder="Street address, apartment or suite"
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: 14,
            }}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="co-city">
                City
              </label>
              <input
                id="co-city"
                className="form-control"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                required
                placeholder="City"
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="co-zip">
                Zip / Postal Code
              </label>
              <input
                id="co-zip"
                className="form-control"
                value={postalCode}
                onChange={(e) => setPostalCode(e.target.value)}
                required
                placeholder="Postal Code"
              />
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 28 }}>
            <label className="form-label" htmlFor="co-phone">
              Contact Phone
            </label>
            <PhoneInput
              id="co-phone"
              value={phone}
              onChange={setPhone}
              required
            />
          </div>

          <h2 style={{ margin: '0 0 14px', fontSize: '1.25rem', fontWeight: 900 }}>
            Payment Information
          </h2>

          <div
            className="neu-inset"
            style={{
              padding: 16,
              borderColor: 'var(--primary-dark)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <span
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 10,
                  background: 'var(--info-bg)',
                  color: 'var(--primary-dark)',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  flexShrink: 0,
                }}
              >
                <Banknote size={20} aria-hidden="true" />
              </span>
              <div>
                <div style={{ fontWeight: 700 }}>Cash on Delivery</div>
                <div className="text-muted" style={{ fontSize: '0.84rem' }}>
                  Pay in cash when your order is delivered to your address.
                </div>
              </div>
            </div>
            <CheckCircle2 size={20} color="var(--primary-dark)" aria-hidden="true" />
          </div>
        </div>

        {/* Right Column: Order Summary matching reference */}
        <aside className="neu-card">
          <h2 style={{ margin: '0 0 18px', fontSize: '1.25rem', fontWeight: 900 }}>
            Order Summary
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 18 }}>
            {items.map((i) => (
              <div
                key={i._id}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 12,
                  paddingBottom: 12,
                  borderBottom: '1px solid var(--border-faint)',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                  <img
                    src={getImageUrl(i.image?.url)}
                    alt={i.name}
                    style={{
                      width: 52,
                      height: 52,
                      objectFit: 'contain',
                      borderRadius: 10,
                      background: '#F5F7FA',
                      padding: 4,
                      flexShrink: 0,
                    }}
                  />
                  <div style={{ minWidth: 0 }}>
                    <div
                      style={{
                        fontWeight: 700,
                        fontSize: '0.94rem',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {i.name}
                    </div>
                    <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                      {i.category?.name || 'Electronics'}
                    </div>
                  </div>
                </div>

                <div style={{ textAlign: 'right', flexShrink: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
                    ${(i.price * i.qty).toFixed(2)}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                    Qty: {i.qty}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginBottom: 8,
              fontSize: '0.94rem',
            }}
          >
            <span className="text-muted">Subtotal</span>
            <strong>${total.toFixed(2)}</strong>
          </div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              paddingBottom: 14,
              borderBottom: '1px solid var(--border-faint)',
              marginBottom: 14,
              fontSize: '0.94rem',
            }}
          >
            <span className="text-muted">Delivery</span>
            <strong>Free (Cash on Delivery)</strong>
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 20,
              fontSize: '1.25rem',
            }}
          >
            <strong>Total</strong>
            <span className="price-heavy" style={{ color: 'var(--primary-dark)' }}>
              ${total.toFixed(2)}
            </span>
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', padding: '13px 18px', fontSize: '1rem' }}
            disabled={submitting}
          >
            <span>
              {submitting ? 'Placing Order...' : `Place Order · $${total.toFixed(2)}`}
            </span>
          </button>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 6,
              marginTop: 14,
              fontSize: '0.82rem',
              color: 'var(--muted)',
              fontWeight: 700,
            }}
          >
            <Lock size={14} color="var(--success-text)" aria-hidden="true" />
            <span>Secure Checkout · Prices &amp; Stock Verified on Server</span>
          </div>
        </aside>
      </form>
    </div>
  );
}

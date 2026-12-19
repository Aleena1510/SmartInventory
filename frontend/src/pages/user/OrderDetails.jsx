import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { getOrderByIdApi } from '../../api/order.api';
import StatusBadge from '../../components/StatusBadge';
import { PageLoader } from '../../components/Loader';

export default function OrderDetails() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getOrderByIdApi(id)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Order not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader text="Loading order details..." />;

  if (error || !order) {
    return (
      <div className="container" style={{ padding: '40px 20px' }}>
        <div className="alert alert-error">{error || 'Order not found'}</div>
        <Link to="/orders" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to My Orders
        </Link>
      </div>
    );
  }

  return (
    <div className="container" style={{ padding: '28px 20px 48px' }}>
      <Link to="/orders" className="btn btn-secondary btn-sm" style={{ marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to My Orders
      </Link>

      <div
        className="neu-card"
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 16,
          marginBottom: 24,
        }}
      >
        <div>
          <h1 className="headline-light" style={{ margin: '0 0 6px', fontSize: '1.85rem' }}>
            Order #{order._id.slice(-6).toUpperCase()}
          </h1>
          <div className="text-muted" style={{ fontSize: '0.9rem' }}>
            Placed on {new Date(order.createdAt).toLocaleString()}
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 24,
        }}
      >
        {/* Status Timeline */}
        <section className="neu-card">
          <h2 style={{ margin: '0 0 18px', fontSize: '1.2rem' }}>Status Timeline</h2>
          <ol
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 16,
            }}
          >
            {(order.statusHistory || []).map((entry, idx) => {
              const isLatest = idx === order.statusHistory.length - 1;
              return (
                <li
                  key={`${entry.status}-${idx}`}
                  style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}
                >
                  <span
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: '50%',
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: isLatest ? 'var(--primary-dark)' : 'var(--bg)',
                      color: isLatest ? 'var(--white)' : 'var(--primary-dark)',
                      boxShadow: isLatest ? 'none' : 'var(--shadow-inset)',
                      flexShrink: 0,
                    }}
                  >
                    {isLatest ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                  </span>
                  <div>
                    <div style={{ fontWeight: 700 }}>{entry.status}</div>
                    <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                      {new Date(entry.date).toLocaleString()}
                    </div>
                  </div>
                </li>
              );
            })}
          </ol>

          <div
            style={{
              marginTop: 22,
              paddingTop: 16,
              borderTop: '1px solid var(--border-faint)',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Delivery Information</div>
            <div className="text-muted" style={{ fontSize: '0.9rem' }}>
              {order.shippingAddress}
            </div>
            <div className="text-muted" style={{ fontSize: '0.9rem', marginTop: 4 }}>
              Phone: {order.phone}
            </div>
          </div>
        </section>

        {/* Items */}
        <section className="neu-card">
          <h2 style={{ margin: '0 0 18px', fontSize: '1.2rem' }}>Items</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {order.items.map((item, idx) => (
              <div
                key={`${item.product}-${idx}`}
                className="neu-card-sm"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: 12,
                }}
              >
                <div>
                  <div style={{ fontWeight: 700 }}>{item.name}</div>
                  <div className="text-muted" style={{ fontSize: '0.84rem' }}>
                    ${Number(item.price).toFixed(2)} × {item.quantity}
                  </div>
                </div>
                <div className="price-heavy" style={{ color: 'var(--primary-dark)' }}>
                  ${(item.price * item.quantity).toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              marginTop: 18,
              paddingTop: 14,
              borderTop: '1px solid var(--border-faint)',
              fontSize: '1.2rem',
            }}
          >
            <strong>Total (Cash on Delivery)</strong>
            <span className="price-heavy" style={{ color: 'var(--primary-dark)' }}>
              ${Number(order.total).toFixed(2)}
            </span>
          </div>
        </section>
      </div>
    </div>
  );
}

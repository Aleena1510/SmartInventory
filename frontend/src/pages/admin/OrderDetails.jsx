import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CheckCircle2, Clock } from 'lucide-react';
import { getOrderByIdApi } from '../../api/order.api';
import { updateOrderStatusApi } from '../../api/admin.api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import ConfirmModal from '../../components/ConfirmModal';
import { PageLoader } from '../../components/Loader';

const NEXT_STATUS = {
  Pending: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

export default function AdminOrderDetails() {
  const { id } = useParams();
  const toast = useToast();

  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState(false);
  const [confirmStatus, setConfirmStatus] = useState(null);

  useEffect(() => {
    setLoading(true);
    getOrderByIdApi(id)
      .then((res) => setOrder(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Order not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleStatusChange = async (nextStatus) => {
    setUpdating(true);
    try {
      const { data } = await updateOrderStatusApi(order._id, nextStatus);
      setOrder(data);
      setConfirmStatus(null);
      toast.success(`Order updated to ${nextStatus}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) return <PageLoader text="Loading order..." />;
  if (error || !order) {
    return (
      <div>
        <div className="alert alert-error">{error || 'Order not found'}</div>
        <Link to="/admin/orders" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Orders
        </Link>
      </div>
    );
  }

  const allowedNext = NEXT_STATUS[order.status] || [];

  return (
    <div>
      <Link to="/admin/orders" className="btn btn-secondary btn-sm" style={{ marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to Orders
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
            {order.customer?.name} ({order.customer?.email}) ·{' '}
            {new Date(order.createdAt).toLocaleString()}
          </div>
        </div>
        <StatusBadge status={order.status} />
      </div>

      {allowedNext.length > 0 && (
        <section className="neu-card-sm" style={{ marginBottom: 24 }}>
          <div style={{ fontWeight: 700, marginBottom: 10 }}>Update Order Status</div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            {allowedNext.map((s) => (
              <button
                key={s}
                type="button"
                className={`btn btn-sm ${s === 'Cancelled' ? 'btn-danger' : 'btn-primary'}`}
                disabled={updating}
                onClick={() =>
                  s === 'Cancelled'
                    ? setConfirmStatus(s)
                    : handleStatusChange(s)
                }
              >
                Mark as {s}
              </button>
            ))}
          </div>
        </section>
      )}

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 24,
        }}
      >
        <section className="neu-card">
          <h2 style={{ margin: '0 0 16px', fontSize: '1.15rem' }}>Status History</h2>
          <ol
            style={{
              listStyle: 'none',
              padding: 0,
              margin: 0,
              display: 'flex',
              flexDirection: 'column',
              gap: 14,
            }}
          >
            {(order.statusHistory || []).map((entry, idx) => (
              <li key={`${entry.status}-${idx}`} style={{ display: 'flex', gap: 12 }}>
                <span
                  style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                    display: 'inline-flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: 'var(--shadow-inset)',
                    color: 'var(--primary-dark)',
                    flexShrink: 0,
                  }}
                >
                  {idx === order.statusHistory.length - 1 ? (
                    <CheckCircle2 size={15} />
                  ) : (
                    <Clock size={15} />
                  )}
                </span>
                <div>
                  <div style={{ fontWeight: 700 }}>{entry.status}</div>
                  <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                    {new Date(entry.date).toLocaleString()}
                  </div>
                </div>
              </li>
            ))}
          </ol>

          <div
            style={{
              marginTop: 20,
              paddingTop: 14,
              borderTop: '1px solid var(--border-faint)',
            }}
          >
            <div style={{ fontWeight: 700, marginBottom: 4 }}>Shipping Info</div>
            <div className="text-muted" style={{ fontSize: '0.9rem' }}>
              {order.shippingAddress}
            </div>
            <div className="text-muted" style={{ fontSize: '0.9rem', marginTop: 4 }}>
              Phone: {order.phone}
            </div>
          </div>
        </section>

        <section className="neu-card">
          <h2 style={{ margin: '0 0 16px', fontSize: '1.15rem' }}>Order Items</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {order.items.map((item, idx) => (
              <div
                key={`${item.product}-${idx}`}
                className="neu-card-sm"
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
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
            <strong>Total</strong>
            <span className="price-heavy" style={{ color: 'var(--primary-dark)' }}>
              ${Number(order.total).toFixed(2)}
            </span>
          </div>
        </section>
      </div>

      <ConfirmModal
        open={Boolean(confirmStatus)}
        title="Cancel this order?"
        message="Cancelling will restore item quantities back to inventory and cannot be undone."
        confirmLabel="Cancel Order & Restore Stock"
        loading={updating}
        onConfirm={() => handleStatusChange(confirmStatus)}
        onCancel={() => setConfirmStatus(null)}
      />
    </div>
  );
}

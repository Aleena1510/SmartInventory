import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { getUserDetailsApi } from '../../api/admin.api';
import StatusBadge from '../../components/StatusBadge';
import { PageLoader } from '../../components/Loader';

export default function AdminUserDetails() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getUserDetailsApi(id)
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'User not found'))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <PageLoader text="Loading user details..." />;
  if (error || !data) {
    return (
      <div>
        <div className="alert alert-error">{error || 'User not found'}</div>
        <Link to="/admin/users" className="btn btn-secondary">
          <ArrowLeft size={16} /> Back to Users
        </Link>
      </div>
    );
  }

  const { user, orders } = data;

  return (
    <div>
      <Link to="/admin/users" className="btn btn-secondary btn-sm" style={{ marginBottom: 20 }}>
        <ArrowLeft size={16} /> Back to Users
      </Link>

      <div className="neu-card" style={{ marginBottom: 24 }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
          }}
        >
          <div>
            <h1 className="headline-light" style={{ margin: '0 0 6px', fontSize: '1.8rem' }}>
              {user.name}
            </h1>
            <div className="text-muted">{user.email}</div>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            <StatusBadge status={user.isVerified ? 'Verified' : 'Unverified'} />
            <StatusBadge status={user.isActive ? 'Active' : 'Deactivated'} />
          </div>
        </div>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
            gap: 14,
            marginTop: 18,
            paddingTop: 16,
            borderTop: '1px solid var(--border-faint)',
            fontSize: '0.92rem',
          }}
        >
          <div>
            <span className="text-muted">Role:</span>{' '}
            <strong style={{ textTransform: 'capitalize' }}>{user.role}</strong>
          </div>
          <div>
            <span className="text-muted">Phone:</span>{' '}
            <strong>{user.phone || '—'}</strong>
          </div>
          <div>
            <span className="text-muted">Address:</span>{' '}
            <strong>{user.address || '—'}</strong>
          </div>
        </div>
      </div>

      <h2 style={{ margin: '0 0 14px', fontSize: '1.25rem' }}>
        Order History ({orders.length})
      </h2>

      {orders.length === 0 ? (
        <div className="neu-card-sm text-muted">This user has not placed any orders yet.</div>
      ) : (
        <div className="table-wrap">
          <table className="neu-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o._id}>
                  <td data-label="Order">
                    <strong>#{o._id.slice(-6).toUpperCase()}</strong>
                  </td>
                  <td data-label="Date">
                    {new Date(o.createdAt).toLocaleDateString()}
                  </td>
                  <td data-label="Total" className="price-heavy">
                    ${Number(o.total).toFixed(2)}
                  </td>
                  <td data-label="Status">
                    <StatusBadge status={o.status} />
                  </td>
                  <td data-label="Action">
                    <Link
                      to={`/admin/orders/${o._id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      View Order
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

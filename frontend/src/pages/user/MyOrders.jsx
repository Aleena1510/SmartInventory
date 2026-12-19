import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, Eye } from 'lucide-react';
import { getMyOrdersApi } from '../../api/order.api';
import StatusBadge from '../../components/StatusBadge';
import { TableSkeleton } from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function MyOrders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getMyOrdersApi()
      .then((res) => setOrders(res.data || []))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load orders'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="container" style={{ padding: '28px 20px 48px' }}>
      <h1 className="headline-light" style={{ margin: '0 0 22px', fontSize: '2rem' }}>
        My Orders
      </h1>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <TableSkeleton rows={4} />
      ) : orders.length === 0 ? (
        <EmptyState
          icon={Package}
          title="No orders yet"
          description="Once you place an order, you can track its status here."
          action={
            <Link to="/" className="btn btn-primary">
              Start Shopping
            </Link>
          }
        />
      ) : (
        <div className="table-wrap">
          <table className="neu-table">
            <thead>
              <tr>
                <th>Order</th>
                <th>Date</th>
                <th>Items</th>
                <th>Total</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td data-label="Order">
                    <strong>#{order._id.slice(-6).toUpperCase()}</strong>
                  </td>
                  <td data-label="Date">
                    {new Date(order.createdAt).toLocaleDateString()}
                  </td>
                  <td data-label="Items">{order.items.length} item(s)</td>
                  <td data-label="Total" className="price-heavy">
                    ${Number(order.total).toFixed(2)}
                  </td>
                  <td data-label="Status">
                    <StatusBadge status={order.status} />
                  </td>
                  <td data-label="Action">
                    <Link
                      to={`/orders/${order._id}`}
                      className="btn btn-secondary btn-sm"
                    >
                      <Eye size={15} /> Details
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

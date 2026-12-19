import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Search } from 'lucide-react';
import { listAllOrdersApi } from '../../api/admin.api';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import { TableSkeleton } from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

const STATUSES = ['', 'Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [status, setStatus] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    listAllOrdersApi({ status, search, page, limit: 15 })
      .then((res) => {
        setOrders(res.data.orders || []);
        setPages(res.data.pages || 1);
      })
      .catch((err) =>
        setError(err.response?.data?.message || 'Failed to load orders')
      )
      .finally(() => setLoading(false));
  }, [status, search, page]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div>
      <h1 className="headline-light" style={{ margin: '0 0 20px', fontSize: '2rem' }}>
        Orders
      </h1>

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
            style={{ paddingLeft: 38 }}
            placeholder="Search by customer name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <select
          className="form-control"
          style={{ flex: '1 1 180px' }}
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          aria-label="Filter by order status"
        >
          {STATUSES.map((s) => (
            <option key={s || 'all'} value={s}>
              {s || 'All Statuses'}
            </option>
          ))}
        </select>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : orders.length === 0 ? (
        <EmptyState title="No orders found" description="Try changing the status filter or search query." />
      ) : (
        <>
          <div className="table-wrap">
            <table className="neu-table">
              <thead>
                <tr>
                  <th>Order</th>
                  <th>Customer</th>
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
                    <td data-label="Customer">
                      <div>
                        <div>{o.customer?.name}</div>
                        <div className="text-muted" style={{ fontSize: '0.8rem' }}>
                          {o.customer?.email}
                        </div>
                      </div>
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
                        <Eye size={14} /> Manage
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

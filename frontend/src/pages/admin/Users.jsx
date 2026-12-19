import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Search, Trash2, ShieldOff, ShieldCheck } from 'lucide-react';
import {
  listUsersApi,
  toggleUserStatusApi,
  deleteUserApi,
} from '../../api/admin.api';
import { useToast } from '../../context/ToastContext';
import StatusBadge from '../../components/StatusBadge';
import Pagination from '../../components/Pagination';
import ConfirmModal from '../../components/ConfirmModal';
import { TableSkeleton } from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function AdminUsers() {
  const toast = useToast();
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError('');
    listUsersApi({ search, page, limit: 15 })
      .then((res) => {
        setUsers(res.data.users || []);
        setPages(res.data.pages || 1);
      })
      .catch((err) =>
        setError(err.response?.data?.message || 'Failed to load users')
      )
      .finally(() => setLoading(false));
  }, [search, page]);

  useEffect(() => {
    load();
  }, [load]);

  const handleToggle = async (u) => {
    try {
      await toggleUserStatusApi(u._id);
      toast.success(
        u.isActive ? `Deactivated ${u.name}` : `Activated ${u.name}`
      );
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Action failed');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteUserApi(deleteTarget._id);
      toast.success('User deleted');
      setDeleteTarget(null);
      load();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete user');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <h1 className="headline-light" style={{ margin: '0 0 20px', fontSize: '2rem' }}>
        Users
      </h1>

      <div className="neu-card-sm" style={{ marginBottom: 20 }}>
        <div style={{ position: 'relative' }}>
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
            placeholder="Search users by name or email..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <TableSkeleton rows={5} />
      ) : users.length === 0 ? (
        <EmptyState title="No users found" description="Try another search query." />
      ) : (
        <>
          <div className="table-wrap">
            <table className="neu-table">
              <thead>
                <tr>
                  <th>User</th>
                  <th>Role</th>
                  <th>Verification</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u._id}>
                    <td data-label="User">
                      <div>
                        <strong>{u.name}</strong>
                        <div className="text-muted" style={{ fontSize: '0.82rem' }}>
                          {u.email}
                        </div>
                      </div>
                    </td>
                    <td data-label="Role" style={{ textTransform: 'capitalize' }}>
                      {u.role}
                    </td>
                    <td data-label="Verification">
                      <StatusBadge
                        status={u.isVerified ? 'Verified' : 'Unverified'}
                      />
                    </td>
                    <td data-label="Status">
                      <StatusBadge status={u.isActive ? 'Active' : 'Deactivated'} />
                    </td>
                    <td data-label="Actions">
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <Link
                          to={`/admin/users/${u._id}`}
                          className="btn btn-secondary btn-sm"
                        >
                          <Eye size={14} /> View
                        </Link>
                        {u.role !== 'admin' && (
                          <>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleToggle(u)}
                            >
                              {u.isActive ? (
                                <>
                                  <ShieldOff size={14} /> Deactivate
                                </>
                              ) : (
                                <>
                                  <ShieldCheck size={14} /> Activate
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              className="btn btn-danger btn-sm"
                              onClick={() => setDeleteTarget(u)}
                            >
                              <Trash2 size={14} /> Delete
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete user?"
        message={`Delete "${deleteTarget?.name}"? Their past orders will remain intact with their name and email snapshot.`}
        confirmLabel="Delete User"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

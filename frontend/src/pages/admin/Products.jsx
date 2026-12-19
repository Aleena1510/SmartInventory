import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2 } from 'lucide-react';
import {
  listProductsApi,
  createProductApi,
  updateProductApi,
  deleteProductApi,
} from '../../api/product.api';
import { listCategoriesApi } from '../../api/category.api';
import { getImageUrl } from '../../api/axios';
import { useToast } from '../../context/ToastContext';
import SearchFilter from '../../components/SearchFilter';
import Pagination from '../../components/Pagination';
import StatusBadge from '../../components/StatusBadge';
import ProductForm from '../../components/ProductForm';
import ConfirmModal from '../../components/ConfirmModal';
import { TableSkeleton } from '../../components/Loader';
import EmptyState from '../../components/EmptyState';

export default function AdminProducts() {
  const toast = useToast();
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('newest');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadProducts = useCallback(() => {
    setLoading(true);
    setError('');
    listProductsApi({ search, category, sort, page, limit: 10 })
      .then((res) => {
        setProducts(res.data.products || []);
        setPages(res.data.pages || 1);
      })
      .catch((err) =>
        setError(err.response?.data?.message || 'Failed to load products')
      )
      .finally(() => setLoading(false));
  }, [search, category, sort, page]);

  useEffect(() => {
    listCategoriesApi()
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const handleSave = async (formData) => {
    setSaving(true);
    try {
      if (editing) {
        await updateProductApi(editing._id, formData);
        toast.success('Product updated');
      } else {
        await createProductApi(formData);
        toast.success('Product created');
      }
      setFormOpen(false);
      setEditing(null);
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to save product');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProductApi(deleteTarget._id);
      toast.success('Product deleted');
      setDeleteTarget(null);
      loadProducts();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete product');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: 12,
          marginBottom: 20,
        }}
      >
        <h1 className="headline-light" style={{ margin: 0, fontSize: '2rem' }}>
          Products
        </h1>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setEditing(null);
            setFormOpen(true);
          }}
        >
          <Plus size={18} /> Add Product
        </button>
      </div>

      <SearchFilter
        search={search}
        onSearchChange={(val) => {
          setSearch(val);
          setPage(1);
        }}
        category={category}
        onCategoryChange={(val) => {
          setCategory(val);
          setPage(1);
        }}
        categories={categories}
        sort={sort}
        onSortChange={setSort}
      />

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <TableSkeleton rows={6} />
      ) : products.length === 0 ? (
        <EmptyState
          title="No products found"
          description="Add a new product or adjust your search filters."
        />
      ) : (
        <>
          <div className="table-wrap">
            <table className="neu-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const status =
                    p.quantity <= 0
                      ? 'Out of Stock'
                      : p.quantity <= 5
                        ? 'Low Stock'
                        : 'In Stock';
                  return (
                    <tr key={p._id}>
                      <td data-label="Product">
                        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                          <img
                            src={getImageUrl(p.image?.url)}
                            alt={p.name}
                            style={{
                              width: 44,
                              height: 44,
                              objectFit: 'contain',
                              borderRadius: 10,
                              background: '#F5F7FA',
                              padding: 4,
                            }}
                          />
                          <strong>{p.name}</strong>
                        </div>
                      </td>
                      <td data-label="Category">{p.category?.name || '—'}</td>
                      <td data-label="Price" className="price-heavy">
                        ${Number(p.price).toFixed(2)}
                      </td>
                      <td data-label="Stock">
                        <StatusBadge
                          status={status}
                          label={`${status} (${p.quantity})`}
                        />
                      </td>
                      <td data-label="Actions">
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setEditing(p);
                              setFormOpen(true);
                            }}
                          >
                            <Pencil size={14} /> Edit
                          </button>
                          <button
                            type="button"
                            className="btn btn-danger btn-sm"
                            onClick={() => setDeleteTarget(p)}
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}

      <ProductForm
        open={formOpen}
        initialProduct={editing}
        categories={categories}
        submitting={saving}
        onSubmit={handleSave}
        onClose={() => {
          setFormOpen(false);
          setEditing(null);
        }}
      />

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete product?"
        message={`Delete "${deleteTarget?.name}"? Past orders will keep their copied name and price.`}
        confirmLabel="Delete Product"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}

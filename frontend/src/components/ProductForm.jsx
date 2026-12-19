import { useEffect, useState } from 'react';
import { X, Upload, Save } from 'lucide-react';
import { getImageUrl } from '../api/axios';

export default function ProductForm({
  open,
  initialProduct,
  categories = [],
  submitting = false,
  onSubmit,
  onClose,
}) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState('');
  const [quantity, setQuantity] = useState('');
  const [category, setCategory] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setError('');
    setFile(null);
    if (initialProduct) {
      setName(initialProduct.name || '');
      setDescription(initialProduct.description || '');
      setPrice(String(initialProduct.price ?? ''));
      setQuantity(String(initialProduct.quantity ?? ''));
      setCategory(
        initialProduct.category?._id || initialProduct.category || ''
      );
      setPreview(getImageUrl(initialProduct.image?.url));
    } else {
      setName('');
      setDescription('');
      setPrice('');
      setQuantity('');
      setCategory(categories[0]?._id || '');
      setPreview('');
    }
  }, [open, initialProduct, categories]);

  if (!open) return null;

  const handleFileChange = (e) => {
    const selected = e.target.files?.[0];
    if (!selected) return;
    if (selected.size > 2 * 1024 * 1024) {
      setError('Image must be 2 MB or smaller');
      return;
    }
    setError('');
    setFile(selected);
    setPreview(URL.createObjectURL(selected));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!initialProduct && !file) {
      setError('Please select a product image');
      return;
    }
    const fd = new FormData();
    fd.append('name', name.trim());
    fd.append('description', description.trim());
    fd.append('price', price);
    fd.append('quantity', quantity);
    fd.append('category', category);
    if (file) fd.append('image', file);
    onSubmit(fd);
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-form-title"
    >
      <div className="modal-panel">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 16,
          }}
        >
          <h2 id="product-form-title" style={{ margin: 0, fontSize: '1.25rem' }}>
            {initialProduct ? 'Edit Product' : 'Add Product'}
          </h2>
          <button
            type="button"
            className="btn btn-icon btn-sm"
            onClick={onClose}
            aria-label="Close modal"
            disabled={submitting}
          >
            <X size={16} />
          </button>
        </div>

        {error && (
          <div className="alert alert-error" role="alert">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="pf-name">
              Product Name
            </label>
            <input
              id="pf-name"
              className="form-control"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              maxLength={120}
            />
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr 1fr',
              gap: 12,
            }}
          >
            <div className="form-group">
              <label className="form-label" htmlFor="pf-price">
                Price ($)
              </label>
              <input
                id="pf-price"
                type="number"
                step="0.01"
                min="0"
                className="form-control"
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="pf-qty">
                Stock Quantity
              </label>
              <input
                id="pf-qty"
                type="number"
                step="1"
                min="0"
                className="form-control"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pf-cat">
              Category
            </label>
            <select
              id="pf-cat"
              className="form-control"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              required
            >
              <option value="" disabled>
                Select category
              </option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pf-desc">
              Description
            </label>
            <textarea
              id="pf-desc"
              className="form-control"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="pf-img">
              Product Image (max 2 MB)
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
              {preview && (
                <img
                  src={preview}
                  alt="Preview"
                  style={{
                    width: 68,
                    height: 68,
                    objectFit: 'contain',
                    borderRadius: 12,
                    background: '#F5F7FA',
                    padding: 4,
                    border: '1px solid var(--border-faint)',
                  }}
                />
              )}
              <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer' }}>
                <Upload size={15} />
                <span>{file ? file.name : 'Choose Image'}</span>
                <input
                  id="pf-img"
                  type="file"
                  accept="image/*"
                  onChange={handleFileChange}
                  style={{ display: 'none' }}
                />
              </label>
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, marginTop: 18 }}>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={submitting}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              <Save size={16} />
              <span>{submitting ? 'Saving...' : initialProduct ? 'Update' : 'Create'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

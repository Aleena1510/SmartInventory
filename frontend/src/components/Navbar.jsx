import { useEffect, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  ShoppingCart,
  Search,
  Menu,
  X,
  ChevronDown,
  User,
  LogOut,
  LayoutDashboard,
  Package,
  Boxes,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { listCategoriesApi } from '../api/category.api';

export default function Navbar() {
  const { user, logout } = useAuth();
  const { count, total } = useCart();
  const navigate = useNavigate();
  const location = useLocation();

  const [categories, setCategories] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCat, setSelectedCat] = useState('');
  const [catMenuOpen, setCatMenuOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    listCategoriesApi()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    setCatMenuOpen(false);
    setMobileOpen(false);
  }, [location.pathname, location.search]);

  const handleSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchTerm.trim()) params.set('search', searchTerm.trim());
    if (selectedCat) params.set('category', selectedCat);
    const qs = params.toString();
    navigate(qs ? `/products?${qs}` : '/products');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <header>
      {/* 1. Slim Utility Bar */}
      <div className="utility-bar">
        <div className="container utility-bar-inner">
          <span>
            Welcome to <strong>SmartStock</strong> — Cash on Delivery &amp; Real-Time Inventory
          </span>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap' }}>
            {user ? (
              <>
                <span style={{ color: 'var(--text)', fontWeight: 700 }}>
                  Hi, {user.name}
                </span>
                <Link to="/orders">My Orders</Link>
                <Link to="/profile">Profile</Link>
                {user.role === 'admin' && (
                  <Link
                    to="/admin"
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: 4,
                      fontWeight: 700,
                    }}
                  >
                    <LayoutDashboard size={14} aria-hidden="true" />
                    Admin Panel
                  </Link>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  style={{
                    background: 'none',
                    border: 'none',
                    padding: 0,
                    cursor: 'pointer',
                    color: 'var(--danger-text)',
                    fontWeight: 700,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <LogOut size={14} aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" style={{ fontWeight: 700 }}>
                  Sign In
                </Link>
                <Link to="/register" style={{ fontWeight: 700 }}>
                  Create Account
                </Link>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 2. Main Header: Logo, Search with category dropdown, Cart */}
      <div className="header-main">
        <div className="container header-main-inner">
          <Link to="/" className="brand-logo">
            <span className="brand-logo-mark">
              <Boxes size={22} aria-hidden="true" />
            </span>
            <span>SmartStock</span>
          </Link>

          <form className="header-search" onSubmit={handleSearch} role="search">
            <select
              value={selectedCat}
              onChange={(e) => setSelectedCat(e.target.value)}
              aria-label="Search category"
            >
              <option value="">All Categories</option>
              {categories.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              type="search"
              placeholder="Search laptops, audio, cameras..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search products"
            />
            <button
              type="submit"
              className="btn btn-primary btn-sm"
              aria-label="Submit search"
            >
              <Search size={16} aria-hidden="true" />
              <span>Search</span>
            </button>
          </form>

          <Link
            to="/cart"
            className="btn"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 10,
              padding: '8px 14px',
            }}
            aria-label={`Shopping cart with ${count} items totaling $${total.toFixed(2)}`}
          >
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: '50%',
                background: 'var(--primary-dark)',
                color: 'var(--white)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <ShoppingCart size={16} aria-hidden="true" />
            </span>
            <span style={{ textAlign: 'left', lineHeight: 1.2 }}>
              <span style={{ display: 'block', fontSize: '0.76rem', color: 'var(--muted)' }}>
                Cart ({count})
              </span>
              <span className="price-heavy" style={{ fontSize: '0.95rem' }}>
                ${total.toFixed(2)}
              </span>
            </span>
          </Link>
        </div>
      </div>

      {/* 3. Blue Navigation Bar */}
      <nav className="blue-nav" aria-label="Main navigation">
        <div className="container blue-nav-inner">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ position: 'relative' }}>
              <button
                type="button"
                className="btn btn-on-blue btn-sm"
                onClick={() => setCatMenuOpen((o) => !o)}
                aria-expanded={catMenuOpen}
              >
                <span>Our Categories</span>
                <ChevronDown size={16} aria-hidden="true" />
              </button>

              {catMenuOpen && (
                <div
                  className="neu-card-sm"
                  style={{
                    position: 'absolute',
                    top: 'calc(100% + 8px)',
                    left: 0,
                    minWidth: 250,
                    zIndex: 200,
                    padding: 10,
                    color: 'var(--text)',
                  }}
                >
                  <Link
                    to="/products"
                    className="nav-link-item"
                    style={{
                      display: 'block',
                      color: 'var(--text)',
                      padding: '8px 12px',
                    }}
                  >
                    All Products
                  </Link>
                  {categories.map((cat) => (
                    <Link
                      key={cat._id}
                      to={`/products?category=${cat._id}`}
                      className="nav-link-item"
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        color: 'var(--text)',
                        padding: '8px 12px',
                      }}
                    >
                      <span>{cat.name}</span>
                      <span className="text-muted" style={{ fontSize: '0.8rem' }}>
                        {cat.productCount ?? ''}
                      </span>
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <ul className="nav-links desktop-only-nav">
              <li>
                <Link to="/" className="nav-link-item">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/products" className="nav-link-item">
                  Products
                </Link>
              </li>
              <li>
                <Link to="/cart" className="nav-link-item">
                  Cart
                </Link>
              </li>
              {user && (
                <li>
                  <Link to="/orders" className="nav-link-item">
                    My Orders
                  </Link>
                </li>
              )}
              {user?.role === 'admin' && (
                <li>
                  <Link to="/admin" className="nav-link-item">
                    Admin Dashboard
                  </Link>
                </li>
              )}
            </ul>
          </div>

          <button
            type="button"
            className="btn btn-on-blue btn-icon btn-sm mobile-menu-btn"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div
            style={{
              background: 'var(--primary-dark)',
              padding: '12px 20px 18px',
              display: 'flex',
              flexDirection: 'column',
              gap: 6,
            }}
          >
            <Link to="/" className="nav-link-item">
              Home
            </Link>
            <Link to="/products" className="nav-link-item">
              Products
            </Link>
            <Link to="/cart" className="nav-link-item">
              Cart ({count})
            </Link>
            {user ? (
              <>
                <Link to="/orders" className="nav-link-item">
                  <Package size={15} style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />
                  My Orders
                </Link>
                <Link to="/profile" className="nav-link-item">
                  <User size={15} style={{ marginRight: 6, verticalAlign: 'text-bottom' }} />
                  Profile
                </Link>
                {user.role === 'admin' && (
                  <Link to="/admin" className="nav-link-item">
                    Admin Dashboard
                  </Link>
                )}
              </>
            ) : (
              <>
                <Link to="/login" className="nav-link-item">
                  Sign In
                </Link>
                <Link to="/register" className="nav-link-item">
                  Register
                </Link>
              </>
            )}
          </div>
        )}
      </nav>

      <style>{`
        .mobile-menu-btn { display: none; }
        @media (max-width: 767px) {
          .desktop-only-nav { display: none; }
          .mobile-menu-btn { display: inline-flex; }
        }
      `}</style>
    </header>
  );
}

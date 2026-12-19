import { NavLink, Link } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  FolderTree,
  ShoppingBag,
  Users,
  Store,
  LogOut,
  ChevronLeft,
  ChevronRight,
  X,
  Boxes,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/users', label: 'Users', icon: Users },
];

export default function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) {
  const { logout } = useAuth();

  return (
    <>
      {mobileOpen && (
        <div
          onClick={onCloseMobile}
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(43,51,59,0.4)',
            zIndex: 850,
          }}
          aria-hidden="true"
        />
      )}
      <aside
        className={`admin-sidebar ${collapsed ? 'collapsed' : ''} ${
          mobileOpen ? 'open' : ''
        }`}
        aria-label="Admin navigation"
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 20,
            padding: '0 4px',
          }}
        >
          <Link
            to="/admin"
            className="brand-logo"
            style={{ fontSize: '1.2rem' }}
            onClick={onCloseMobile}
          >
            <span className="brand-logo-mark" style={{ width: 34, height: 34 }}>
              <Boxes size={18} />
            </span>
            {!collapsed && <span>SmartStock</span>}
          </Link>

          <button
            type="button"
            className="btn btn-icon btn-sm desktop-collapse-btn"
            onClick={onToggleCollapse}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>

          <button
            type="button"
            className="btn btn-icon btn-sm mobile-close-btn"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
          >
            <X size={16} />
          </button>
        </div>

        <nav style={{ display: 'flex', flexDirection: 'column', gap: 8, flex: 1 }}>
          {LINKS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={onCloseMobile}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: 12,
                padding: '11px 14px',
                borderRadius: '12px',
                fontWeight: 700,
                fontSize: '0.94rem',
                color: isActive ? 'var(--white)' : 'var(--text)',
                background: isActive ? 'var(--primary-dark)' : 'var(--bg)',
                boxShadow: isActive ? 'var(--shadow-raised-sm)' : 'none',
                textDecoration: 'none',
                justifyContent: collapsed ? 'center' : 'flex-start',
              })}
              title={collapsed ? label : undefined}
            >
              <Icon size={18} aria-hidden="true" />
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        <div
          style={{
            borderTop: '1px solid var(--border-faint)',
            paddingTop: 14,
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
          }}
        >
          <Link
            to="/"
            className="btn btn-secondary btn-sm"
            style={{ justifyContent: collapsed ? 'center' : 'flex-start' }}
          >
            <Store size={16} aria-hidden="true" />
            {!collapsed && <span>Storefront</span>}
          </Link>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={logout}
            style={{
              justifyContent: collapsed ? 'center' : 'flex-start',
              color: 'var(--danger-text)',
            }}
          >
            <LogOut size={16} aria-hidden="true" />
            {!collapsed && <span>Logout</span>}
          </button>
        </div>

        <style>{`
          .mobile-close-btn { display: none; }
          @media (max-width: 900px) {
            .desktop-collapse-btn { display: none; }
            .mobile-close-btn { display: inline-flex; }
          }
        `}</style>
      </aside>
    </>
  );
}

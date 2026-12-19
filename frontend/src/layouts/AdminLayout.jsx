import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Menu } from 'lucide-react';
import Sidebar from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';

export default function AdminLayout() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="admin-shell">
      <Sidebar
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />

      <div className="admin-main">
        <header
          className="neu-card-sm"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 24,
            padding: '12px 18px',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <button
              type="button"
              className="btn btn-icon btn-sm admin-mobile-trigger"
              onClick={() => setMobileOpen(true)}
              aria-label="Open admin menu"
            >
              <Menu size={18} />
            </button>
            <span style={{ fontWeight: 700 }}>Admin Workspace</span>
          </div>
          <div className="text-muted" style={{ fontSize: '0.88rem' }}>
            Signed in as <strong style={{ color: 'var(--text)' }}>{user?.name}</strong>
          </div>
        </header>

        <main>
          <Outlet />
        </main>
      </div>

      <style>{`
        .admin-mobile-trigger { display: none; }
        @media (max-width: 900px) {
          .admin-mobile-trigger { display: inline-flex; }
        }
      `}</style>
    </div>
  );
}

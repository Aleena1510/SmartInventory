import { Outlet, Link } from 'react-router-dom';
import Navbar from '../components/Navbar';

export default function UserLayout() {
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <footer
        style={{
          marginTop: 48,
          padding: '24px 0',
          borderTop: '1px solid var(--border-faint)',
          background: 'var(--bg)',
        }}
      >
        <div
          className="container"
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 12,
            fontSize: '0.88rem',
            color: 'var(--muted)',
          }}
        >
          <span>
            <strong style={{ color: 'var(--text)' }}>SmartStock</strong> — Smart Inventory &amp; Order Management
          </span>
          <div style={{ display: 'flex', gap: 16 }}>
            <Link to="/">Home</Link>
            <Link to="/products">Products</Link>
            <Link to="/cart">Cart</Link>
            <Link to="/orders">Orders</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

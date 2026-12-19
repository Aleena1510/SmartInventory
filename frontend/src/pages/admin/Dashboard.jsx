import { useEffect, useState } from 'react';
import {
  DollarSign,
  Package,
  ShoppingBag,
  Users,
  AlertTriangle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  Legend,
} from 'recharts';
import { getStatsApi } from '../../api/admin.api';
import StatCard from '../../components/StatCard';
import { PageLoader } from '../../components/Loader';

const PIE_COLORS = {
  Pending: '#D97706',
  Processing: '#0188CB',
  Shipped: '#016A9F',
  Delivered: '#0D683C',
  Cancelled: '#A61B1B',
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    getStatsApi()
      .then((res) => setStats(res.data))
      .catch((err) =>
        setError(err.response?.data?.message || 'Failed to load dashboard stats')
      )
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader text="Loading dashboard metrics..." />;
  if (error) return <div className="alert alert-error">{error}</div>;
  if (!stats) return null;

  const statusData = (stats.ordersByStatus || []).filter((s) => s.count > 0);

  return (
    <div>
      <h1 className="headline-light" style={{ margin: '0 0 22px', fontSize: '2rem' }}>
        Admin Dashboard
      </h1>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 18,
          marginBottom: 28,
        }}
      >
        <StatCard
          title="Delivered Sales"
          value={`$${Number(stats.totalRevenue || 0).toFixed(2)}`}
          subtitle="Completed orders"
          icon={DollarSign}
          accent
        />
        <StatCard
          title="Total Orders"
          value={stats.totalOrders}
          subtitle="All statuses"
          icon={ShoppingBag}
        />
        <StatCard
          title="Products"
          value={stats.totalProducts}
          subtitle={`${stats.lowStockCount} low stock (<= 5)`}
          icon={stats.lowStockCount > 0 ? AlertTriangle : Package}
        />
        <StatCard
          title="Customers"
          value={stats.totalUsers}
          subtitle="Registered users"
          icon={Users}
        />
      </div>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: 24,
        }}
      >
        <section className="neu-card">
          <h2 style={{ margin: '0 0 16px', fontSize: '1.15rem' }}>
            Monthly Sales (Delivered)
          </h2>
          {stats.monthlySales && stats.monthlySales.length > 0 ? (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <BarChart data={stats.monthlySales}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(43,51,59,0.1)" />
                  <XAxis dataKey="month" stroke="#5F6B76" fontSize={12} />
                  <YAxis stroke="#5F6B76" fontSize={12} />
                  <Tooltip />
                  <Bar
                    dataKey="sales"
                    name="Sales ($)"
                    fill="#016A9F"
                    radius={[8, 8, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-muted">
              No sales data yet. Delivered orders will appear here.
            </p>
          )}
        </section>

        <section className="neu-card">
          <h2 style={{ margin: '0 0 16px', fontSize: '1.15rem' }}>
            Orders by Status
          </h2>
          {statusData.length > 0 ? (
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={statusData}
                    dataKey="count"
                    nameKey="status"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={90}
                    paddingAngle={4}
                  >
                    {statusData.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={PIE_COLORS[entry.status] || '#0188CB'}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <p className="text-muted">No orders placed yet.</p>
          )}
        </section>
      </div>
    </div>
  );
}

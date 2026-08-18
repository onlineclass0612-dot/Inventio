import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Package,
  AlertTriangle,
  ArrowDownLeft,
  ArrowUpRight,
  DollarSign,
  Activity,
  Plus,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from 'recharts';
import { dashboardService } from '../../services/dashboardService';
import { StatCard } from '../../components/ui/StatCard';
import { ChartCard } from '../../components/ui/ChartCard';
import { StatusBadge } from '../../components/ui/StatusBadge';
import { Button } from '../../components/ui/Button';
import { LoadingSkeleton } from '../../components/ui/LoadingSkeleton';
import { formatCurrency, formatNumber, formatDateTime } from '../../utils/formatters';

const DONUT_COLORS = ['#6366F1', '#10B981', '#06B6D4', '#8B5CF6', '#F59E0B', '#EC4899'];

export function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [charts, setCharts] = useState(null);
  const [activities, setActivities] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadDashboardData() {
      setIsLoading(true);
      try {
        const [statsRes, chartsRes, activityRes] = await Promise.all([
          dashboardService.getStats(),
          dashboardService.getCharts(),
          dashboardService.getRecentActivity(8),
        ]);
        setStats(statsRes.data);
        setCharts(chartsRes.data);
        setActivities(activityRes.data || []);
      } catch (err) {
        console.error('Error loading dashboard:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadDashboardData();
  }, []);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-slate-800 rounded-lg animate-shimmer" />
        <LoadingSkeleton type="card" count={4} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <LoadingSkeleton className="h-80" />
          <LoadingSkeleton className="h-80" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Page Header with Action Triggers */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight font-heading">
            Executive Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Real-time warehouse inventory metrics, valuation, and supply chain analytics.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link to="/incoming">
            <Button variant="emerald" size="sm" icon={ArrowDownLeft}>
              Receive Stock
            </Button>
          </Link>
          <Link to="/outgoing">
            <Button variant="primary" size="sm" icon={ArrowUpRight}>
              Dispatch Stock
            </Button>
          </Link>
        </div>
      </div>

      {/* KPI Stat Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        <StatCard
          title="Total SKUs"
          value={formatNumber(stats?.total_products)}
          subtitle={`${formatNumber(stats?.total_stock_units)} total units on-hand`}
          icon={Package}
          glowColor="indigo"
          trend={{ value: '+4.2%', isPositive: true, label: 'catalog growth' }}
        />

        <StatCard
          title="Low Stock Warnings"
          value={formatNumber(stats?.low_stock_count)}
          subtitle="Items below safety threshold"
          icon={AlertTriangle}
          glowColor="amber"
          trend={{
            value: stats?.low_stock_count > 0 ? 'Needs Attention' : 'Healthy',
            isPositive: stats?.low_stock_count === 0,
            label: 'stock level',
          }}
        />

        <StatCard
          title="Incoming Today"
          value={`${formatNumber(stats?.incoming_today)} units`}
          subtitle="Stock replenishment"
          icon={ArrowDownLeft}
          glowColor="emerald"
        />

        <StatCard
          title="Inventory Valuation"
          value={formatCurrency(stats?.total_inventory_value)}
          subtitle="Total cost of current assets"
          icon={DollarSign}
          glowColor="cyan"
          trend={{ value: '+6.7%', isPositive: true, label: 'vs last month' }}
        />
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 14-Day Stock Movement (Line/Area Chart) */}
        <ChartCard
          title="14-Day Stock Movement Trend"
          subtitle="Daily inbound replenishment vs outbound dispatches"
          className="lg:col-span-2"
        >
          <ResponsiveContainer width="100%" height={280}>
            <AreaChart data={charts?.daily_movement || []}>
              <defs>
                <linearGradient id="incomingGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#10B981" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
                <linearGradient id="outgoingGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#6366F1" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#6366F1" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="label" stroke="#64748B" fontSize={11} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '10px', fontSize: '12px' }} />
              <Area
                type="monotone"
                dataKey="incoming"
                name="Inbound (Units)"
                stroke="#10B981"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#incomingGrad)"
              />
              <Area
                type="monotone"
                dataKey="outgoing"
                name="Outbound (Units)"
                stroke="#6366F1"
                strokeWidth={2.5}
                fillOpacity={1}
                fill="url(#outgoingGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Category Stock Distribution (Donut Chart) */}
        <ChartCard
          title="Stock by Category"
          subtitle="Inventory unit share across categories"
          className="lg:col-span-1"
        >
          <div className="h-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={charts?.category_distribution || []}
                  cx="50%"
                  cy="50%"
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={4}
                  dataKey="total_stock"
                  nameKey="name"
                >
                  {(charts?.category_distribution || []).map((entry, index) => (
                    <Cell
                      key={`cell-${index}`}
                      fill={DONUT_COLORS[index % DONUT_COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value, name) => [`${value} units`, name]}
                  contentStyle={{
                    backgroundColor: '#0F172A',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    fontSize: '11px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="mt-3 space-y-1.5 max-h-28 overflow-y-auto pr-1">
            {(charts?.category_distribution || []).map((cat, idx) => (
              <div key={cat.id} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2 truncate">
                  <span
                    className="w-2.5 h-2.5 rounded-full shrink-0"
                    style={{ backgroundColor: DONUT_COLORS[idx % DONUT_COLORS.length] }}
                  />
                  <span className="text-slate-300 truncate">{cat.name}</span>
                </div>
                <span className="font-mono text-slate-400 font-medium shrink-0 ml-2">
                  {cat.total_stock} pcs
                </span>
              </div>
            ))}
          </div>
        </ChartCard>
      </div>

      {/* Monthly Bar Comparison & Recent Activity Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Monthly Comparison Bar Chart */}
        <ChartCard
          title="6-Month Volume Comparison"
          subtitle="Monthly inbound restock vs outbound fulfillment"
          className="lg:col-span-1"
        >
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={charts?.monthly_comparison || []}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" vertical={false} />
              <XAxis dataKey="month" stroke="#64748B" fontSize={10} tickLine={false} />
              <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#0F172A',
                  borderColor: '#334155',
                  borderRadius: '12px',
                  fontSize: '12px',
                }}
              />
              <Legend wrapperStyle={{ paddingTop: '8px', fontSize: '11px' }} />
              <Bar dataKey="incoming" name="Inbound" fill="#10B981" radius={[4, 4, 0, 0]} />
              <Bar dataKey="outgoing" name="Outbound" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        {/* Live Recent Activity Feed */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-5 sm:p-6 shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">Recent Stock Mutations</h3>
                <p className="text-xs text-slate-400 mt-0.5">Live audit trail of warehouse transactions</p>
              </div>
              <Link
                to="/transactions"
                className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 font-medium"
              >
                View Ledger <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 uppercase font-semibold text-[11px]">
                    <th className="pb-3">Ref / Type</th>
                    <th className="pb-3">Product SKU</th>
                    <th className="pb-3">Quantity</th>
                    <th className="pb-3">Operator</th>
                    <th className="pb-3 text-right">Time</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/50">
                  {activities.map((act) => (
                    <tr key={act.id} className="hover:bg-slate-800/30 transition">
                      <td className="py-2.5 font-mono">
                        <div className="flex items-center gap-2">
                          <StatusBadge status={act.type} />
                          <span className="text-slate-300">{act.reference_no}</span>
                        </div>
                      </td>
                      <td className="py-2.5">
                        <p className="font-semibold text-white truncate max-w-[160px]">
                          {act.product?.name}
                        </p>
                        <p className="font-mono text-[10px] text-slate-500">{act.product?.product_code}</p>
                      </td>
                      <td className="py-2.5 font-mono font-bold">
                        <span className={act.type === 'IN' ? 'text-emerald-400' : 'text-indigo-400'}>
                          {act.quantity > 0 ? `+${act.quantity}` : act.quantity}
                        </span>
                      </td>
                      <td className="py-2.5 text-slate-400">{act.user?.name || 'System'}</td>
                      <td className="py-2.5 text-right text-slate-500">
                        {formatDateTime(act.transaction_date)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

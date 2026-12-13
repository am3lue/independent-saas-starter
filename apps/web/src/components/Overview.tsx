import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@minza/auth';
import { api } from '@minza/api-client';
import { Button } from '@minza/ui/primitives/Button';
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Badge, Card, ErrorNote, PageHeader, StatCard } from './Page';
import { asArray, formatDate, formatMoney, useApi } from '../lib/use-api';

interface Stats {
  totalUsers: number;
  activeClients: number;
  demoClients: number;
  totalOrders: number;
  totalSales: number;
  paidOrders: number;
  totalProducts: number;
  activeProducts: number;
}

interface OrderRow {
  id: string;
  orderNumber?: string;
  clientId?: string;
  status?: string;
  totalCents?: number;
  createdAt?: string | number | null;
}

interface ClientRow {
  id: string;
  companyName?: string | null;
  clientId?: string;
}

const STATUS_TONE: Record<string, 'success' | 'warning' | 'danger' | 'info' | 'default'> = {
  paid: 'success',
  completed: 'success',
  approved: 'success',
  processing: 'info',
  pending: 'warning',
  awaiting_payment: 'warning',
  cancelled: 'danger',
  refunded: 'danger',
  partially_refunded: 'danger',
};

function monthKey(value: string | number | Date) {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function Overview({
  variant,
}: {
  variant: 'app' | 'admin';
}) {
  const { user, roles } = useAuth();
  const navigate = useNavigate();
  const stats = useApi<Stats>(() => api.dashboard.getStats());
  const orders = useApi<unknown>(() => api.orders.list({ limit: 100 }));
  const clients = useApi<unknown>(() => api.clients.list({ limit: 100 }));

  const orderRows = useMemo(() => asArray<OrderRow>(orders.data), [orders.data]);
  const clientRows = useMemo(() => asArray<ClientRow>(clients.data), [clients.data]);

  const clientNames = useMemo(() => {
    const map = new Map<string, string>();
    clientRows.forEach((c) => {
      if (c.id) map.set(c.id, c.companyName || c.clientId || 'Client');
    });
    return map;
  }, [clientRows]);

  const revenueSeries = useMemo(() => {
    const now = new Date();
    const buckets: { key: string; label: string; revenue: number; orders: number }[] = [];
    for (let i = 5; i >= 0; i -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      buckets.push({
        key: `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`,
        label: d.toLocaleDateString(undefined, { month: 'short' }),
        revenue: 0,
        orders: 0,
      });
    }
    const index = new Map(buckets.map((b) => [b.key, b]));
    orderRows.forEach((o) => {
      if (!o.createdAt) return;
      const key = monthKey(o.createdAt);
      const bucket = key ? index.get(key) : undefined;
      if (!bucket) return;
      bucket.revenue += (o.totalCents ?? 0) / 100;
      bucket.orders += 1;
    });
    return buckets;
  }, [orderRows]);

  const statusBreakdown = useMemo(() => {
    const counts = new Map<string, number>();
    orderRows.forEach((o) => {
      const status = o.status || 'pending';
      counts.set(status, (counts.get(status) ?? 0) + 1);
    });
    const total = orderRows.length || 1;
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([status, count]) => ({ status, count, pct: Math.round((count / total) * 100) }));
  }, [orderRows]);

  const recentOrders = useMemo(() => {
    return [...orderRows]
      .sort((a, b) => {
        const at = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const bt = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return bt - at;
      })
      .slice(0, 6);
  }, [orderRows]);

  const error = stats.error || orders.error;
  const loading = stats.loading || orders.loading;
  const isAdmin = variant === 'admin';
  const ordersHref = isAdmin ? '/admin/orders' : '/app/orders';

  return (
    <div>
      <PageHeader
        eyebrow={isAdmin ? 'Administration' : 'Overview'}
        title={
          isAdmin
            ? 'Admin dashboard'
            : `Welcome back${user?.firstName ? `, ${user.firstName}` : ''}`
        }
        description={
          isAdmin
            ? 'Live platform metrics from your users, clients and order book.'
            : `Signed in as ${roles.join(', ') || 'user'} · a calm view of your workspace.`
        }
        actions={
          <>
            <Button variant="outline" onClick={() => navigate(ordersHref)}>
              View orders
            </Button>
            <Button onClick={() => navigate(isAdmin ? '/admin/users' : '/app/clients')}>
              {isAdmin ? 'Manage users' : 'Open clients'}
            </Button>
          </>
        }
      />

      {error && (
        <div className="mb-4">
          <ErrorNote message={error} />
        </div>
      )}

      {stats.data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          <StatCard
            label={isAdmin ? 'Users' : 'Total users'}
            value={stats.data.totalUsers}
            hint="Registered accounts"
            tone="primary"
            icon={<span className="text-sm font-bold">U</span>}
          />
          <StatCard
            label="Active clients"
            value={stats.data.activeClients}
            hint={`${stats.data.demoClients} demo accounts`}
            tone="info"
            icon={<span className="text-sm font-bold">C</span>}
          />
          <StatCard
            label="Orders"
            value={stats.data.totalOrders}
            hint={`${stats.data.paidOrders} paid`}
            tone="success"
            icon={<span className="text-sm font-bold">O</span>}
          />
          <StatCard
            label={isAdmin ? 'Revenue' : 'Total sales'}
            value={formatMoney(stats.data.totalSales)}
            hint="Sum of recorded orders"
            tone="warning"
            icon={<span className="text-sm font-bold">$</span>}
          />
          <StatCard
            label="Products"
            value={stats.data.totalProducts}
            hint={`${stats.data.activeProducts} active`}
            tone="neutral"
            icon={<span className="text-sm font-bold">P</span>}
          />
        </div>
      )}

      {loading && !stats.data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="glass h-[7.5rem] animate-pulse" />
          ))}
        </div>
      )}

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card
          className="xl:col-span-2"
          title="Revenue by month"
          description="Recorded order totals over the last six months"
          actions={<Badge tone="success">Live data</Badge>}
          bodyClassName="pt-2"
        >
          {orders.error ? (
            <ErrorNote message={orders.error} />
          ) : orderRows.length === 0 && !orders.loading ? (
            <p className="py-10 text-center text-sm text-muted-foreground">
              No orders recorded yet — the chart will fill in as orders arrive.
            </p>
          ) : (
            <div className="h-[16.5rem] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueSeries} margin={{ top: 12, right: 8, left: -18, bottom: 0 }}>
                  <defs>
                    <linearGradient id="revenueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.34} />
                      <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid
                    strokeDasharray="3 6"
                    stroke="hsl(var(--border))"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="label"
                    tickLine={false}
                    axisLine={false}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    dy={6}
                  />
                  <YAxis
                    tickLine={false}
                    axisLine={false}
                    width={64}
                    tick={{ fill: 'hsl(var(--muted-foreground))', fontSize: 12 }}
                    tickFormatter={(v: number) => `$${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    cursor={{ stroke: 'hsl(var(--border))' }}
                    contentStyle={{
                      borderRadius: 14,
                      border: '1px solid hsl(var(--border))',
                      background: 'hsl(var(--popover))',
                      color: 'hsl(var(--popover-foreground))',
                      fontSize: 12,
                      boxShadow: '0 12px 32px hsl(268 40% 20% / 0.18)',
                    }}
                    formatter={(value: number, name: string) =>
                      name === 'revenue'
                        ? [formatMoney(Math.round(value * 100)), 'Revenue']
                        : [value, 'Orders']
                    }
                    labelFormatter={(label) => String(label)}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="hsl(var(--primary))"
                    strokeWidth={2.4}
                    fill="url(#revenueFill)"
                    activeDot={{ r: 4, strokeWidth: 2, stroke: 'hsl(var(--card))' }}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          )}
        </Card>

        <Card title="Order status" description="Distribution across all recorded orders">
          {statusBreakdown.length === 0 ? (
            <p className="py-8 text-center text-sm text-muted-foreground">No orders yet.</p>
          ) : (
            <ul className="space-y-4">
              {statusBreakdown.map((row) => (
                <li key={row.status}>
                  <div className="mb-1.5 flex items-center justify-between gap-3 text-sm">
                    <span className="font-medium capitalize text-foreground">
                      {row.status.replace(/_/g, ' ')}
                    </span>
                    <span className="tabular-nums text-muted-foreground">
                      {row.count} · {row.pct}%
                    </span>
                  </div>
                  <div className="bar-track h-2" role="presentation">
                    <div className="bar-fill" style={{ width: `${row.pct}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-5 xl:grid-cols-3">
        <Card
          className="xl:col-span-2"
          title="Recent orders"
          description="The six most recently created orders"
          actions={
            <Button variant="ghost" size="sm" onClick={() => navigate(ordersHref)}>
              View all
            </Button>
          }
          bodyClassName="p-0 sm:p-0"
        >
          {orders.error ? (
            <div className="p-5">
              <ErrorNote message={orders.error} />
            </div>
          ) : recentOrders.length === 0 ? (
            <p className="px-5 py-10 text-center text-sm text-muted-foreground">
              {orders.loading ? 'Loading orders…' : 'No orders yet.'}
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-border/60">
                    {['Order', 'Client', 'Date', 'Total', 'Status'].map((h) => (
                      <th
                        key={h}
                        scope="col"
                        className="whitespace-nowrap px-5 py-2.5 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground"
                      >
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/50">
                  {recentOrders.map((o) => (
                    <tr
                      key={o.id}
                      className="cursor-pointer transition-colors hover:bg-accent/60"
                      onClick={() => navigate(`${ordersHref}/${o.id}`)}
                    >
                      <td className="whitespace-nowrap px-5 py-3 font-semibold text-foreground">
                        {o.orderNumber || o.id.slice(0, 8)}
                      </td>
                      <td className="max-w-[14rem] truncate px-5 py-3 text-muted-foreground">
                        {o.clientId ? clientNames.get(o.clientId) ?? '—' : '—'}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 text-muted-foreground">
                        {formatDate(typeof o.createdAt === 'number' ? new Date(o.createdAt) : o.createdAt ?? undefined)}
                      </td>
                      <td className="whitespace-nowrap px-5 py-3 font-medium tabular-nums text-foreground">
                        {formatMoney(o.totalCents)}
                      </td>
                      <td className="px-5 py-3">
                        <Badge tone={STATUS_TONE[o.status || 'pending'] ?? 'default'}>
                          {(o.status || 'pending').replace(/_/g, ' ')}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>

        <Card title="Quick actions" description="Jump into the areas you use most">
          <div className="grid grid-cols-1 gap-2">
            {(isAdmin
              ? [
                  { label: 'Users & roles', to: '/admin/users' },
                  { label: 'Product catalog', to: '/admin/products' },
                  { label: 'Invoices', to: '/admin/invoices' },
                  { label: 'Audit logs', to: '/admin/audit-logs' },
                ]
              : [
                  { label: 'Clients', to: '/app/clients' },
                  { label: 'Products', to: '/app/products' },
                  { label: 'Orders', to: '/app/orders' },
                  { label: 'Profile', to: '/app/profile' },
                ]
            ).map((item) => (
              <button
                key={item.to}
                type="button"
                onClick={() => navigate(item.to)}
                className="flex items-center justify-between rounded-xl border border-border/60 bg-card/40 px-3.5 py-3 text-sm font-medium text-foreground transition-colors hover:border-ring/40 hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                {item.label}
                <span aria-hidden="true" className="text-muted-foreground">→</span>
              </button>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}

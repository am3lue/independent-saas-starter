import { api } from '@minza/api-client';
import { Card, ErrorNote, PageHeader, StatCard } from '../../components/Page';
import { formatMoney, useApi } from '../../lib/use-api';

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

export function AdminDashboard() {
  const { data, loading, error } = useApi<Stats>(() => api.dashboard.getStats());

  return (
    <div>
      <PageHeader title="Admin dashboard" description="Platform-wide metrics and health" />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading && <p className="text-sm text-muted-foreground">Loading metrics…</p>}
      {data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
          <StatCard label="Users" value={data.totalUsers} />
          <StatCard label="Clients" value={data.activeClients} hint={`${data.demoClients} demo`} />
          <StatCard label="Orders" value={data.totalOrders} hint={`${data.paidOrders} paid`} />
          <StatCard label="Revenue" value={formatMoney(data.totalSales)} />
          <StatCard label="Products" value={data.totalProducts} hint={`${data.activeProducts} active`} />
        </div>
      )}
      <div className="mt-6">
        <Card title="Operations" description="Jump into the most used admin areas">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <a className="rounded-md border border-border p-3 text-sm hover:bg-muted/40" href="/admin/users">Manage users and roles</a>
            <a className="rounded-md border border-border p-3 text-sm hover:bg-muted/40" href="/admin/products">Curate the product catalog</a>
            <a className="rounded-md border border-border p-3 text-sm hover:bg-muted/40" href="/admin/orders">Review and fulfil orders</a>
            <a className="rounded-md border border-border p-3 text-sm hover:bg-muted/40" href="/admin/audit-logs">Inspect audit logs</a>
          </div>
        </Card>
      </div>
    </div>
  );
}

import { useNavigate } from 'react-router-dom';
import { api } from '@minza/api-client';
import { useAuth } from '@minza/auth';
import { Button } from '@minza/ui/primitives/Button';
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

export function Dashboard() {
  const { user, roles } = useAuth();
  const navigate = useNavigate();
  const { data, loading, error } = useApi<Stats>(() => api.dashboard.getStats());

  return (
    <div>
      <PageHeader
        title={`Welcome back${user?.firstName ? `, ${user.firstName}` : ''}`}
        description={`Signed in as ${roles.join(', ') || 'user'}`}
        actions={<Button onClick={() => navigate('/app/learning')}>Continue learning</Button>}
      />

      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading && <p className="text-sm text-muted-foreground">Loading overview…</p>}

      {data && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label="Total users" value={data.totalUsers} />
          <StatCard label="Active clients" value={data.activeClients} hint={`${data.demoClients} demo accounts`} />
          <StatCard label="Orders" value={data.totalOrders} hint={`${data.paidOrders} paid`} />
          <StatCard label="Total sales" value={formatMoney(data.totalSales)} />
          <StatCard label="Products" value={data.totalProducts} hint={`${data.activeProducts} active`} />
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card title="Quick actions">
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" onClick={() => navigate('/app/clients')}>Clients</Button>
            <Button variant="outline" onClick={() => navigate('/app/products')}>Products</Button>
            <Button variant="outline" onClick={() => navigate('/app/orders')}>Orders</Button>
            <Button variant="outline" onClick={() => navigate('/app/learning')}>Learning</Button>
            <Button variant="outline" onClick={() => navigate('/app/profile')}>Profile</Button>
          </div>
        </Card>
        <Card title="Account">
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Email</dt>
              <dd className="text-foreground">{user?.email ?? '—'}</dd>
            </div>
            <div className="flex justify-between gap-4">
              <dt className="text-muted-foreground">Roles</dt>
              <dd className="text-foreground">{roles.join(', ') || '—'}</dd>
            </div>
          </dl>
        </Card>
      </div>
    </div>
  );
}

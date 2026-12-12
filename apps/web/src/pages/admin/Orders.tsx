import { Link } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Badge, DataTable, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, formatDate, formatMoney, useApi } from '../../lib/use-api';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalCents: number;
  createdAt?: string;
}

export function AdminOrders() {
  const { data, loading, error } = useApi<unknown>(() => api.orders.list({ limit: 100 }));
  const orders = asArray<Order>(data);

  return (
    <div>
      <PageHeader title="Orders" description={`${orders.length} orders across all clients`} />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading orders…</p>
      ) : orders.length === 0 ? (
        <EmptyState title="No orders" description="Orders will appear here as clients check out." />
      ) : (
        <DataTable columns={['Order', 'Status', 'Total', 'Created']}>
          {orders.map((o) => (
            <tr key={o.id} className="hover:bg-muted/40">
              <td className="px-3 py-2 font-medium">
                <Link className="hover:underline" to={`/admin/orders/${o.id}`}>{o.orderNumber}</Link>
              </td>
              <td className="px-3 py-2"><Badge>{o.status.replace(/_/g, ' ')}</Badge></td>
              <td className="px-3 py-2 tabular-nums">{formatMoney(o.totalCents)}</td>
              <td className="px-3 py-2 text-muted-foreground">{formatDate(o.createdAt)}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

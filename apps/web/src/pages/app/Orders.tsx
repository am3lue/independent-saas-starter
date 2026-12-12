import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Badge, DataTable, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, formatDate, formatMoney, useApi } from '../../lib/use-api';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalCents: number;
  currency?: string;
  createdAt?: string;
}

const statusTone = (status: string) => {
  if (['paid', 'completed', 'approved'].includes(status)) return 'success' as const;
  if (['cancelled', 'refunded', 'partially_refunded'].includes(status)) return 'danger' as const;
  if (['pending', 'awaiting_payment', 'processing'].includes(status)) return 'warning' as const;
  return 'default' as const;
};

export function Orders() {
  const [status, setStatus] = useState('');
  const { data, loading, error } = useApi<unknown>(() => api.orders.list({ limit: 100, status: status || undefined }), [status]);
  const orders = asArray<Order>(data);

  return (
    <div>
      <PageHeader
        title="Orders"
        description={`${orders.length} orders${status ? ` · ${status}` : ''}`}
        actions={
          <select
            aria-label="Filter by status"
            className="h-10 rounded-md border border-border bg-background px-3 text-sm"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
          >
            <option value="">All statuses</option>
            {['pending', 'awaiting_payment', 'paid', 'processing', 'approved', 'completed', 'cancelled', 'refunded'].map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        }
      />

      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading orders…</p>
      ) : orders.length === 0 ? (
        <EmptyState title="No orders found" description="There are no orders matching this filter yet." />
      ) : (
        <DataTable columns={['Order', 'Status', 'Total', 'Created']}>
          {orders.map((o) => (
            <tr key={o.id} className="hover:bg-muted/40">
              <td className="px-3 py-2 font-medium">
                <Link className="hover:underline" to={`/app/orders/${o.id}`}>{o.orderNumber}</Link>
              </td>
              <td className="px-3 py-2"><Badge tone={statusTone(o.status)}>{o.status.replace(/_/g, ' ')}</Badge></td>
              <td className="px-3 py-2 tabular-nums">{formatMoney(o.totalCents)}</td>
              <td className="px-3 py-2 text-muted-foreground">{formatDate(o.createdAt)}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

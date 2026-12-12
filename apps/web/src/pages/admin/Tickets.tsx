import { api } from '@minza/api-client';
import { Badge, DataTable, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, formatDate, useApi } from '../../lib/use-api';

interface Ticket {
  id: string;
  ticketNumber?: string;
  subject: string;
  status: string;
  priority?: string;
  createdAt?: string;
}

export function AdminTickets() {
  const { data, loading, error } = useApi<unknown>(() => api.tickets.list({ limit: 100 }));
  const tickets = asArray<Ticket>(data);

  return (
    <div>
      <PageHeader title="Support queue" description="All tickets across clients" />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading tickets…</p>
      ) : tickets.length === 0 ? (
        <EmptyState title="Queue is clear" description="No support tickets are open right now." />
      ) : (
        <DataTable columns={['Ticket', 'Subject', 'Status', 'Priority', 'Created']}>
          {tickets.map((t) => (
            <tr key={t.id} className="hover:bg-muted/40">
              <td className="px-3 py-2 font-mono text-xs">{t.ticketNumber || t.id.slice(0, 8)}</td>
              <td className="px-3 py-2 font-medium">{t.subject}</td>
              <td className="px-3 py-2"><Badge tone={t.status === 'open' ? 'warning' : 'success'}>{t.status}</Badge></td>
              <td className="px-3 py-2 capitalize">{t.priority || 'normal'}</td>
              <td className="px-3 py-2 text-muted-foreground">{formatDate(t.createdAt)}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

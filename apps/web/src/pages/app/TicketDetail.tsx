import { useParams } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Badge, BackLink, Card, DetailRow, ErrorNote, PageHeader } from '../../components/Page';
import { formatDate, useApi } from '../../lib/use-api';

interface Ticket {
  id: string;
  ticketNumber?: string;
  subject: string;
  description?: string | null;
  status: string;
  priority?: string;
  createdAt?: string;
  updatedAt?: string;
}

export function TicketDetail() {
  const { id } = useParams();
  const { data, loading, error } = useApi<Ticket>(() => api.tickets.get(id!), [id]);

  return (
    <div className="max-w-3xl">
      <BackLink to="/app/tickets">Tickets</BackLink>
      <div className="mt-3">
        <PageHeader title={data?.subject || 'Ticket detail'} description={data?.ticketNumber} />
      </div>

      {error && <ErrorNote message={error} />}
      {loading && <p className="text-sm text-muted-foreground">Loading ticket…</p>}

      {data && (
        <Card>
          {data.description && <p className="mb-4 whitespace-pre-wrap text-sm text-muted-foreground">{data.description}</p>}
          <dl>
            <DetailRow label="Status"><Badge tone={data.status === 'open' ? 'warning' : 'success'}>{data.status}</Badge></DetailRow>
            <DetailRow label="Priority"><span className="capitalize">{data.priority || 'normal'}</span></DetailRow>
            <DetailRow label="Created">{formatDate(data.createdAt)}</DetailRow>
            <DetailRow label="Updated">{formatDate(data.updatedAt)}</DetailRow>
          </dl>
        </Card>
      )}
    </div>
  );
}

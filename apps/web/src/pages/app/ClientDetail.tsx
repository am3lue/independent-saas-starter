import { useParams } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Badge, BackLink, Card, DetailRow, ErrorNote, PageHeader } from '../../components/Page';
import { formatDate, useApi } from '../../lib/use-api';

interface Client {
  id: string;
  clientId: string;
  companyName?: string | null;
  status: string;
  source?: string | null;
  taxId?: string | null;
  internalNotes?: string | null;
  createdAt?: string;
  updatedAt?: string;
}

export function ClientDetail() {
  const { id } = useParams();
  const { data, loading, error } = useApi<Client>(() => api.clients.get(id!), [id]);

  return (
    <div className="max-w-3xl">
      <BackLink to="/app/clients">Clients</BackLink>
      <div className="mt-3">
        <PageHeader title={data?.companyName || 'Client detail'} description={data ? `Client ID ${data.clientId}` : undefined} />
      </div>

      {error && <ErrorNote message={error} />}
      {loading && <p className="text-sm text-muted-foreground">Loading client…</p>}

      {data && (
        <Card>
          <dl>
            <DetailRow label="Status"><Badge tone={data.status === 'active' ? 'success' : 'warning'}>{data.status}</Badge></DetailRow>
            <DetailRow label="Client ID"><span className="font-mono text-xs">{data.clientId}</span></DetailRow>
            <DetailRow label="Source">{data.source || '—'}</DetailRow>
            <DetailRow label="Tax ID">{data.taxId || '—'}</DetailRow>
            <DetailRow label="Internal notes">{data.internalNotes || '—'}</DetailRow>
            <DetailRow label="Created">{formatDate(data.createdAt)}</DetailRow>
            <DetailRow label="Updated">{formatDate(data.updatedAt)}</DetailRow>
          </dl>
        </Card>
      )}
    </div>
  );
}

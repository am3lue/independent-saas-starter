import { api } from '@minza/api-client';
import { Badge, DataTable, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, formatDate, useApi } from '../../lib/use-api';

interface ApiKey {
  id: string;
  name: string;
  prefix?: string;
  status?: string;
  createdAt?: string;
}

export function AdminApiKeys() {
  const { data, loading, error } = useApi<unknown>(() => api.apiKeys.list());
  const keys = asArray<ApiKey>(data);

  return (
    <div>
      <PageHeader title="API keys" description="All keys issued across the platform" />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading keys…</p>
      ) : keys.length === 0 ? (
        <EmptyState title="No API keys" description="Keys created by clients and admins appear here." />
      ) : (
        <DataTable columns={['Name', 'Prefix', 'Status', 'Created']}>
          {keys.map((k) => (
            <tr key={k.id} className="hover:bg-muted/40">
              <td className="px-3 py-2 font-medium">{k.name}</td>
              <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{k.prefix || '—'}</td>
              <td className="px-3 py-2"><Badge tone={k.status === 'active' ? 'success' : 'warning'}>{k.status || 'active'}</Badge></td>
              <td className="px-3 py-2 text-muted-foreground">{formatDate(k.createdAt)}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

import { api } from '@minza/api-client';
import { Badge, DataTable, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, formatDate, useApi } from '../../lib/use-api';

interface AuditLog {
  id: string;
  action: string;
  resourceType?: string;
  actorId?: string;
  createdAt?: string;
}

export function AdminAuditLogs() {
  const { data, loading, error } = useApi<unknown>(() => api.auditLogs.list({ limit: 100 }));
  const logs = asArray<AuditLog>(data);

  return (
    <div>
      <PageHeader title="Audit logs" description="Security-relevant activity across the platform" />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading audit logs…</p>
      ) : logs.length === 0 ? (
        <EmptyState title="No audit events" description="Actions such as sign-ins and record changes are recorded here." />
      ) : (
        <DataTable columns={['Action', 'Resource', 'Actor', 'When']}>
          {logs.map((l) => (
            <tr key={l.id} className="hover:bg-muted/40">
              <td className="px-3 py-2 font-medium">{l.action}</td>
              <td className="px-3 py-2"><Badge>{l.resourceType || 'system'}</Badge></td>
              <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{l.actorId?.slice(0, 8) || '—'}</td>
              <td className="px-3 py-2 text-muted-foreground">{formatDate(l.createdAt)}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

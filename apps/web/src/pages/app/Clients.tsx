import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Input } from '@minza/ui/primitives/Input';
import { Badge, DataTable, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, formatDate, useApi } from '../../lib/use-api';

interface Client {
  id: string;
  clientId: string;
  companyName?: string | null;
  status: string;
  isDemo: number | boolean;
  createdAt?: string;
}

export function Clients() {
  const { data, loading, error } = useApi<unknown>(() => api.clients.list({ limit: 100 }));
  const [query, setQuery] = useState('');
  const clients = asArray<Client>(data);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return clients;
    return clients.filter((c) =>
      [c.companyName, c.clientId, c.status].filter(Boolean).some((v) => String(v).toLowerCase().includes(q))
    );
  }, [clients, query]);

  return (
    <div>
      <PageHeader
        title="Clients"
        description={`${clients.length} client records`}
        actions={<Input placeholder="Search clients…" value={query} onChange={(e) => setQuery(e.target.value)} className="w-56" />}
      />

      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading clients…</p>
      ) : filtered.length === 0 ? (
        <EmptyState title="No clients found" description="Try a different search, or create a client once write access is enabled." />
      ) : (
        <DataTable columns={['Company', 'Client ID', 'Status', 'Type', 'Created']}>
          {filtered.map((c) => (
            <tr key={c.id} className="hover:bg-muted/40">
              <td className="px-3 py-2 font-medium">
                <Link className="hover:underline" to={`/app/clients/${c.id}`}>{c.companyName || 'Unnamed client'}</Link>
              </td>
              <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{c.clientId}</td>
              <td className="px-3 py-2"><Badge tone={c.status === 'active' ? 'success' : 'warning'}>{c.status}</Badge></td>
              <td className="px-3 py-2">{c.isDemo ? <Badge tone="info">demo</Badge> : <Badge>live</Badge>}</td>
              <td className="px-3 py-2 text-muted-foreground">{formatDate(c.createdAt)}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

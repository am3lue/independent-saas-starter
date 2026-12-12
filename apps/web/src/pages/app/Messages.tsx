import { Link } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Badge, DataTable, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, formatDate, useApi } from '../../lib/use-api';

interface Conversation {
  id: string;
  subject?: string | null;
  type?: string;
  status?: string;
  updatedAt?: string;
}

export function Messages() {
  const { data, loading, error } = useApi<unknown>(() => api.conversations.list({ limit: 50 }));
  const conversations = asArray<Conversation>(data);

  return (
    <div>
      <PageHeader title="Messages" description="Conversations with clients and team members" />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading conversations…</p>
      ) : conversations.length === 0 ? (
        <EmptyState title="No conversations" description="Messages you start or receive will appear here." />
      ) : (
        <DataTable columns={['Subject', 'Type', 'Status', 'Updated']}>
          {conversations.map((c) => (
            <tr key={c.id} className="hover:bg-muted/40">
              <td className="px-3 py-2 font-medium">
                <Link className="hover:underline" to={`/app/messages/${c.id}`}>{c.subject || 'Untitled conversation'}</Link>
              </td>
              <td className="px-3 py-2 capitalize">{c.type || 'direct'}</td>
              <td className="px-3 py-2"><Badge>{c.status || 'open'}</Badge></td>
              <td className="px-3 py-2 text-muted-foreground">{formatDate(c.updatedAt)}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

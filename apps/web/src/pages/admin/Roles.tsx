import { api } from '@minza/api-client';
import { DataTable, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, useApi } from '../../lib/use-api';

interface Role {
  id: string;
  name: string;
  displayName: string;
  description?: string | null;
}

export function AdminRoles() {
  const { data, loading, error } = useApi<unknown>(() => api.roles.list());
  const roles = asArray<Role>(data);

  return (
    <div>
      <PageHeader title="Roles" description="Role definitions and their purpose" />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading roles…</p>
      ) : roles.length === 0 ? (
        <EmptyState title="No roles found" description="Role definitions are seeded during setup." />
      ) : (
        <DataTable columns={['Name', 'Display name', 'Description']}>
          {roles.map((r) => (
            <tr key={r.id} className="hover:bg-muted/40">
              <td className="px-3 py-2 font-mono text-xs">{r.name}</td>
              <td className="px-3 py-2 font-medium">{r.displayName}</td>
              <td className="px-3 py-2 text-muted-foreground">{r.description || '—'}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Input } from '@minza/ui/primitives/Input';
import { Badge, DataTable, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, formatDate, useApi } from '../../lib/use-api';

interface UserRow {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  status: string;
  createdAt?: string;
}

export function AdminUsers() {
  const [search, setSearch] = useState('');
  const { data, loading, error } = useApi<unknown>(() => api.users.list({ limit: 100, search: search || undefined }), [search]);
  const users = asArray<UserRow>(data);

  return (
    <div>
      <PageHeader
        title="Users"
        description={`${users.length} accounts`}
        actions={<Input placeholder="Search users…" value={search} onChange={(e) => setSearch(e.target.value)} className="w-56" />}
      />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading users…</p>
      ) : users.length === 0 ? (
        <EmptyState title="No users found" description="No accounts match this search." />
      ) : (
        <DataTable columns={['Name', 'Email', 'Status', 'Created']}>
          {users.map((u) => (
            <tr key={u.id} className="hover:bg-muted/40">
              <td className="px-3 py-2 font-medium">
                <Link className="hover:underline" to={`/admin/users/${u.id}`}>
                  {`${u.firstName ?? ''} ${u.lastName ?? ''}`.trim() || 'Unnamed'}
                </Link>
              </td>
              <td className="px-3 py-2">{u.email}</td>
              <td className="px-3 py-2"><Badge tone={u.status === 'active' ? 'success' : 'warning'}>{u.status}</Badge></td>
              <td className="px-3 py-2 text-muted-foreground">{formatDate(u.createdAt)}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

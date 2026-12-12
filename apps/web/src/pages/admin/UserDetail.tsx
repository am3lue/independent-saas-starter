import { useParams } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Badge, BackLink, Card, DetailRow, ErrorNote, PageHeader } from '../../components/Page';
import { formatDate, useApi } from '../../lib/use-api';

interface UserDetailRow {
  id: string;
  email: string;
  firstName?: string;
  lastName?: string;
  status: string;
  emailVerified?: number | boolean;
  createdAt?: string;
  lastLoginAt?: string;
}

export function AdminUserDetail() {
  const { id } = useParams();
  const { data, loading, error } = useApi<UserDetailRow>(() => api.users.get(id!), [id]);

  return (
    <div className="max-w-3xl">
      <BackLink to="/admin/users">Users</BackLink>
      <div className="mt-3">
        <PageHeader title={data ? `${data.firstName ?? ''} ${data.lastName ?? ''}`.trim() || data.email : 'User detail'} />
      </div>
      {error && <ErrorNote message={error} />}
      {loading && <p className="text-sm text-muted-foreground">Loading user…</p>}
      {data && (
        <Card>
          <dl>
            <DetailRow label="Email">{data.email}</DetailRow>
            <DetailRow label="Status"><Badge tone={data.status === 'active' ? 'success' : 'warning'}>{data.status}</Badge></DetailRow>
            <DetailRow label="Email verified">{data.emailVerified ? 'Yes' : 'No'}</DetailRow>
            <DetailRow label="Created">{formatDate(data.createdAt)}</DetailRow>
            <DetailRow label="Last login">{formatDate(data.lastLoginAt)}</DetailRow>
          </dl>
        </Card>
      )}
    </div>
  );
}

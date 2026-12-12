import { useAuth } from '@minza/auth';
import { Card, DetailRow, PageHeader } from '../../components/Page';

export function Profile() {
  const { user, roles, permissions } = useAuth();

  return (
    <div className="max-w-3xl">
      <PageHeader title="Profile" description="Your account information" />
      <Card>
        <dl>
          <DetailRow label="Name">{user ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() || '—' : '—'}</DetailRow>
          <DetailRow label="Email">{user?.email ?? '—'}</DetailRow>
          <DetailRow label="Roles">{roles.join(', ') || '—'}</DetailRow>
          <DetailRow label="Permissions">{permissions.length ? `${permissions.length} granted` : '—'}</DetailRow>
        </dl>
      </Card>
    </div>
  );
}

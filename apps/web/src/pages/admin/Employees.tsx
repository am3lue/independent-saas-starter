import { Link } from 'react-router-dom';
import { Badge, DataTable, ComingSoon, PageHeader } from '../../components/Page';

export function AdminEmployees() {
  return (
    <div>
      <PageHeader title="Employees" description="Internal staff and assignments" />
      <ComingSoon feature="Employees" />
      <div className="mt-4 text-sm text-muted-foreground">
        Seeded staff records are available in the database. Detail pages support direct links like{' '}
        <Link className="text-primary underline" to="/admin/employees/emp-001">/admin/employees/emp-001</Link>.
      </div>
      <div className="mt-6">
        <DataTable columns={['Field', 'Source']}>
          <tr><td className="px-3 py-2">Staff directory</td><td className="px-3 py-2"><Badge tone="warning">pending API</Badge></td></tr>
          <tr><td className="px-3 py-2">Role assignments</td><td className="px-3 py-2"><Badge tone="success">available</Badge></td></tr>
        </DataTable>
      </div>
    </div>
  );
}

import { useParams } from 'react-router-dom';
import { BackLink, Card, DetailRow, PageHeader } from '../../components/Page';

export function AdminEmployeeDetail() {
  const { id } = useParams();

  return (
    <div className="max-w-3xl">
      <BackLink to="/admin/employees">Employees</BackLink>
      <div className="mt-3">
        <PageHeader title="Employee detail" description={id} />
      </div>
      <Card>
        <dl>
          <DetailRow label="Employee ID"><span className="font-mono text-xs">{id}</span></DetailRow>
          <DetailRow label="Directory">Not yet connected to the API.</DetailRow>
        </dl>
      </Card>
    </div>
  );
}

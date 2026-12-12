import { useAuth } from '@minza/auth';
import { useNavigate } from 'react-router-dom';
import { Container, Card, Typography, Table, TableBody, TableRow, TableCell, Button } from '@minza/ui/primitives';
import { Toaster } from '@minza/ui/primitives/Toast';

export function Clients() {
  const { user, isLoading } = useAuth();
  const navigate = useNavigate();

  if (isLoading) return null;

  const clients = [
    { id: '1', name: 'Acme Corp', email: 'contact@acme.com', status: 'Active' },
    { id: '2', name: 'Tech Solutions', email: 'billing@techsol.com', status: 'Active' },
    { id: '3', name: 'Design Agency', email: 'hello@designagency.com', status: 'Pending' },
  ];

  return (
    <Container py="6">
      <Card py="6" mb="4">
        <Typography h2>Clients</Typography>
        <Table>
          <TableBody>
            {clients.map((client) => (
              <TableRow key={client.id}>
                <TableCell>
                  <Typography heading={3}>{client.name}</Typography>
                </TableCell>
                <TableCell>{client.email}</TableCell>
                <TableCell>
                  <span className="badge bg-success">{client.status}</span>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Card>
      
      <Button onClick={() => navigate('/app/clients/create')} mt="4" className="primary">
        New Client
      </Button>
    </Container>
  );
}
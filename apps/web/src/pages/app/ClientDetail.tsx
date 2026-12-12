import { useAuth } from '@minza/auth';
import { useParams } from 'react-router-dom';
import { Container, Card, Typography, Button } from '@minza/ui/primitives';

export function ClientDetail() {
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();

  if (isLoading) return null;

  return (
    <Container py="6">
      <Card py="4">
        <Typography h2>Client Detail</Typography>
        <p className="text-muted-foreground">
          Client ID: {id || 'N/A'}
        </p>
        <p className="text-muted-foreground">
          User: {user?.email || 'N/A'}
        </p>
      </Card>
      
      <Button onClick={() => navigate('/app/clients')} mt="2">
        Back to Clients
      </Button>
    </Container>
  );
}
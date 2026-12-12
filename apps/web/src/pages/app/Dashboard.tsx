import { useAuth } from '@minza/auth';
import { useNavigate } from 'react-router-dom';
import { Container, Card, Typography, Button } from '@minza/ui/primitives';
import { Toaster } from '@minza/ui/primitives/Toast';

export function Dashboard() {
  const { user, isLoading, roles, permissions } = useAuth();
  const navigate = useNavigate();

  if (isLoading) return null;

  return (
    <Container maxW="2xl" mx="auto" py="8">
      <Card py="6" mb="4">
        <Typography h2>Dashboard</Typography>
        <p className="text-muted-foreground">
          Welcome, {user?.firstName || 'User'}!
        </p>
        <p className="text-muted-foreground">
          Role: {roles?.[0] || 'N/A'}
        </p>
      </Card>
      
      <Button
        onClick={() => navigate('/app/clients')}
        className="mt-4"
      >
        Manage Clients
      </Button>
    </Container>
  );
}
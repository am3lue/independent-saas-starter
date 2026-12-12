import { useAuth } from '@minza/auth';
import { useNavigate } from 'react-router-dom';
import { Container, Card, Typography, Button } from '@minza/ui/primitives';

export function Products() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const products = [
    { id: '1', name: 'Cybersecurity Course', price: '$299', category: 'Education' },
    { id: '2', name: 'Security Awareness Kit', price: '$199', category: 'Training' },
    { id: '3', name: 'Risk Assessment Tool', price: '$499', category: 'Tools' },
  ];

  return (
    <Container py="6">
      <Card py="6" mb="4">
        <Typography h2>Products</Typography>
        {products.map((product) => (
          <Card key={product.id} className="mt-3">
            <Typography heading={3}>{product.name}</Typography>
            <p className="text-muted-foreground">${product.price}</p>
            <p className="text-muted-foreground">Category: {product.category}</p>
          </Card>
        ))}
      </Card>
      
      <Button onClick={() => navigate('/app/products/create')} mt="4" className="primary">
        Add Product
      </Button>
    </Container>
  );
}
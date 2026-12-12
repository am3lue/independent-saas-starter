import { useNavigate } from 'react-router-dom';
import { Button } from '@minza/ui/primitives/Button';
import { Card, EmptyState, PageHeader } from '../../components/Page';

export function Cart() {
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl">
      <PageHeader title="Cart" description="Items you plan to purchase" />
      <Card>
        <EmptyState
          title="Your cart is empty"
          description="Browse the catalog and add a product to start an order."
          action={<Button onClick={() => navigate('/app/products')}>Browse products</Button>}
        />
      </Card>
    </div>
  );
}

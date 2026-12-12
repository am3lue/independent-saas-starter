import { useNavigate } from 'react-router-dom';
import { Button } from '@minza/ui/primitives/Button';
import { Card, EmptyState, PageHeader } from '../../components/Page';

export function Checkout() {
  const navigate = useNavigate();

  return (
    <div className="max-w-3xl">
      <PageHeader title="Checkout" description="Confirm and pay for your order" />
      <Card>
        <EmptyState
          title="Nothing to check out"
          description="Add items to your cart before proceeding to checkout."
          action={<Button onClick={() => navigate('/app/products')}>Browse products</Button>}
        />
      </Card>
    </div>
  );
}

import { useParams } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Badge, BackLink, Card, DetailRow, ErrorNote, PageHeader } from '../../components/Page';
import { formatDate, formatMoney, useApi } from '../../lib/use-api';

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  subtotalCents: number;
  taxCents: number;
  shippingCents: number;
  discountCents: number;
  totalCents: number;
  currency?: string;
  notes?: string | null;
  createdAt?: string;
}

export function OrderDetail() {
  const { id } = useParams();
  const { data, loading, error } = useApi<Order>(() => api.orders.get(id!), [id]);

  return (
    <div className="max-w-3xl">
      <BackLink to="/app/orders">Orders</BackLink>
      <div className="mt-3">
        <PageHeader title={data?.orderNumber || 'Order detail'} description={data ? `Status: ${data.status.replace(/_/g, ' ')}` : undefined} />
      </div>

      {error && <ErrorNote message={error} />}
      {loading && <p className="text-sm text-muted-foreground">Loading order…</p>}

      {data && (
        <Card>
          <dl>
            <DetailRow label="Status"><Badge>{data.status.replace(/_/g, ' ')}</Badge></DetailRow>
            <DetailRow label="Subtotal">{formatMoney(data.subtotalCents)}</DetailRow>
            <DetailRow label="Tax">{formatMoney(data.taxCents)}</DetailRow>
            <DetailRow label="Shipping">{formatMoney(data.shippingCents)}</DetailRow>
            <DetailRow label="Discount">−{formatMoney(data.discountCents)}</DetailRow>
            <DetailRow label="Total"><span className="font-semibold">{formatMoney(data.totalCents)}</span></DetailRow>
            <DetailRow label="Notes">{data.notes || '—'}</DetailRow>
            <DetailRow label="Created">{formatDate(data.createdAt)}</DetailRow>
          </dl>
        </Card>
      )}
    </div>
  );
}

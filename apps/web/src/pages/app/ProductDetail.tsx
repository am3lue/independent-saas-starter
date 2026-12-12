import { useNavigate, useParams } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Button } from '@minza/ui/primitives/Button';
import { Badge, BackLink, Card, DetailRow, ErrorNote, PageHeader } from '../../components/Page';
import { formatMoney, useApi } from '../../lib/use-api';

interface Product {
  id: string;
  sku: string;
  name: string;
  description?: string | null;
  type: string;
  status: string;
  priceCents: number;
  compareAtPriceCents?: number | null;
  inventoryQuantity?: number;
  lowStockThreshold?: number;
  currency?: string;
}

export function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useApi<Product>(() => api.products.get(id!), [id]);

  return (
    <div className="max-w-3xl">
      <BackLink to="/app/products">Products</BackLink>
      <div className="mt-3">
        <PageHeader
          title={data?.name || 'Product detail'}
          description={data?.sku}
          actions={<Button onClick={() => navigate('/app/cart')}>Add to cart</Button>}
        />
      </div>

      {error && <ErrorNote message={error} />}
      {loading && <p className="text-sm text-muted-foreground">Loading product…</p>}

      {data && (
        <Card>
          {data.description && <p className="mb-4 text-sm text-muted-foreground">{data.description}</p>}
          <dl>
            <DetailRow label="Price">{formatMoney(data.priceCents)}</DetailRow>
            {data.compareAtPriceCents ? <DetailRow label="Compare at">{formatMoney(data.compareAtPriceCents)}</DetailRow> : null}
            <DetailRow label="Status"><Badge tone={data.status === 'active' ? 'success' : 'warning'}>{data.status}</Badge></DetailRow>
            <DetailRow label="Type"><span className="capitalize">{data.type}</span></DetailRow>
            <DetailRow label="In stock">{data.inventoryQuantity ?? 0}{data.lowStockThreshold != null ? ` (low at ${data.lowStockThreshold})` : ''}</DetailRow>
            <DetailRow label="SKU"><span className="font-mono text-xs">{data.sku}</span></DetailRow>
            <DetailRow label="Currency">{data.currency || 'USD'}</DetailRow>
          </dl>
        </Card>
      )}
    </div>
  );
}

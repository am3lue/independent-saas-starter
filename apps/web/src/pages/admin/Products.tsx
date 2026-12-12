import { api } from '@minza/api-client';
import { Badge, DataTable, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, formatMoney, useApi } from '../../lib/use-api';

interface Product {
  id: string;
  sku: string;
  name: string;
  type: string;
  status: string;
  priceCents: number;
  inventoryQuantity?: number;
}

export function AdminProducts() {
  const { data, loading, error } = useApi<unknown>(() => api.products.list({ limit: 100 }));
  const products = asArray<Product>(data);

  return (
    <div>
      <PageHeader title="Product catalog" description={`${products.length} items`} />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading products…</p>
      ) : products.length === 0 ? (
        <EmptyState title="No products" description="Add products to populate the catalog." />
      ) : (
        <DataTable columns={['SKU', 'Name', 'Type', 'Price', 'Stock', 'Status']}>
          {products.map((p) => (
            <tr key={p.id} className="hover:bg-muted/40">
              <td className="px-3 py-2 font-mono text-xs">{p.sku}</td>
              <td className="px-3 py-2 font-medium">{p.name}</td>
              <td className="px-3 py-2 capitalize">{p.type}</td>
              <td className="px-3 py-2 tabular-nums">{formatMoney(p.priceCents)}</td>
              <td className="px-3 py-2 tabular-nums">{p.inventoryQuantity ?? 0}</td>
              <td className="px-3 py-2"><Badge tone={p.status === 'active' ? 'success' : 'warning'}>{p.status}</Badge></td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

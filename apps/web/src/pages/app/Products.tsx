import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Input } from '@minza/ui/primitives/Input';
import { Button } from '@minza/ui/primitives/Button';
import { Badge, Card, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, formatMoney, useApi } from '../../lib/use-api';

interface Product {
  id: string;
  sku: string;
  name: string;
  type: string;
  status: string;
  priceCents: number;
  inventoryQuantity?: number;
  shortDescription?: string | null;
}

export function Products() {
  const { data, loading, error } = useApi<unknown>(() => api.products.list({ limit: 100 }));
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const products = asArray<Product>(data);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter((p) => [p.name, p.sku, p.type].filter(Boolean).some((v) => String(v).toLowerCase().includes(q)));
  }, [products, query]);

  return (
    <div>
      <PageHeader
        title="Products"
        description={`${products.length} products and services`}
        actions={<Input placeholder="Search products…" value={query} onChange={(e) => setQuery(e.target.value)} className="w-56" />}
      />

      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading products…</p>
      ) : filtered.length === 0 ? (
        <EmptyState title="No products found" description="Your catalog is empty or the search matched nothing." />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((p) => (
            <Card key={p.id} title={p.name} description={p.shortDescription || p.sku}>
              <div className="flex items-center justify-between">
                <span className="text-lg font-semibold">{formatMoney(p.priceCents)}</span>
                <Badge tone={p.status === 'active' ? 'success' : 'warning'}>{p.status}</Badge>
              </div>
              <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                <span className="capitalize">{p.type}</span>
                <span>{p.inventoryQuantity ?? 0} in stock</span>
              </div>
              <Button className="mt-4 w-full" variant="outline" onClick={() => navigate(`/app/products/${p.id}`)}>
                View product
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

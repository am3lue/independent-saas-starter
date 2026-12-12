import { api } from '@minza/api-client';
import { DataTable, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, useApi } from '../../lib/use-api';

interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
}

export function AdminCategories() {
  const { data, loading, error } = useApi<unknown>(() => api.categories.list());
  const categories = asArray<Category>(data);

  return (
    <div>
      <PageHeader title="Categories" description="Organize the catalog" />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading categories…</p>
      ) : categories.length === 0 ? (
        <EmptyState title="No categories" description="Categories will appear here once created." />
      ) : (
        <DataTable columns={['Name', 'Slug', 'Description']}>
          {categories.map((c) => (
            <tr key={c.id} className="hover:bg-muted/40">
              <td className="px-3 py-2 font-medium">{c.name}</td>
              <td className="px-3 py-2 font-mono text-xs text-muted-foreground">{c.slug}</td>
              <td className="px-3 py-2 text-muted-foreground">{c.description || '—'}</td>
            </tr>
          ))}
        </DataTable>
      )}
    </div>
  );
}

import { useNavigate } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Button } from '@minza/ui/primitives/Button';
import { Badge, Card, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, useApi } from '../../lib/use-api';

interface Module {
  id: string;
  title: string;
  description?: string | null;
  shortDescription?: string | null;
  category?: string | null;
  difficulty?: string | null;
  estimatedHours?: number | null;
}

export function Learning() {
  const { data, loading, error } = useApi<unknown>(() => api.learning.getModules({ published: true }));
  const modules = asArray<Module>(data);
  const navigate = useNavigate();

  return (
    <div>
      <PageHeader title="Learning" description="Cybersecurity modules, lessons and quizzes" />
      {error && <div className="mb-4"><ErrorNote message={error} /></div>}
      {loading ? (
        <p className="text-sm text-muted-foreground">Loading modules…</p>
      ) : modules.length === 0 ? (
        <EmptyState title="No modules published" description="Published learning modules will appear here." />
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {modules.map((m) => (
            <Card key={m.id} title={m.title} description={m.shortDescription || m.description || undefined}>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                {m.category && <Badge tone="info">{m.category}</Badge>}
                {m.difficulty && <Badge tone="warning">{m.difficulty}</Badge>}
                {m.estimatedHours != null && <span className="text-muted-foreground">{m.estimatedHours}h</span>}
              </div>
              <Button className="mt-4 w-full" variant="outline" onClick={() => navigate(`/app/learning/modules/${m.id}`)}>
                Open module
              </Button>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

import { useNavigate, useParams } from 'react-router-dom';
import { api } from '@minza/api-client';
import { Button } from '@minza/ui/primitives/Button';
import { BackLink, Badge, Card, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, useApi } from '../../lib/use-api';

interface Module {
  id: string;
  title: string;
  description?: string | null;
  category?: string | null;
  difficulty?: string | null;
  estimatedHours?: number | null;
}

interface Lesson {
  id: string;
  title: string;
  description?: string | null;
  estimatedMinutes?: number | null;
}

export function ModuleOverview() {
  const { id } = useParams();
  const navigate = useNavigate();
  const moduleState = useApi<Module>(() => api.learning.getModule(id!), [id]);
  const lessonsState = useApi<unknown>(() => api.learning.getLessons(id!), [id]);
  const lessons = asArray<Lesson>(lessonsState.data);

  return (
    <div className="max-w-3xl">
      <BackLink to="/app/learning">Learning</BackLink>
      <div className="mt-3">
        <PageHeader
          title={moduleState.data?.title || 'Module'}
          description={moduleState.data?.description || undefined}
          actions={
            <div className="flex gap-2">
              {moduleState.data?.difficulty && <Badge tone="warning">{moduleState.data.difficulty}</Badge>}
              {moduleState.data?.category && <Badge tone="info">{moduleState.data.category}</Badge>}
            </div>
          }
        />
      </div>

      {moduleState.error && <ErrorNote message={moduleState.error} />}
      {lessonsState.error && <ErrorNote message={lessonsState.error} />}

      <Card title="Lessons" description={`${lessons.length} lessons`}>
        {lessonsState.loading ? (
          <p className="text-sm text-muted-foreground">Loading lessons…</p>
        ) : lessons.length === 0 ? (
          <EmptyState title="No lessons yet" description="This module has no published lessons." />
        ) : (
          <ol className="divide-y divide-border">
            {lessons.map((lesson, index) => (
              <li key={lesson.id} className="flex items-center justify-between gap-3 py-3">
                <div>
                  <p className="text-sm font-medium text-foreground">{index + 1}. {lesson.title}</p>
                  {lesson.description && <p className="text-xs text-muted-foreground">{lesson.description}</p>}
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate(`/app/learning/modules/${id}/lessons/${lesson.id}`)}
                >
                  {lesson.estimatedMinutes ? `${lesson.estimatedMinutes} min` : 'Open'}
                </Button>
              </li>
            ))}
          </ol>
        )}
      </Card>
    </div>
  );
}

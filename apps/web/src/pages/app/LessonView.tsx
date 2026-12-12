import { useParams } from 'react-router-dom';
import { api } from '@minza/api-client';
import { BackLink, Card, ErrorNote, PageHeader } from '../../components/Page';
import { useApi } from '../../lib/use-api';

interface Lesson {
  id: string;
  title: string;
  description?: string | null;
  content?: string | null;
  contentType?: string;
  estimatedMinutes?: number | null;
}

export function LessonView() {
  const { id: moduleId, lessonId } = useParams();
  const { data, loading, error } = useApi<Lesson>(() => api.learning.getLesson(lessonId!), [lessonId]);

  return (
    <div className="max-w-3xl">
      <BackLink to={`/app/learning/modules/${moduleId}`}>Module</BackLink>
      <div className="mt-3">
        <PageHeader
          title={data?.title || 'Lesson'}
          description={data?.estimatedMinutes ? `${data.estimatedMinutes} minute read` : undefined}
        />
      </div>

      {error && <ErrorNote message={error} />}
      {loading && <p className="text-sm text-muted-foreground">Loading lesson…</p>}

      {data && (
        <Card>
          {data.description && <p className="mb-4 text-sm text-muted-foreground">{data.description}</p>}
          {data.content ? (
            <div className="whitespace-pre-wrap text-sm leading-6 text-foreground">{data.content}</div>
          ) : (
            <p className="text-sm text-muted-foreground">This lesson has no content yet.</p>
          )}
        </Card>
      )}
    </div>
  );
}

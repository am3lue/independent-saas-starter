import { useParams } from 'react-router-dom';
import { api } from '@minza/api-client';
import { BackLink, Card, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, useApi } from '../../lib/use-api';

interface Question {
  id: string;
  question: string;
  options?: string[] | string;
}

interface Quiz {
  id: string;
  title: string;
  description?: string | null;
  passingScore?: number;
  questions?: Question[];
}

export function QuizAttempt() {
  const { id } = useParams();
  const { data, loading, error } = useApi<Quiz>(() => api.learning.getQuiz(id!), [id]);
  const questions = asArray<Question>(data?.questions);

  return (
    <div className="max-w-3xl">
      <BackLink to="/app/learning">Learning</BackLink>
      <div className="mt-3">
        <PageHeader
          title={data?.title || 'Quiz'}
          description={data ? `Passing score: ${data.passingScore ?? 70}%` : undefined}
        />
      </div>

      {error && <ErrorNote message={error} />}
      {loading && <p className="text-sm text-muted-foreground">Loading quiz…</p>}

      {!loading && !error && questions.length === 0 && (
        <Card><EmptyState title="No questions available" description="This quiz has no questions yet." /></Card>
      )}

      <div className="space-y-3">
        {questions.map((q, index) => (
          <Card key={q.id}>
            <p className="text-sm font-medium text-foreground">{index + 1}. {q.question}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

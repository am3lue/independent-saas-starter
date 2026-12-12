import { useParams } from 'react-router-dom';
import { api } from '@minza/api-client';
import { BackLink, Card, EmptyState, ErrorNote, PageHeader } from '../../components/Page';
import { asArray, formatDate, useApi } from '../../lib/use-api';

interface Message {
  id: string;
  content: string;
  createdAt?: string;
  senderId?: string;
}

export function Conversation() {
  const { conversationId } = useParams();
  const { data, loading, error } = useApi<unknown>(() => api.conversations.getMessages(conversationId!, { limit: 100 }), [conversationId]);
  const messages = asArray<Message>(data);

  return (
    <div className="max-w-3xl">
      <BackLink to="/app/messages">Messages</BackLink>
      <div className="mt-3">
        <PageHeader title="Conversation" description={conversationId} />
      </div>

      {error && <ErrorNote message={error} />}
      {loading && <p className="text-sm text-muted-foreground">Loading messages…</p>}

      {!loading && messages.length === 0 && !error && (
        <Card><EmptyState title="No messages yet" description="This conversation has no messages." /></Card>
      )}

      <div className="space-y-3">
        {messages.map((m) => (
          <Card key={m.id}>
            <p className="whitespace-pre-wrap text-sm text-foreground">{m.content}</p>
            <p className="mt-2 text-xs text-muted-foreground">{formatDate(m.createdAt)}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}

import { Component, ErrorInfo, ReactNode } from 'react';
import { Button } from '@minza/ui/primitives/Button';
import { Card } from './Page';

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false, error: null };
  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('Uncaught error:', error, errorInfo);
    // In production, send to error tracking service
    // e.g., Sentry.captureException(error, { extra: errorInfo });
  }

  public render() {
    if (this.state.hasError) {
      if (this.props.fallback) {
        return this.props.fallback;
      }

      return (
        <div className="min-h-screen flex items-center justify-center bg-background p-4">
          <Card className="w-full max-w-md text-center">
            <div className="mx-auto mb-4 inline-flex h-16 w-16 items-center justify-center rounded-full bg-destructive/10 text-destructive">
              <svg className="h-8 w-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="8" x2="12" y2="12" />
                <line x1="12" y1="16" x2="12.01" y2="16" />
              </svg>
            </div>
            <h1 className="text-xl font-bold text-foreground">Something went wrong</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              We encountered an unexpected error. Please try refreshing the page.
            </p>
            {this.state.error && (
              <details className="mt-4 text-left">
                <summary className="text-xs font-medium text-muted-foreground cursor-pointer">
                  Error details
                </summary>
                <pre className="mt-2 p-3 text-xs text-destructive bg-destructive/10 rounded overflow-x-auto">
                  {this.state.error.message}
                </pre>
              </details>
            )}
            <div className="mt-6 flex gap-3 justify-center">
              <Button onClick={() => window.location.reload()}>Refresh page</Button>
              <Button variant="outline" onClick={() => window.location.href = '/'}>Go home</Button>
            </div>
          </Card>
        </div>
      );
    }

    return this.props.children;
  }
}
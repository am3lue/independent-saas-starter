import { Loader2 } from 'lucide-react';
import { cn } from '@minza/shared';

export interface LoadingStateProps {
  /** Fill the viewport and center the spinner. */
  fullScreen?: boolean;
  /** Optional message shown beneath the spinner. */
  message?: string;
  className?: string;
}

export function LoadingState({ fullScreen = false, message, className }: LoadingStateProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        'flex flex-col items-center justify-center gap-3',
        fullScreen ? 'min-h-screen w-full bg-background' : 'py-12 w-full',
        className
      )}
    >
      <Loader2 className="h-8 w-8 animate-spin text-primary" aria-hidden="true" />
      <span className="text-sm text-muted-foreground">{message ?? 'Loading…'}</span>
      <span className="sr-only">Loading</span>
    </div>
  );
}

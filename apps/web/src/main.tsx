import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';
import { Toaster } from '@minza/ui/primitives/Toast';
import { ThemeProvider } from '@minza/ui/theme/ThemeProvider';
import { ErrorBoundary } from './components/ErrorBoundary';
import { MotionProvider } from './components/MotionProvider';
import App from './App';
import './styles.css';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 1000 * 60 * 5, // 5 minutes
      gcTime: 1000 * 60 * 60 * 24, // 24 hours
      retry: (failureCount, error) => {
        if (error instanceof Response && error.status === 401) return false;
        return failureCount < 3;
      },
      refetchOnWindowFocus: false,
    },
  },
});

// Motion layer bootstrap lives in index.html so it runs before first paint.

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <QueryClientProvider client={queryClient}>
      <BrowserRouter>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          {/* Skip to content link - MUST be first focusable element */}
          <a href="#main-content" className="skip-link">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M10 19h4" />
              <path d="M12 19v-5.5" />
              <path d="M12 5l7 7-7 7" />
            </svg>
            Skip to main content
          </a>
          <MotionProvider>
            <ErrorBoundary>
              <App />
            </ErrorBoundary>
            <Toaster position="bottom-right" />
          </MotionProvider>
        </ThemeProvider>
      </BrowserRouter>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  </React.StrictMode>
);
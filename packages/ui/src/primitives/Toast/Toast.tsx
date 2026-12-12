'use client';

import * as ToastPrimitives from '@radix-ui/react-toast';
import { X, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@minza/shared';
import React from 'react';

const ToastProvider = ToastPrimitives.Provider;

const ToastViewport = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Viewport>) => (
  <ToastPrimitives.Viewport
    className={cn(
      'fixed top-0 z-[1700] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]',
      className
    )}
    {...props}
  />
);

const toastVariants = cva(
  'group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg ' +
  'transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] ' +
  'data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none ' +
  'data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out ' +
  'data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full',
  {
    variants: {
      variant: {
        default: 'border-border bg-background text-foreground',
        destructive: 'destructive group border-destructive bg-destructive text-destructive-foreground',
        success: 'border-success bg-success/10 text-success-foreground dark:bg-success/20',
        warning: 'border-warning bg-warning/10 text-warning-foreground dark:bg-warning/20',
      },
    },
    defaultVariants: {
      variant: 'default',
    },
  }
);

const Toast = ({ className, variant, ...props }: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Root> & VariantProps<typeof toastVariants>) => (
  <ToastPrimitives.Root className={cn(toastVariants({ variant }), className)} {...props} />
);

const ToastAction = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Action>) => (
  <ToastPrimitives.Action className={cn('inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group-[.destructive]:border-muted/40 group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground group-[.destructive]:focus-visible:ring-destructive', className)} {...props} />
);

const ToastClose = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Close>) => (
  <ToastPrimitives.Close className={cn('absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 group-hover:opacity-100 group-[.destructive]:text-red-300 group-[.destructive]:hover:text-red-50 group-[.destructive]:focus-visible:ring-red-400 group-[.destructive]:focus-visible:ring-offset-red-600', className)} toast-close="">{props.children}</ToastPrimitives.Close>
);

const ToastTitle = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Title>) => (
  <ToastPrimitives.Title className={cn('text-sm font-semibold', className)} {...props} />
);

const ToastDescription = ({ className, ...props }: React.ComponentPropsWithoutRef<typeof ToastPrimitives.Description>) => (
  <ToastPrimitives.Description className={cn('text-sm opacity-90', className)} {...props} />
);

type ToastProps = React.ComponentPropsWithoutRef<typeof Toast>;

type ToastActionElement = React.ReactElement<typeof ToastAction>;

const icons = {
  default: Info,
  destructive: AlertCircle,
  success: CheckCircle,
  warning: AlertCircle,
};

export function Toaster({
  position = 'bottom-right',
  ...props
}: {
  position?: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right' | 'top-center' | 'bottom-center';
} & React.ComponentPropsWithoutRef<typeof ToastViewport>) {
  return (
    <ToastProvider>
      <ToastViewport
        className={cn(
          {
            'top-0 left-0': position === 'top-left',
            'top-0 right-0': position === 'top-right',
            'bottom-0 left-0': position === 'bottom-left',
            'bottom-0 right-0': position === 'bottom-right',
            'top-0 left-1/2 -translate-x-1/2': position === 'top-center',
            'bottom-0 left-1/2 -translate-x-1/2': position === 'bottom-center',
          },
          'z-[1700]'
        )}
        {...props}
      />
    </ToastProvider>
  );
}

export interface ToastOptions {
  title: string;
  description?: string;
  variant?: 'default' | 'destructive' | 'success' | 'warning';
  action?: ToastActionElement;
  duration?: number;
}

const toastStore = {
  toasts: [] as Array<{ id: string; opts: ToastOptions }>,
  listeners: new Set<() => void>(),
  
  add(opts: ToastOptions) {
    const id = Math.random().toString(36).slice(2);
    this.toasts = [...this.toasts, { id, opts }];
    this.notify();
    return id;
  },
  
  dismiss(id: string) {
    this.toasts = this.toasts.filter(t => t.id !== id);
    this.notify();
  },
  
  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  },
  
  notify() {
    this.listeners.forEach(l => l());
  },
};

function useToast() {
  const [, setTick] = React.useState(0);
  
  React.useEffect(() => {
    return toastStore.subscribe(() => setTick(t => t + 1));
  }, []);
  
  const toast = React.useCallback((opts: ToastOptions) => {
    return toastStore.add(opts);
  }, []);
  
  const dismiss = React.useCallback((id: string) => {
    toastStore.dismiss(id);
  }, []);
  
  return { toast, dismiss, toasts: toastStore.toasts };
}

export { useToast, Toast, ToastAction, ToastClose, ToastTitle, ToastDescription };
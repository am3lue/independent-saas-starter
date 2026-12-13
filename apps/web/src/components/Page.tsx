import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { cn } from '@minza/shared';

/* ==========================================================================
   Page kit — the vocabulary every module screen is built from.
   Surfaces are glass panes so the ambient shell glow reads through them.
   ========================================================================== */

export function PageHeader({
  title,
  description,
  eyebrow,
  actions,
}: {
  title: string;
  description?: string;
  eyebrow?: string;
  actions?: ReactNode;
}) {
  return (
    <div className="mb-7 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 text-[0.6875rem] font-semibold uppercase tracking-[0.12em] text-primary/80">
            {eyebrow}
          </p>
        )}
        <h1 className="text-2xl font-extrabold tracking-tight text-foreground sm:text-[1.75rem]">
          {title}
        </h1>
        {description && (
          <p className="mt-1.5 max-w-2xl text-sm text-muted-foreground">{description}</p>
        )}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}

export function Card({
  title,
  description,
  actions,
  children,
  className,
  bodyClassName,
  hoverable = false,
  elevated = false,
}: {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children?: ReactNode;
  className?: string;
  bodyClassName?: string;
  hoverable?: boolean;
  elevated?: boolean;
}) {
  return (
    <section
      className={cn(
        'glass glass-sheen overflow-hidden',
        hoverable ? 'card--interactive m-lift' : 'm-nolift',
        elevated && 'shadow-lg',
        className,
      )}
    >
      {(title || actions) && (
        <header className="flex flex-col gap-2 border-b border-border/60 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:px-5">
          <div className="min-w-0">
            {title && <h2 className="text-[0.9375rem] font-semibold text-foreground">{title}</h2>}
            {description && <p className="mt-0.5 text-[0.8125rem] text-muted-foreground">{description}</p>}
          </div>
          {actions && <div className="flex flex-none items-center gap-2">{actions}</div>}
        </header>
      )}
      <div className={cn('p-4 sm:p-5', bodyClassName)}>{children}</div>
    </section>
  );
}

const statTones: Record<string, { ring: string; icon: string }> = {
  primary: { ring: 'bg-primary/10 text-primary', icon: 'text-primary' },
  success: { ring: 'bg-success/10 text-success', icon: 'text-success' },
  warning: { ring: 'bg-warning/10 text-warning', icon: 'text-warning' },
  info: { ring: 'bg-info/10 text-info', icon: 'text-info' },
  neutral: { ring: 'bg-muted text-muted-foreground', icon: 'text-muted-foreground' },
};

export function StatCard({
  label,
  value,
  hint,
  icon,
  tone = 'primary',
}: {
  label: string;
  value: ReactNode;
  hint?: string;
  icon?: ReactNode;
  tone?: keyof typeof statTones;
}) {
  const t = statTones[tone] ?? statTones.primary;
  return (
    <div className="glass glass-sheen m-lift relative overflow-hidden p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3">
        <p className="text-[0.8125rem] font-medium text-muted-foreground">{label}</p>
        {icon && (
          <span className={cn('flex h-9 w-9 flex-none items-center justify-center rounded-xl', t.ring)}>
            {icon}
          </span>
        )}
      </div>
      <p className="mt-2.5 text-2xl font-extrabold tracking-tight text-foreground tabular-nums sm:text-[1.9rem]" data-m-count="1200">
        {value}
      </p>
      {hint && <p className="mt-1 text-xs leading-relaxed text-muted-foreground">{hint}</p>}
    </div>
  );
}

const toneClasses: Record<string, string> = {
  default: 'bg-muted text-muted-foreground',
  success: 'bg-success/10 text-success dark:bg-success/20',
  warning: 'bg-warning/10 text-warning dark:bg-warning/20',
  danger: 'bg-destructive/10 text-destructive dark:bg-destructive/20',
  info: 'bg-info/10 text-info dark:bg-info/20',
};

export function Badge({ children, tone = 'default' }: { children: ReactNode; tone?: keyof typeof toneClasses }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.6875rem] font-semibold capitalize leading-none',
        toneClasses[tone],
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current opacity-70" aria-hidden="true" />
      {children}
    </span>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed border-border/80 bg-muted/20 px-6 py-12 text-center">
      {icon && (
        <span className="mb-1 flex h-11 w-11 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
          {icon}
        </span>
      )}
      <p className="text-sm font-semibold text-foreground">{title}</p>
      {description && <p className="max-w-md text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export function ErrorNote({ message }: { message: string }) {
  return (
    <div role="alert" className="rounded-xl border border-destructive/30 bg-destructive/10 px-4 py-3 text-sm text-destructive dark:bg-destructive/20">
      {message}
    </div>
  );
}

export function SuccessNote({ message }: { message: string }) {
  return (
    <div role="status" className="rounded-xl border border-success/30 bg-success/10 px-4 py-3 text-sm text-success dark:bg-success/20">
      {message}
    </div>
  );
}

export function DataTable({
  columns,
  children,
  caption,
}: {
  columns: string[];
  children: ReactNode;
  caption?: string;
}) {
  return (
    <div className="overflow-x-auto rounded-xl">
      <table className="w-full border-collapse text-left text-sm" role="table">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr className="border-b border-border/70">
            {columns.map((c) => (
              <th
                key={c}
                scope="col"
                className="whitespace-nowrap px-3 py-2.5 text-[0.6875rem] font-semibold uppercase tracking-[0.06em] text-muted-foreground first:pl-1 last:pr-1"
              >
                {c}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">{children}</tbody>
      </table>
    </div>
  );
}

export function DetailRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-1 gap-1 border-b border-border/50 py-3 last:border-0 sm:grid-cols-3">
      <dt className="text-[0.8125rem] text-muted-foreground">{label}</dt>
      <dd className="min-w-0 text-sm font-medium text-foreground sm:col-span-2">{children}</dd>
    </div>
  );
}

export function BackLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link
      to={to}
      className="inline-flex items-center gap-1 rounded text-sm font-medium text-primary underline-offset-4 transition-colors hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 link"
    >
      ← {children}
    </Link>
  );
}

export function ComingSoon({ feature }: { feature: string }) {
  return (
    <Card title={feature} description="This screen is scaffolded and ready to connect to the API.">
      <p className="text-sm text-muted-foreground">
        The {feature.toLowerCase()} module is part of the MINZA roadmap. The route, layout and access
        control are in place; the backend endpoints for this area are not yet implemented.
      </p>
    </Card>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('skeleton rounded', className)} aria-hidden="true" />;
}

export function SkeletonCard({ className }: { className?: string }) {
  return (
    <div className={cn('glass p-4 sm:p-5', className)}>
      <div className="space-y-3">
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-1/3" />
      </div>
    </div>
  );
}

export function SkeletonTable({ rows = 5, columns = 4 }: { rows?: number; columns?: number }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-sm">
        <thead>
          <tr className="border-b border-border/70">
            {Array.from({ length: columns }).map((_, i) => (
              <th key={i} scope="col" className="whitespace-nowrap px-3 py-2.5">
                <Skeleton className="h-3.5 w-20" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-border/50">
          {Array.from({ length: rows }).map((_, rowIndex) => (
            <tr key={rowIndex}>
              {Array.from({ length: columns }).map((_, colIndex) => (
                <td key={colIndex} className="px-3 py-3">
                  <Skeleton className="h-4 w-24" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function MotionLink({
  to,
  children,
  className,
  ...props
}: {
  to: string;
  children: ReactNode;
  className?: string;
} & Omit<React.ComponentPropsWithoutRef<'a'>, 'href'>) {
  return (
    <Link to={to} className={cn('link', className)} {...props}>
      {children}
    </Link>
  );
}

export function ZoomImage({
  src,
  alt,
  className,
  ...props
}: {
  src: string;
  alt: string;
  className?: string;
} & Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'>) {
  return (
    <div className={cn('m-zoom', className)} {...props}>
      <img src={src} alt={alt} className="frame__img" {...props} />
    </div>
  );
}

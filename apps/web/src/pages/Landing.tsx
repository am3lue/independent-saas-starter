import { Link } from 'react-router-dom';
import { Button } from '@minza/ui/primitives/Button';

const features = [
  { title: 'Security training', body: '13 hands-on modules, 65 lessons and quizzes that turn theory into practice.' },
  { title: 'Business operations', body: 'Clients, products, orders, invoices and API keys in one connected workspace.' },
  { title: 'Everywhere you work', body: 'One React codebase for web and a shared API for Android and Windows clients.' },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-background">
      <header className="mx-auto flex max-w-6xl items-center justify-between px-6 py-5">
        <span className="text-lg font-bold tracking-tight text-foreground">MINZA</span>
        <nav className="flex items-center gap-2">
          <Link to="/login"><Button variant="ghost">Sign in</Button></Link>
          <Link to="/register"><Button>Get started</Button></Link>
        </nav>
      </header>

      <main className="mx-auto max-w-6xl px-6">
        <section className="py-16 sm:py-24">
          <p className="mb-3 text-sm font-medium text-primary">Security education meets business operations</p>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight text-foreground sm:text-5xl">
            Train your team, run your business, from one platform.
          </h1>
          <p className="mt-4 max-w-2xl text-base text-muted-foreground">
            MINZA combines a cybersecurity learning path with the CRM and commerce tools growing
            companies already need.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/login"><Button size="lg">Sign in</Button></Link>
            <Link to="/register"><Button size="lg" variant="outline">Create an account</Button></Link>
          </div>
          <p className="mt-4 text-sm text-muted-foreground">
            Demo account: <code className="font-mono text-foreground">superadmin@minza.demo</code> / <code className="font-mono text-foreground">Demo123!</code>
          </p>
        </section>

        <section className="grid grid-cols-1 gap-4 pb-24 sm:grid-cols-3">
          {features.map((f) => (
            <div key={f.title} className="rounded-lg border border-border bg-card p-5">
              <h2 className="text-base font-semibold text-foreground">{f.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground">{f.body}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

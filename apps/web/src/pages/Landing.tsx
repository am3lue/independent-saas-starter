import { Link } from 'react-router-dom';
import { Button } from '@minza/ui/primitives/Button';
import { Card } from '../components/Page';

const features = [
  { 
    title: 'Security training', 
    body: '13 hands-on modules, 65 lessons and quizzes that turn theory into practice.',
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    )
  },
  { 
    title: 'Business operations', 
    body: 'Clients, products, orders, invoices and API keys in one connected workspace.',
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <rect x="2" y="3" width="20" height="14" rx="2" />
        <path d="M8 21h8" />
        <path d="M12 17v4" />
      </svg>
    )
  },
  { 
    title: 'Everywhere you work', 
    body: 'One React codebase for web and a shared API for Android and Windows clients.',
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    )
  },
];

const stats = [
  { value: '13', label: 'Modules' },
  { value: '65+', label: 'Lessons' },
  { value: '100%', label: 'Hands-on' },
  { value: '∞', label: 'Scalable' },
];

export function Landing() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-30">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <span className="text-xl font-bold tracking-tight text-foreground">MINZA</span>
          <nav className="flex items-center gap-3">
            <Link to="/login"><Button variant="ghost">Sign in</Button></Link>
            <Link to="/register"><Button size="lg">Get started</Button></Link>
          </nav>
        </div>
      </header>

      <main className="flex-1" id="main-content">
        {/* Hero Section */}
        <section className="mx-auto max-w-7xl px-6 py-16 sm:py-24 lg:py-32">
          <div className="mx-auto max-w-4xl text-center">
            <p className="mb-4 text-sm font-medium text-primary">Security education meets business operations</p>
            <h1 className="mb-6 text-4xl font-bold tracking-tight text-foreground sm:text-5xl lg:text-6xl">
              Train your team, run your business, from one platform.
            </h1>
            <p className="mx-auto mb-10 max-w-2xl text-lg text-muted-foreground">
              MINZA combines a cybersecurity learning path with the CRM and commerce tools growing companies already need.
            </p>
            <div className="flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link to="/login"><Button size="lg" className="w-full sm:w-auto min-w-[200px]">Sign in</Button></Link>
              <Link to="/register"><Button size="lg" variant="outline" className="w-full sm:w-auto min-w-[200px]">Create an account</Button></Link>
            </div>
            <p className="mt-6 text-sm text-muted-foreground">
              Demo account: <code className="font-mono text-foreground">superadmin@minza.demo</code> / <code className="font-mono text-foreground">Demo123!</code>
            </p>
          </div>
        </section>

        {/* Stats Section */}
        <section className="border-y border-border py-16 px-6" aria-label="Platform statistics">
          <div className="mx-auto max-w-7xl">
            <dl className="grid grid-cols-2 gap-8 md:grid-cols-4" role="list">
              {stats.map((stat) => (
                <div key={stat.label} className="text-center" role="listitem">
                  <dt className="text-4xl font-bold tracking-tight text-foreground tabular-nums">{stat.value}</dt>
                  <dd className="mt-1 text-sm text-muted-foreground">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        {/* Features Section */}
        <section className="mx-auto max-w-7xl px-6 py-16 sm:py-24" aria-labelledby="features-heading">
          <div className="text-center mb-12">
            <h2 id="features-heading" className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              Everything you need to secure and scale
            </h2>
            <p className="mt-4 mx-auto max-w-2xl text-muted-foreground">
              Three integrated pillars that work together seamlessly.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            {features.map((feature) => (
              <Card key={feature.title} className="h-full transition-shadow hover:shadow-lg">
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-primary mb-4">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold text-foreground">{feature.title}</h3>
                <p className="mt-2 text-sm text-muted-foreground">{feature.body}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="mx-auto max-w-7xl px-6 pb-16 sm:pb-24" aria-labelledby="cta-heading">
          <Card className="relative overflow-hidden bg-primary text-primary-foreground">
            <div className="relative z-10 px-6 py-10 sm:px-10 sm:py-16 text-center">
              <h2 id="cta-heading" className="text-3xl font-bold tracking-tight sm:text-4xl">
                Ready to get started?
              </h2>
              <p className="mt-4 mx-auto max-w-xl text-primary-foreground/80">
                Join thousands of teams using MINZA to secure their business and train their people.
              </p>
              <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <Link to="/register"><Button size="lg" variant="secondary" className="w-full sm:w-auto min-w-[200px]">Create free account</Button></Link>
                <Link to="/login"><Button size="lg" variant="outline" className="w-full sm:w-auto min-w-[200px] border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground/10">Sign in</Button></Link>
              </div>
            </div>
            {/* Decorative background */}
            <div className="absolute inset-0 -z-10 opacity-5" aria-hidden="true">
              <svg className="w-full h-full" viewBox="0 0 100 100" preserveAspectRatio="none">
                <defs>
                  <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                    <path d="M 10 0 L 0 0 0 10" fill="none" stroke="currentColor" strokeWidth="0.5"/>
                  </pattern>
                </defs>
                <rect width="100" height="100" fill="url(#grid)"/>
              </svg>
            </div>
          </Card>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t bg-muted/30 px-6 py-8" role="contentinfo">
        <div className="mx-auto max-w-7xl flex flex-col items-center justify-between gap-4 sm:flex-row">
          <p className="text-sm text-muted-foreground">
            © {new Date().getFullYear()} MINZA. All rights reserved.
          </p>
          <nav className="flex items-center gap-6" aria-label="Footer navigation">
            <Link to="/login" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Sign in</Link>
            <Link to="/register" className="text-sm text-muted-foreground hover:text-foreground transition-colors">Get started</Link>
          </nav>
        </div>
      </footer>
    </div>
  );
}
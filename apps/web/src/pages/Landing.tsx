import { Link } from 'react-router-dom';
import { useState } from 'react';
import { Button } from '@minza/ui/primitives/Button';
import { Card } from '../components/Page';
import { useEffect, useRef } from 'react';
import { Menu, X } from 'lucide-react';

const features = [
  {
    title: 'Security training',
    body: '13 hands-on modules, 65 lessons and quizzes that turn theory into practice.',
    icon: (
      <svg className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
        <path d="M9 12l2 2 4-4" />
      </svg>
    ),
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
    ),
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
    ),
  },
];

const stats = [
  { value: '13', label: 'Modules' },
  { value: '65+', label: 'Lessons' },
  { value: '100%', label: 'Hands-on' },
  { value: '∞', label: 'Scalable' },
];

const footerColumns = [
  {
    title: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'Sign in', href: '/login' },
      { label: 'Get started', href: '/register' },
      { label: 'Pricing', href: '#cta' },
    ],
  },
  {
    title: 'Company',
    links: [
      { label: 'Contact', href: 'mailto:hello@minza.example' },
      { label: 'About', href: '/about' },
      { label: 'Careers', href: '/careers' },
      { label: 'Blog', href: '/blog' },
    ],
  },
  {
    title: 'Resources',
    links: [
      { label: 'Documentation', href: '/docs' },
      { label: 'Help Center', href: '/help' },
      { label: 'API Reference', href: '/docs/api' },
      { label: 'Changelog', href: '/changelog' },
    ],
  },
  {
    title: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/privacy' },
      { label: 'Terms of Service', href: '/terms' },
      { label: 'Security', href: '/security' },
      { label: 'Cookies', href: '/cookies' },
    ],
  },
];

/** Soft animated gradient mesh — the one "tech" effect on the page. */
function GradientMeshBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const animationRef = useRef<number>();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      const rect = canvas.parentElement?.getBoundingClientRect();
      if (!rect) return;
      width = rect.width;
      height = rect.height;
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const blobs = [
      { x: 0.24, y: 0.16, r: 0.56, color: '120, 60, 200', alpha: 0.13 },
      { x: 0.78, y: 0.2, r: 0.46, color: '190, 90, 240', alpha: 0.11 },
      { x: 0.52, y: 0.74, r: 0.6, color: '90, 40, 170', alpha: 0.09 },
    ];

    const draw = (time: number) => {
      const t = time * 0.00016;
      ctx.clearRect(0, 0, width, height);

      blobs.forEach((blob, index) => {
        const drift = t + index * 2.1;
        const cx = (blob.x + Math.sin(drift) * 0.045) * width;
        const cy = (blob.y + Math.cos(drift * 0.8) * 0.05) * height;
        const radius = Math.max(width, height) * blob.r;
        const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        gradient.addColorStop(0, `rgba(${blob.color}, ${blob.alpha})`);
        gradient.addColorStop(0.55, `rgba(${blob.color}, ${blob.alpha * 0.45})`);
        gradient.addColorStop(1, `rgba(${blob.color}, 0)`);
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, width, height);
      });

      animationRef.current = requestAnimationFrame(draw);
    };

    resize();
    window.addEventListener('resize', resize);
    animationRef.current = requestAnimationFrame(draw);

    return () => {
      window.removeEventListener('resize', resize);
      if (animationRef.current) cancelAnimationFrame(animationRef.current);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="pointer-events-none absolute inset-0 h-full w-full [mask-image:linear-gradient(to_bottom,transparent_0%,black_22%,black_62%,transparent_100%)]"
      aria-hidden="true"
    />
  );
}

function ScrollIndicator() {
  return (
    <div
      className="scroll-indicator absolute bottom-6 left-1/2 hidden -translate-x-1/2 flex-col items-center gap-2 text-muted-foreground/60 md:flex"
      aria-hidden="true"
    >
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
        <path d="M12 5v14M19 12l-7 7-7-7" />
      </svg>
      <span className="text-[0.6875rem] font-semibold uppercase tracking-[0.18em]">Scroll</span>
    </div>
  );
}

function StatItem({ value, label }: { value: string; label: string }) {
  return (
    <div className="text-center">
      <dt className="text-4xl font-extrabold tracking-tight text-foreground tabular-nums" data-m-count="1200">
        {value}
      </dt>
      <dd className="mt-1 text-sm font-medium text-muted-foreground">{label}</dd>
    </div>
  );
}

export function Landing() {
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      {/* Header */}
      <header className="nav sticky top-0 z-40 border-b border-border bg-background/85 backdrop-blur-md supports-[backdrop-filter]:bg-background/70">
        <div className="wrap nav__bar">
          <Link to="/" className="nav__logo" aria-label="MINZA home">
            <svg className="h-8 w-8 text-primary" viewBox="0 0 32 32" fill="none" aria-hidden="true">
              <rect width="32" height="32" rx="9" fill="currentColor" />
              <path d="M8 24V8h4l4 8 4-8h4v16h-4V14l-4 8-4-8H8z" fill="white" />
            </svg>
            <span className="text-xl font-extrabold tracking-tight">MINZA</span>
          </Link>

          <nav className="nav__links hidden lg:flex" aria-label="Main">
            <div className="nav__item">
              <a href="#features" className="nav__link link">Features</a>
            </div>
            <div className="nav__item">
              <a href="#stats" className="nav__link link">Platform</a>
            </div>
            <div className="nav__item">
              <a href="#cta" className="nav__link link">Pricing</a>
            </div>
          </nav>

          <div className="nav__actions">
            <Button asChild variant="ghost" className="hidden text-muted-foreground hover:text-primary sm:inline-flex">
              <Link to="/login">Sign in</Link>
            </Button>
            <Button asChild variant="primary" arrow>
              <Link to="/register">Get started</Link>
            </Button>
            <button
              type="button"
              className="nav__toggle lg:hidden"
              aria-expanded={mobileNavOpen}
              aria-controls="landing-mobile-menu"
              aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
              onClick={() => setMobileNavOpen((open) => !open)}
            >
              {mobileNavOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileNavOpen && (
          <div id="landing-mobile-menu" className="border-t border-border bg-background px-4 py-4 lg:hidden">
            <nav className="flex flex-col gap-1" aria-label="Mobile">
              {[
                { label: 'Features', href: '#features' },
                { label: 'Platform', href: '#stats' },
                { label: 'Pricing', href: '#cta' },
              ].map((item) => (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
                >
                  {item.label}
                </a>
              ))}
              <Link
                to="/login"
                onClick={() => setMobileNavOpen(false)}
                className="flex min-h-[44px] items-center rounded-lg px-3 text-sm font-semibold text-foreground transition-colors hover:bg-accent"
              >
                Sign in
              </Link>
            </nav>
          </div>
        )}
      </header>

      <main className="flex-1" id="main-content">
        {/* Hero */}
        <section className="hero relative flex min-h-[86vh] items-center" data-enter aria-labelledby="hero-h">
          <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
            <GradientMeshBackground />
          </div>

          <div className="wrap relative z-10 py-20 lg:py-28">
            <div className="mx-auto max-w-3xl text-center">
              <p className="mb-5 inline-flex max-w-full items-center gap-2 rounded-full border border-border bg-card/70 px-4 py-1.5 text-[0.6875rem] font-semibold uppercase leading-snug tracking-[0.1em] text-primary shadow-xs backdrop-blur sm:text-xs sm:tracking-[0.14em]">
                <span className="hidden h-1.5 w-1.5 shrink-0 rounded-full bg-primary sm:block" aria-hidden="true" />
                Cybersecurity &amp; business operations
              </p>
              <h1 id="hero-h" className="mb-6 text-foreground">
                Train your team, run your business, from one platform.
              </h1>
              <p className="mx-auto mb-10 max-w-2xl text-lg leading-relaxed text-muted-foreground">
                MINZA combines a cybersecurity learning path with the CRM and commerce tools growing
                companies already need.
              </p>
              <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <Button asChild size="xl" variant="gradient" arrow className="w-full min-w-[220px] sm:w-auto">
                  <Link to="/register">Create free account</Link>
                </Button>
                <Button asChild size="xl" variant="outline" arrow className="w-full min-w-[220px] sm:w-auto">
                  <Link to="/login">Sign in</Link>
                </Button>
              </div>
              <p className="mt-8 text-sm text-muted-foreground">
                Demo:{' '}
                <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">superadmin@minza.demo</code>{' '}
                / <code className="rounded bg-muted px-1.5 py-0.5 text-foreground">Demo123!</code>
              </p>
            </div>
          </div>
          <ScrollIndicator />
        </section>

        {/* Stats */}
        <section className="border-y border-border bg-muted/50" id="stats" aria-labelledby="stats-h">
          <h2 id="stats-h" className="sr-only">Platform at a glance</h2>
          <div className="wrap py-12 lg:py-16">
            <dl className="grid grid-cols-2 gap-8 lg:grid-cols-4">
              {stats.map((stat) => (
                <StatItem key={stat.label} value={stat.value} label={stat.label} />
              ))}
            </dl>
          </div>
        </section>

        {/* Features */}
        <section className="bg-background" id="features" aria-labelledby="features-heading">
          <div className="wrap py-16 lg:py-24">
            <div className="mx-auto mb-14 max-w-3xl text-center">
              <p className="mb-3 text-xs font-bold uppercase tracking-[0.18em] text-primary">One platform</p>
              <h2 id="features-heading" className="text-foreground">
                Everything you need to secure and scale
              </h2>
              <p className="mx-auto mt-4 max-w-xl text-lg text-muted-foreground">
                Three integrated pillars that work together seamlessly — no context switching required.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {features.map((feature) => (
                <Card key={feature.title} className="h-full" bodyClassName="p-6">
                  <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    {feature.icon}
                  </div>
                  <h3 className="mb-2 font-bold text-foreground">{feature.title}</h3>
                  <p className="leading-relaxed text-muted-foreground">{feature.body}</p>
                </Card>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-background" id="cta" aria-labelledby="cta-heading">
          <div className="wrap pb-16 lg:pb-24">
            <div className="bg-gradient-primary animate-gradient relative overflow-hidden rounded-3xl px-6 py-14 text-white shadow-2xl lg:px-16 lg:py-20">
              <div className="relative z-10 mx-auto max-w-2xl text-center">
                <h2 id="cta-heading" className="text-white">
                  Ready to unify security &amp; operations?
                </h2>
                <p className="mx-auto mt-4 max-w-xl text-lg leading-relaxed text-white/85">
                  Join thousands of teams using MINZA to secure their business and train their
                  people — all in one platform.
                </p>
                <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
                  <Button asChild size="xl" variant="secondary" arrow className="w-full min-w-[220px] bg-white font-bold text-primary hover:bg-white/90 sm:w-auto">
                    <Link to="/register">Create free account</Link>
                  </Button>
                  <Button asChild size="xl" variant="onDark" arrow className="w-full min-w-[220px] font-bold sm:w-auto">
                    <Link to="/login">Sign in</Link>
                  </Button>
                </div>
              </div>

              <div
                className="pointer-events-none absolute inset-0"
                aria-hidden="true"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, rgba(255,255,255,0.28) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.28) 1px, transparent 1px)',
                  backgroundSize: '46px 46px',
                  opacity: 0.14,
                  maskImage: 'radial-gradient(ellipse 80% 90% at 25% 0%, black 0%, transparent 72%)',
                  WebkitMaskImage:
                    'radial-gradient(ellipse 80% 90% at 25% 0%, black 0%, transparent 72%)',
                }}
              />
            </div>
          </div>
        </section>

        {/* Trust */}
        <section className="border-y border-border bg-muted/50" aria-labelledby="trust-h">
          <div className="wrap py-12 lg:py-14">
            <h2 id="trust-h" className="mb-8 text-center text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Built for security-forward teams
            </h2>
            <ul className="flex flex-wrap items-center justify-center gap-3 sm:gap-4">
              {['SOC 2', 'GDPR', 'ISO 27001', 'HIPAA', 'FedRAMP'].map((badge) => (
                <li
                  key={badge}
                  className="rounded-full border border-border bg-card px-4 py-2 text-sm font-semibold text-muted-foreground"
                >
                  {badge}
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-background" id="contact">
        <div className="wrap py-14 lg:py-20">
          <div className="mb-14 text-center">
            <h2 className="text-2xl font-extrabold tracking-tight text-foreground lg:text-3xl">
              Start your free trial today
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-muted-foreground">
              No credit card required. Full access for 14 days.
            </p>
            <div className="mt-7 flex justify-center">
              <Button asChild size="xl" variant="primary" arrow>
                <Link to="/register">Create free account</Link>
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-10 border-t border-border pt-12 md:grid-cols-4 lg:grid-cols-5 lg:gap-12">
            <div className="col-span-2 md:col-span-4 lg:col-span-1">
              <Link to="/" className="inline-flex items-center gap-2" aria-label="MINZA home">
                <svg className="h-8 w-8 text-primary" viewBox="0 0 32 32" fill="none" aria-hidden="true">
                  <rect width="32" height="32" rx="9" fill="currentColor" />
                  <path d="M8 24V8h4l4 8 4-8h4v16h-4V14l-4 8-4-8H8z" fill="white" />
                </svg>
                <span className="text-xl font-extrabold tracking-tight text-foreground">MINZA</span>
              </Link>
              <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
                Security education meets business operations. One platform.
              </p>
            </div>

            {footerColumns.map((column) => (
              <div key={column.title}>
                <h3 className="mb-3 text-sm font-bold text-foreground">{column.title}</h3>
                <ul className="space-y-2.5">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      {link.href.startsWith('/') ? (
                        <Link to={link.href} className="link text-sm text-muted-foreground hover:text-foreground">
                          {link.label}
                        </Link>
                      ) : (
                        <a href={link.href} className="link text-sm text-muted-foreground hover:text-foreground">
                          {link.label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-border pt-8 text-sm text-muted-foreground lg:flex-row">
            <span>&copy; {new Date().getFullYear()} MINZA. All rights reserved.</span>
            <details>
              <summary className="cursor-pointer text-xs text-muted-foreground">Photographs &amp; assets</summary>
              <p className="mt-2 max-w-sm text-xs text-muted-foreground">
                Gradient mesh effect built in-house. Icons from Lucide. Typeface: Manrope.
              </p>
            </details>
          </div>
        </div>
      </footer>
    </div>
  );
}

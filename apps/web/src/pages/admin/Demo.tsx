import { Card, PageHeader, StatCard } from '../../components/Page';

export function AdminDemo() {
  return (
    <div>
      <PageHeader title="Demo data" description="Simulated accounts and seeded records" />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard label="Demo clients" value={30} hint="Clearly marked with isDemo" />
        <StatCard label="Learning modules" value={13} hint="65 lessons · 13 quizzes" />
        <StatCard label="Products" value={20} hint="Seeded catalog" />
      </div>
      <div className="mt-6">
        <Card title="About demo mode" description="Safe to explore">
          <p className="text-sm text-muted-foreground">
            Demo accounts are flagged in the database so they can be identified and removed before
            production. Email, payments and realtime services run in simulation mode until real
            credentials are configured.
          </p>
        </Card>
      </div>
    </div>
  );
}

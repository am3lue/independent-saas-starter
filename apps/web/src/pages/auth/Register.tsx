import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '@minza/auth';
import { Input } from '@minza/ui/primitives/Input';
import { Button } from '@minza/ui/primitives/Button';
import { ThemeToggle } from '../../components/ThemeToggle';

export function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '' });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const update = (key: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await register(form);
      navigate('/app/dashboard', { replace: true });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-8">
      <ThemeToggle className="fixed right-4 top-4 z-50" />
      <div className="w-full max-w-md space-y-6 rounded-lg border border-border bg-card p-6 shadow-xl">
        <h1 className="text-center text-2xl font-bold text-foreground">Create your account</h1>

        {error && (
          <div role="alert" className="rounded-md border border-red-300 bg-red-50 px-3 py-2 text-sm text-red-800 dark:border-red-900 dark:bg-red-900/20 dark:text-red-300">
            {error}
          </div>
        )}

        <form onSubmit={onSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="firstName" className="mb-1 block text-sm font-medium text-foreground">First name</label>
              <Input id="firstName" value={form.firstName} onChange={update('firstName')} required disabled={isSubmitting} />
            </div>
            <div>
              <label htmlFor="lastName" className="mb-1 block text-sm font-medium text-foreground">Last name</label>
              <Input id="lastName" value={form.lastName} onChange={update('lastName')} required disabled={isSubmitting} />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="mb-1 block text-sm font-medium text-foreground">Email</label>
            <Input id="email" type="email" autoComplete="email" value={form.email} onChange={update('email')} required disabled={isSubmitting} />
          </div>
          <div>
            <label htmlFor="password" className="mb-1 block text-sm font-medium text-foreground">Password</label>
            <Input id="password" type="password" autoComplete="new-password" value={form.password} onChange={update('password')} required minLength={8} disabled={isSubmitting} />
          </div>
          <Button type="submit" className="w-full" loading={isSubmitting}>
            {isSubmitting ? 'Creating account…' : 'Create account'}
          </Button>
        </form>

        <p className="text-center text-sm text-muted-foreground">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary underline-offset-4 hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
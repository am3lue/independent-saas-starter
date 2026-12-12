import { useState } from 'react';
import { useAuth } from '@minza/auth';
import { useNavigate } from 'react-router-dom';
import { Input } from '@minza/ui/primitives/Input';
import { Button } from '@minza/ui/primitives/Button';
import { Toaster } from '@minza/ui/primitives/Toast';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';

const loginSchema = z.object({
  email: z.string().email('Valid email required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
});

type LoginForm = z.infer<typeof loginSchema>;

export function Login() {
  const { login, isLoading, isAuthenticated, roles, permissions } = useAuth();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { register, handleSubmit, watch, reset } = useForm<LoginForm>;
  const email = watch('email');
  const password = watch('password');

  const onSubmit = async (data: LoginForm) => {
    setIsSubmitting(true);
    try {
      await login(data.email, data.password);
      // Navigate based on role
      if (roles?.includes('super_admin') || roles?.includes('admin')) {
        navigate('/app/dashboard');
      } else if (roles?.includes('client')) {
        navigate('/app/clients');
      } else {
        navigate('/app/dashboard');
      }
    } catch (error: any) {
      showError(error.message || 'Login failed');
    } finally {
      setIsSubmitting(false);
    }
  };

  const showError = (message: string) => {
    // Use the Toaster from the UI package
    // We'll just set state for now; the Toaster is rendered in App.tsx
    (window as any).showToast = (window as any).showToast || ((: any) => {});
    // Fallback: just alert
    window.alert(message);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-8">
      <div className="max-w-md w-full space-y-4 p-6 bg-card rounded-lg shadow-xl">
        <h2 className="text-2xl font-bold text-foreground text-center">Sign In</h2>
        
        <form onSubmit={handleSubmit(onSubmit)} noValidate>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2" htmlEmail="email">
              Email
            </label>
            <Input
              type="email"
              id="email"
              email
              placeholder="Enter your email"
              {...register('email')}
              disabled={isSubmitting}
              className="border"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2" htmlPassword="password">
              Password
            </label>
            <Input
              type="password"
              id="password"
              placeholder="Enter your password"
              {...register('password')}
              disabled={isSubmitting}
              className="border"
            />
          </div>
          
          <div className="flex items-center justify-between">
            <Button type="submit" disabled={isSubmitting || isLoading} className="w-full">
              {isSubmitting ? 'Signing in...' : 'Sign In'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
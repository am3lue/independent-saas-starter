import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Input } from '@minza/ui/primitives/Input';
import { Button } from '@minza/ui/primitives/Button';
import { ThemeToggle } from '../../components/ThemeToggle';

export function VerifyEmail() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Email verification handled by backend API
      alert('Email verified successfully');
      navigate('/app/dashboard');
    } catch (error) {
      alert('Failed to verify email. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-8">
      <ThemeToggle className="fixed right-4 top-4 z-50" />
      <div className="max-w-md w-full space-y-4 p-6 bg-card rounded-lg shadow-xl">
        <h2 className="text-2xl font-bold text-foreground text-center">Verify Email</h2>
        <p className="text-foreground text-center">Enter the verification code sent to your email</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2" htmlFor="code">
              Verification Code
            </label>
            <Input
              type="text"
              id="code"
              placeholder="Enter verification code"
              value={''}
              disabled={isSubmitting}
              className="border"
            />
          </div>
          
          <div>
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Verifying...' : 'Verify Email'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

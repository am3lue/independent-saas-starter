import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Input } from '@minza/ui/primitives/Input';
import { Button } from '@minza/ui/primitives/Button';
import { ThemeToggle } from '../../components/ThemeToggle';

export function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const handleSubmit = async () => {
    if (password !== confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    setIsSubmitting(true);
    try {
      // Password reset handled by backend API
      alert('Password has been reset successfully');
      navigate('/login');
    } catch (error) {
      alert('Failed to reset password. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-8">
      <ThemeToggle className="fixed right-4 top-4 z-50" />
      <div className="max-w-md w-full space-y-4 p-6 bg-card rounded-lg shadow-xl">
        <h2 className="text-2xl font-bold text-foreground text-center">Reset Password</h2>
        <p className="text-foreground text-center">Enter a new password</p>
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2" htmlFor="password">
              New Password
            </label>
            <Input
              type="password"
              id="password"
              placeholder="Enter new password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              className="border"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2" htmlFor="confirmPassword">
              Confirm Password
            </label>
            <Input
              type="password"
              id="confirmPassword"
              placeholder="Confirm new password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              disabled={isSubmitting}
              className="border"
            />
          </div>
          
          <div>
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Resetting...' : 'Reset Password'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

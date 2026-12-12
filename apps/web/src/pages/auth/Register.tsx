import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input } from '@minza/ui/primitives/Input';
import { Button } from '@minza/ui/primitives/Button';
import { useAuth } from '@minza/auth';

export function Register() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');

  const handleSubmit = async () => {
    setIsSubmitting(true);
    try {
      // Registration handled by backend API
      navigate('/login');
    } catch (error) {
      alert('Registration failed. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-8">
      <div className="max-w-md w-full space-y-4 p-6 bg-card rounded-lg shadow-xl">
        <h2 className="text-2xl font-bold text-foreground text-center">Create Account</h2>
        
        <form className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2" htmlFor="email">
              Email
            </label>
            <Input
              type="email"
              id="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={isSubmitting}
              className="border"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2" htmlFor="password">
              Password
            </label>
            <Input
              type="password"
              id="password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={isSubmitting}
              className="border"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2" htmlFor="firstName">
              First Name
            </label>
            <Input
              type="text"
              id="firstName"
              placeholder="Enter your first name"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              disabled={isSubmitting}
              className="border"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-foreground mb-2" htmlFor="lastName">
              Last Name
            </label>
            <Input
              type="text"
              id="lastName"
              placeholder="Enter your last name"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              disabled={isSubmitting}
              className="border"
            />
          </div>
          
          <div>
            <Button type="submit" disabled={isSubmitting} className="w-full">
              {isSubmitting ? 'Creating account...' : 'Create Account'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
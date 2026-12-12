import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@minza/ui/primitives/Button';
import { Input } from '@minza/ui/primitives/Input';
import { useAuth } from '@minza/auth';

export function Landing() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) return;
    try {
      await login(email, password);
      navigate('/app/dashboard');
    } catch (error) {
      alert('Login failed. Please check your credentials.');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-8">
      <div className="max-w-md w-full space-y-4 p-6 bg-card rounded-lg shadow-xl">
        <h2 className="text-2xl font-bold text-foreground text-center">MINZA</h2>
        <p className="text-foreground text-center">Cross-Platform SaaS Platform</p>
        
        <div className="space-y-4">
          <Input
            type="email"
            placeholder="superadmin@minza.demo"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled
            className="border"
          />
          <Input
            type="password"
            placeholder="Demo123!"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled
            className="border"
          />
          
          <Button onClick={handleLogin} className="w-full">
            Get Started
          </Button>
        </div>
        
        <div className="text-center text-sm text-muted-foreground">
          <p>Demo credentials: <code>superadmin@minza.demo / Demo123!</code></p>
        </div>
      </div>
    </div>
  );
}
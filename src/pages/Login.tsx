import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Mail, Lock, ArrowRight, User, Hexagon } from 'lucide-react';
import { Button } from '../components/ui';
import { useNavigate } from 'react-router-dom';

export function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Redirect if already logged in
  useEffect(() => {
    if (localStorage.getItem('skillMatrix_token')) {
      navigate('/');
    }
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    try {
      const endpoint = isSignUp ? '/api/auth/register' : '/api/auth/login';
      const body = isSignUp ? { name, email, password } : { email, password };

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Authentication failed');
      }

      // Store JWT token
      localStorage.setItem('skillMatrix_token', data.token);
      
      // Update local storage profile format to match backend user payload
      const userProfile = {
        name: data.user.name,
        email: data.user.email,
        role: data.user.role,
        joinedDate: new Date().toISOString().split('T')[0]
      };
      localStorage.setItem('skillMatrix_profile', JSON.stringify(userProfile));

      navigate('/');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark-900 flex items-center justify-center relative overflow-hidden p-4">
      {/* Red Background Glow Orbs */}
      <div className="fixed top-[-10%] left-[-10%] w-[40%] h-[40%] bg-neon-green/10 blur-[150px] rounded-full pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[30%] h-[30%] bg-neon-green/10 blur-[120px] rounded-full pointer-events-none" />

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md relative z-10"
      >
        <div className="bg-dark-card/80 backdrop-blur-2xl border border-neon-green/20 shadow-neon-green rounded-3xl p-8">
          <div className="text-center mb-10">
            <div className="flex items-center justify-center gap-3 mb-2">
              <div className="w-10 h-10 rounded-xl bg-neon-green/20 flex items-center justify-center border border-neon-green/30 shadow-[0_0_20px_rgba(var(--color-neon-green),0.3)]">
                <Hexagon className="w-6 h-6 text-neon-green fill-neon-green/20" />
              </div>
              <h1 className="text-4xl font-bold font-poppins tracking-tight">
                <span className="text-text-primary">Skill</span>
                <span className="text-neon-green">Matrix</span>
              </h1>
            </div>
            <p className="text-text-secondary">
              {isSignUp ? "Create your account to start learning." : "Welcome back to the future of learning."}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl bg-red-500/10 border border-red-500/50 text-red-500 text-sm text-center">
              {error}
            </div>
          )}

          <form className="space-y-6" onSubmit={handleLogin}>
            {isSignUp && (
              <div className="space-y-2">
                <label className="text-sm font-medium text-text-secondary ml-1">Full Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                    <User className="h-5 w-5 text-text-muted" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="block w-full pl-11 pr-4 py-3 bg-dark-800/50 border border-dark-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:ring-1 focus:ring-neon-green focus:border-neon-green transition-colors"
                    placeholder="Alex Developer"
                  />
                </div>
              </div>
            )}

            <div className="space-y-2">
              <label className="text-sm font-medium text-text-secondary ml-1">Email Address</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Mail className="h-5 w-5 text-text-muted" />
                </div>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-dark-800/50 border border-dark-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:ring-1 focus:ring-neon-green focus:border-neon-green transition-colors"
                  placeholder="name@example.com"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center ml-1">
                <label className="text-sm font-medium text-text-secondary">Password</label>
                {!isSignUp && <a href="#" className="text-xs text-neon-green hover:underline">Forgot password?</a>}
              </div>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <Lock className="h-5 w-5 text-text-muted" />
                </div>
                <input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 bg-dark-800/50 border border-dark-border rounded-xl text-text-primary placeholder-text-muted focus:outline-none focus:ring-1 focus:ring-neon-green focus:border-neon-green transition-colors"
                  placeholder="••••••••"
                />
              </div>
            </div>

            <Button 
              theme="red" 
              className="w-full mt-8 flex items-center justify-center gap-2"
              disabled={isLoading}
            >
              {isLoading ? 'Processing...' : (isSignUp ? 'Create Account' : 'Sign In')}
              {!isLoading && <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}
            </Button>
          </form>

          <div className="mt-8 text-center">
            <p className="text-sm text-text-secondary">
              {isSignUp ? "Already have an account?" : "Don't have an account?"}{' '}
              <button 
                onClick={() => setIsSignUp(!isSignUp)}
                className="text-neon-green hover:underline font-medium focus:outline-none"
              >
                {isSignUp ? "Sign in instead" : "Create one now"}
              </button>
            </p>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

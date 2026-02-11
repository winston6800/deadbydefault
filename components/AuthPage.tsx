import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function AuthPage() {
  const { signIn, signUp } = useAuth();
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isSignUp) {
        const { error } = await signUp(email, password);
        if (error) throw error;
        setSuccess('Check your email to confirm your account!');
        setEmail('');
        setPassword('');
      } else {
        const { error } = await signIn(email, password);
        if (error) throw error;
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        {/* Logo/Branding */}
        <div className="text-center mb-12">
          <h1 className="heading text-5xl mb-3 tracking-[0.2em] text-white">
            DEAD
          </h1>
          <p className="mono text-xs text-neutral-500 uppercase tracking-widest">
            High Performance Accountability
          </p>
        </div>

        {/* Auth Form */}
        <div className="bg-neutral-950 border border-white/10 rounded-2xl p-8 shadow-[0_0_50px_rgba(255,59,48,0.15)]">
          <div className="flex gap-2 mb-8 bg-black rounded-lg p-1">
            <button
              onClick={() => setIsSignUp(false)}
              className={`flex-1 py-2 px-4 rounded-md text-xs font-black uppercase tracking-widest transition-all ${
                !isSignUp
                  ? 'bg-red-600 text-white'
                  : 'text-neutral-500 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              onClick={() => setIsSignUp(true)}
              className={`flex-1 py-2 px-4 rounded-md text-xs font-black uppercase tracking-widest transition-all ${
                isSignUp
                  ? 'bg-red-600 text-white'
                  : 'text-neutral-500 hover:text-white'
              }`}
            >
              Sign Up
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-2">
                Email
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 transition-colors"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label className="block text-xs font-black uppercase tracking-widest text-neutral-400 mb-2">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                className="w-full bg-black border border-white/10 rounded-lg px-4 py-3 text-white text-sm focus:outline-none focus:border-red-600 transition-colors"
                placeholder="••••••••"
              />
            </div>

            {error && (
              <div className="bg-red-950/50 border border-red-600/50 rounded-lg px-4 py-3">
                <p className="text-xs text-red-400">{error}</p>
              </div>
            )}

            {success && (
              <div className="bg-green-950/50 border border-green-600/50 rounded-lg px-4 py-3">
                <p className="text-xs text-green-400">{success}</p>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-red-600 hover:bg-red-700 disabled:bg-red-900 text-white font-black uppercase tracking-widest text-sm py-3 rounded-lg transition-all shadow-[0_4px_20px_rgba(220,38,38,0.3)] disabled:opacity-50"
            >
              {loading ? 'Processing...' : isSignUp ? 'Create Account' : 'Sign In'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-xs text-neutral-600 mono">
              {isSignUp
                ? 'By signing up, you commit to accountability'
                : 'Welcome back to the grind'}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 text-center">
          <p className="text-xs text-neutral-700 mono">
            Built for those who show up
          </p>
        </div>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Mail, Lock, User, Cpu, ArrowRight, Loader2 } from 'lucide-react';
import ThemeToggle from '../components/ThemeToggle';

export default function Login({ onAuthSuccess }) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const [isLoading, setIsLoading] = useState(false);
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    setIsLoading(true);

    const endpoint = isSignUp ? '/api/auth/signup' : '/api/auth/login';
    const payload = isSignUp ? { name, email, password } : { email, password };

    try {
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Authentication failed');
      }

      onAuthSuccess(data.token, data.user);
    } catch (err) {
      console.error('Auth error:', err);
      setErrorMessage(err.message || 'Something went wrong. Please check your connection.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setErrorMessage('');
    setIsGoogleLoading(true);

    // Simulate Google Sign-In redirect/popup response
    setTimeout(async () => {
      try {
        const response = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: 'user.google@gmail.com',
            name: 'Google Identity User',
            googleId: 'g-auth-1029384756'
          })
        });
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data.error || 'Google Sign-In failed');
        }

        onAuthSuccess(data.token, data.user);
      } catch (err) {
        console.error('Google Auth simulation error:', err);
        setErrorMessage('Failed to sign in with Google.');
      } finally {
        setIsGoogleLoading(false);
      }
    }, 1500); // realistic delay for OAuth redirect flow
  };

  return (
    <div className="min-h-screen w-full flex items-center justify-center relative overflow-hidden animated-bg dark:animated-bg-dark px-4 py-12 transition-all duration-500">
      {/* Dynamic Background Elements */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-500/20 dark:bg-cyan-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-cyan-500/20 dark:bg-purple-500/10 rounded-full blur-3xl" />

      {/* Theme Toggle (Floating Top Right) */}
      <div className="absolute top-6 right-6 z-25">
        <ThemeToggle />
      </div>

      {/* Main Glass Card Container */}
      <div className="w-full max-w-md p-8 rounded-3xl glass-panel shadow-2xl relative z-10 border border-white/40 dark:border-slate-800/60 transform hover:scale-[1.005] transition-all">
        {/* Brand/Logo */}
        <div className="flex flex-col items-center justify-center text-center space-y-3 mb-8">
          <div className="p-3.5 bg-gradient-to-tr from-blue-600 to-cyan-500 rounded-2xl shadow-xl shadow-blue-500/25">
            <Cpu className="h-7 w-7 text-white" />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-slate-850 dark:text-white font-heading tracking-wide">
              NEXUS SYSTEM
            </h1>
            <p className="text-xs font-semibold tracking-wider text-slate-500 dark:text-cyan-400/90 uppercase mt-0.5">
              IoT Management Portal
            </p>
          </div>
        </div>

        {/* Auth Mode Toggle */}
        <div className="grid grid-cols-2 gap-1.5 p-1 bg-slate-100/80 dark:bg-slate-900/60 rounded-2xl mb-6">
          <button
            type="button"
            onClick={() => { setIsSignUp(false); setErrorMessage(''); }}
            className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              !isSignUp
                ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-350'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => { setIsSignUp(true); setErrorMessage(''); }}
            className={`py-2 text-xs font-bold rounded-xl transition-all cursor-pointer ${
              isSignUp
                ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-white shadow-sm'
                : 'text-slate-400 hover:text-slate-600 dark:text-slate-500 dark:hover:text-slate-350'
            }`}
          >
            Create Account
          </button>
        </div>

        {/* Error Alert */}
        {errorMessage && (
          <div className="mb-5 p-3 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-500 dark:text-rose-450 text-xs font-semibold flex items-center justify-center">
            {errorMessage}
          </div>
        )}

        {/* Credential Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {isSignUp && (
            <div className="space-y-1.5">
              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
                <input
                  type="text"
                  required
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-100 rounded-xl border border-slate-200/50 dark:border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-cyan-500 dark:focus:ring-cyan-400 focus:border-transparent transition-all"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider pl-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
              <input
                type="email"
                required
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-100 rounded-xl border border-slate-200/50 dark:border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-cyan-500 dark:focus:ring-cyan-400 focus:border-transparent transition-all"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between pl-1">
              <label className="text-[10px] font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider">Password</label>
              {!isSignUp && (
                <a href="#" onClick={(e) => { e.preventDefault(); alert("Admin password: password123") }} className="text-[10px] font-bold text-cyan-500 hover:text-cyan-600 transition-colors uppercase">
                  Forgot?
                </a>
              )}
            </div>
            <div className="relative">
              <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400 dark:text-slate-500" />
              <input
                type="password"
                required
                placeholder={isSignUp ? "••••••••" : "password123"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50/50 dark:bg-slate-800/40 text-slate-800 dark:text-slate-100 rounded-xl border border-slate-200/50 dark:border-slate-700/50 focus:outline-none focus:ring-2 focus:ring-cyan-500 dark:focus:ring-cyan-400 focus:border-transparent transition-all"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isLoading || isGoogleLoading}
            className="w-full py-2.5 px-4 bg-gradient-to-r from-blue-600 to-cyan-500 hover:opacity-95 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-blue-500/20 active:scale-[0.98] transition-all disabled:opacity-50"
          >
            {isLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <span>{isSignUp ? 'Register Hub Account' : 'Authenticate Session'}</span>
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>

        {/* Divider */}
        <div className="relative flex py-5 items-center">
          <div className="flex-grow border-t border-slate-200/40 dark:border-slate-800/40"></div>
          <span className="flex-shrink mx-4 text-[9px] font-extrabold text-slate-400 dark:text-slate-500 uppercase tracking-widest">
            OR VERIFY USING
          </span>
          <div className="flex-grow border-t border-slate-200/40 dark:border-slate-800/40"></div>
        </div>

        {/* Google OAuth Button */}
        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={isLoading || isGoogleLoading}
          className="w-full py-2.5 px-4 bg-white hover:bg-slate-50 dark:bg-slate-800/80 dark:hover:bg-slate-800 border border-slate-200/50 dark:border-slate-700/50 text-slate-700 dark:text-slate-200 font-bold rounded-xl text-xs flex items-center justify-center gap-2.5 cursor-pointer shadow-sm transition-all active:scale-[0.98] disabled:opacity-50"
        >
          {isGoogleLoading ? (
            <Loader2 className="h-4 w-4 animate-spin text-cyan-500" />
          ) : (
            <>
              {/* Inline Google G Logo */}
              <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2500/svg">
                <g transform="matrix(1, 0, 0, 1, 0, 0)">
                  <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.4c0,-0.68 -0.06,-1.34 -0.17,-1.98z" fill="#4285F4" />
                  <path d="M12,20.6c2.32,0 4.27,-0.77 5.7,-2.1l-3.3,-2.58c-0.92,0.62 -2.1,1.0 -3.4,1.0c-2.62,0 -4.84,-1.77 -5.63,-4.15H2.03v2.66A9.6,9.6 0 0 0 12,20.6z" fill="#34A853" />
                  <path d="M6.37,12.77c-0.2,-0.62 -0.32,-1.28 -0.32,-1.97s0.12,-1.35 0.32,-1.97V6.17H2.03a9.6,9.6 0 0 0 0,9.26l4.34,-3.36z" fill="#FBBC05" />
                  <path d="M12,6.1c1.26,0 2.4,0.43 3.3,1.28l2.47,-2.48A9.6,9.6 0 0 0 2.03,6.17l4.34,3.36C7.16,7.87 9.38,6.1 12,6.1z" fill="#EA4335" />
                </g>
              </svg>
              <span>Continue with Google Secure Auth</span>
            </>
          )}
        </button>

        {/* Demo Hint */}
        {!isSignUp && (
          <div className="mt-6 text-center text-[10px] text-slate-400 dark:text-slate-500 font-medium">
            <span>Developer access: </span>
            <span className="font-bold text-cyan-600 dark:text-cyan-400/90 font-mono">admin@example.com / password123</span>
          </div>
        )}
      </div>
    </div>
  );
}

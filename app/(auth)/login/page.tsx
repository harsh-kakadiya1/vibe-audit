'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { GoogleOAuthProvider, useGoogleLogin } from '@react-oauth/google';
import { Mail, Lock, RefreshCw, AlertCircle, Copy, Check } from 'lucide-react';
import Logo from '../../../components/brand/Logo';

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || '';

function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [error, setError] = useState('');
  const [copiedText, setCopiedText] = useState<'origin' | 'redirect' | null>(null);

  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:3000';
  const jsOrigin = appUrl;
  const redirectUri = `${appUrl}/api/auth/google`;

  const handleCopy = (text: string, type: 'origin' | 'redirect') => {
    navigator.clipboard.writeText(text);
    setCopiedText(type);
    setTimeout(() => setCopiedText(null), 2000);
  };

  const getDashboardDestination = () => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const targetUrl = params.get('targetUrl') || localStorage.getItem('pendingAuditUrl');
      if (targetUrl) {
        return `/dashboard?targetUrl=${encodeURIComponent(targetUrl)}`;
      }
    }
    return '/dashboard';
  };

  const handleGoogleLogin = useGoogleLogin({
    onSuccess: async (tokenResponse) => {
      setGoogleLoading(true);
      setError('');
      try {
        const res = await fetch('/api/auth/google', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ access_token: tokenResponse.access_token }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to authenticate with Google');
        }

        router.push(getDashboardDestination());
        router.refresh();
      } catch (err: any) {
        setError(err?.message || 'Google login failed. Please try again.');
        setGoogleLoading(false);
      }
    },
    onError: () => {
      setError('Google sign-in was cancelled or failed. Please try again.');
      setGoogleLoading(false);
    },
    flow: 'implicit',
  });

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Login failed.');
      }

      router.push(getDashboardDestination());
      router.refresh();
    } catch (err: any) {
      setError(err.message || 'Invalid email or password.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0c0c0b] px-4 py-12 relative overflow-hidden">
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-[#ff6308]/5 blur-3xl animate-pulse" />
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-[#ff6308]/5 blur-3xl" />

      {/* Main Login Card */}
      <div className="max-w-md w-full rounded-3xl p-8 shadow-2xl relative z-10 border border-[#1f2228] hover:border-[#ff6308]/30 bg-black/45 backdrop-blur-md transition-all duration-300">
        <div className="flex flex-col items-center mb-8">
          <Logo className="mb-4" size={48} iconOnly />
          <h1 className="font-sans font-normal text-white tracking-tight text-2xl" style={{ letterSpacing: '-0.02em' }}>
            Welcome back
          </h1>
          <p className="text-gray-400 text-xs mt-1 font-sans text-center">
            Audit your sites. Ship production-ready.
          </p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-3 rounded-xl mb-4 flex items-start gap-2">
            <AlertCircle className="h-3.5 w-3.5 mt-0.5 shrink-0" />
            {error}
          </div>
        )}

        <div className="flex flex-col gap-4">
          {/* Google Sign-in Button */}
          <button
            type="button"
            onClick={() => { setGoogleLoading(true); handleGoogleLogin(); }}
            disabled={loading || googleLoading}
            className="w-full border border-[#474747] hover:border-[#ff6308] hover:bg-[#ff6308]/5 text-white rounded-full py-3.5 text-xs font-medium flex items-center justify-center gap-2.5 transition active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {googleLoading ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <>
                <svg className="h-4 w-4" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
                </svg>
                Continue with Google
              </>
            )}
          </button>

          <div className="relative flex py-1 items-center">
            <div className="flex-grow border-t border-[#1f2228]" />
            <span className="flex-shrink mx-4 text-gray-500 font-mono text-[9px] tracking-[1.5px] uppercase">or</span>
            <div className="flex-grow border-t border-[#1f2228]" />
          </div>

          <form onSubmit={handleLogin} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase pl-1">Email address</label>
              <div className="relative flex items-center bg-black/30 border border-[#1f2228] rounded-[24px] px-3.5 focus-within:border-[#ff6308]/60 transition-colors">
                <Mail className="h-4 w-4 text-gray-500 mr-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@yourapp.com"
                  className="w-full bg-transparent border-0 outline-none text-xs text-white py-3.5 placeholder-gray-600 font-mono"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase pl-1">Password</label>
              <div className="relative flex items-center bg-black/30 border border-[#1f2228] rounded-[24px] px-3.5 focus-within:border-[#ff6308]/60 transition-colors">
                <Lock className="h-4 w-4 text-gray-500 mr-2.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-transparent border-0 outline-none text-xs text-white py-3.5 placeholder-gray-600 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading || googleLoading}
              className="w-full bg-[#ff6308] hover:bg-[#ff6308]/90 text-white rounded-full py-3.5 text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 mt-2 cursor-pointer shadow-lg shadow-[#ff6308]/20"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Sign In'}
            </button>
          </form>
        </div>

        <div className="text-center mt-6 text-xs text-gray-500 font-sans">
          No account?{' '}
          <a href="/signup" className="text-[#ff6308] hover:underline font-semibold">
            Create one free
          </a>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  if (!GOOGLE_CLIENT_ID) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0c0c0b]">
        <div className="text-rose-400 text-sm font-mono p-6 border border-rose-500/20 rounded-xl max-w-md text-center">
          <AlertCircle className="h-6 w-6 mx-auto mb-2 animate-pulse" />
          NEXT_PUBLIC_GOOGLE_CLIENT_ID is not set in your .env file.
          <br /><br />
          Add it to enable Google OAuth.
        </div>
      </div>
    );
  }

  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <LoginForm />
    </GoogleOAuthProvider>
  );
}

'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { createClient } from '../../../lib/supabase/client';
import { Mail, Lock, RefreshCw } from 'lucide-react';
import Logo from '../../../components/brand/Logo';

export default function SignupPage() {
  const router = useRouter();
  const supabase = createClient();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    const { data, error: signupErr } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/auth/callback`,
      },
    });

    if (signupErr) {
      setError(signupErr.message);
      setLoading(false);
      return;
    }

    if (data.user) {
      setSuccess(true);
      setLoading(false);
      // Wait a moment and redirect to login
      setTimeout(() => {
        router.push('/login');
      }, 3000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4 sm:px-6 lg:px-8 py-12 relative overflow-hidden">
      {/* Glow effects */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full bg-primary/10 blur-3xl animate-pulse"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 rounded-full bg-indigo-500/10 blur-3xl"></div>

      <div className="glass-panel max-w-md w-full rounded-3xl p-8 shadow-2xl relative z-10 border border-gray-800">
        <div className="flex flex-col items-center mb-8">
          <Logo className="mb-4" size={48} iconOnly />
          <h2 className="text-2xl font-extrabold tracking-tight text-white">Create your account</h2>
          <p className="text-gray-400 text-xs mt-1">Start auditing your sites and securing your codebase.</p>
        </div>

        {error && (
          <div className="bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs p-3 rounded-xl mb-4 font-medium">
            {error}
          </div>
        )}

        {success && (
          <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs p-3 rounded-xl mb-4 font-medium">
            Account created successfully! Check your email to verify your account. Redirecting you to login...
          </div>
        )}

        {!success && (
          <form onSubmit={handleSignup} className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold pl-1">Email address</label>
              <div className="relative flex items-center bg-black/30 border border-gray-800 rounded-xl px-3.5 focus-within:border-primary">
                <Mail className="h-4 w-4 text-gray-500 mr-2.5" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="developer@example.com"
                  className="w-full bg-transparent border-0 outline-none text-xs text-white py-3 placeholder-gray-600 font-mono"
                />
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-xs text-gray-400 font-semibold pl-1">Password</label>
              <div className="relative flex items-center bg-black/30 border border-gray-800 rounded-xl px-3.5 focus-within:border-primary">
                <Lock className="h-4 w-4 text-gray-500 mr-2.5" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••••••"
                  className="w-full bg-transparent border-0 outline-none text-xs text-white py-3 placeholder-gray-600 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-primary hover:bg-primary-hover text-white rounded-xl py-3 text-xs font-semibold flex items-center justify-center gap-1.5 transition active:scale-95 disabled:opacity-50 mt-2"
            >
              {loading ? <RefreshCw className="h-4 w-4 animate-spin" /> : 'Get Started'}
            </button>
          </form>
        )}

        <div className="text-center mt-6 text-xs text-gray-500">
          Already have an account?{' '}
          <Link href="/login" className="text-primary hover:underline font-semibold">
            Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}

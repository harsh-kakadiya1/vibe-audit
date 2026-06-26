'use client';

import React, { useState, Suspense } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';

function MockGoogleSignInForm() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const redirectTo = searchParams.get('redirectTo') || '/auth/callback';

  const [customEmail, setCustomEmail] = useState('');
  const [error, setError] = useState('');

  const accounts = [
    { email: 'admin2026@gmail.com', name: 'admin2026', type: 'Administrator Account' },
    { email: 'developer@example.com', name: 'developer', type: 'Local Developer Account' },
  ];

  const handleSelectAccount = (email: string) => {
    const url = new URL(redirectTo, window.location.origin);
    url.searchParams.set('code', 'mock-google-oauth-code');
    url.searchParams.set('email', email);
    router.push(url.pathname + url.search);
  };

  const handleCustomSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.trim() || !customEmail.includes('@')) {
      setError('Please enter a valid email address');
      return;
    }
    handleSelectAccount(customEmail.trim());
  };

  return (
    <div className="w-full max-w-[420px] bg-[#0c0c0b] border border-[#1f2228] p-8 flex flex-col gap-6 shadow-2xl rounded-none">
      {/* Google Logo mockup */}
      <div className="flex flex-col items-center text-center">
        <svg className="h-8 w-8 mb-4" viewBox="0 0 24 24" width="24" height="24" xmlns="http://www.w3.org/2000/svg">
          <g transform="matrix(1, 0, 0, 1, 0, 0)">
            <path d="M21.35,11.1H12v2.7h5.38c-0.24,1.28 -0.96,2.37 -2.04,3.1v2.58h3.3c1.93,-1.78 3.04,-4.4 3.04,-7.4C21.68,11.83 21.56,11.4 21.35,11.1z" fill="#4285F4" />
            <path d="M12,20.6c2.6,0 4.78,-0.86 6.38,-2.34l-3.3,-2.58c-0.92,0.62 -2.1,0.98 -3.08,0.98 -2.37,0 -4.38,-1.6 -5.1,-3.75H3.34v2.66C4.94,18.77 8.24,20.6 12,20.6z" fill="#34A853" />
            <path d="M6.9,12.91c-0.18,-0.54 -0.28,-1.11 -0.28,-1.71c0,-0.6 0.1,-1.17 0.28,-1.71V6.83H3.34C2.73,8.06 2.38,9.45 2.38,11.2c0,1.75 0.35,3.14 0.96,4.37L6.9,12.91z" fill="#FBBC05" />
            <path d="M12,5.2c1.42,0 2.69,0.49 3.69,1.44l2.77,-2.77C16.78,2.29 14.6,1.4 12,1.4c-3.76,0 -7.06,1.83 -8.66,4.97l3.56,2.66c0.72,-2.15 2.73,-3.75 5.1,-3.75z" fill="#EA4335" />
          </g>
        </svg>
        <h1 className="text-xl font-normal text-white tracking-tight">Sign in with Google</h1>
        <p className="text-xs text-gray-400 mt-1.5 font-mono uppercase tracking-wider">Choose an account to continue to VibeAudit</p>
      </div>

      {/* Account List */}
      <div className="flex flex-col gap-2.5">
        {accounts.map((acc) => (
          <button
            key={acc.email}
            onClick={() => handleSelectAccount(acc.email)}
            className="w-full text-left p-4 border border-[#1f2228] bg-black/45 hover:bg-[#12141a] hover:border-gray-700 transition-colors duration-150 flex items-center justify-between group cursor-pointer rounded-none"
          >
            <div className="min-w-0">
              <div className="text-sm font-bold text-white group-hover:text-primary transition-colors">{acc.email}</div>
              <div className="text-[10px] text-gray-500 font-mono mt-0.5">{acc.type}</div>
            </div>
            <div className="h-6 w-6 rounded-full bg-neutral-900 border border-[#1f2228] flex items-center justify-center text-xs text-gray-400 group-hover:bg-primary/20 group-hover:text-primary transition-colors font-mono">
              →
            </div>
          </button>
        ))}
      </div>

      <div className="relative flex items-center justify-center my-1.5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-[#1f2228]" />
        </div>
        <span className="relative px-3 bg-[#0c0c0b] text-[10px] font-mono tracking-wider text-gray-500 uppercase">Or use another account</span>
      </div>

      {/* Custom Email Form */}
      <form onSubmit={handleCustomSubmit} className="flex flex-col gap-3">
        <div className="flex flex-col gap-1.5">
          <input
            type="text"
            placeholder="Enter custom email address..."
            value={customEmail}
            onChange={(e) => {
              setCustomEmail(e.target.value);
              if (error) setError('');
            }}
            className="w-full bg-[#060606] border border-[#1f2228] hover:border-neutral-700 focus:border-neutral-500 p-3 outline-none text-white text-xs placeholder-gray-500 font-sans tracking-wide transition-all duration-200 rounded-none"
          />
          {error && <span className="text-[10px] font-mono text-rose-500 uppercase mt-1">[{error}]</span>}
        </div>
        
        <button
          type="submit"
          className="w-full bg-white hover:bg-neutral-200 text-black p-3 text-xs font-bold uppercase tracking-wider transition-colors duration-200 cursor-pointer rounded-none"
        >
          Authenticate & Proceed
        </button>
      </form>

      <div className="text-[10px] text-gray-500 font-mono text-center mt-2">
        This is a secure offline mock authentication gateway.
      </div>
    </div>
  );
}

export default function MockGoogleSignInPage() {
  return (
    <div className="min-h-screen bg-[#060606] flex items-center justify-center p-4 font-sans selection:bg-neutral-800 selection:text-white">
      <Suspense fallback={
        <div className="text-gray-400 font-mono text-xs uppercase tracking-widest">
          Loading accounts...
        </div>
      }>
        <MockGoogleSignInForm />
      </Suspense>
    </div>
  );
}

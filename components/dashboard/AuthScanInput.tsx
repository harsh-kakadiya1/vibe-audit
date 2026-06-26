'use client';

import React, { useState } from 'react';
import { ArrowUp, Lock, ChevronDown, ChevronUp, Eye, EyeOff, ShieldCheck } from 'lucide-react';

export interface AuthScanOptions {
  authEnabled: boolean;
  loginUrl: string;
  loginEmail: string;
  loginPassword: string;
}

interface AuthScanInputProps {
  onSubmit: (url: string, auth?: AuthScanOptions) => Promise<void>;
  loading: boolean;
  placeholder?: string;
}

export default function AuthScanInput({ onSubmit, loading, placeholder }: AuthScanInputProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const [showAuth, setShowAuth] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [auth, setAuth] = useState<AuthScanOptions>({
    authEnabled: false,
    loginUrl: '',
    loginEmail: '',
    loginPassword: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a website URL');
      return;
    }

    let cleanUrl = url.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `https://${cleanUrl}`;
    }

    try {
      new URL(cleanUrl);
    } catch {
      setError('Invalid URL format (e.g., mysite.com or https://mysite.com)');
      return;
    }

    if (auth.authEnabled) {
      if (!auth.loginUrl.trim() || !auth.loginEmail.trim() || !auth.loginPassword.trim()) {
        setError('Please fill in all login credential fields or disable authenticated scan');
        return;
      }
    }

    await onSubmit(cleanUrl, auth.authEnabled ? auth : undefined);
  };

  const toggleAuth = () => {
    setShowAuth(!showAuth);
    setAuth(prev => ({ ...prev, authEnabled: !showAuth }));
  };

  return (
    <div className="w-full flex flex-col gap-0">
      {/* Main URL bar */}
      <form
        onSubmit={handleSubmit}
        style={{
          boxShadow: isFocused ? '0 0 0 2px #71717a' : 'none',
          borderColor: error ? 'rgba(239, 68, 68, 0.5)' : (isFocused ? '#ff6308' : '#1f2228'),
        }}
        className="relative flex items-center w-full px-5 py-3.5 rounded-none bg-[#0c0c0b] border transition-all duration-200"
      >
        <input
          type="text"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (error) setError('');
          }}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          disabled={loading}
          placeholder={placeholder || 'Enter website URL to audit...'}
          className="w-full bg-transparent border-0 outline-none text-white text-base placeholder-[#7d8187] font-sans font-normal tracking-[-0.025em] disabled:opacity-50"
        />

        {/* Auth toggle button */}
        <button
          type="button"
          onClick={toggleAuth}
          title="Authenticated scan (crawl dashboard + protected routes)"
          className={`shrink-0 flex items-center gap-1.5 mr-2 font-mono text-[9px] tracking-[0.8px] uppercase px-2.5 py-1.5 rounded-full border transition-all duration-200 ${
            auth.authEnabled
              ? 'border-[#ff6308]/60 bg-[#ff6308]/10 text-[#ff6308]'
              : 'border-[#1f2228] text-[#474747] hover:text-[#7d8187] hover:border-[#474747]'
          }`}
        >
          <Lock className="h-3 w-3" />
          <span className="hidden sm:inline">{auth.authEnabled ? 'Auth On' : 'Auth'}</span>
        </button>

        <button
          type="submit"
          disabled={loading}
          className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-[#1f2228] text-white hover:border-white transition-colors duration-200 active:scale-95 disabled:opacity-50"
          aria-label="Scan"
        >
          {loading ? (
            <div className="h-4 w-4 animate-spin rounded-full border border-t-transparent border-white" />
          ) : (
            <ArrowUp className="h-4 w-4 stroke-[1.5]" />
          )}
        </button>
      </form>

      {/* Auth credentials panel */}
      {showAuth && (
        <div className="border border-[#ff6308]/20 border-t-0 bg-[#0a0a09] p-4 flex flex-col gap-4 animate-in slide-in-from-top-2 duration-200">
          <div className="flex items-center gap-2 mb-1">
            <ShieldCheck className="h-3.5 w-3.5 text-[#ff6308]" />
            <span className="font-mono text-[9px] tracking-[1.4px] text-[#ff6308] uppercase font-bold">
              Authenticated Crawl — Dashboard &amp; Protected Routes
            </span>
          </div>
          <p className="font-mono text-[10px] text-[#474747] leading-relaxed">
            Credentials are used only during this scan and are <strong className="text-[#7d8187]">never stored</strong>. Transmitted over HTTPS only.
          </p>

          <div className="grid sm:grid-cols-3 gap-3">
            {/* Login URL */}
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[9px] tracking-[1px] uppercase text-[#474747]">Login Page URL</label>
              <input
                type="text"
                value={auth.loginUrl}
                onChange={e => setAuth(prev => ({ ...prev, loginUrl: e.target.value }))}
                placeholder="https://myapp.com/login"
                className="bg-[#0c0c0b] border border-[#1f2228] px-3 py-2 text-white text-[12px] font-sans outline-none focus:border-[#ff6308]/50 transition-colors rounded-none placeholder-[#474747]"
              />
            </div>

            {/* Email */}
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[9px] tracking-[1px] uppercase text-[#474747]">Email / Username</label>
              <input
                type="email"
                value={auth.loginEmail}
                onChange={e => setAuth(prev => ({ ...prev, loginEmail: e.target.value }))}
                placeholder="admin@yourapp.com"
                className="bg-[#0c0c0b] border border-[#1f2228] px-3 py-2 text-white text-[12px] font-sans outline-none focus:border-[#ff6308]/50 transition-colors rounded-none placeholder-[#474747]"
              />
            </div>

            {/* Password */}
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[9px] tracking-[1px] uppercase text-[#474747]">Password</label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={auth.loginPassword}
                  onChange={e => setAuth(prev => ({ ...prev, loginPassword: e.target.value }))}
                  placeholder="••••••••"
                  className="w-full bg-[#0c0c0b] border border-[#1f2228] px-3 py-2 pr-9 text-white text-[12px] font-sans outline-none focus:border-[#ff6308]/50 transition-colors rounded-none placeholder-[#474747]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#474747] hover:text-[#7d8187] transition-colors"
                >
                  {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                </button>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 text-[10px] font-mono text-[#474747]">
            <span className="h-1 w-1 rounded-full bg-[#ff6308]" />
            Playwright will navigate to your login page, fill these credentials, then crawl all internal routes
          </div>
        </div>
      )}

      {error && (
        <span className="text-xs text-rose-500 pl-1 pt-2 font-mono tracking-[0.1em] uppercase animate-in fade-in duration-150">
          [ {error} ]
        </span>
      )}
    </div>
  );
}

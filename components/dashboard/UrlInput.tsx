import React, { useState } from 'react';
import { ShieldCheck, ArrowRight, Sparkles } from 'lucide-react';

interface UrlInputProps {
  onSubmit: (url: string) => Promise<void>;
  loading: boolean;
  placeholder?: string;
  buttonText?: string;
  large?: boolean;
}

export default function UrlInput({ onSubmit, loading, placeholder, buttonText, large = false }: UrlInputProps) {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!url.trim()) {
      setError('Please enter a website URL');
      return;
    }

    // Basic URL structure check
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

    await onSubmit(cleanUrl);
  };

  return (
    <form onSubmit={handleSubmit} className="w-full max-w-2xl mx-auto flex flex-col gap-2 relative">
      <div className={`relative flex items-center p-1.5 rounded-2xl bg-black/40 border transition-all ${
        error ? 'border-rose-500/50' : 'border-gray-800 focus-within:border-primary focus-within:ring-1 focus-within:ring-primary/30'
      }`}>
        <div className="pl-4 pr-2 text-gray-500 shrink-0">
          <ShieldCheck className={`h-5 w-5 ${loading ? 'text-primary animate-pulse' : 'text-gray-500'}`} />
        </div>

        <input
          type="text"
          value={url}
          onChange={(e) => {
            setUrl(e.target.value);
            if (error) setError('');
          }}
          disabled={loading}
          placeholder={placeholder || 'Enter website URL (e.g., mycoolapp.com)'}
          className="w-full bg-transparent border-0 outline-none text-white text-sm py-2 px-1 placeholder-gray-500 font-mono disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={loading}
          className={`shrink-0 rounded-xl px-5 py-2.5 font-semibold text-xs transition-all flex items-center gap-1.5 active:scale-95 ${
            loading
              ? 'bg-gray-800 text-gray-400 cursor-not-allowed'
              : 'bg-primary hover:bg-primary-hover text-white shadow-lg shadow-primary/20 hover:shadow-primary/35'
          }`}
        >
          {loading ? (
            <>
              <div className="h-3 w-3 animate-spin rounded-full border-2 border-t-transparent border-gray-400"></div>
              Auditing...
            </>
          ) : (
            <>
              {buttonText || 'Analyze Site'}
              <ArrowRight className="h-3.5 w-3.5" />
            </>
          )}
        </button>
      </div>

      {error && (
        <span className="text-[11px] text-rose-400 pl-3 font-medium animate-fadeIn">
          {error}
        </span>
      )}
    </form>
  );
}

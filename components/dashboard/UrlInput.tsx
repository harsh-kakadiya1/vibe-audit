import React, { useState } from 'react';
import { ArrowUp } from 'lucide-react';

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
  const [isFocused, setIsFocused] = useState(false);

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
    <div className="w-full max-w-[600px] mx-auto flex flex-col gap-2.5">
      <form
        onSubmit={handleSubmit}
        style={{
          boxShadow: isFocused ? '0 0 0 2px #71717a' : 'none',
          borderColor: error ? 'rgba(239, 68, 68, 0.5)' : (isFocused ? '#2563eb' : '#1f2228'),
        }}
        className="relative flex items-center w-full px-5 py-3.5 rounded-[24px] bg-[#0c0c0b] border transition-all duration-200"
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
          placeholder={placeholder || 'Enter website URL...'}
          className="w-full bg-transparent border-0 outline-none text-white text-base placeholder-[#7d8187] font-sans font-normal tracking-[-0.025em] disabled:opacity-50"
        />

        <button
          type="submit"
          disabled={loading}
          className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-[#1f2228] text-white hover:border-white transition-colors duration-200 active:scale-95 disabled:opacity-50"
          aria-label={buttonText || 'Scan'}
        >
          {loading ? (
            <div className="h-4 w-4 animate-spin rounded-full border border-t-transparent border-white"></div>
          ) : (
            <ArrowUp className="h-4 w-4 stroke-[1.5]" />
          )}
        </button>
      </form>

      {error && (
        <span className="text-xs text-rose-500 pl-4 font-mono tracking-[0.1em] uppercase animate-fadeIn">
          [ {error} ]
        </span>
      )}
    </div>
  );
}

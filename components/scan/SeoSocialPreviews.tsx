'use client';

import React from 'react';

interface SeoMeta {
  title?: string;
  description?: string;
  ogTitle?: string;
  ogDescription?: string;
  ogImage?: string;
  ogUrl?: string;
  twitterCard?: string;
  twitterTitle?: string;
  twitterDescription?: string;
  twitterImage?: string;
  canonicalUrl?: string;
  hasJsonLd?: boolean;
  hasFaqSchema?: boolean;
  robots?: string;
}

interface SeoPreviewsProps {
  meta: SeoMeta;
  url?: string;
}

// ── Helpers ────────────────────────────────────────────────────────────────

function truncate(str: string | undefined, max: number): string {
  if (!str) return '';
  return str.length > max ? str.slice(0, max) + '...' : str;
}

function getDisplayUrl(rawUrl?: string): string {
  if (!rawUrl) return 'yoursite.com';
  try {
    const u = new URL(rawUrl);
    return (u.hostname + u.pathname).replace(/\/$/, '');
  } catch {
    return rawUrl;
  }
}

// ── Google Snippet Preview ─────────────────────────────────────────────────

function GoogleSnippet({ meta, url }: { meta: SeoMeta; url?: string }) {
  const displayUrl = getDisplayUrl(url || meta.ogUrl || meta.canonicalUrl);
  const title = meta.title || meta.ogTitle || 'No title tag found';
  const description = meta.description || meta.ogDescription || 'No meta description found.';

  const titleTooLong = (meta.title?.length ?? 0) > 60;
  const descTooLong = (meta.description?.length ?? 0) > 160;
  const titleMissing = !meta.title;
  const descMissing = !meta.description;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 mb-1">
        <div className="h-5 w-5 rounded-full bg-white/10 flex items-center justify-center">
          <svg viewBox="0 0 24 24" className="h-3 w-3 fill-white"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/></svg>
        </div>
        <span className="font-mono text-[10px] text-[#7d8187] uppercase tracking-wider">Google Search Preview</span>
      </div>

      {/* Simulated Google result */}
      <div className="bg-white rounded-xl p-4 font-sans">
        <div className="text-xs text-[#202124] mb-0.5 flex items-center gap-1">
          <div className="h-4 w-4 rounded-full bg-gray-200 flex-shrink-0" />
          <span className="text-gray-600 truncate">{displayUrl}</span>
        </div>
        <div className={`text-[18px] leading-tight font-normal mb-1 ${titleMissing ? 'text-rose-500' : 'text-[#1a0dab]'} truncate`}>
          {titleMissing ? '⚠ No title tag' : truncate(title, 60)}
        </div>
        <div className={`text-[13px] leading-relaxed ${descMissing ? 'text-rose-400 italic' : 'text-[#4d5156]'}`}>
          {descMissing ? 'No meta description. Google will auto-generate one (usually worse).' : truncate(description, 160)}
        </div>
      </div>

      {/* Issues */}
      <div className="flex flex-wrap gap-2">
        {titleMissing && <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">Missing title</span>}
        {titleTooLong && <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Title too long ({meta.title?.length} chars)</span>}
        {descMissing && <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">Missing description</span>}
        {descTooLong && <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Description too long ({meta.description?.length} chars)</span>}
        {!titleMissing && !titleTooLong && !descMissing && !descTooLong && (
          <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">✓ Title & description look good</span>
        )}
      </div>
    </div>
  );
}

// ── Twitter/X Card Preview ─────────────────────────────────────────────────

function TwitterCardPreview({ meta, url }: { meta: SeoMeta; url?: string }) {
  const title = meta.twitterTitle || meta.ogTitle || meta.title || 'No title';
  const description = meta.twitterDescription || meta.ogDescription || meta.description || '';
  const image = meta.twitterImage || meta.ogImage;
  const displayUrl = getDisplayUrl(url || meta.ogUrl);
  const hasLargeCard = meta.twitterCard === 'summary_large_image';
  const missingCard = !meta.twitterCard;
  const missingImage = !image;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 mb-1">
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-white"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-4.714-6.231-5.401 6.231H2.744l7.73-8.835L1.254 2.25H8.08l4.259 5.63zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
        <span className="font-mono text-[10px] text-[#7d8187] uppercase tracking-wider">X / Twitter Card Preview</span>
      </div>

      <div className="bg-black border border-[#2f3336] rounded-xl overflow-hidden font-sans">
        {hasLargeCard && image ? (
          <div className="w-full h-40 bg-[#1d1f23] flex items-center justify-center border-b border-[#2f3336]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="OG" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="160" viewBox="0 0 400 160"><rect fill="%231d1f23" width="400" height="160"/><text fill="%23666" font-family="monospace" font-size="12" x="50%" y="50%" text-anchor="middle" dominant-baseline="middle">Image failed to load</text></svg>'; }} />
          </div>
        ) : (
          <div className="w-full h-24 bg-[#1d1f23] flex items-center justify-center border-b border-[#2f3336]">
            <span className="text-[#666] text-xs font-mono">{missingImage ? 'No og:image set' : missingCard ? 'Set twitter:card="summary_large_image"' : 'Small card'}</span>
          </div>
        )}
        <div className="p-3">
          <div className="text-white text-sm font-medium truncate">{truncate(title, 70)}</div>
          <div className="text-[#71767b] text-xs mt-0.5 line-clamp-2">{truncate(description, 120)}</div>
          <div className="text-[#71767b] text-xs mt-1 flex items-center gap-1">
            <svg viewBox="0 0 24 24" className="h-3 w-3 fill-current"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zm6.93 6h-2.95c-.32-1.25-.78-2.45-1.38-3.56 1.84.63 3.37 1.91 4.33 3.56zM12 4.04c.83 1.2 1.48 2.53 1.91 3.96h-3.82c.43-1.43 1.08-2.76 1.91-3.96zM4.26 14C4.1 13.36 4 12.69 4 12s.1-1.36.26-2h3.38c-.08.66-.14 1.32-.14 2 0 .68.06 1.34.14 2H4.26zm.82 2h2.95c.32 1.25.78 2.45 1.38 3.56-1.84-.63-3.37-1.9-4.33-3.56zm2.95-8H5.08c.96-1.66 2.49-2.93 4.33-3.56C8.81 5.55 8.35 6.75 8.03 8zM12 19.96c-.83-1.2-1.48-2.53-1.91-3.96h3.82c-.43 1.43-1.08 2.76-1.91 3.96zM14.34 14H9.66c-.09-.66-.16-1.32-.16-2 0-.68.07-1.35.16-2h4.68c.09.65.16 1.32.16 2 0 .68-.07 1.34-.16 2zm.25 5.56c.6-1.11 1.06-2.31 1.38-3.56h2.95c-.96 1.65-2.49 2.93-4.33 3.56zM16.36 14c.08-.66.14-1.32.14-2 0-.68-.06-1.34-.14-2h3.38c.16.64.26 1.31.26 2s-.1 1.36-.26 2h-3.38z"/></svg>
            {displayUrl}
          </div>
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {missingCard && <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Missing twitter:card meta tag</span>}
        {missingImage && <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">No og:image (required for rich cards)</span>}
        {!missingCard && !missingImage && <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">✓ Twitter card looks good</span>}
      </div>
    </div>
  );
}

// ── LinkedIn / Facebook OG Preview ────────────────────────────────────────

function LinkedInPreview({ meta, url }: { meta: SeoMeta; url?: string }) {
  const title = meta.ogTitle || meta.title || 'No og:title';
  const description = meta.ogDescription || meta.description || '';
  const image = meta.ogImage;
  const displayUrl = getDisplayUrl(url || meta.ogUrl).replace(/^www\./, '').split('/')[0].toUpperCase();
  const missingOg = !meta.ogTitle && !meta.ogDescription;

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 mb-1">
        <svg viewBox="0 0 24 24" className="h-4 w-4 fill-[#0a66c2]"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
        <span className="font-mono text-[10px] text-[#7d8187] uppercase tracking-wider">LinkedIn / Facebook OG Preview</span>
      </div>

      <div className="bg-[#f3f2ef] rounded-lg overflow-hidden font-sans border border-[#d4d3cf]">
        {image ? (
          <div className="w-full h-36 bg-gray-200 overflow-hidden">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={image} alt="OG" className="w-full h-full object-cover" onError={(e) => { (e.target as HTMLImageElement).src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="144"><rect fill="%23e0e0e0" width="400" height="144"/><text fill="%23999" font-family="monospace" font-size="12" x="50%" y="50%" text-anchor="middle" dominant-baseline="middle">Image not loading</text></svg>'; }} />
          </div>
        ) : (
          <div className="w-full h-32 bg-gray-200 flex items-center justify-center">
            <span className="text-gray-400 text-xs font-mono">No og:image — plain link preview</span>
          </div>
        )}
        <div className="px-3 py-2.5 border-t border-[#d4d3cf]">
          <div className="text-[10px] text-[#666] uppercase mb-0.5">{displayUrl}</div>
          <div className="text-[#000000e6] text-sm font-semibold leading-tight truncate">{truncate(title, 65)}</div>
          {description && <div className="text-[#666] text-xs mt-0.5 line-clamp-2">{truncate(description, 120)}</div>}
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        {!meta.ogImage && <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20">Missing og:image (min 1200×630)</span>}
        {missingOg && <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Missing og:title / og:description</span>}
        {meta.ogImage && !missingOg && <span className="font-mono text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">✓ Open Graph looks good</span>}
      </div>
    </div>
  );
}

// ── AI Snippet readiness ───────────────────────────────────────────────────

function AiSnippetReadiness({ meta }: { meta: SeoMeta }) {
  const checks = [
    { label: 'JSON-LD structured data', pass: !!meta.hasJsonLd },
    { label: 'FAQ schema (for answer boxes)', pass: !!meta.hasFaqSchema },
    { label: 'Meta description present', pass: !!meta.description },
    { label: 'Title tag present', pass: !!meta.title },
    { label: 'Open Graph tags', pass: !!meta.ogTitle && !!meta.ogDescription },
    { label: 'Canonical URL', pass: !!meta.canonicalUrl },
  ];
  const passCount = checks.filter(c => c.pass).length;
  const score = Math.round((passCount / checks.length) * 100);

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between mb-1">
        <span className="font-mono text-[10px] text-[#7d8187] uppercase tracking-wider">AI Search Engine Readiness</span>
        <span className={`font-mono text-[11px] font-bold ${score >= 80 ? 'text-emerald-400' : score >= 50 ? 'text-amber-400' : 'text-rose-400'}`}>{score}%</span>
      </div>
      <div className="flex flex-col gap-2">
        {checks.map(({ label, pass }) => (
          <div key={label} className="flex items-center gap-2.5">
            <div className={`h-4 w-4 rounded-full flex items-center justify-center shrink-0 ${pass ? 'bg-emerald-500/10 border border-emerald-500/30' : 'bg-rose-500/10 border border-rose-500/30'}`}>
              <span className={`text-[8px] font-bold ${pass ? 'text-emerald-400' : 'text-rose-400'}`}>{pass ? '✓' : '✗'}</span>
            </div>
            <span className={`font-mono text-[10px] ${pass ? 'text-[#7d8187]' : 'text-gray-300'}`}>{label}</span>
          </div>
        ))}
      </div>
      <div className="font-mono text-[9px] text-[#474747] mt-1">
        Scores AI search readiness for ChatGPT, Gemini, Perplexity & Bing Copilot
      </div>
    </div>
  );
}

// ── Main export ────────────────────────────────────────────────────────────

export default function SeoSocialPreviews({ meta, url }: SeoPreviewsProps) {
  return (
    <div className="flex flex-col gap-6">
      <GoogleSnippet meta={meta} url={url} />
      <div className="border-t border-[#1f2228]" />
      <TwitterCardPreview meta={meta} url={url} />
      <div className="border-t border-[#1f2228]" />
      <LinkedInPreview meta={meta} url={url} />
      <div className="border-t border-[#1f2228]" />
      <AiSnippetReadiness meta={meta} />
    </div>
  );
}

export type { SeoMeta };

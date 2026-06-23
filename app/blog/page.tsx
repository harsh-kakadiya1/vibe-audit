'use client';

import React from 'react';
import Link from 'next/link';
import PublicLayout from '../../components/layout/PublicLayout';

const BLOG_POSTS = [
  {
    id: 5,
    title: 'The Magic of Merged Prompts: Fix 40+ Codebase Vulnerabilities in One Pass',
    excerpt: 'How VibeAudit’s custom prompt consolidation engine packages category-specific and all-in-one security, performance, and SEO fixes for one-click copy-pasting.',
    date: 'June 23, 2026',
    readTime: '3 min read',
    tag: 'Features',
    slug: 'merged-prompts-one-click-fixes',
  },
  {
    id: 4,
    title: 'Vibe-Coding Safely: How Freelancers & Agencies Scale Compliant Client Sites',
    excerpt: 'Why quick-build development loops ignore compliance regulations, and how prompt-based security auditing helps client sites grow.',
    date: 'June 23, 2026',
    readTime: '3 min read',
    tag: 'Workflow',
    slug: 'vibe-coding-agencies',
  },
  {
    id: 1,
    title: 'The Hidden Risks of Vibe Coding: Exposed Environment Variables',
    excerpt: 'How AI assistants generate database drivers and hardcode secrets in client bundles without warning developers.',
    date: 'June 22, 2026',
    readTime: '4 min read',
    tag: 'Security',
    slug: 'hidden-risks-vibe-coding',
  },
  {
    id: 2,
    title: 'Understanding Geo SEO & Crawler Blockades in Next.js Apps',
    excerpt: 'Analyzing middleware route constraints that inadvertently lock out search engine indexes across international nodes.',
    date: 'June 18, 2026',
    readTime: '6 min read',
    tag: 'SEO & Indexing',
    slug: 'geo-seo-crawler-blockades',
  },
  {
    id: 3,
    title: 'Benchmarking Scanner Performance: ThinkFast vs ThinkDeep',
    excerpt: 'Deep dive into our routing and analysis pipeline. Learn how we isolate geo locations and run compliance testing asynchronously.',
    date: 'June 11, 2026',
    readTime: '3 min read',
    tag: 'Engineering',
    slug: 'benchmarking-scanner-performance',
  },
];

export default function BlogPage() {
  return (
    <PublicLayout>
      <div className="max-w-[1000px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Header */}
        <div className="max-w-[650px] mb-16">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#1f2228] bg-[#141619] px-3.5 py-1.5">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2563eb]" />
            <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">
              VibeAudit Intel Log
            </span>
          </div>
          <h1 className="text-4xl sm:text-6xl font-sans tracking-[-0.03em] font-normal text-white mb-6">
            Tech, compliance & compliance loops.
          </h1>
          <p className="text-[#7d8187] text-base leading-relaxed tracking-[-0.01em]">
            Deep dives from the VibeAudit engineering team on securing AI-generated codebases, rate limiting, and optimizing international compliance.
          </p>
        </div>

        {/* Posts Grid */}
        <div className="grid md:grid-cols-2 gap-6">
          {BLOG_POSTS.map((post) => (
            <Link
              key={post.id}
              href={`/blog/${post.slug}`}
              className="border border-[#1f2228] bg-[#0c0c0b] p-6 hover:border-white transition-colors duration-300 flex flex-col justify-between group cursor-pointer"
            >
              <div>
                <div className="flex items-center justify-between font-mono text-[9px] text-[#474747] uppercase mb-6">
                  <span>{post.tag}</span>
                  <span>{post.readTime}</span>
                </div>
                <h3 className="text-white text-lg font-sans tracking-[-0.01em] font-medium leading-snug group-hover:text-[#2563eb] transition-colors duration-200 mb-4">
                  {post.title}
                </h3>
                <p className="text-[#7d8187] text-sm leading-relaxed mb-6">
                  {post.excerpt}
                </p>
              </div>
              <div className="border-t border-[#1f2228] pt-4 font-mono text-[10px] tracking-[1px] text-white uppercase flex items-center justify-between group-hover:pl-2 transition-all">
                <span>Read Post ↗</span>
                <span className="text-[#474747]">{post.date}</span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </PublicLayout>
  );
}

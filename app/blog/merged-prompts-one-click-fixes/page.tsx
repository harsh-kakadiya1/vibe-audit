'use client';

import React from 'react';
import PublicLayout from '../../../components/layout/PublicLayout';
import Link from 'next/link';

export default function MergedPromptsPost() {
  return (
    <PublicLayout>
      <div className="max-w-[700px] mx-auto px-4 sm:px-8 py-20 sm:py-32">
        {/* Navigation back */}
        <Link 
          href="/blog" 
          className="inline-flex items-center gap-2 font-mono text-[9px] tracking-[1.2px] text-[#7d8187] hover:text-white uppercase mb-8 transition-colors"
        >
          ← Back to Blog
        </Link>

        {/* Article Meta */}
        <div className="flex items-center gap-3 font-mono text-[9px] tracking-[1px] uppercase text-primary mb-4">
          <span className="text-white bg-[#141619] border border-primary/20 px-2 py-0.5 rounded">FEATURES</span>
          <span>•</span>
          <span>June 23, 2026</span>
          <span>•</span>
          <span>3 min read</span>
        </div>

        {/* Title */}
        <h1 className="text-3xl sm:text-5xl font-sans tracking-[-0.03em] font-normal text-white mb-8 leading-[1.1]">
          The Magic of Merged Prompts: Fix 40+ Codebase Vulnerabilities in One Pass
        </h1>

        {/* Author info */}
        <div className="flex items-center gap-3 border-y border-[#1f2228] py-4 mb-8">
          <span className="h-6 w-6 rounded-full bg-primary flex items-center justify-center font-mono text-[9px] text-white">VA</span>
          <div className="font-mono text-[10px] text-[#7d8187] uppercase tracking-wide">
            Published by <span className="text-white font-semibold">VibeAudit Editorial</span>
          </div>
        </div>

        {/* Content */}
        <article className="prose prose-invert text-[#7d8187] text-sm leading-relaxed flex flex-col gap-6 font-sans">
          <p>
            Vibe-coding with AI tools allows developers to build feature-rich web products at lightning speed. However, security audits often flag dozens of compliance, layout, performance, and SEO issues. 
          </p>

          <p>
            Traditional security platforms provide a list of tickets, requiring you to manually write a fix or copy suggestions one-by-one. When you have 40 different errors, copying and pasting 40 separate instructions ruins the flow and wastes precious minutes.
          </p>

          <h3 className="text-white text-base font-semibold mt-4">The Solution: Custom Unified Merged Prompts</h3>
          <p>
            VibeAudit introduces a feature that completely changes how you repair codebases: <strong>Merged Prompts</strong>. Instead of treating issues as separate tickets, VibeAudit lets you copy consolidated instructions in two convenient formats:
          </p>

          <div className="grid sm:grid-cols-2 gap-4 my-2">
            <div className="border border-[#1f2228] p-4 bg-black/25 rounded">
              <h4 className="text-white text-xs font-bold mb-1">Category-Specific Merge</h4>
              <p className="text-[11px] text-[#7d8187] leading-relaxed">
                Copy a unified prompt to fix all issues in a single category. Solve all 15 SEO errors, or all 10 security exposures, with one copy-paste.
              </p>
            </div>
            <div className="border border-primary/20 p-4 bg-primary/5 rounded">
              <h4 className="text-white text-xs font-bold mb-1">All-in-One Global Merge</h4>
              <p className="text-[11px] text-[#7d8187] leading-relaxed">
                Copy one massive, structured prompt that combines all security, performance, accessibility, and SEO fixes across the entire app.
              </p>
            </div>
          </div>

          <h3 className="text-white text-base font-semibold mt-4">Why No One Else Does It</h3>
          <p>
            Traditional static analysis tools are built for manual code-editors. They assume a human developer will open each file, read the warning, and write lines of code by hand. 
          </p>
          <p>
            VibeAudit is built specifically for the <strong>AI-generation era</strong>. We know you are coding inside tools like Cursor, Bolt.new, or Lovable. By giving you a single merged instruction set, you can hand it over to your AI assistant to apply all 40 changes across multiple files in a single pass.
          </p>

          <div className="border border-primary/20 bg-primary/5 p-5 rounded font-mono text-[11px] text-[#2563eb] my-4 leading-relaxed">
            <strong>Example of a Merged Prompt block:</strong><br/>
            <span className="text-gray-400">
              "Here are the combined codebase fixes. Apply them in one pass:<br/>
              1. In /app/api/auth/route.ts: verify session token before profiles load.<br/>
              2. In /components/Hero.tsx: add missing Aria tags to input forms.<br/>
              3. In /next.config.js: set strict Content-Security-Policy headers.<br/>
              Apply all changes now."
            </span>
          </div>

          <p>
            Skip the manual copy-paste routine. Consolidate your vulnerabilities, grab the merged prompt, and watch your AI assistant secure your entire app in seconds.
          </p>

          <p className="font-semibold text-white">
            VibeAudit is the only auditing tool designed for the speed of AI developers. Move fast, merge your prompts, and ship bulletproof client websites.
          </p>
        </article>
      </div>
    </PublicLayout>
  );
}

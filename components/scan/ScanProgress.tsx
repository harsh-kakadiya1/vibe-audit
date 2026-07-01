import React, { useEffect, useState } from 'react';
import { AlertCircle, ShieldAlert } from 'lucide-react';

interface ScanProgressProps {
  status: string;
  url: string;
  pagesScrawled: number;
  issuesFound: number;
}

const STEP_LOGS = [
  'Initializing headless browser session...',
  'Connecting to endpoint and checking robots.txt...',
  'Crawling pages recursively to extract DOM contents...',
  'Analyzing HTML source for security vulnerabilities...',
  'Evaluating response headers for CORS and security flags...',
  'Analyzing images and stylesheets for size optimizations...',
  'Extracting loaded JS client scripts for hardcoded credentials...',
  'Inspecting internal page nodes for SEO metadata compliance...',
  'Executing simulated SQL payloads for input validation...',
  'Compiling scan results and generating Groq AI fix prompts...',
];

export default function ScanProgress({ status, url, pagesScrawled, issuesFound }: ScanProgressProps) {
  const [logs, setLogs] = useState<string[]>(['Queueing crawl task...']);
  const [logIndex, setLogIndex] = useState(0);

  useEffect(() => {
    if (status === 'running') {
      const interval = setInterval(() => {
        if (logIndex < STEP_LOGS.length) {
          setLogs((prev) => [...prev, STEP_LOGS[logIndex]]);
          setLogIndex((prev) => prev + 1);
        }
      }, 3500);

      return () => clearInterval(interval);
    }
  }, [status, logIndex]);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-gray-900/60 bg-[#050506] p-6 md:p-8 shadow-2xl flex flex-col gap-5 w-full">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />

      {/* Header row */}
      <div className="relative z-10 flex items-center justify-between flex-wrap gap-3 border-b border-gray-900 pb-4">
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping" />
            <div className="relative h-9 w-9 rounded-full bg-primary/10 border border-primary/40 flex items-center justify-center">
              <ShieldAlert className="h-4 w-4 text-primary animate-pulse" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2 mb-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">Scan Running</span>
            </div>
            <p className="font-sans font-normal text-white text-sm" style={{ letterSpacing: '-0.01em' }}>
              Analyzing Site Security &amp; Performance
            </p>
          </div>
        </div>

        {/* Stats counters */}
        <div className="flex items-center gap-4">
          <div className="text-center">
            <span className="font-mono text-[9px] text-[#7d8187] uppercase block">Pages Crawled</span>
            <span className="font-mono text-lg font-bold text-gray-300">{pagesScrawled}</span>
          </div>
          <div className="h-8 w-px bg-gray-800" />
          <div className="text-center">
            <span className="font-mono text-[9px] text-[#7d8187] uppercase block">Issues Flagged</span>
            <span className="font-mono text-lg font-bold text-rose-400">{issuesFound}</span>
          </div>
        </div>
      </div>

      {/* URL pill */}
      <div className="relative z-10">
        <span className="font-mono text-[10px] text-gray-500 bg-black/40 border border-gray-900 px-3 py-1 rounded-full">
          {url}
        </span>
      </div>

      {/* Live Terminal Log */}
      <div className="relative z-10 w-full bg-black/80 border border-gray-900/60 rounded-xl p-4 font-mono text-xs text-[#7d8187] h-44 overflow-y-auto flex flex-col gap-1.5">
        {logs.map((log, idx) => (
          <div key={idx} className="flex items-start gap-2">
            <span className="text-primary font-bold shrink-0">{`>`}</span>
            <span className={idx === logs.length - 1 ? 'text-white' : 'text-[#7d8187]'}>
              {log}
            </span>
            {idx === logs.length - 1 && (
              <span className="inline-block w-1.5 h-3 bg-primary animate-pulse ml-0.5 shrink-0" />
            )}
          </div>
        ))}
      </div>

      <div className="relative z-10 flex items-center gap-2 text-xs text-gray-500 font-sans">
        <AlertCircle className="h-3.5 w-3.5" />
        <span>Scans usually take between 30–60 seconds to process.</span>
      </div>
    </div>
  );
}


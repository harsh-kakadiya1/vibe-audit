import React, { useEffect, useState } from 'react';
import { AlertCircle, CheckCircle2, ShieldAlert } from 'lucide-react';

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
    <div className="border border-[#1f2228] bg-black/45 backdrop-blur-md rounded-3xl p-8 max-w-2xl w-full mx-auto shadow-2xl relative overflow-hidden">
      {/* Background Glows */}
      <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-primary/5 blur-3xl"></div>
      <div className="absolute -bottom-12 -right-12 w-48 h-48 rounded-full bg-indigo-500/5 blur-3xl"></div>
 
      <div className="flex flex-col items-center text-center relative z-10">
        {/* Animated Scanner Ring */}
        <div className="relative mb-8">
          <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping"></div>
          <div className="relative h-20 w-20 rounded-full bg-primary/10 border-2 border-primary flex items-center justify-center">
            <ShieldAlert className="h-10 w-10 text-primary animate-pulse" />
          </div>
        </div>
 
        <h3 className="font-sans font-normal text-white text-luminous tracking-tight text-xl mb-2" style={{ letterSpacing: '-0.02em' }}>Analyzing Site Security & Performance</h3>
        <p className="text-sm text-gray-400 mb-6 font-mono break-all max-w-md bg-black/20 py-1.5 px-4 rounded-full border border-[#1f2228]">
          {url}
        </p>
 
        {/* Info stats */}
        <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-8 font-sans">
          <div className="bg-black/20 border border-[#1f2228] rounded-2xl p-3">
            <span className="text-[10px] font-mono tracking-[1px] uppercase text-gray-500 block">Pages Crawled</span>
            <span className="text-lg font-bold font-mono text-gray-300 mt-1 block">{pagesScrawled}</span>
          </div>
          <div className="bg-black/20 border border-[#1f2228] rounded-2xl p-3">
            <span className="text-[10px] font-mono tracking-[1px] uppercase text-gray-500 block">Issues Flagged</span>
            <span className="text-lg font-bold font-mono text-rose-400 mt-1 block">{issuesFound}</span>
          </div>
        </div>
 
        {/* Live Terminal Log */}
        <div className="w-full text-left bg-black/80 border border-[#1f2228] rounded-2xl p-4 font-mono text-xs text-[#7d8187] h-40 overflow-y-auto flex flex-col gap-2">
          {logs.map((log, idx) => (
            <div key={idx} className="flex items-start gap-2">
              <span className="text-primary font-bold">{`>`}</span>
              <span className={idx === logs.length - 1 ? 'text-white' : 'text-[#7d8187]'}>
                {log}
              </span>
              {idx === logs.length - 1 && (
                <span className="inline-block w-1.5 h-3 bg-primary animate-pulse ml-0.5"></span>
              )}
            </div>
          ))}
        </div>
 
        <div className="mt-6 flex items-center gap-2 text-xs text-gray-500 font-sans">
          <AlertCircle className="h-4 w-4" />
          <span>Scans usually take between 30–60 seconds to process.</span>
        </div>
      </div>
    </div>
  );
}

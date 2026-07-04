import React, { useEffect, useState, useRef } from 'react';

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

export default function ScanProgress({ status }: ScanProgressProps) {
  const [logs, setLogs] = useState<string[]>(['Queueing crawl task...']);
  const [logIndex, setLogIndex] = useState(0);
  const terminalRef = useRef<HTMLDivElement>(null);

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

  // Auto-scroll logic to simulate real-time scrolling logs
  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div 
      ref={terminalRef}
      className="relative z-10 w-full bg-black border border-gray-900 rounded-xl p-4 font-mono text-xs text-[#7d8187] h-52 overflow-y-auto flex flex-col gap-1.5 scrollbar-thin scrollbar-thumb-gray-800"
    >
      {logs.map((log, idx) => (
        <div key={idx} className="flex items-start gap-2 animate-in fade-in duration-200">
          <span className="text-primary font-bold shrink-0">{`>`}</span>
          <span className={idx === logs.length - 1 ? 'text-white font-medium' : 'text-gray-500'}>
            {log}
          </span>
          {idx === logs.length - 1 && (
            <span className="inline-block w-1.5 h-3 bg-primary animate-pulse ml-0.5 shrink-0" />
          )}
        </div>
      ))}
    </div>
  );
}

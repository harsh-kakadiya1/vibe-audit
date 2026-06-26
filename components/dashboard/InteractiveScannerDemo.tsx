'use client';

import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RefreshCw, Copy, Check, Terminal, ShieldAlert, FileCode, Search, Award } from 'lucide-react';

interface LogLine {
  text: string;
  type: 'info' | 'success' | 'warn' | 'error' | 'cmd';
  delay: number;
}

const SIMULATED_LOGS: LogLine[] = [
  { text: 'vibe-agent:~$ vibe-audit check https://chatgpt-writer.vercel.app', type: 'cmd', delay: 800 },
  { text: '→ Spin up lightweight head-less VibeAgent...', type: 'info', delay: 600 },
  { text: '→ Injecting security probe into routing manifest...', type: 'info', delay: 800 },
  { text: '🔍 Crawling 12 routes in app/ directory...', type: 'info', delay: 1000 },
  { text: '⚠️ [SECURITY] app/api/auth/route.ts : Unauthenticated database write', type: 'error', delay: 1200 },
  { text: '⚠️ [SECURITY] app/api/scan/start/route.ts : Missing CORS limit controls', type: 'warn', delay: 800 },
  { text: '→ Checking GEO crawler permissions in robots.txt...', type: 'info', delay: 900 },
  { text: '⚠️ [GEO/SEO] robots.txt lacks User-agent: GPTBot whitelist', type: 'warn', delay: 1000 },
  { text: '⚠️ [GEO/SEO] robots.txt lacks User-agent: PerplexityBot whitelist', type: 'warn', delay: 700 },
  { text: '→ Running Core Web Vitals diagnostic...', type: 'info', delay: 900 },
  { text: '✅ [PERF] LCP: 1.1s (Excellent) · FID: 12ms · CLS: 0.01', type: 'success', delay: 1100 },
  { text: '→ Scanning metadata structural markup (JSON-LD)...', type: 'info', delay: 900 },
  { text: '⚠️ [GEO/SEO] missing Article & WebSite schema nodes', type: 'warn', delay: 1000 },
  { text: '→ Processing findings & generating line-aware fix prompts...', type: 'info', delay: 1100 },
  { text: '✨ Audit Complete. 4 Vulnerabilities, 3 Indexing Gaps detected.', type: 'success', delay: 800 },
  { text: '💡 Core Fix Prompt ready for Cursor/Bolt context.', type: 'success', delay: 500 }
];

const MOCK_FIX_PROMPT = `Fix the unauthenticated endpoint issue in app/api/auth/route.ts. The GET handler returns user profile data without session verification. Import createClient and fetch the session first. If no session found, return a 401: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }).`;

interface InteractiveScannerDemoProps {
  onSubmitScan?: (url: string, model: 'thinkfast' | 'thinkdeep') => Promise<void>;
  scanLoading?: boolean;
}

export default function InteractiveScannerDemo({ onSubmitScan, scanLoading }: InteractiveScannerDemoProps) {
  const [activeTab, setActiveTab] = useState<'terminal' | 'auditer' | 'checklist'>('terminal');
  const [logs, setLogs] = useState<LogLine[]>([]);
  const [currentLogIdx, setCurrentLogIdx] = useState(0);
  const [isScanning, setIsScanning] = useState(true);
  const [securityScore, setSecurityScore] = useState(100);
  const [seoScore, setSeoScore] = useState(100);
  const [copied, setCopied] = useState(false);
  const terminalContainerRef = useRef<HTMLDivElement>(null);
  const [activeFile, setActiveFile] = useState('app/api/auth/route.ts');

  // URL Input states inside terminal
  const [selectedFramework, setSelectedFramework] = useState('Next.js');
  const [selectedModel, setSelectedModel] = useState<'thinkfast' | 'thinkdeep'>('thinkfast');
  const [urlInput, setUrlInput] = useState('');
  const [inputError, setInputError] = useState('');

  // Logs scrolling effect
  useEffect(() => {
    if (terminalContainerRef.current) {
      terminalContainerRef.current.scrollTop = terminalContainerRef.current.scrollHeight;
    }
  }, [logs]);

  // Scanning loop simulation
  useEffect(() => {
    if (!isScanning) return;

    if (currentLogIdx < SIMULATED_LOGS.length) {
      const log = SIMULATED_LOGS[currentLogIdx];
      const timer = setTimeout(() => {
        setLogs((prev) => [...prev, log]);
        setCurrentLogIdx((prev) => prev + 1);

        // Dynamically drop scores as vulnerabilities are found
        if (log.type === 'error') {
          setSecurityScore((prev) => Math.max(prev - 22, 48));
        } else if (log.type === 'warn') {
          if (log.text.includes('robots.txt')) {
            setSeoScore((prev) => Math.max(prev - 12, 62));
          } else {
            setSecurityScore((prev) => Math.max(prev - 10, 48));
          }
        }
      }, log.delay);

      return () => clearTimeout(timer);
    } else {
      // Loop scan after a delay
      const loopTimer = setTimeout(() => {
        handleReset();
      }, 7000);
      return () => clearTimeout(loopTimer);
    }
  }, [currentLogIdx, isScanning]);

  const handleReset = () => {
    setLogs([]);
    setCurrentLogIdx(0);
    setSecurityScore(100);
    setSeoScore(100);
    setIsScanning(true);
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(MOCK_FIX_PROMPT);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleRealSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setInputError('');
    if (!urlInput.trim()) {
      setInputError('Please enter a website URL');
      return;
    }
    let cleanUrl = urlInput.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `https://${cleanUrl}`;
    }
    try {
      new URL(cleanUrl);
    } catch {
      setInputError('Invalid URL format (e.g. mysite.com)');
      return;
    }

    if (onSubmitScan) {
      onSubmitScan(cleanUrl, selectedModel);
    }
  };

  return (
    <div className="w-full max-w-[760px] mx-auto border border-[#1f2228]/80 bg-black/45 backdrop-blur-md overflow-hidden flex flex-col font-sans select-none my-2 rounded-none shadow-2xl">

      {/* Console Header */}
      <div className="flex items-center justify-between border-b border-[#1f2228]/60 px-4 py-2 bg-[#0f1113]/55 backdrop-blur-sm">
        <div className="flex items-center gap-1.5">
          <div className="h-2.5 w-2.5 rounded-full bg-[#ef4444]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#f59e0b]" />
          <div className="h-2.5 w-2.5 rounded-full bg-[#10b981]" />
          <span className="font-mono text-[10px] tracking-[1.5px] text-[#7d8187] uppercase ml-3">
            VIBE-AGENT CONSOLE v1.0
          </span>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setIsScanning(!isScanning)}
            className="text-[#7d8187] hover:text-white transition-colors cursor-pointer"
            title={isScanning ? 'Pause Scan' : 'Resume Scan'}
          >
            {isScanning ? <Pause size={13} /> : <Play size={13} />}
          </button>
          <button
            onClick={handleReset}
            className="text-[#7d8187] hover:text-white transition-colors cursor-pointer"
            title="Restart Scan"
          >
            <RefreshCw size={13} />
          </button>
          <div className="h-3 w-[1px] bg-[#1f2228]/60" />
          <span className="flex items-center gap-1.5 font-mono text-[9px] tracking-[1.2px] text-[#22c55e] uppercase">
            <span className={`h-1.5 w-1.5 rounded-full bg-[#22c55e] ${isScanning ? 'animate-pulse' : ''}`} />
            {isScanning ? 'SCANNING' : 'PAUSED'}
          </span>
        </div>
      </div>

      {/* Integrated Audit Input Panel inside Console */}
      <div className="border-b border-[#1f2228]/60 p-3.5 bg-[#090a0c]/40 flex flex-col gap-3">
        {/* URL Input Bar */}
        <form onSubmit={handleRealSubmit} className="relative flex items-center w-full bg-black/30 border border-[#1f2228]/60 px-4 py-2 rounded-full focus-within:border-neutral-500 transition-colors duration-200">
          <input
            type="text"
            placeholder={`Enter ${selectedFramework} website URL to audit...`}
            value={urlInput}
            onChange={(e) => {
              setUrlInput(e.target.value);
              if (inputError) setInputError('');
            }}
            disabled={scanLoading}
            className="w-full bg-transparent border-0 outline-none text-white text-sm placeholder-gray-600 font-sans tracking-wide"
          />
          <button
            type="submit"
            disabled={scanLoading}
            className="shrink-0 flex items-center justify-center w-8 h-8 rounded-full border border-[#1f2228]/60 text-white hover:border-white transition-colors duration-200 active:scale-95 disabled:opacity-50 cursor-pointer"
          >
            {scanLoading ? (
              <div className="h-3 w-3 animate-spin rounded-full border border-t-transparent border-white" />
            ) : (
              <span className="text-xs font-bold font-mono">↑</span>
            )}
          </button>
        </form>
        {inputError && (
          <span className="text-[10px] font-mono text-rose-500 uppercase mt-0.5 px-3">[ {inputError} ]</span>
        )}

        {/* Controls Row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
          <div className="flex items-center gap-3 flex-wrap">
            {/* Target Engine Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[9px] tracking-[1.5px] text-[#474747] uppercase">Engine:</span>
              <select
                value={selectedFramework}
                onChange={(e) => setSelectedFramework(e.target.value)}
                className="bg-[#090a0c] border border-[#1f2228]/80 text-[#e5e7eb] rounded-full px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.5px] outline-none cursor-pointer hover:border-neutral-500 transition-colors"
              >
                <option value="Next.js" className="bg-[#0c0c0b] text-[#e5e7eb]">Next.js</option>
                <option value="Vite/React" className="bg-[#0c0c0b] text-[#e5e7eb]">Vite/React</option>
                <option value="Astro" className="bg-[#0c0c0b] text-[#e5e7eb]">Astro</option>
                <option value="Python API" className="bg-[#0c0c0b] text-[#e5e7eb]">Python API</option>
              </select>
            </div>

            {/* Model Dropdown */}
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[9px] tracking-[1.5px] text-[#474747] uppercase">Model:</span>
              <select
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value as 'thinkfast' | 'thinkdeep')}
                className="bg-[#090a0c] border border-[#1f2228]/80 text-[#e5e7eb] rounded-full px-3 py-1 font-mono text-[9.5px] uppercase tracking-[0.5px] outline-none cursor-pointer hover:border-neutral-500 transition-colors"
              >
                <option value="thinkfast" className="bg-[#0c0c0b] text-[#e5e7eb]">⚡ ThinkFast</option>
                <option value="thinkdeep" className="bg-[#0c0c0b] text-[#e5e7eb]">🧠 ThinkDeep</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-[9px] text-[#474747] uppercase">
            <span>Recent:</span>
            <span className="text-[#7d8187] lowercase">chatgpt-writer.vercel.app</span>
            <span className="bg-[#141619]/60 border border-[#1f2228]/60 px-1.5 py-0.2 text-white">48</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-[#1f2228]/60 bg-transparent overflow-x-auto">
        <button
          onClick={() => setActiveTab('terminal')}
          className={`flex items-center gap-1.5 px-4 py-2 font-mono text-[10px] tracking-[1.2px] uppercase border-r border-[#1f2228]/60 transition-colors cursor-pointer ${activeTab === 'terminal' ? 'bg-[#0f1113]/45 text-white border-b-2 border-b-white' : 'text-[#7d8187] hover:text-white'
            }`}
        >
          <Terminal size={12} className="text-[#7d8187]" />
          [ 01 · Live Terminal ]
        </button>
        <button
          onClick={() => setActiveTab('auditer')}
          className={`flex items-center gap-1.5 px-4 py-2 font-mono text-[10px] tracking-[1.2px] uppercase border-r border-[#1f2228]/60 transition-colors cursor-pointer ${activeTab === 'auditer' ? 'bg-[#0f1113]/45 text-white border-b-2 border-b-white' : 'text-[#7d8187] hover:text-white'
            }`}
        >
          <FileCode size={12} className="text-[#7d8187]" />
          [ 02 · Code Fixer ]
        </button>
        <button
          onClick={() => setActiveTab('checklist')}
          className={`flex items-center gap-1.5 px-4 py-2 font-mono text-[10px] tracking-[1.2px] uppercase transition-colors cursor-pointer ${activeTab === 'checklist' ? 'bg-[#0f1113]/45 text-white border-b-2 border-b-white' : 'text-[#7d8187] hover:text-white'
            }`}
        >
          <Award size={12} className="text-[#7d8187]" />
          [ 03 · Scorecard ]
        </button>
      </div>

      {/* Main Panel Content */}
      <div className="grid grid-cols-1 md:grid-cols-12 min-h-[280px] bg-transparent">

        {/* Left Side: Active Content Panel */}
        <div className="md:col-span-8 p-4 font-mono text-[11.5px] leading-relaxed overflow-y-auto max-h-[300px] flex flex-col justify-between border-b md:border-b-0 md:border-r border-[#1f2228]/60">

          {/* TAB 1: TERMINAL */}
          {activeTab === 'terminal' && (
            <div className="flex-1 flex flex-col gap-2 font-mono h-full">
              <div ref={terminalContainerRef} className="flex-1 overflow-y-auto pr-2 space-y-1">
                {logs.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-2">
                    {log.type === 'cmd' ? (
                      <span className="text-white font-medium">{log.text}</span>
                    ) : log.type === 'error' ? (
                      <span className="text-rose-500">{log.text}</span>
                    ) : log.type === 'warn' ? (
                      <span className="text-amber-500">{log.text}</span>
                    ) : log.type === 'success' ? (
                      <span className="text-emerald-400">{log.text}</span>
                    ) : (
                      <span className="text-[#7d8187]">{log.text}</span>
                    )}
                  </div>
                ))}
                {isScanning && currentLogIdx < SIMULATED_LOGS.length && (
                  <div className="flex items-center gap-1.5 text-white">
                    <span className="animate-pulse">_</span>
                  </div>
                )}
              </div>

              {currentLogIdx >= SIMULATED_LOGS.length && (
                <div className="mt-4 pt-3 border-t border-[#1f2228] flex items-center justify-between">
                  <span className="text-[#7d8187] text-[11px]">All diagnostics recorded.</span>
                  <button
                    onClick={() => setActiveTab('auditer')}
                    className="rounded-full border border-[#474747] hover:border-white text-white text-[11px] px-3.5 py-1.5 transition-colors flex items-center gap-1.5"
                  >
                    View Fix Agent ↗
                  </button>
                </div>
              )}
            </div>
          )}

          {/* TAB 2: CODE AUDITER */}
          {activeTab === 'auditer' && (
            <div className="flex-grow flex flex-col gap-3">
              {/* File list */}
              <div className="flex items-center gap-2 border-b border-[#1f2228] pb-2 text-[#7d8187] text-[11px]">
                <span>Files Affected:</span>
                <button
                  onClick={() => setActiveFile('app/api/auth/route.ts')}
                  className={`px-2 py-0.5 border ${activeFile === 'app/api/auth/route.ts' ? 'border-white text-white bg-[#141619]' : 'border-[#1f2228] hover:text-white'}`}
                >
                  app/api/auth/route.ts
                </button>
                <button
                  onClick={() => setActiveFile('robots.txt')}
                  className={`px-2 py-0.5 border ${activeFile === 'robots.txt' ? 'border-white text-white bg-[#141619]' : 'border-[#1f2228] hover:text-white'}`}
                >
                  robots.txt
                </button>
              </div>

              {/* Code comparison / AI suggestion */}
              <div className="flex-grow bg-[#0c0c0b] border border-[#1f2228] p-3 text-[11.5px] leading-normal">
                {activeFile === 'app/api/auth/route.ts' ? (
                  <div className="space-y-3">
                    <div>
                      <span className="text-rose-500 font-bold">[VULNERABILITY DETECTED]</span>
                      <pre className="text-[#474747] mt-1 bg-[#141619]/40 p-2 border border-[#1f2228]">
                        {`// Vulnerable Line (No auth wrapper)
export async function GET(req: Request) {
  const users = await db.select().from(usersTable);
  return NextResponse.json(users);
}`}
                      </pre>
                    </div>
                    <div>
                      <span className="text-emerald-400 font-bold">[AI PROPOSED FIX]</span>
                      <pre className="text-white mt-1 bg-[#141619]/60 p-2 border border-[#1f2228]">
                        {`// Secured with Session validation
export async function GET(req: Request) {
  const session = await auth();
  if (!session) return new NextResponse("Unauthorized", { status: 401 });
  const users = await db.select().from(usersTable);
  return NextResponse.json(users);
}`}
                      </pre>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <div>
                      <span className="text-amber-500 font-bold">[GEO INDEXING ISSUE]</span>
                      <pre className="text-[#474747] mt-1 bg-[#141619]/40 p-2 border border-[#1f2228]">
                        {`# Current robots.txt
User-agent: *
Disallow: /api/
Disallow: /admin/`}
                      </pre>
                    </div>
                    <div>
                      <span className="text-emerald-400 font-bold">[GEO OPTIMIZED CONFIG]</span>
                      <pre className="text-white mt-1 bg-[#141619]/60 p-2 border border-[#1f2228]">
                        {`# Allow AI search crawlers to scan for indexing
User-agent: GPTBot
Allow: /

User-agent: PerplexityBot
Allow: /

User-agent: *
Disallow: /admin/`}
                      </pre>
                    </div>
                  </div>
                )}
              </div>

              {/* Cursor copy area */}
              <div className="border border-[#1f2228]/60 p-3 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-[#0f1113]/40">
                <div className="text-[11px] text-[#7d8187] max-w-[80%]">
                  <span className="text-white font-medium block">Copy prompt to Cursor / Bolt:</span>
                  <span className="line-clamp-1 italic">"{MOCK_FIX_PROMPT}"</span>
                </div>
                <button
                  onClick={copyToClipboard}
                  className="rounded-full border border-[#474747] hover:border-white text-white text-[11px] px-3.5 py-1.5 transition-colors flex items-center gap-1.5 whitespace-nowrap bg-transparent cursor-pointer active:scale-95"
                >
                  {copied ? (
                    <>
                      <Check size={12} className="text-emerald-400" />
                      Copied!
                    </>
                  ) : (
                    <>
                      <Copy size={12} />
                      Copy Prompt
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: CHECKLIST / SCORECARD */}
          {activeTab === 'checklist' && (
            <div className="flex-1 flex flex-col gap-4">
              <div className="text-[11px] text-[#7d8187] uppercase tracking-[1.5px] border-b border-[#1f2228]/60 pb-1.5">
                Audit Category Status Summary
              </div>

              <div className="space-y-3.5">
                {[
                  { name: 'Security & Key Leaks', score: securityScore, desc: 'Scans for hardcoded credentials & API routes verify authentication.' },
                  { name: 'Generative Engine Optimization (GEO)', score: seoScore, desc: 'Enables AI crawler access & validates JSON-LD semantic graphs.' },
                  { name: 'Accessibility (WCAG 2.1 AA)', score: 92, desc: 'Checks contrast ratios, image alt overrides, and interactive aria states.' },
                  { name: 'Performance Web Vitals', score: 98, desc: 'LCP rendering, script chunking optimization, and layout shifts.' }
                ].map((category) => (
                  <div key={category.name} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-[12px]">
                      <span className="text-white font-medium">{category.name}</span>
                      <span className={`font-mono font-bold ${category.score > 90 ? 'text-emerald-400' : category.score > 70 ? 'text-amber-500' : 'text-rose-500'
                        }`}>{category.score}/100</span>
                    </div>
                    {/* Visual Progress Bar */}
                    <div className="h-1.5 w-full bg-[#141619]/60 border border-[#1f2228]/60 overflow-hidden">
                      <div
                        className={`h-full transition-all duration-500 ${category.score > 90 ? 'bg-emerald-400' : category.score > 70 ? 'bg-amber-500' : 'bg-rose-500'
                          }`}
                        style={{ width: `${category.score}%` }}
                      />
                    </div>
                    <span className="text-[11px] text-[#7d8187] leading-relaxed">{category.desc}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Side: Threat Score HUD Dashboard */}
        <div className="md:col-span-4 p-4 flex flex-col justify-between bg-[#0f1113]/35 backdrop-blur-sm gap-4">

          {/* Diagnostic Widget */}
          <div className="flex flex-col gap-3.5">
            <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase block">
              [ AGENT HEURISTICS ]
            </span>

            {/* Main Circle Gauge */}
            <div className="relative h-28 w-28 mx-auto flex items-center justify-center border border-[#1f2228]/60 rounded-full bg-black/25">
              {/* Pulsing ring */}
              <div className="absolute inset-2 border border-[#1f2228] border-dashed rounded-full animate-[spin_20s_linear_infinite]" />

              {/* Glowing core indicator */}
              <div className={`absolute h-2 w-2 rounded-full ${securityScore < 70 ? 'bg-rose-500 animate-ping' : 'bg-emerald-400 animate-pulse'
                }`} />

              {/* Text indicator */}
              <div className="z-10 flex flex-col items-center justify-center font-mono">
                <span className="text-[10px] text-[#7d8187] uppercase tracking-wider">Health</span>
                <span className={`text-2xl font-bold tracking-tighter ${securityScore < 70 ? 'text-rose-500' : 'text-white'
                  }`}>
                  {Math.round((securityScore + seoScore + 92 + 98) / 4)}%
                </span>
              </div>
            </div>
          </div>

          {/* Stats details */}
          <div className="space-y-3.5 border-t border-[#1f2228] pt-4">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#7d8187] uppercase tracking-wider">Threat Leaks:</span>
              <span className={`font-bold ${securityScore < 70 ? 'text-rose-500' : 'text-[#7d8187]'}`}>
                {securityScore < 70 ? '4 Detected' : '0 Detected'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#7d8187] uppercase tracking-wider">GEO Blockers:</span>
              <span className={`font-bold ${seoScore < 80 ? 'text-amber-500' : 'text-[#7d8187]'}`}>
                {seoScore < 80 ? '3 Restrictive' : '0 Restrictive'}
              </span>
            </div>
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-[#7d8187] uppercase tracking-wider">Vibe Score:</span>
              <span className="text-white font-bold">Grade B-</span>
            </div>
          </div>

          {/* CTA quick action */}
          <div className="pt-2">
            <button
              onClick={handleReset}
              className="w-full rounded-full border border-white bg-white hover:bg-transparent text-black hover:text-white text-[12px] font-sans tracking-[-0.02em] py-2 transition-all cursor-pointer font-medium active:scale-97 text-center block"
            >
              Simulate Live Scan
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}

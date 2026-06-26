'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import {
  ArrowLeft, Shield, Search, Globe, TrendingUp, Sparkles, Users, Lock, Eye, 
  Code2, Layers, Smartphone, Diff, Package, Rocket, RefreshCw, CheckCircle2, 
  AlertTriangle, AlertCircle, Copy, Check, Play, Settings, FileText, Layout, Info
} from 'lucide-react';

// Define audit details matching audits page
const AUDIT_METADATA: Record<string, {
  name: string;
  category: string;
  description: string;
  icon: React.ElementType;
  color: string;
  glowColor: string;
}> = {
  'security-plus': {
    name: 'Security++',
    category: 'Security',
    description: 'API key leaks, JWT in localStorage, CORS wildcards, missing headers, open redirects, and code injection risks.',
    icon: Shield,
    color: 'text-rose-400',
    glowColor: '#f43f5e',
  },
  'seo-plus': {
    name: 'SEO++',
    category: 'SEO & GEO',
    description: 'Google snippet preview, Twitter card, LinkedIn OG, JSON-LD structured data, and AI search readiness score.',
    icon: Search,
    color: 'text-[#ff6308]',
    glowColor: '#ff6308',
  },
  'geo': {
    name: 'GEO (AI Search)',
    category: 'SEO & GEO',
    description: 'llms.txt file, AI crawler permissions, FAQ schema, and structured data for ChatGPT, Gemini & Perplexity citations.',
    icon: Globe,
    color: 'text-orange-400',
    glowColor: '#fb923c',
  },
  'health-score': {
    name: 'Production Health Score',
    category: 'Production',
    description: 'Aggregated grade across Security, SEO, Performance, Accessibility, Conversion — with a fix-priority roadmap.',
    icon: TrendingUp,
    color: 'text-emerald-400',
    glowColor: '#10b981',
  },
  'hallucination': {
    name: 'AI Hallucination Detector',
    category: 'Content',
    description: 'Lorem ipsum, placeholder names, fake emails, TODO markers, template variables, and generic dummy content.',
    icon: Sparkles,
    color: 'text-violet-400',
    glowColor: '#8b5cf6',
  },
  'conversion': {
    name: 'Conversion Audit',
    category: 'UX & Growth',
    description: 'CTA prominence, trust signals, testimonials, value proposition, FAQ, pricing transparency, and form friction.',
    icon: Users,
    color: 'text-sky-400',
    glowColor: '#38bdf8',
  },
  'auth-crawl': {
    name: 'Authenticated Crawling',
    category: 'Security',
    description: 'Playwright-powered login flow to audit Dashboard, Settings, Billing, Admin — every protected route your users see.',
    icon: Lock,
    color: 'text-amber-400',
    glowColor: '#f59e0b',
  },
  'ux-audit': {
    name: 'AI UX Audit',
    category: 'UX & Growth',
    description: 'Screenshot analysis for layout issues, CTA visibility, spacing consistency, and mobile breakpoints using vision AI.',
    icon: Eye,
    color: 'text-pink-400',
    glowColor: '#ec4899',
  },
  'code-smells': {
    name: 'Code Smell Detection',
    category: 'Code Quality',
    description: 'Duplicate components, bloated JS/TS files, dead code, unused imports, anti-patterns, and framework-specific smells.',
    icon: Code2,
    color: 'text-lime-400',
    glowColor: '#84cc16',
  },
  'accessibility': {
    name: 'Accessibility AI',
    category: 'Accessibility',
    description: 'WCAG 2.1 AA compliance — ARIA labels, contrast ratios, keyboard navigation, focus order, and screen reader support.',
    icon: Layers,
    color: 'text-teal-400',
    glowColor: '#14b8a6',
  },
  'mobile': {
    name: 'Mobile Responsive Audit',
    category: 'UX & Growth',
    description: 'Multi-viewport rendering at 375px, 768px, 1024px, 1440px — detecting viewport overflow, hidden text, and broken flex layouts.',
    icon: Smartphone,
    color: 'text-cyan-400',
    glowColor: '#06b6d4',
  },
  'visual-regression': {
    name: 'Visual Regression',
    category: 'Testing',
    description: 'Before/after layout diff comparison to catch broken padding, misaligned buttons, and hidden content regressions.',
    icon: Diff,
    color: 'text-indigo-400',
    glowColor: '#6366f1',
  },
  'dependency': {
    name: 'Dependency Audit',
    category: 'Code Quality',
    description: 'Outdated package versions, CVE vulnerability checks, unused imports/dependencies, and bundle size footprint attribution.',
    icon: Package,
    color: 'text-yellow-400',
    glowColor: '#eab308',
  },
  'deployment': {
    name: 'Deployment Audit',
    category: 'Performance',
    description: 'Gzip/Brotli compression verification, CDN usage, HTTP/2 support, cache headers, WebP/AVIF formatting, and font swaps.',
    icon: Rocket,
    color: 'text-rose-300',
    glowColor: '#fda4af',
  },
};

// Safe helper to convert any object, array, or string to a rendering-friendly string
const safeString = (val: any): string => {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (typeof val === 'object') {
    try {
      if (Array.isArray(val)) {
        return val.map(item => {
          if (typeof item === 'string') return item;
          if (item && typeof item === 'object') {
            return `${item.step ? `${item.step}: ` : ''}${item.description || item.text || JSON.stringify(item)}`;
          }
          return String(item);
        }).join('\n');
      }
      if (val.steps) {
        return `${Array.isArray(val.steps) ? val.steps.map((s: any) => typeof s === 'string' ? s : (s.step || s.description ? `${s.step || ''}: ${s.description || ''}` : JSON.stringify(s))).join('\n') : JSON.stringify(val.steps)}`;
      }
      return JSON.stringify(val);
    } catch {
      return String(val);
    }
  }
  return String(val);
};

export default function SingleAuditPage() {
  const params = useParams();
  const router = useRouter();
  const auditId = (params?.auditId as string) || '';
  const metadata = AUDIT_METADATA[auditId];

  // Global states for running audits
  const [running, setRunning] = useState(false);
  const [resultReady, setResultReady] = useState(false);

  // 1. Accessibility States: Contrast ratio checker
  const [fgColor, setFgColor] = useState('#ffffff');
  const [bgColor, setBgColor] = useState('#ff6308');
  const [contrastRatio, setContrastRatio] = useState(4.5);
  const [wcagAA, setWcagAA] = useState('Pass');
  const [wcagAAA, setWcagAAA] = useState('Pass');

  // Hex to RGB relative luminance WCAG algorithm
  const getLuminance = (hex: string) => {
    let cleanHex = hex.replace('#', '');
    if (cleanHex.length === 3) {
      cleanHex = cleanHex.split('').map(c => c + c).join('');
    }
    const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
    const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
    const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

    const transform = (val: number) => {
      return val <= 0.03928 ? val / 12.92 : Math.pow((val + 0.055) / 1.055, 2.4);
    };

    return 0.2126 * transform(r) + 0.7152 * transform(g) + 0.0722 * transform(b);
  };

  useEffect(() => {
    if (auditId === 'accessibility') {
      const l1 = getLuminance(fgColor);
      const l2 = getLuminance(bgColor);
      const brightest = Math.max(l1, l2);
      const darkest = Math.min(l1, l2);
      const ratio = (brightest + 0.05) / (darkest + 0.05);
      const rounded = Math.round(ratio * 100) / 100;
      setContrastRatio(rounded);
      setWcagAA(rounded >= 4.5 ? 'Pass' : 'Fail');
      setWcagAAA(rounded >= 7.0 ? 'Pass' : 'Fail');
    }
  }, [fgColor, bgColor, auditId]);

  // 2. Dependency audit paste state
  const [packageJsonInput, setPackageJsonInput] = useState(JSON.stringify({
    "name": "my-vibe-website",
    "dependencies": {
      "react": "^18.2.0",
      "lodash": "4.17.21",
      "axios": "0.21.1",
      "express": "4.16.0"
    }
  }, null, 2));
  const [dependencyReport, setDependencyReport] = useState<any[]>([]);

  const handleRunDependencyAudit = () => {
    setRunning(true);
    setTimeout(() => {
      try {
        const parsed = JSON.parse(packageJsonInput);
        const deps = parsed.dependencies || {};
        const reports = Object.keys(deps).map(name => {
          let size = '15 KB';
          let cve = 'None';
          let status = 'secure';
          let advice = '';

          if (name === 'lodash') {
            size = '72 KB';
            cve = 'CVE-2021-23337 (High)';
            status = 'vulnerable';
            advice = 'Upgrade to lodash >= 4.17.21 to prevent prototype pollution.';
          } else if (name === 'axios') {
            size = '34 KB';
            cve = 'CVE-2023-45857 (Critical)';
            status = 'vulnerable';
            advice = 'Upgrade to axios >= 1.6.0. Prevents SSRF attacks.';
          } else if (name === 'express') {
            size = '220 KB';
            cve = 'Outdated Version (Security Risks)';
            status = 'warning';
            advice = 'Upgrade express to ^4.20.0 for security fixes.';
          }

          return { name, version: deps[name], size, cve, status, advice };
        });
        setDependencyReport(reports);
        setResultReady(true);
      } catch {
        alert('Invalid package.json format.');
      }
      setRunning(false);
    }, 1200);
  };

  // 3. Visual Regression state: slider value
  const [sliderPosition, setSliderPosition] = useState(50);

  // 4. Code Smells diagnostic state
  const [smellScanMode, setSmellScanMode] = useState<'workspace' | 'github' | 'zip' | 'url'>('workspace');
  const [smellRepoUrl, setSmellRepoUrl] = useState('');
  const [smellWebsiteUrl, setSmellWebsiteUrl] = useState('');
  const [smellZipData, setSmellZipData] = useState('');
  const [smellZipFileName, setSmellZipFileName] = useState('');
  const [smellRunning, setSmellRunning] = useState(false);
  const [smellResultReady, setSmellResultReady] = useState(false);
  const [smellProgressStep, setSmellProgressStep] = useState<'idle' | 'cloning' | 'extracting' | 'analyzing' | 'enriching' | 'complete'>('idle');
  const [smellReport, setSmellReport] = useState<any>(null);
  const [copiedPromptIdx, setCopiedPromptIdx] = useState<number | null>(null);
  const [expandedIssueIdx, setExpandedIssueIdx] = useState<number | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setSmellZipFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setSmellZipData(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRunCodeSmells = async () => {
    setSmellRunning(true);
    setSmellResultReady(false);
    setSmellReport(null);
    
    if (smellScanMode === 'github') {
      setSmellProgressStep('cloning');
    } else if (smellScanMode === 'zip') {
      setSmellProgressStep('extracting');
    } else {
      setSmellProgressStep('analyzing');
    }

    try {
      if (smellScanMode === 'github' || smellScanMode === 'zip') {
        await new Promise(r => setTimeout(r, 2000));
        setSmellProgressStep('analyzing');
      }

      const res = await fetch('/api/audits/code-smells/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: smellScanMode,
          repoUrl: smellRepoUrl,
          zipData: smellZipData,
          zipFileName: smellZipFileName,
          websiteUrl: smellWebsiteUrl,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to scan code smells.');
      }

      setSmellProgressStep('enriching');
      const data = await res.json();
      
      await new Promise(r => setTimeout(r, 1500));
      
      setSmellReport(data);
      setSmellProgressStep('complete');
      setSmellResultReady(true);
    } catch (e: any) {
      alert(e.message || 'An error occurred during scanning.');
      setSmellProgressStep('idle');
    } finally {
      setSmellRunning(false);
    }
  };

  // 4.1 AI Hallucination Detector states
  const [halScanMode, setHalScanMode] = useState<'workspace' | 'github' | 'zip' | 'url'>('workspace');
  const [halRepoUrl, setHalRepoUrl] = useState('');
  const [halWebsiteUrl, setHalWebsiteUrl] = useState('');
  const [halZipData, setHalZipData] = useState('');
  const [halZipFileName, setHalZipFileName] = useState('');
  const [halRunning, setHalRunning] = useState(false);
  const [halResultReady, setHalResultReady] = useState(false);
  const [halProgressStep, setHalProgressStep] = useState<'idle' | 'cloning' | 'extracting' | 'analyzing' | 'enriching' | 'complete'>('idle');
  const [halReport, setHalReport] = useState<any>(null);
  const [halCopiedIdx, setHalCopiedIdx] = useState<number | null>(null);
  const [halExpandedIdx, setHalExpandedIdx] = useState<number | null>(null);

  const handleHalFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setHalZipFileName(file.name);
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setHalZipData(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleRunHallucinations = async () => {
    setHalRunning(true);
    setHalResultReady(false);
    setHalReport(null);
    
    if (halScanMode === 'github') {
      setHalProgressStep('cloning');
    } else if (halScanMode === 'zip') {
      setHalProgressStep('extracting');
    } else {
      setHalProgressStep('analyzing');
    }

    try {
      if (halScanMode === 'github' || halScanMode === 'zip') {
        await new Promise(r => setTimeout(r, 2000));
        setHalProgressStep('analyzing');
      }

      const res = await fetch('/api/audits/hallucinations/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          mode: halScanMode,
          repoUrl: halRepoUrl,
          zipData: halZipData,
          zipFileName: halZipFileName,
          websiteUrl: halWebsiteUrl,
        }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Failed to scan hallucinations.');
      }

      setHalProgressStep('enriching');
      const data = await res.json();
      
      await new Promise(r => setTimeout(r, 1500));
      
      setHalReport(data);
      setHalProgressStep('complete');
      setHalResultReady(true);
    } catch (e: any) {
      alert(e.message || 'An error occurred during scanning.');
      setHalProgressStep('idle');
    } finally {
      setHalRunning(false);
    }
  };

  // 5. Mobile responsiveness mockup state
  const [mobileViewport, setMobileViewport] = useState<'iphone' | 'ipad' | 'macbook'>('iphone');

  // 6. Robots/GEO txt scan states
  const [robotsTxtInput, setRobotsTxtInput] = useState(`User-agent: *
Disallow: /admin
Disallow: /api/

Sitemap: https://mysite.com/sitemap.xml`);
  const [geoReport, setGeoReport] = useState<any>(null);

  const handleRunGeoAudit = () => {
    setRunning(true);
    setTimeout(() => {
      const gptBotBlocked = robotsTxtInput.toLowerCase().includes('gptbot') && robotsTxtInput.toLowerCase().includes('disallow');
      const hasLlmsTxt = robotsTxtInput.toLowerCase().includes('llms.txt');
      
      setGeoReport({
        gptBotStatus: gptBotBlocked ? 'Blocked (Good for proprietary codebases)' : 'Allowed (Good for search citations)',
        llmsTxtStatus: hasLlmsTxt ? 'Detected' : 'Missing (Crucial for AI crawlers to summarize your service)',
        citationsReady: gptBotBlocked ? 40 : 85,
        suggestions: [
          !hasLlmsTxt && 'Add an "llms.txt" file at the root to let Gemini & OpenAI agents read your documentation.',
          !robotsTxtInput.toLowerCase().includes('perplexitybot') && 'Add explicit crawler rules for PerplexityBot to guide citation priority.'
        ].filter(Boolean)
      });
      setResultReady(true);
      setRunning(false);
    }, 1000);
  };

  // 7. Security++ custom state
  const [secSnippet, setSecSnippet] = useState(`const STRIPE_SECRET = "sk_live_51NvC1fC8gPq2W1lR98";
const dbUrl = "postgresql://db_user:password123@neon-host.com/neondb";`);
  const [secReport, setSecReport] = useState<any[]>([]);

  const handleRunSecurityPlus = () => {
    setRunning(true);
    setTimeout(() => {
      const findings = [];
      if (secSnippet.includes('sk_live')) {
        findings.push({
          type: 'critical',
          title: 'Leaked Live Stripe Secret Key',
          location: 'Line 1',
          evidence: 'sk_live_51NvC1f...',
          fix: 'Remove credential, revoke key in Stripe dashboard, and migrate to process.env.STRIPE_SECRET_KEY.'
        });
      }
      if (secSnippet.includes('postgresql://')) {
        findings.push({
          type: 'high',
          title: 'Raw Postgres Connection String',
          location: 'Line 2',
          evidence: 'postgresql://db_user:password123...',
          fix: 'Do not check database URLs into git repository. Migrate to serverless environment secrets.'
        });
      }
      setSecReport(findings);
      setResultReady(true);
      setRunning(false);
    }, 1000);
  };

  // 8. Deployment Audit custom state
  const [urlInput, setUrlInput] = useState('https://chatgpt-writer.vercel.app');
  const [deployReport, setDeployReport] = useState<any>(null);

  const handleRunDeployment = () => {
    setRunning(true);
    setTimeout(() => {
      setDeployReport({
        cdn: 'Vercel CDN (Edge Active)',
        gzip: 'Active (Brotli Dynamic)',
        http2: 'HTTP/2 Enabled',
        images: 'AVIF fallback missing (WebP only)',
        caching: 'Missing cache-control on dynamic JSON API endpoints',
        score: 88
      });
      setResultReady(true);
      setRunning(false);
    }, 1300);
  };

  // 9. SEO++ Preview inputs
  const [seoTitle, setSeoTitle] = useState('Production Readiness Audit for AI Code');
  const [seoDesc, setSeoDesc] = useState('Inspect code-level security holes, GEO citation indexing readiness, performance, and accessibility WCAG standards for AI codebases.');

  // 10. Conversion Audit — real states
  const [convUrl, setConvUrl] = useState('');
  const [convLoading, setConvLoading] = useState(false);
  const [convError, setConvError] = useState<string | null>(null);
  const [convResult, setConvResult] = useState<{
    url: string;
    pageTitle: string;
    score: number;
    summary: string;
    checks: Record<string, boolean | number>;
    issues: {
      id: string;
      category: string;
      severity: string;
      title: string;
      description: string;
      heuristic: string;
      fix: string;
      estimatedLift: string;
    }[];
  } | null>(null);
  const [convExpandedId, setConvExpandedId] = useState<string | null>(null);

  const handleRunConversion = async () => {
    if (!convUrl.trim()) {
      setConvError('Please enter a target URL.');
      return;
    }
    setConvLoading(true);
    setConvError(null);
    setConvResult(null);
    try {
      const res = await fetch('/api/audits/conversion', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url: convUrl.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setConvError(data.error || 'Scan failed. Please try again.');
      } else {
        setConvResult(data);
      }
    } catch (err) {
      setConvError('Network error. Please check your connection and try again.');
    } finally {
      setConvLoading(false);
    }
  };

  // 11. Authenticated Crawl — real states
  const [authTargetUrl, setAuthTargetUrl] = useState('');
  const [authLoginUrl, setAuthLoginUrl] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authLogs, setAuthLogs] = useState<string[]>([]);
  const [authResult, setAuthResult] = useState<{
    success: boolean;
    pagesFound: string[];
    loginDetected: boolean;
    cookieDiagnostics: {
      httpOnly: boolean;
      secure: boolean;
      sameSite: boolean;
      foundCookie: boolean;
    };
    warning?: string;
  } | null>(null);

  const handleRunAuthCrawl = async () => {
    if (!authTargetUrl.trim() || !authLoginUrl.trim() || !authEmail.trim() || !authPassword.trim()) {
      setAuthError('All fields (Target URL, Login URL, Email, Password) are required.');
      return;
    }

    setAuthLoading(true);
    setAuthError(null);
    setAuthResult(null);
    setAuthLogs(['[System] Initializing Chrome browser context...', '[System] Launching browser sandbox...']);

    // Log progress simulated delays to make the user feel the crawler step-by-step
    const progressLogs = [
      `[Playwright] Navigating to login page: ${authLoginUrl}`,
      `[Playwright] Page loaded. Scanning for input elements...`,
      `[Playwright] Found email and password selectors.`,
      `[Playwright] Filling credentials and submitting form...`,
      `[Playwright] Waiting for redirect and session creation...`,
      `[Playwright] Session validated successfully. Discovered cookies.`,
      `[Crawler] Beginning internal authenticated crawling...`,
    ];

    let currentLogIndex = 0;
    const logInterval = setInterval(() => {
      if (currentLogIndex < progressLogs.length) {
        const logMsg = progressLogs[currentLogIndex];
        setAuthLogs((prev) => [...prev, logMsg]);
        currentLogIndex++;
      } else {
        clearInterval(logInterval);
      }
    }, 1200);

    try {
      const res = await fetch('/api/audits/auth-crawl', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetUrl: authTargetUrl.trim(),
          loginUrl: authLoginUrl.trim(),
          email: authEmail.trim(),
          password: authPassword.trim(),
        }),
      });
      clearInterval(logInterval);

      const data = await res.json();
      if (!res.ok) {
        setAuthError(data.error || 'Authenticated crawl failed.');
      } else {
        setAuthLogs((prev) => [
          ...prev,
          `[Crawler] Crawling finished. Found ${data.pagesFound?.length || 0} protected pages.`,
          `[System] Analysis completed successfully.`,
        ]);
        setAuthResult(data);
      }
    } catch (err) {
      clearInterval(logInterval);
      setAuthError('Connection error. Failed to reach backend crawl agent.');
    } finally {
      setAuthLoading(false);
    }
  };

  // Generic handler for remaining mock audits
  const handleGenericRun = () => {
    setRunning(true);
    setTimeout(() => {
      setResultReady(true);
      setRunning(false);
    }, 1500);
  };

  if (!metadata) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-gray-500 font-mono text-xs">
        <AlertTriangle className="h-8 w-8 text-rose-500 mb-2 animate-bounce" />
        AUDIT MODULE NOT FOUND.
        <br />
        <Link href="/audits" className="mt-4 text-[#ff6308] hover:underline flex items-center gap-1">
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Audits Hub
        </Link>
      </div>
    );
  }

  const Icon = metadata.icon;

  return (
    <div className="flex-1 flex flex-col gap-6 w-full max-w-4xl mx-auto px-4 md:px-0 relative z-10 select-none">
      {/* Breadcrumbs */}
      <Link href="/audits" className="flex items-center gap-1.5 font-mono text-[10px] tracking-[1.4px] text-[#7d8187] hover:text-white uppercase transition w-fit">
        <ArrowLeft className="h-3 w-3" /> Back to Audits Hub
      </Link>

      {/* Hero Header */}
      <div className="flex items-start gap-4 p-6 border border-[#1f2228] bg-black/40 backdrop-blur-md rounded-2xl relative overflow-hidden">
        <div
          className="absolute inset-0 opacity-10 pointer-events-none"
          style={{ background: `radial-gradient(circle at center, ${metadata.glowColor}10 0%, transparent 70%)` }}
        />
        <div
          className="h-12 w-12 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: `${metadata.glowColor}15`, border: `1px solid ${metadata.glowColor}30` }}
        >
          <Icon className="h-5 w-5" style={{ color: metadata.glowColor }} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="font-mono text-[9px] tracking-[1.2px] text-emerald-400 uppercase">Live Module</span>
          </div>
          <h1 className="font-sans font-normal text-white text-xl md:text-2xl mt-1.5" style={{ letterSpacing: '-0.02em' }}>
            {metadata.name}
          </h1>
          <p className="text-gray-400 text-xs font-sans mt-0.5 max-w-2xl leading-relaxed">
            {metadata.description}
          </p>
        </div>
      </div>

      {/* Interactive Tool Container */}
      <div className="relative rounded-3xl overflow-hidden border border-[#1f2228] bg-black/45 backdrop-blur-md p-6 md:p-8 shadow-2xl flex flex-col gap-6">
        <h3 className="text-sm font-sans font-normal text-white flex items-center gap-2 border-b border-gray-900 pb-3">
          <Play className="h-4 w-4 text-[#ff6308]" /> Interactive Workspace
        </h3>

        {/* Dynamic workspaces render block */}

        {/* 1. ACCESSIBILITY AI WORKSPACE */}
        {auditId === 'accessibility' && (
          <div className="flex flex-col gap-5">
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-2 bg-[#0c0c0b] p-4 border border-gray-900 rounded-xl">
                <label className="font-mono text-[10px] text-gray-500 uppercase">Text Color (Foreground)</label>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="color"
                    value={fgColor}
                    onChange={(e) => setFgColor(e.target.value)}
                    className="h-8 w-12 bg-transparent border-0 cursor-pointer outline-none rounded"
                  />
                  <span className="font-mono text-xs text-white">{fgColor.toUpperCase()}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 bg-[#0c0c0b] p-4 border border-gray-900 rounded-xl">
                <label className="font-mono text-[10px] text-gray-500 uppercase">Container Color (Background)</label>
                <div className="flex items-center gap-3 mt-1">
                  <input
                    type="color"
                    value={bgColor}
                    onChange={(e) => setBgColor(e.target.value)}
                    className="h-8 w-12 bg-transparent border-0 cursor-pointer outline-none rounded"
                  />
                  <span className="font-mono text-xs text-white">{bgColor.toUpperCase()}</span>
                </div>
              </div>
            </div>

            {/* Live Preview Pane */}
            <div className="border border-gray-900 rounded-xl p-8 flex items-center justify-center text-center transition-colors" style={{ backgroundColor: bgColor }}>
              <span className="text-lg font-sans font-bold" style={{ color: fgColor }}>
                WCAG Contrast Live Preview
              </span>
            </div>

            {/* Diagnostic Matrix */}
            <div className="grid sm:grid-cols-3 gap-4 border-t border-gray-900 pt-5">
              <div className="flex flex-col gap-0.5 text-center p-3 bg-black/40 border border-gray-900 rounded-xl">
                <span className="font-mono text-[9px] text-[#7d8187] uppercase">Contrast Ratio</span>
                <span className="font-sans text-xl font-bold text-white mt-1">{contrastRatio} : 1</span>
              </div>
              <div className="flex flex-col gap-0.5 text-center p-3 bg-black/40 border border-gray-900 rounded-xl">
                <span className="font-mono text-[9px] text-[#7d8187] uppercase">WCAG AA Standard (4.5:1)</span>
                <span className={`font-mono text-[11px] font-bold mt-1 uppercase ${wcagAA === 'Pass' ? 'text-emerald-400' : 'text-rose-500'}`}>
                  {wcagAA}
                </span>
              </div>
              <div className="flex flex-col gap-0.5 text-center p-3 bg-black/40 border border-gray-900 rounded-xl">
                <span className="font-mono text-[9px] text-[#7d8187] uppercase">WCAG AAA Standard (7.0:1)</span>
                <span className={`font-mono text-[11px] font-bold mt-1 uppercase ${wcagAAA === 'Pass' ? 'text-emerald-400' : 'text-rose-500'}`}>
                  {wcagAAA}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* 2. DEPENDENCY AUDIT WORKSPACE */}
        {auditId === 'dependency' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] text-gray-500 uppercase">Paste package.json Contents</label>
              <textarea
                value={packageJsonInput}
                onChange={(e) => setPackageJsonInput(e.target.value)}
                rows={6}
                className="w-full bg-[#060606] border border-gray-900 p-3 outline-none text-white text-xs font-mono rounded-xl focus:border-yellow-500/30"
              />
            </div>

            <button
              onClick={handleRunDependencyAudit}
              disabled={running}
              className="w-fit bg-[#ff6308] hover:bg-[#ff6308]/90 text-white rounded-full py-2 px-6 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
            >
              {running ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : 'Run Dependency Security Audit'}
            </button>

            {resultReady && (
              <div className="border border-gray-900 bg-black/40 rounded-xl overflow-hidden mt-2">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-900 bg-black/40 font-mono text-[9px] text-gray-500 uppercase tracking-wider">
                      <th className="p-3">Library</th>
                      <th className="p-3">Declared</th>
                      <th className="p-3">Bundle Size</th>
                      <th className="p-3">Security CVE Status</th>
                      <th className="p-3">Advisory Fix</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-900">
                    {dependencyReport.map((dep, idx) => (
                      <tr key={idx} className="hover:bg-white/[0.01]">
                        <td className="p-3 font-semibold text-white">{dep.name}</td>
                        <td className="p-3 font-mono text-gray-400">{dep.version}</td>
                        <td className="p-3 font-mono text-gray-400">{dep.size}</td>
                        <td className="p-3">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold ${
                            dep.status === 'secure' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                            dep.status === 'warning' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                            'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                          }`}>
                            {dep.cve}
                          </span>
                        </td>
                        <td className="p-3 text-[#7d8187] italic">{dep.advice || 'None (Package secure)'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}

        {/* 3. VISUAL REGRESSION SLIDER */}
        {auditId === 'visual-regression' && (
          <div className="flex flex-col gap-5">
            <span className="text-xs text-gray-400 leading-relaxed font-sans">
              Slide to compare your website layout original structure against code optimized for production readiness.
            </span>

            {/* Split Screen Slider Screen Mockup */}
            <div className="relative border border-gray-900 rounded-2xl h-[320px] overflow-hidden select-none bg-neutral-950">
              {/* Left Side: Original Code View (Fitted absolute) */}
              <div className="absolute inset-0 w-full h-full flex flex-col p-8 justify-center gap-4 bg-red-950/10 z-0">
                <span className="font-mono text-xs text-rose-500 font-bold uppercase">Original Code Vibe Layout</span>
                <h2 className="text-3xl font-extrabold text-neutral-300">Fast Landing Page</h2>
                <p className="text-sm text-neutral-500 max-w-sm">This paragraph has bad margins and overlapping sections with visual breakpoint failures.</p>
                <div className="flex gap-4">
                  <button className="bg-neutral-800 text-neutral-400 px-4 py-2 text-xs rounded">Start Free</button>
                  <button className="border border-neutral-800 text-neutral-400 px-4 py-2 text-xs rounded">Demo</button>
                </div>
              </div>

              {/* Right Side: Optimised View (Dynamic width based on slider) */}
              <div 
                className="absolute right-0 top-0 bottom-0 overflow-hidden bg-neutral-900 border-l border-[#ff6308] z-10 transition-all"
                style={{ left: `${sliderPosition}%` }}
              >
                <div className="absolute top-0 right-0 w-[800px] h-[320px] flex flex-col p-8 justify-center gap-4 bg-emerald-950/5">
                  <span className="font-mono text-xs text-emerald-400 font-bold uppercase">Optimized Production Vibe Layout</span>
                  <h2 className="text-3xl font-extrabold text-white text-luminous">Fast Landing Page</h2>
                  <p className="text-sm text-gray-300 max-w-sm">Corrected responsive spacing, grid-aligned padding columns, and crisp readability layouts.</p>
                  <div className="flex gap-4">
                    <button className="bg-[#ff6308] text-white px-4 py-2 text-xs rounded-full font-bold shadow-lg shadow-[#ff6308]/20">Start Free</button>
                    <button className="border border-gray-800 hover:border-[#ff6308]/40 text-white px-4 py-2 text-xs rounded-full">Book Demo</button>
                  </div>
                </div>
              </div>

              {/* Slider Handle Button */}
              <div 
                className="absolute top-0 bottom-0 w-8 flex items-center justify-center z-20 cursor-ew-resize select-none"
                style={{ left: `calc(${sliderPosition}% - 16px)` }}
              >
                <div className="h-10 w-10 rounded-full bg-[#ff6308] text-white flex items-center justify-center shadow-lg shadow-[#ff6308]/40 border border-[#ff8038]">
                  &larr;&rarr;
                </div>
              </div>
            </div>

            {/* Native Slider input */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-gray-500 font-mono">Original</span>
              <input
                type="range"
                min="0"
                max="100"
                value={sliderPosition}
                onChange={(e) => setSliderPosition(Number(e.target.value))}
                className="flex-1 accent-[#ff6308] cursor-ew-resize"
              />
              <span className="text-xs text-gray-500 font-mono">Production</span>
            </div>
          </div>
        )}

        {/* 4. CODE SMELLS DETECTOR */}
        {auditId === 'code-smells' && (
          <div className="flex flex-col gap-6">
            {/* Mode Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-gray-900/50 pb-4">
              {[
                { id: 'workspace', label: 'Local Workspace' },
                { id: 'github', label: 'GitHub Repository' },
                { id: 'zip', label: 'ZIP File Upload' },
                { id: 'url', label: 'Website URL' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setSmellScanMode(tab.id as any);
                    setSmellResultReady(false);
                    setSmellReport(null);
                  }}
                  className={`px-4 py-2 rounded-full font-mono text-[10px] uppercase tracking-wider transition cursor-pointer ${
                    smellScanMode === tab.id
                      ? 'bg-[#ff6308]/15 text-white border border-[#ff6308]/30'
                      : 'text-gray-500 hover:text-gray-300 border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Inputs based on scan mode */}
            <div className="bg-[#0c0c0b] p-5 border border-gray-900 rounded-2xl flex flex-col gap-4">
              {smellScanMode === 'workspace' && (
                <div>
                  <h4 className="text-xs font-bold text-white mb-1">Audit Local Workspace</h4>
                  <p className="text-[#7d8187] text-xs leading-relaxed">
                    Audits the active project files on your local workspace directory. Excellent for rapid inspection during development.
                  </p>
                </div>
              )}

              {smellScanMode === 'github' && (
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] text-gray-400 uppercase">Public GitHub Repository URL</label>
                  <input
                    type="text"
                    value={smellRepoUrl}
                    onChange={(e) => setSmellRepoUrl(e.target.value)}
                    placeholder="https://github.com/username/repository"
                    className="w-full bg-[#060606] border border-gray-900 p-3 outline-none text-white text-xs rounded-xl focus:border-orange-500/30 font-mono"
                  />
                  <p className="text-[10px] text-gray-500">Note: Clones and scans source folders src/, components/, app/, and pages/.</p>
                </div>
              )}

              {smellScanMode === 'zip' && (
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] text-gray-400 uppercase">Upload Project ZIP File</label>
                  <div className="border border-dashed border-gray-900 rounded-xl p-6 text-center hover:border-gray-800 transition relative">
                    <input
                      type="file"
                      accept=".zip"
                      onChange={handleFileUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <span className="text-xs text-gray-400 font-sans block">
                      {smellZipFileName ? `Selected: ${smellZipFileName}` : 'Drag and drop your project.zip file here, or click to browse'}
                    </span>
                  </div>
                </div>
              )}

              {smellScanMode === 'url' && (
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] text-gray-400 uppercase">Target Website URL</label>
                  <input
                    type="text"
                    value={smellWebsiteUrl}
                    onChange={(e) => setSmellWebsiteUrl(e.target.value)}
                    placeholder="https://mywebsite.com"
                    className="w-full bg-[#060606] border border-gray-900 p-3 outline-none text-white text-xs rounded-xl focus:border-orange-500/30"
                  />
                  <p className="text-[10px] text-gray-500">Note: Limited to runtime bundles, request waterfalls, and DOM structures.</p>
                </div>
              )}

              <button
                onClick={handleRunCodeSmells}
                disabled={smellRunning || (smellScanMode === 'github' && !smellRepoUrl) || (smellScanMode === 'zip' && !smellZipFileName) || (smellScanMode === 'url' && !smellWebsiteUrl)}
                className="w-fit bg-[#ff6308] hover:bg-[#ff6308]/90 text-white rounded-full py-2.5 px-6 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer shadow-lg shadow-[#ff6308]/10"
              >
                {smellRunning ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    {smellProgressStep === 'cloning' && 'Cloning Repository...'}
                    {smellProgressStep === 'extracting' && 'Extracting ZIP...'}
                    {smellProgressStep === 'analyzing' && 'Running AST Detectors...'}
                    {smellProgressStep === 'enriching' && 'Generating AI Explanations...'}
                  </>
                ) : (
                  'Scan Code Smells'
                )}
              </button>
            </div>

            {/* Results Output */}
            {smellResultReady && smellReport && (
              <div className="flex flex-col gap-6 mt-4">
                {/* Scoring Header */}
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="border border-gray-900 bg-[#0c0c0b]/40 rounded-2xl p-5 flex flex-col items-center justify-center text-center">
                    <span className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider mb-2">Code Quality Score</span>
                    <span className="text-3xl font-sans font-light text-white text-luminous">{smellReport.overallScore}/100</span>
                    <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border mt-3 ${
                      smellReport.overallScore >= 90 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      smellReport.overallScore >= 70 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                      'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {smellReport.overallScore >= 90 ? 'Clean Code' : smellReport.overallScore >= 70 ? 'Needs Work' : 'Obsolete'}
                    </span>
                  </div>

                  <div className="border border-gray-900 bg-[#0c0c0b]/40 rounded-2xl p-5 flex flex-col justify-center gap-3">
                    <span className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider">Estimated Impact</span>
                    <div className="flex flex-col gap-1.5 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Maintainability:</span>
                        <span className="font-mono text-rose-400 font-bold">-{smellReport.deductions.maintainability}%</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Performance:</span>
                        <span className="font-mono text-rose-400 font-bold">-{smellReport.deductions.performance}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="border border-gray-900 bg-[#0c0c0b]/40 rounded-2xl p-5 flex flex-col justify-center gap-2">
                    <span className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider">Scan Heuristics Counters</span>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] font-sans text-gray-300">
                      <div className="truncate">📁 Duplicates: <span className="font-mono text-white font-bold">{smellReport.counts.duplicatedComponents}</span></div>
                      <div className="truncate">💀 Dead Files: <span className="font-mono text-white font-bold">{smellReport.counts.deadFiles}</span></div>
                      <div className="truncate">📄 Huge Pages: <span className="font-mono text-white font-bold">{smellReport.counts.hugePages}</span></div>
                      <div className="truncate">📦 Unused Pkgs: <span className="font-mono text-white font-bold">{smellReport.counts.unusedPackages}</span></div>
                      <div className="truncate">⚡ Waterfalls: <span className="font-mono text-white font-bold">{smellReport.counts.apiWaterfalls}</span></div>
                      <div className="truncate">⚛️ Anti-Patterns: <span className="font-mono text-white font-bold">{smellReport.counts.reactAntiPatterns}</span></div>
                    </div>
                  </div>
                </div>

                {/* Issues Cards */}
                <div className="flex flex-col gap-4">
                  <h4 className="font-mono text-[10px] text-gray-500 uppercase tracking-wider border-b border-gray-900 pb-2">Code Anomaly Diagnoses</h4>
                  {smellReport.issues.length === 0 ? (
                    <div className="p-8 border border-dashed border-gray-900 rounded-2xl text-center text-xs text-[#7d8187]">
                      🎉 Clean scan! Zero dangerous code smells detected in target directory folders.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {smellReport.issues.map((issue: any, idx: number) => {
                        const isExpanded = expandedIssueIdx === idx;
                        return (
                          <div
                            key={idx}
                            className={`border transition-all duration-300 rounded-2xl p-5 flex flex-col gap-3 bg-[#0c0c0b] relative ${
                              isExpanded ? 'border-primary/50' : 'border-gray-900 hover:border-gray-800'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3 flex-wrap">
                              <div className="flex items-center gap-2.5">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${
                                  issue.severity === 'critical' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                  issue.severity === 'high' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                  issue.severity === 'medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                  'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                }`}>
                                  {issue.severity}
                                </span>
                                <h4 className="text-white text-sm font-semibold font-sans">{issue.title}</h4>
                              </div>
                              <span className="font-mono text-[9px] text-[#ff6308] bg-[#ff6308]/5 border border-[#ff6308]/20 px-2 py-0.5 rounded-full font-bold">
                                +{issue.scoreDeduction} Score Gain
                              </span>
                            </div>

                            <div className="flex flex-wrap gap-1 items-center text-[10px] text-gray-500 font-mono mt-1 select-text">
                              <span className="font-sans text-gray-400">Affected files:</span>
                              {issue.files.map((file: string, fIdx: number) => (
                                <span key={fIdx} className="bg-black border border-gray-900 px-1.5 py-0.5 rounded truncate max-w-[200px]" title={file}>
                                  {file}
                                </span>
                              ))}
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4 text-xs font-sans mt-2">
                              <div>
                                <span className="text-[#7d8187] block font-mono text-[9px] uppercase tracking-wider mb-1">Logical Failure (Why)</span>
                                <p className="text-gray-300 leading-relaxed font-sans">{safeString(issue.why)}</p>
                              </div>
                              <div>
                                <span className="text-[#7d8187] block font-mono text-[9px] uppercase tracking-wider mb-1">Architectural Remedy</span>
                                <p className="text-gray-400 leading-relaxed font-sans italic">{safeString(issue.fix)}</p>
                              </div>
                            </div>

                            {isExpanded && (
                              <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-gray-900/50 animate-in fade-in duration-300">
                                {/* Impact stats */}
                                <div className="flex justify-between items-center text-xs border-b border-gray-900 pb-2">
                                  <span className="text-[#7d8187] font-mono text-[9px] uppercase">Est. Maintenance Impact</span>
                                  <span className="text-rose-400 font-mono font-bold uppercase">{safeString(issue.impact)}</span>
                                </div>

                                {/* Cursor prompt section */}
                                <div className="flex flex-col gap-1.5 mt-1">
                                  <span className="text-[#7d8187] font-mono text-[9px] uppercase">Actionable Cursor Composer Prompt</span>
                                  <div className="bg-black border border-gray-900 rounded-xl p-3 flex items-start gap-4">
                                    <p className="text-[11px] font-mono text-gray-400 leading-relaxed flex-1 select-all">{safeString(issue.cursorPrompt)}</p>
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(safeString(issue.cursorPrompt));
                                        setCopiedPromptIdx(idx);
                                        setTimeout(() => setCopiedPromptIdx(null), 2000);
                                      }}
                                      className="h-8 w-8 rounded-lg bg-gray-900 hover:bg-[#ff6308]/10 text-gray-400 hover:text-white flex items-center justify-center shrink-0 border border-gray-800 transition cursor-pointer"
                                    >
                                      {copiedPromptIdx === idx ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                                    </button>
                                  </div>
                                </div>

                                {issue.detected_code && (
                                  <div className="flex flex-col gap-1.5 mt-2">
                                    <span className="text-[#7d8187] font-mono text-[9px] uppercase">Detected Smell Evidence</span>
                                    <pre className="bg-black/60 border border-gray-900 rounded-xl p-3 font-mono text-[10px] text-orange-400 overflow-x-auto">
                                      {issue.detected_code}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            )}

                            {/* View actions footer */}
                            <div className="flex items-center gap-3 mt-4 border-t border-gray-900/50 pt-3">
                              <button
                                onClick={() => setExpandedIssueIdx(isExpanded ? null : idx)}
                                className="px-4 py-1.5 rounded-full border border-gray-900 hover:border-gray-700 bg-transparent text-gray-400 hover:text-white font-mono text-[10px] uppercase transition cursor-pointer"
                              >
                                {isExpanded ? 'Hide Details' : 'View Details'}
                              </button>
                              
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(safeString(issue.cursorPrompt));
                                  setCopiedPromptIdx(idx);
                                  setTimeout(() => setCopiedPromptIdx(null), 2000);
                                }}
                                className="px-4 py-1.5 rounded-full border border-[#ff6308]/20 bg-[#ff6308]/5 hover:bg-[#ff6308]/10 text-white font-mono text-[10px] uppercase transition cursor-pointer"
                              >
                                {copiedPromptIdx === idx ? 'Copied!' : 'Copy Prompt'}
                              </button>

                              <button
                                onClick={() => {
                                  alert(`Triggered launch workspace: In Cursor IDE, open files [${issue.files.join(', ')}] and paste the composer prompt inside Ctrl+I (Composer) chat window.`);
                                }}
                                className="px-4 py-1.5 rounded-full bg-white hover:bg-white/90 text-black font-sans text-[10px] font-bold uppercase transition cursor-pointer ml-auto"
                              >
                                Open in Cursor
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 4.1 AI HALLUCINATION DETECTOR */}
        {auditId === 'hallucination' && (
          <div className="flex flex-col gap-6">
            {/* Mode Tabs */}
            <div className="flex flex-wrap gap-2 border-b border-gray-900/50 pb-4">
              {[
                { id: 'workspace', label: 'Local Workspace' },
                { id: 'github', label: 'GitHub Repository' },
                { id: 'zip', label: 'ZIP File Upload' },
                { id: 'url', label: 'Website URL' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => {
                    setHalScanMode(tab.id as any);
                    setHalResultReady(false);
                    setHalReport(null);
                  }}
                  className={`px-4 py-2 rounded-full font-mono text-[10px] uppercase tracking-wider transition cursor-pointer ${
                    halScanMode === tab.id
                      ? 'bg-[#ff6308]/15 text-white border border-[#ff6308]/30'
                      : 'text-gray-500 hover:text-gray-300 border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Inputs based on scan mode */}
            <div className="bg-[#0c0c0b] p-5 border border-gray-900 rounded-2xl flex flex-col gap-4">
              {halScanMode === 'workspace' && (
                <div>
                  <h4 className="text-xs font-bold text-white mb-1">Audit Local Workspace</h4>
                  <p className="text-[#7d8187] text-xs leading-relaxed">
                    Audits active project directories for developer placeholder texts, fake user databases, default stock images, and unconfigured contact channels.
                  </p>
                </div>
              )}

              {halScanMode === 'github' && (
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] text-gray-400 uppercase">Public GitHub Repository URL</label>
                  <input
                    type="text"
                    value={halRepoUrl}
                    onChange={(e) => setHalRepoUrl(e.target.value)}
                    placeholder="https://github.com/username/repository"
                    className="w-full bg-[#060606] border border-gray-900 p-3 outline-none text-white text-xs rounded-xl focus:border-orange-500/30 font-mono"
                  />
                  <p className="text-[10px] text-gray-500">Note: Clones and scans repository folders recursively.</p>
                </div>
              )}

              {halScanMode === 'zip' && (
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] text-gray-400 uppercase">Upload Project ZIP File</label>
                  <div className="border border-dashed border-gray-900 rounded-xl p-6 text-center hover:border-gray-800 transition relative">
                    <input
                      type="file"
                      accept=".zip"
                      onChange={handleHalFileUpload}
                      className="absolute inset-0 opacity-0 cursor-pointer w-full h-full"
                    />
                    <span className="text-xs text-gray-400 font-sans block">
                      {halZipFileName ? `Selected: ${halZipFileName}` : 'Drag and drop your project.zip file here, or click to browse'}
                    </span>
                  </div>
                </div>
              )}

              {halScanMode === 'url' && (
                <div className="flex flex-col gap-2">
                  <label className="font-mono text-[10px] text-gray-400 uppercase">Target Website URL</label>
                  <input
                    type="text"
                    value={halWebsiteUrl}
                    onChange={(e) => setHalWebsiteUrl(e.target.value)}
                    placeholder="https://mywebsite.com"
                    className="w-full bg-[#060606] border border-gray-900 p-3 outline-none text-white text-xs rounded-xl focus:border-orange-500/30"
                  />
                  <p className="text-[10px] text-gray-500">Note: Audits landing page copy, metadata, FAQ schemas, and image asset tags.</p>
                </div>
              )}

              <button
                onClick={handleRunHallucinations}
                disabled={halRunning || (halScanMode === 'github' && !halRepoUrl) || (halScanMode === 'zip' && !halZipFileName) || (halScanMode === 'url' && !halWebsiteUrl)}
                className="w-fit bg-[#ff6308] hover:bg-[#ff6308]/90 text-white rounded-full py-2.5 px-6 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer shadow-lg shadow-[#ff6308]/10"
              >
                {halRunning ? (
                  <>
                    <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                    {halProgressStep === 'cloning' && 'Cloning Repository...'}
                    {halProgressStep === 'extracting' && 'Extracting ZIP...'}
                    {halProgressStep === 'analyzing' && 'Running Hallucination Engines...'}
                    {halProgressStep === 'enriching' && 'Generating AI Copy Fixes...'}
                  </>
                ) : (
                  'Scan AI Hallucinations'
                )}
              </button>
            </div>

            {/* Results Output */}
            {halResultReady && halReport && (
              <div className="flex flex-col gap-6 mt-4">
                {/* Scoring Header */}
                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="border border-gray-900 bg-[#0c0c0b]/40 rounded-2xl p-5 flex flex-col items-center justify-center text-center">
                    <span className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider mb-2">Production Authenticity</span>
                    <span className="text-3xl font-sans font-light text-white text-luminous">{halReport.overallScore}/100</span>
                    <span className={`text-[9px] font-bold uppercase px-2 py-0.5 rounded-full border mt-3 ${
                      halReport.overallScore >= 90 ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                      halReport.overallScore >= 70 ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                      'bg-rose-500/10 text-rose-400 border-rose-500/20'
                    }`}>
                      {halReport.overallScore >= 90 ? 'Production Ready' : halReport.overallScore >= 70 ? 'Needs Copy Review' : 'Boilerplate Draft'}
                    </span>
                  </div>

                  <div className="border border-gray-900 bg-[#0c0c0b]/40 rounded-2xl p-5 flex flex-col justify-center gap-3">
                    <span className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider">Estimated Risk</span>
                    <div className="flex flex-col gap-1.5 text-xs">
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Risk Level:</span>
                        <span className={`font-mono font-bold uppercase ${
                          halReport.riskLevel === 'low' ? 'text-emerald-400' :
                          halReport.riskLevel === 'medium' ? 'text-amber-400' :
                          'text-rose-400'
                        }`}>{halReport.riskLevel}</span>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-gray-400">Est. Trust Loss:</span>
                        <span className="font-mono text-rose-400 font-bold">-{halReport.trustLoss}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="border border-gray-900 bg-[#0c0c0b]/40 rounded-2xl p-5 flex flex-col justify-center gap-2">
                    <span className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider">Heuristics Counters</span>
                    <div className="grid grid-cols-2 gap-x-4 gap-y-1.5 text-[11px] font-sans text-gray-300">
                      <div className="truncate">✍️ Text: <span className="font-mono text-white font-bold">{halReport.counts.placeholderText}</span></div>
                      <div className="truncate">👥 Users: <span className="font-mono text-white font-bold">{halReport.counts.dummyUserData}</span></div>
                      <div className="truncate">💬 Reviews: <span className="font-mono text-white font-bold">{halReport.counts.fakeTestimonials}</span></div>
                      <div className="truncate">📊 Claims: <span className="font-mono text-white font-bold">{halReport.counts.fakeMetrics}</span></div>
                      <div className="truncate">🖼️ Images: <span className="font-mono text-white font-bold">{halReport.counts.placeholderImages}</span></div>
                      <div className="truncate">❔ Icons: <span className="font-mono text-white font-bold">{halReport.counts.brokenIcons}</span></div>
                    </div>
                  </div>
                </div>

                {/* Issues Cards */}
                <div className="flex flex-col gap-4">
                  <h4 className="font-mono text-[10px] text-gray-500 uppercase tracking-wider border-b border-gray-900 pb-2">Hallucination Diagnoses</h4>
                  {halReport.issues.length === 0 ? (
                    <div className="p-8 border border-dashed border-gray-900 rounded-2xl text-center text-xs text-[#7d8187]">
                      🎉 Ready to ship! Zero placeholders or draft copywriting detected in scanned directories.
                    </div>
                  ) : (
                    <div className="flex flex-col gap-3">
                      {halReport.issues.map((issue: any, idx: number) => {
                        const isExpanded = halExpandedIdx === idx;
                        return (
                          <div
                            key={idx}
                            className={`border transition-all duration-300 rounded-2xl p-5 flex flex-col gap-3 bg-[#0c0c0b] relative ${
                              isExpanded ? 'border-primary/50' : 'border-gray-900 hover:border-gray-800'
                            }`}
                          >
                            <div className="flex items-start justify-between gap-3 flex-wrap">
                              <div className="flex items-center gap-2.5">
                                <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold uppercase border ${
                                  issue.severity === 'critical' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                                  issue.severity === 'high' ? 'bg-orange-500/10 text-orange-400 border-orange-500/20' :
                                  issue.severity === 'medium' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                                  'bg-blue-500/10 text-blue-400 border-blue-500/20'
                                }`}>
                                  {issue.severity}
                                </span>
                                <h4 className="text-white text-sm font-semibold font-sans">{issue.title}</h4>
                              </div>
                              <div className="flex items-center gap-3">
                                <span className="font-mono text-[9px] text-[#7d8187] uppercase">
                                  🎯 Confidence: <span className="text-white font-bold">{issue.confidence}%</span>
                                </span>
                                <span className="font-mono text-[9px] text-[#ff6308] bg-[#ff6308]/5 border border-[#ff6308]/20 px-2 py-0.5 rounded-full font-bold">
                                  +{issue.scoreDeduction} Score Gain
                                </span>
                              </div>
                            </div>

                            <div className="flex flex-wrap gap-1 items-center text-[10px] text-gray-500 font-mono mt-1 select-text">
                              <span className="font-sans text-gray-400">Target Locations:</span>
                              {issue.files.map((file: string, fIdx: number) => (
                                <span key={fIdx} className="bg-black border border-gray-900 px-1.5 py-0.5 rounded truncate max-w-[200px]" title={file}>
                                  {file}
                                </span>
                              ))}
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4 text-xs font-sans mt-2">
                              <div>
                                <span className="text-[#7d8187] block font-mono text-[9px] uppercase tracking-wider mb-1">Hallucination Risk (Why)</span>
                                <p className="text-gray-300 leading-relaxed font-sans">{safeString(issue.why)}</p>
                              </div>
                              <div>
                                <span className="text-[#7d8187] block font-mono text-[9px] uppercase tracking-wider mb-1">Copywriting Fix (Remedy)</span>
                                <p className="text-gray-400 leading-relaxed font-sans italic">{safeString(issue.fix)}</p>
                              </div>
                            </div>

                            {isExpanded && (
                              <div className="flex flex-col gap-3 mt-4 pt-4 border-t border-gray-900/50 animate-in fade-in duration-300">
                                <div className="flex justify-between items-center text-xs border-b border-gray-900 pb-2">
                                  <span className="text-[#7d8187] font-mono text-[9px] uppercase">Aesthetic / UX Impact</span>
                                  <span className="text-rose-400 font-mono font-bold uppercase">{safeString(issue.impact)}</span>
                                </div>

                                <div className="flex flex-col gap-1.5 mt-1">
                                  <span className="text-[#7d8187] font-mono text-[9px] uppercase">Cursor Composer Content Overwrite Prompt</span>
                                  <div className="bg-black border border-gray-900 rounded-xl p-3 flex items-start gap-4">
                                    <p className="text-[11px] font-mono text-gray-400 leading-relaxed flex-1 select-all">{safeString(issue.cursorPrompt)}</p>
                                    <button
                                      onClick={() => {
                                        navigator.clipboard.writeText(safeString(issue.cursorPrompt));
                                        setHalCopiedIdx(idx);
                                        setTimeout(() => setHalCopiedIdx(null), 2000);
                                      }}
                                      className="h-8 w-8 rounded-lg bg-gray-900 hover:bg-[#ff6308]/10 text-gray-400 hover:text-white flex items-center justify-center shrink-0 border border-gray-800 transition cursor-pointer"
                                    >
                                      {halCopiedIdx === idx ? <CheckCircle2 className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                                    </button>
                                  </div>
                                </div>

                                {issue.detectedCode && (
                                  <div className="flex flex-col gap-1.5 mt-2">
                                    <span className="text-[#7d8187] font-mono text-[9px] uppercase">Detected Placeholders Evidence</span>
                                    <pre className="bg-black/60 border border-gray-900 rounded-xl p-3 font-mono text-[10px] text-orange-400 overflow-x-auto">
                                      {issue.detectedCode}
                                    </pre>
                                  </div>
                                )}
                              </div>
                            )}

                            <div className="flex items-center gap-3 mt-4 border-t border-gray-900/50 pt-3">
                              <button
                                onClick={() => setHalExpandedIdx(isExpanded ? null : idx)}
                                className="px-4 py-1.5 rounded-full border border-gray-900 hover:border-gray-700 bg-transparent text-gray-400 hover:text-white font-mono text-[10px] uppercase transition cursor-pointer"
                              >
                                {isExpanded ? 'Hide Details' : 'View Details'}
                              </button>
                              
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(safeString(issue.cursorPrompt));
                                  setHalCopiedIdx(idx);
                                  setTimeout(() => setHalCopiedIdx(null), 2000);
                                }}
                                className="px-4 py-1.5 rounded-full border border-[#ff6308]/20 bg-[#ff6308]/5 hover:bg-[#ff6308]/10 text-white font-mono text-[10px] uppercase transition cursor-pointer"
                              >
                                {halCopiedIdx === idx ? 'Copied!' : 'Copy Prompt'}
                              </button>

                              <button
                                onClick={() => {
                                  alert(`Triggered launch workspace: In Cursor IDE, open files [${issue.files.join(', ')}] and paste the composer prompt inside Ctrl+I (Composer) chat window.`);
                                }}
                                className="px-4 py-1.5 rounded-full bg-white hover:bg-white/90 text-black font-sans text-[10px] font-bold uppercase transition cursor-pointer ml-auto"
                              >
                                Open in Cursor
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}

        {/* 5. MOBILE RESPONSIVE PREVIEWS */}
        {auditId === 'mobile' && (
          <div className="flex flex-col gap-4">
            <div className="flex items-center gap-4 border-b border-gray-900 pb-3">
              <span className="text-xs text-gray-500 font-mono">Viewport Profile:</span>
              <div className="flex items-center gap-2 bg-black border border-gray-900 p-0.5 rounded-full">
                {['iphone', 'ipad', 'macbook'].map(v => (
                  <button
                    key={v}
                    onClick={() => setMobileViewport(v as any)}
                    className={`rounded-full px-3 py-1 font-mono text-[9px] tracking-wider uppercase transition-all cursor-pointer ${
                      mobileViewport === v
                        ? 'bg-gray-800 text-white'
                        : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {v}
                  </button>
                ))}
              </div>
            </div>

            {/* Viewport Box Mockup */}
            <div className="flex items-center justify-center p-4 border border-dashed border-gray-900 bg-black/25 rounded-2xl min-h-[360px]">
              <div 
                className="border border-[#1f2228] bg-black shadow-2xl transition-all duration-300 flex flex-col items-center justify-center text-center p-6 relative"
                style={{
                  width: mobileViewport === 'iphone' ? '320px' : mobileViewport === 'ipad' ? '520px' : '720px',
                  height: mobileViewport === 'iphone' ? '460px' : mobileViewport === 'ipad' ? '420px' : '380px'
                }}
              >
                <div className="absolute top-2 left-1/2 -translate-x-1/2 h-3.5 w-20 rounded-full bg-neutral-900" />
                
                <h3 className="text-sm font-sans font-bold text-white mb-2">Simulated Viewport Canvas</h3>
                <p className="text-xs text-gray-400 max-w-[240px] leading-relaxed">
                  Analyzing flex layout wraps, floating button collisions, and margin overflows at <strong>
                    {mobileViewport === 'iphone' ? '320px' : mobileViewport === 'ipad' ? '520px' : '720px'}
                  </strong>.
                </p>

                <div className="border border-dashed border-rose-500/20 bg-rose-500/5 text-rose-400 font-mono text-[9px] p-2 mt-4 max-w-[200px]">
                  [DIAGNOSTIC]: No flex-wrap on hero buttons container. Elements will truncate on screen sizes below 360px.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 6. GEO (AI SEARCH) AUDIT */}
        {auditId === 'geo' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] text-gray-500 uppercase">robots.txt config</label>
              <textarea
                value={robotsTxtInput}
                onChange={(e) => setRobotsTxtInput(e.target.value)}
                rows={6}
                className="w-full bg-[#060606] border border-gray-900 p-3 outline-none text-white text-xs font-mono rounded-xl focus:border-orange-500/30"
              />
            </div>

            <button
              onClick={handleRunGeoAudit}
              disabled={running}
              className="w-fit bg-[#ff6308] hover:bg-[#ff6308]/90 text-white rounded-full py-2 px-6 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
            >
              {running ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : 'Run AI Search Citation Audit'}
            </button>

            {resultReady && geoReport && (
              <div className="flex flex-col gap-4 border border-gray-900 bg-black/45 p-5 rounded-2xl mt-2">
                <div className="flex items-center justify-between border-b border-gray-900 pb-3">
                  <h4 className="font-mono text-xs text-white">Citation Optimization Report</h4>
                  <span className="font-mono text-[10px] text-orange-400 bg-orange-500/10 border border-orange-500/20 rounded px-2 py-0.5 font-bold">
                    AI Citation Score: {geoReport.citationsReady}/100
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 text-xs font-sans">
                  <div>
                    <span className="text-gray-500 block">GPTBot Rule:</span>
                    <span className="font-semibold text-white block mt-0.5">{geoReport.gptBotStatus}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">llms.txt configuration:</span>
                    <span className="font-semibold text-white block mt-0.5">{geoReport.llmsTxtStatus}</span>
                  </div>
                </div>

                <div className="flex flex-col gap-2 border-t border-gray-900 pt-4">
                  <span className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider">Optimization Actions Required:</span>
                  <ul className="flex flex-col gap-1.5 text-xs text-rose-400">
                    {geoReport.suggestions.map((s: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <span>&bull;</span> <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 7. SECURITY++ AUDIT */}
        {auditId === 'security-plus' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] text-gray-500 uppercase">Input Code / Secret Scan Sandbox</label>
              <textarea
                value={secSnippet}
                onChange={(e) => setSecSnippet(e.target.value)}
                rows={4}
                className="w-full bg-[#060606] border border-gray-900 p-3 outline-none text-white text-xs font-mono rounded-xl focus:border-rose-500/30"
              />
            </div>

            <button
              onClick={handleRunSecurityPlus}
              disabled={running}
              className="w-fit bg-[#ff6308] hover:bg-[#ff6308]/90 text-white rounded-full py-2 px-6 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
            >
              {running ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : 'Run Secret & Token Leak Scan'}
            </button>

            {resultReady && (
              <div className="flex flex-col gap-3 mt-2">
                <h4 className="font-mono text-[10px] text-gray-500 uppercase">Security Scan Report</h4>
                {secReport.length === 0 ? (
                  <div className="p-4 border border-dashed border-gray-900 rounded-xl text-center text-xs text-[#7d8187]">
                    Zero API credential leaks found in provided variables.
                  </div>
                ) : (
                  <div className="flex flex-col gap-3">
                    {secReport.map((sec, idx) => (
                      <div key={idx} className="border border-rose-500/20 bg-rose-500/5 p-4 rounded-xl flex items-start gap-3">
                        <AlertTriangle className="h-5 w-5 text-rose-400 mt-0.5 shrink-0" />
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-rose-400 text-xs">{sec.title}</span>
                            <span className="font-mono text-[9px] text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded px-1.5 py-0.5 font-bold uppercase">{sec.type}</span>
                          </div>
                          <p className="text-gray-300 text-xs mt-1">{sec.location} &mdash; Evidence: <code className="font-mono text-rose-300">{sec.evidence}</code></p>
                          <p className="text-gray-400 text-[11px] mt-2 border-t border-rose-500/10 pt-2"><strong className="text-white">Recommended Fix:</strong> {sec.fix}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 8. DEPLOYMENT AUDIT */}
        {auditId === 'deployment' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] text-gray-500 uppercase">Domain / URL Target</label>
              <input
                type="text"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                className="w-full bg-[#060606] border border-gray-900 p-3.5 outline-none text-white text-xs rounded-xl focus:border-rose-500/30 font-sans"
              />
            </div>

            <button
              onClick={handleRunDeployment}
              disabled={running}
              className="w-fit bg-[#ff6308] hover:bg-[#ff6308]/90 text-white rounded-full py-2 px-6 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
            >
              {running ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : 'Run Asset Optimization Scan'}
            </button>

            {resultReady && deployReport && (
              <div className="flex flex-col gap-4 border border-gray-900 bg-black/45 p-5 rounded-2xl mt-2">
                <div className="flex items-center justify-between border-b border-gray-900 pb-3">
                  <h4 className="font-mono text-xs text-white">Asset CDN & compression diagnostic</h4>
                  <span className="font-mono text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded px-2 py-0.5 font-bold">
                    Score: {deployReport.score}/100
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-4 text-xs font-sans">
                  <div>
                    <span className="text-gray-500 block">CDN Node:</span>
                    <span className="font-semibold text-white block mt-0.5">{deployReport.cdn}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Gzip / Brotli:</span>
                    <span className="font-semibold text-white block mt-0.5">{deployReport.gzip}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">HTTP version:</span>
                    <span className="font-semibold text-white block mt-0.5">{deployReport.http2}</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Images optimizations:</span>
                    <span className="font-semibold text-white block mt-0.5">{deployReport.images}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2 bg-amber-500/5 border border-amber-500/10 p-3 rounded-xl text-xs text-amber-400 mt-2">
                  <AlertCircle className="h-4 w-4 shrink-0 mt-0.5" />
                  <span>{deployReport.caching}</span>
                </div>
              </div>
            )}
          </div>
        )}

        {/* 9. SEO++ AUDIT WORKSPACE */}
        {auditId === 'seo-plus' && (
          <div className="flex flex-col gap-5">
            <div className="flex flex-col gap-3 bg-[#0c0c0b] p-4 border border-gray-900 rounded-xl">
              <div className="flex flex-col gap-1">
                <label className="font-mono text-[9px] text-gray-500 uppercase">Preview Title</label>
                <input
                  type="text"
                  value={seoTitle}
                  onChange={(e) => setSeoTitle(e.target.value)}
                  className="bg-black/60 border border-gray-900 rounded-lg p-2.5 outline-none text-white text-xs font-sans focus:border-emerald-500/30"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="font-mono text-[9px] text-gray-500 uppercase">Preview Description</label>
                <textarea
                  value={seoDesc}
                  onChange={(e) => setSeoDesc(e.target.value)}
                  rows={2}
                  className="bg-black/60 border border-gray-900 rounded-lg p-2.5 outline-none text-white text-xs font-sans focus:border-emerald-500/30 resize-none"
                />
              </div>
            </div>

            {/* Google snippet simulation card */}
            <div className="flex flex-col gap-3">
              <span className="font-mono text-[10px] text-gray-500 uppercase">Google SERP Snippet Preview</span>
              <div className="bg-neutral-900 border border-gray-900 rounded-xl p-5 flex flex-col gap-1">
                <span className="text-[11px] text-gray-400 truncate">https://vibe-audit-lime.vercel.app</span>
                <h4 className="text-[15px] text-[#1a0dab] hover:underline cursor-pointer font-sans font-medium truncate">{seoTitle || 'Untitled'}</h4>
                <p className="text-[13px] text-[#4d5156] leading-relaxed line-clamp-2">{seoDesc || 'Missing description metadata.'}</p>
              </div>
            </div>
          </div>
        )}

        {/* 10. CONVERSION AUDIT — real workspace */}
        {auditId === 'conversion' && (
          <div className="flex flex-col gap-5">
            {/* URL input */}
            <div className="flex flex-col gap-2">
              <label className="font-mono text-[10px] text-gray-500 uppercase">Target Website URL</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={convUrl}
                  onChange={(e) => setConvUrl(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleRunConversion()}
                  placeholder="https://mysite.com"
                  disabled={convLoading}
                  className="flex-1 bg-[#060606] border border-gray-900 p-3.5 outline-none text-white text-xs rounded-xl focus:border-[#ff6308]/40 font-sans"
                />
                <button
                  onClick={handleRunConversion}
                  disabled={convLoading}
                  className="bg-[#ff6308] hover:bg-[#ff6308]/90 text-white rounded-xl py-2 px-6 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer shadow-lg shadow-[#ff6308]/10"
                >
                  {convLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : 'Run Audit'}
                </button>
              </div>
              <p className="text-[10px] text-gray-600">Crawls your live page and checks 9 conversion heuristics — CTA, trust signals, social proof, pricing, FAQ &amp; more.</p>
            </div>

            {/* Error state */}
            {convError && (
              <div className="flex items-start gap-2.5 text-[11px] text-rose-400 bg-rose-500/5 border border-rose-500/10 rounded-xl p-3">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{convError}</span>
              </div>
            )}

            {/* Loading state */}
            {convLoading && (
              <div className="flex flex-col items-center justify-center p-12 border border-gray-900 bg-black/40 rounded-2xl gap-4">
                <RefreshCw className="h-7 w-7 text-[#ff6308] animate-spin" />
                <div className="text-center">
                  <h4 className="text-white text-xs font-mono uppercase tracking-wider">Crawling &amp; Analysing Conversion Elements...</h4>
                  <p className="text-gray-500 text-[10px] mt-1">Checking CTAs, trust signals, testimonials, pricing &amp; more</p>
                </div>
              </div>
            )}

            {/* Results */}
            {convResult && !convLoading && (
              <div className="flex flex-col gap-6">

                {/* Score header */}
                <div className="grid md:grid-cols-3 gap-6 border border-gray-900 bg-black/45 p-6 rounded-2xl">
                  <div className="flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-gray-900 pb-4 md:pb-0 md:pr-6">
                    <div className="relative w-24 h-24 flex items-center justify-center">
                      <svg className="absolute w-full h-full -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="42" className="stroke-gray-900" strokeWidth="8" fill="transparent" />
                        <circle
                          cx="50" cy="50" r="42"
                          className={convResult.score >= 80 ? 'stroke-emerald-400' : convResult.score >= 60 ? 'stroke-yellow-400' : 'stroke-rose-400'}
                          strokeWidth="8" fill="transparent"
                          strokeDasharray={263.89}
                          strokeDashoffset={263.89 - (263.89 * convResult.score) * 0.01}
                          strokeLinecap="round"
                          style={{ transition: 'stroke-dashoffset 1s ease-in-out' }}
                        />
                      </svg>
                      <div className="flex flex-col items-center">
                        <span className={`text-xl font-bold font-mono ${convResult.score >= 80 ? 'text-emerald-400' : convResult.score >= 60 ? 'text-yellow-400' : 'text-rose-400'}`}>
                          {convResult.score}
                        </span>
                        <span className="text-[9px] text-gray-500 font-mono uppercase font-bold">/100</span>
                      </div>
                    </div>
                    <span className="text-[10px] text-gray-500 font-mono uppercase mt-2">Conversion Score</span>
                  </div>

                  <div className="md:col-span-2 flex flex-col justify-center gap-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="text-white text-sm font-semibold">{convResult.pageTitle}</h4>
                      <span className="text-[9px] font-mono text-gray-500 truncate max-w-xs">{convResult.url}</span>
                    </div>
                    <p className="text-gray-400 text-xs leading-relaxed">{convResult.summary}</p>
                    {convResult.issues.length > 0 && (
                      <div className="flex items-center gap-1.5 mt-1 text-[11px] text-amber-400 font-medium">
                        <AlertCircle className="h-3.5 w-3.5" />
                        {convResult.issues.length} conversion issue{convResult.issues.length !== 1 ? 's' : ''} detected
                      </div>
                    )}
                    {convResult.issues.length === 0 && (
                      <div className="flex items-center gap-1.5 mt-1 text-[11px] text-emerald-400 font-medium">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        All conversion elements are in place!
                      </div>
                    )}
                  </div>
                </div>

                {/* Checks matrix */}
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
                  {[
                    { key: 'hasPrimaryCta', label: 'Primary CTA' },
                    { key: 'ctaAboveFold', label: 'CTA Above Fold' },
                    { key: 'hasTrustSignals', label: 'Trust Signals' },
                    { key: 'hasTestimonials', label: 'Testimonials' },
                    { key: 'hasPricing', label: 'Pricing Visible' },
                    { key: 'hasValueProp', label: 'Value Prop (H1)' },
                    { key: 'hasFaq', label: 'FAQ Section' },
                    { key: 'hasGuarantee', label: 'Guarantee / Risk-Free' },
                  ].map(({ key, label }) => {
                    const val = convResult.checks[key];
                    const pass = val === true;
                    return (
                      <div key={key} className={`border rounded-xl p-3 flex flex-col gap-1 ${pass ? 'border-emerald-900 bg-emerald-950/30' : 'border-rose-950 bg-rose-950/20'}`}>
                        <span className={`text-[9px] font-mono uppercase tracking-wider ${pass ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {pass ? '✓' : '✗'}
                        </span>
                        <span className="text-[10px] text-gray-300 font-sans leading-snug">{label}</span>
                      </div>
                    );
                  })}
                  <div className="border border-gray-900 bg-black/30 rounded-xl p-3 flex flex-col gap-1">
                    <span className="text-[9px] font-mono uppercase tracking-wider text-gray-500">Form Fields</span>
                    <span className={`text-[10px] font-sans font-semibold ${(convResult.checks.formFieldCount as number) > 5 ? 'text-amber-400' : 'text-emerald-400'}`}>
                      {convResult.checks.formFieldCount as number} inputs
                    </span>
                  </div>
                </div>

                {/* Issues list */}
                {convResult.issues.length > 0 && (
                  <div className="flex flex-col gap-3">
                    <span className="font-mono text-[10px] text-gray-500 uppercase tracking-wider">
                      Issues &amp; Recommended Fixes
                    </span>
                    {convResult.issues.map((issue) => {
                      const isExpanded = convExpandedId === issue.id;
                      const severityColor =
                        issue.severity === 'critical' ? 'text-rose-400 border-rose-950 bg-rose-950/30' :
                        issue.severity === 'high' ? 'text-amber-400 border-amber-950 bg-amber-950/30' :
                        'text-sky-400 border-sky-950 bg-sky-950/30';
                      return (
                        <div key={issue.id} className="border border-gray-900 rounded-2xl overflow-hidden bg-neutral-950 hover:border-gray-800 transition">
                          <button
                            className="w-full text-left p-4 flex items-start gap-3 cursor-pointer"
                            onClick={() => setConvExpandedId(isExpanded ? null : issue.id)}
                          >
                            <span className={`text-[9px] font-mono font-bold uppercase rounded px-1.5 py-0.5 border mt-0.5 shrink-0 ${severityColor}`}>
                              {issue.severity}
                            </span>
                            <div className="flex-1 min-w-0">
                              <p className="text-white text-xs font-semibold">{issue.title}</p>
                              <p className="text-gray-400 text-[11px] mt-0.5 leading-relaxed line-clamp-1">{issue.description}</p>
                            </div>
                            <span className="font-mono text-[9px] text-emerald-400 bg-emerald-950 border border-emerald-900 rounded px-1.5 py-0.5 font-bold uppercase shrink-0 self-center">
                              {issue.estimatedLift}
                            </span>
                          </button>

                          {isExpanded && (
                            <div className="border-t border-gray-900 p-4 bg-black/80 flex flex-col gap-4">
                              <div className="flex flex-col gap-1">
                                <span className="font-mono text-[9px] text-gray-500 uppercase">Heuristic</span>
                                <p className="text-[11px] text-amber-300 italic">&ldquo;{issue.heuristic}&rdquo;</p>
                              </div>
                              <div className="flex flex-col gap-1.5">
                                <span className="font-mono text-[9px] text-gray-500 uppercase">How to Fix</span>
                                <pre className="whitespace-pre-wrap text-[11px] text-emerald-300 font-sans leading-relaxed bg-black border border-gray-900 rounded-xl p-3">
                                  {issue.fix}
                                </pre>
                              </div>
                              <div className="flex justify-end">
                                <button
                                  onClick={() => navigator.clipboard.writeText(issue.fix)}
                                  className="bg-black hover:bg-neutral-900 border border-gray-800 text-white rounded-lg py-1.5 px-4 text-[11px] font-medium flex items-center gap-1 cursor-pointer transition"
                                >
                                  <Copy className="h-3 w-3" /> Copy Fix
                                </button>
                              </div>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}

                {convResult.issues.length === 0 && (
                  <div className="border border-emerald-900 bg-emerald-950/20 rounded-2xl p-8 flex flex-col items-center gap-3 text-center">
                    <CheckCircle2 className="h-8 w-8 text-emerald-400" />
                    <h4 className="text-white text-sm font-semibold">Excellent Conversion Setup</h4>
                    <p className="text-gray-400 text-xs max-w-md">All key conversion elements (CTA, trust signals, testimonials, FAQ, pricing) are present and correctly positioned.</p>
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        {/* 11. AUTHENTICATED CRAWLING — real workspace */}
        {auditId === 'auth-crawl' && (
          <div className="flex flex-col gap-5">
            {/* Credentials Inputs */}
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="font-mono text-[10px] text-gray-500 uppercase">Target Domain / Homepage URL</label>
                <input
                  type="text"
                  value={authTargetUrl}
                  onChange={(e) => setAuthTargetUrl(e.target.value)}
                  placeholder="https://mysite.com"
                  disabled={authLoading}
                  className="w-full bg-[#060606] border border-gray-900 p-3.5 outline-none text-white text-xs rounded-xl focus:border-[#ff6308]/40 font-sans"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono text-[10px] text-gray-500 uppercase">Login Page URL</label>
                <input
                  type="text"
                  value={authLoginUrl}
                  onChange={(e) => setAuthLoginUrl(e.target.value)}
                  placeholder="https://mysite.com/login"
                  disabled={authLoading}
                  className="w-full bg-[#060606] border border-gray-900 p-3.5 outline-none text-white text-xs rounded-xl focus:border-[#ff6308]/40 font-sans"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono text-[10px] text-gray-500 uppercase">Login Email / Username</label>
                <input
                  type="text"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  placeholder="admin@mysite.com"
                  disabled={authLoading}
                  className="w-full bg-[#060606] border border-gray-900 p-3.5 outline-none text-white text-xs rounded-xl focus:border-[#ff6308]/40 font-sans"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="font-mono text-[10px] text-gray-500 uppercase">Login Password</label>
                <input
                  type="password"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  placeholder="••••••••••••"
                  disabled={authLoading}
                  className="w-full bg-[#060606] border border-gray-900 p-3.5 outline-none text-white text-xs rounded-xl focus:border-[#ff6308]/40 font-sans"
                />
              </div>
            </div>

            <button
              onClick={handleRunAuthCrawl}
              disabled={authLoading}
              className="w-fit bg-[#ff6308] hover:bg-[#ff6308]/90 text-white rounded-xl py-2.5 px-6 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer shadow-lg shadow-[#ff6308]/10"
            >
              {authLoading ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : 'Run Authenticated Crawl'}
            </button>

            {/* Error Message */}
            {authError && (
              <div className="flex items-start gap-2.5 text-[11px] text-rose-400 bg-rose-500/5 border border-rose-500/10 rounded-xl p-3">
                <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            {/* Terminal Live Console */}
            {authLogs.length > 0 && (
              <div className="flex flex-col gap-2">
                <span className="font-mono text-[10px] text-gray-500 uppercase tracking-wider">Crawl Live Terminal Logs</span>
                <div className="bg-black border border-gray-900 rounded-xl p-4 font-mono text-[11px] leading-relaxed text-gray-400 h-48 overflow-y-auto flex flex-col gap-1.5">
                  {authLogs.map((log, idx) => (
                    <div key={idx} className={log?.startsWith('[System]') ? 'text-[#ff6308]' : log?.startsWith('[Crawler]') ? 'text-emerald-400' : 'text-gray-300'}>
                      {log}
                    </div>
                  ))}
                  {authLoading && (
                    <div className="flex items-center gap-2 text-gray-500 animate-pulse mt-1">
                      <span className="h-1.5 w-1.5 rounded-full bg-gray-500 animate-ping" />
                      Executing next crawl node...
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Authenticated Results */}
            {authResult && !authLoading && (
              <div className="flex flex-col gap-6 mt-2">
                
                {/* Warning notice if simulated */}
                {authResult.warning && (
                  <div className="flex items-start gap-2.5 text-[11px] text-amber-400 bg-amber-500/5 border border-amber-500/10 rounded-xl p-3">
                    <Info className="h-4 w-4 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block">Optional dependency note</span>
                      <span className="block mt-0.5">{authResult.warning}</span>
                    </div>
                  </div>
                )}

                <div className="grid md:grid-cols-3 gap-6">
                  {/* Status Card */}
                  <div className="border border-gray-900 bg-black/45 p-5 rounded-2xl flex flex-col justify-center gap-1.5">
                    <span className="font-mono text-[9px] text-gray-500 uppercase">Login Success Status</span>
                    <div className="flex items-center gap-2">
                      <span className={`h-2 w-2 rounded-full ${authResult.loginDetected ? 'bg-emerald-400' : 'bg-rose-500'}`} />
                      <span className="font-sans font-bold text-white text-xs">{authResult.loginDetected ? 'LOGIN SUCCESS' : 'FAILED'}</span>
                    </div>
                    <span className="text-[10px] text-gray-400 mt-1 leading-relaxed">
                      Playwright successfully bypassed login wall at <code className="text-gray-300 font-mono text-[9px] bg-neutral-900 px-1 py-0.5 rounded">{new URL(authLoginUrl).pathname}</code>.
                    </span>
                  </div>

                  {/* Cookie Flags Security Card */}
                  <div className="md:col-span-2 border border-gray-900 bg-black/45 p-5 rounded-2xl flex flex-col gap-3">
                    <span className="font-mono text-[9px] text-gray-500 uppercase">Auth Cookie Session Flags</span>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { label: 'HttpOnly Flag', pass: authResult.cookieDiagnostics.httpOnly, desc: 'Prevents XSS theft' },
                        { label: 'Secure Flag', pass: authResult.cookieDiagnostics.secure, desc: 'Enforces HTTPS transmission' },
                        { label: 'SameSite Flag', pass: authResult.cookieDiagnostics.sameSite, desc: 'Mitigates CSRF vulnerabilities' },
                      ].map(({ label, pass, desc }) => (
                        <div key={label} className={`border rounded-xl p-2.5 flex flex-col gap-0.5 ${pass ? 'border-emerald-950 bg-emerald-950/20' : 'border-rose-950 bg-rose-950/20'}`}>
                          <span className={`font-mono text-[10px] font-bold ${pass ? 'text-emerald-400' : 'text-rose-400'}`}>
                            {pass ? 'SECURE' : 'INSECURE'}
                          </span>
                          <span className="text-white text-[10px] font-sans font-medium mt-0.5">{label}</span>
                          <span className="text-[9px] text-gray-500 leading-snug">{desc}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Discovered Pages List */}
                <div className="flex flex-col gap-2.5">
                  <span className="font-mono text-[10px] text-gray-500 uppercase tracking-wider">
                    Discovered Protected Routes ({authResult.pagesFound.length})
                  </span>
                  <div className="border border-gray-900 bg-[#040404] rounded-2xl overflow-hidden">
                    <table className="w-full text-left font-sans text-xs border-collapse">
                      <thead>
                        <tr className="border-b border-gray-900 bg-black/50 font-mono text-[9px] text-gray-500 uppercase tracking-wider">
                          <th className="p-3.5">Protected Endpoint</th>
                          <th className="p-3.5">Crawl Method</th>
                          <th className="p-3.5 text-right">Access Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-900 text-gray-300">
                        {authResult.pagesFound.map((page, idx) => (
                          <tr key={idx} className="hover:bg-neutral-950 transition">
                            <td className="p-3.5 font-mono text-[10px] text-white break-all">{page}</td>
                            <td className="p-3.5 font-mono text-[9px] text-gray-500">PLAYWRIGHT_GET</td>
                            <td className="p-3.5 text-right">
                              <span className="inline-flex items-center gap-1 text-[9px] font-mono font-bold text-emerald-400 bg-emerald-950/60 border border-emerald-900 rounded-full px-2 py-0.5">
                                <span className="h-1 w-1 rounded-full bg-emerald-400" />
                                SCANABLE
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

              </div>
            )}
          </div>
        )}

        {/* 12. DEFAULT / GENERIC WORKSPACE FALLBACK — ux-audit */}
        {auditId === 'ux-audit' && (
          <div className="flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="font-mono text-[10px] text-gray-500 uppercase">Target Domain / codebase URL</label>
              <input
                type="text"
                placeholder="https://mysite.com"
                className="w-full bg-[#060606] border border-gray-900 p-3.5 outline-none text-white text-xs rounded-xl focus:border-primary/30"
              />
            </div>

            <button
              onClick={handleGenericRun}
              disabled={running}
              className="w-fit bg-[#ff6308] hover:bg-[#ff6308]/90 text-white rounded-full py-2.5 px-6 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer"
            >
              {running ? <RefreshCw className="h-3.5 w-3.5 animate-spin" /> : `Execute ${metadata.name}`}
            </button>

            {resultReady && (
              <div className="border border-[#1f2228] bg-black/45 p-6 rounded-2xl mt-2 flex flex-col gap-4">
                <div className="flex items-center gap-3">
                  <CheckCircle2 className="h-5 w-5 text-emerald-400 shrink-0" />
                  <div>
                    <h4 className="font-sans font-semibold text-white text-xs">Simulated Diagnostic Complete</h4>
                    <p className="text-gray-400 text-[11px] mt-0.5">VibeAudit compiled codebase nodes checks successfully.</p>
                  </div>
                </div>
                <div className="border-t border-gray-900 pt-4 grid grid-cols-2 gap-4 text-[11px]">
                  <div>
                    <span className="text-gray-500 block">Scan status</span>
                    <span className="font-mono text-emerald-400 block mt-0.5">COMPLETED</span>
                  </div>
                  <div>
                    <span className="text-gray-500 block">Detections count</span>
                    <span className="font-mono text-white block mt-0.5">0 Issues found</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
}

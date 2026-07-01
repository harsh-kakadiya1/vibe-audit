'use client';

import React, { useEffect, useState, useRef } from 'react';
import { Site, Scan } from '../../../types';
import { 
  ShieldCheck, 
  RefreshCw, 
  Layers, 
  BarChart3, 
  ArrowRight, 
  Swords, 
  History, 
  Cpu, 
  BookOpen, 
  Lock, 
  Globe, 
  Upload, 
  GitBranch, 
  Eye, 
  EyeOff, 
  ArrowUp,
  AlertTriangle,
  FileCode,
  CheckCircle,
  HelpCircle,
  Zap,
  Brain,
  ArrowUpRight,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useNotification } from '../../../components/layout/NotificationContext';

export interface AuthScanOptions {
  authEnabled: boolean;
  loginUrl: string;
  loginEmail: string;
  loginPassword: string;
}

export default function DashboardPage() {
  const router = useRouter();
  const { showAlert } = useNotification();

  const [mounted, setMounted] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sites, setSites] = useState<(Site & { scans?: Scan[] })[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [selectedModel, setSelectedModel] = useState<'thinkfast' | 'thinkdeep'>('thinkfast');
  const [showAllHistory, setShowAllHistory] = useState(false);

  // Input states
  const [scanTab, setScanTab] = useState<'website' | 'github' | 'zip'>('website');
  const [websiteUrl, setWebsiteUrl] = useState('');
  const [githubUrl, setGithubUrl] = useState('');
  const [zipFile, setZipFile] = useState<File | null>(null);
  const [zipFileName, setZipFileName] = useState('');
  const [zipData, setZipData] = useState<string | null>(null);

  // Auth scan drawer states
  const [authEnabled, setAuthEnabled] = useState(false);
  const [loginUrl, setLoginUrl] = useState('');
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Logo loading error tracking
  const [imgErrors, setImgErrors] = useState<Record<string, boolean>>({});

  // Hover states for Audit History details card popup
  const [hoveredScan, setHoveredScan] = useState<any | null>(null);
  const [hoverPos, setHoverPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rowHoveredIndex, setRowHoveredIndex] = useState<number | null>(null);
  const [rescanLoadingId, setRescanLoadingId] = useState<string | null>(null);

  // Focus reference for input section
  const inputSectionRef = useRef<HTMLDivElement>(null);

  // Ref and helpers for horizontal scrolling tools container
  const toolsScrollRef = useRef<HTMLDivElement>(null);
  const scrollToolsLeft = () => {
    if (toolsScrollRef.current) {
      toolsScrollRef.current.scrollBy({ left: -280, behavior: 'smooth' });
    }
  };
  const scrollToolsRight = () => {
    if (toolsScrollRef.current) {
      toolsScrollRef.current.scrollBy({ left: 280, behavior: 'smooth' });
    }
  };

  // Infinite scroll loop snapping logic
  const handleToolsScroll = () => {
    if (toolsScrollRef.current) {
      const { scrollLeft, scrollWidth } = toolsScrollRef.current;
      const singleSetWidth = scrollWidth / 3;
      if (scrollLeft >= singleSetWidth * 2) {
        toolsScrollRef.current.scrollLeft = scrollLeft - singleSetWidth;
      } else if (scrollLeft <= 5) {
        toolsScrollRef.current.scrollLeft = scrollLeft + singleSetWidth;
      }
    }
  };

  const renderToolCards = (setIndex: number) => (
    <>
      {/* Tool 1: Secure Auditor */}
      <Link
        key={`secure-auditor-${setIndex}`}
        href="/audits/secure-audit"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <ShieldCheck className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>Secure Auditor</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Ready</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Lighthouse and security compliance crawler for web deployments.</p>
        </div>
      </Link>

      {/* Tool 2: Competitor Benchmark */}
      <Link
        key={`compare-${setIndex}`}
        href="/compare"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <Swords className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>Competitor Benchmark</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">Ready</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Compare diagnostics scores and issues side-by-side with rival domains.</p>
        </div>
      </Link>

      {/* Tool 3: AI Hallucination Detector */}
      <Link
        key={`hallucinations-${setIndex}`}
        href="/audits/hallucination"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <Cpu className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>AI Hallucination Detector</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">New</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Catch fake credentials, boilerplate lorem-ipsum, and dead links.</p>
        </div>
      </Link>

      {/* Tool 4: Conversion Optimizer */}
      <Link
        key={`conversion-${setIndex}`}
        href="/audits/conversion"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <BarChart3 className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>Conversion Optimizer</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">Live</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Analyze forms, CTA alignments, and visual hierarchy to boost sales conversions.</p>
        </div>
      </Link>

      {/* Tool 5: Authenticated Crawling */}
      <Link
        key={`auth-crawl-${setIndex}`}
        href="/audits/auth-crawl"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <Lock className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>Authenticated Crawling</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/20">Secure</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Audit protected routes, dashboards, and settings via user login flows.</p>
        </div>
      </Link>

      {/* Tool 6: AI UX Auditor */}
      <Link
        key={`ai-ux-${setIndex}`}
        href="/audits/ux-audit"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <Eye className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>AI UX Auditor</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Insight</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Evaluate page responsiveness, spacing consistency, and visual layout vibes.</p>
        </div>
      </Link>

      {/* Tool 7: Code Smell Detector */}
      <Link
        key={`code-smells-${setIndex}`}
        href="/audits/code-smells"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <Layers className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>Code Smell Detector</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">AST Scan</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Find React anti-patterns, duplicate logic, and unused dependencies.</p>
        </div>
      </Link>

      {/* Tool 8: Accessibility Audit */}
      <Link
        key={`accessibility-${setIndex}`}
        href="/audits/accessibility"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <HelpCircle className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>Accessibility Audit</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">WCAG</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Scan page structure against ARIA roles, color contrast, and keyboard navigation.</p>
        </div>
      </Link>

      {/* Tool 9: Mobile Responsiveness */}
      <Link
        key={`mobile-responsive-${setIndex}`}
        href="/audits/mobile"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <Globe className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>Mobile Responsiveness</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">Viewport</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Inspect rendering adjustments on custom simulated screens and aspect ratios.</p>
        </div>
      </Link>

      {/* Tool 10: Visual Regression */}
      <Link
        key={`visual-regression-${setIndex}`}
        href="/audits/visual-regression"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <EyeOff className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>Visual Regression</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-red-500/10 text-red-400 border border-red-500/20">Layout</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Detect drift in UI components, button overlays, and color code drifts.</p>
        </div>
      </Link>

      {/* Tool 11: Dependency Integrity */}
      <Link
        key={`dependencies-${setIndex}`}
        href="/audits/dependency"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <FileCode className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>Dependency Integrity</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Supply Chain</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Audit package files for obsolete APIs and vulnerability paths.</p>
        </div>
      </Link>

      {/* Tool 12: Deployment Guard */}
      <Link
        key={`deployment-${setIndex}`}
        href="/audits/deployment"
        className="snap-start flex-shrink-0 w-64 group relative rounded-2xl pt-8 pb-5 px-5 border border-gray-900 bg-[#050506] flex flex-col justify-between items-center text-center h-44 hover:border-primary/50 transition-all duration-300 shadow-lg shadow-black/40"
      >
        <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-10 rounded-full bg-[#050506] border border-gray-800 flex items-center justify-center text-gray-400 group-hover:text-primary group-hover:border-primary group-hover:shadow-[0_0_15px_rgba(255,99,8,0.15)] transition-all duration-300 shrink-0">
          <CheckCircle className="h-5 w-5" />
        </div>
        <div className="flex flex-col items-center justify-center flex-1">
          <div className="flex flex-col items-center gap-1 mt-0.5">
            <h4 className="font-sans font-normal text-[13px] text-white tracking-tight group-hover:text-primary transition-colors" style={{ letterSpacing: '-0.02em' }}>Deployment Guard</h4>
            <span className="text-[7px] font-mono font-bold uppercase tracking-wider px-1.5 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">Active</span>
          </div>
          <p className="text-[10px] text-gray-500 mt-2 leading-relaxed max-w-[200px] text-center">Pre-flight crawl checks, server headers, and domain SSL validations.</p>
        </div>
      </Link>
    </>
  );

  useEffect(() => {
    setMounted(true);
    loadSites();
  }, []);

  // Auto-scroll loop for available tools list (smooth marquee continuous scroll)
  useEffect(() => {
    let animationFrameId: number;
    let isHovered = false;
    const handleMouseEnter = () => { isHovered = true; };
    const handleMouseLeave = () => { isHovered = false; };

    const el = toolsScrollRef.current;
    if (el) {
      el.addEventListener('mouseenter', handleMouseEnter);
      el.addEventListener('mouseleave', handleMouseLeave);
      
      // Delay setting initial scrollLeft slightly to let list items mount
      setTimeout(() => {
        el.scrollLeft = el.scrollWidth / 3;
      }, 150);

      const scrollSpeed = 0.6; // px per frame
      
      const animate = () => {
        if (el && !isHovered) {
          el.scrollLeft += scrollSpeed;
          
          // Snap wrapping logic inline
          const { scrollLeft, scrollWidth } = el;
          const singleSetWidth = scrollWidth / 3;
          if (scrollLeft >= singleSetWidth * 2) {
            el.scrollLeft = scrollLeft - singleSetWidth;
          }
        }
        animationFrameId = requestAnimationFrame(animate);
      };

      animationFrameId = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(animationFrameId);
      if (el) {
        el.removeEventListener('mouseenter', handleMouseEnter);
        el.removeEventListener('mouseleave', handleMouseLeave);
      }
    };
  }, []);

  async function loadSites() {
    try {
      const res = await fetch('/api/sites');
      if (res.status === 401) {
        router.push('/login');
        return;
      }
      
      const sitesData = await res.json();

      if (Array.isArray(sitesData)) {
        const formattedSites = sitesData.map((site: any) => {
          const sortedScans = (site.scans || []).sort(
            (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
          );
          return { ...site, scans: sortedScans };
        });

        const sortedSites = formattedSites.sort((a: any, b: any) => {
          const aTime = a.scans && a.scans[0] ? new Date(a.scans[0].created_at).getTime() : 0;
          const bTime = b.scans && b.scans[0] ? new Date(b.scans[0].created_at).getTime() : 0;
          return bTime - aTime;
        });

        setSites(sortedSites);
      } else {
        setSites([]);
      }
    } catch (err) {
      console.error('Error fetching sites:', err);
      setSites([]);
    } finally {
      setLoading(false);
    }
  }

  // Handle re-scan from history row
  const handleRescan = async (scan: any) => {
    setRescanLoadingId(scan.id);
    try {
      const isCodebase = scan.siteUrl?.startsWith('zip:') || scan.siteUrl?.includes('github.com');
      const res = await fetch('/api/scan/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: scan.siteUrl,
          mode: isCodebase ? (scan.siteUrl.startsWith('zip:') ? 'zip' : 'github') : 'website',
          scanModel: scan.scan_model || selectedModel,
          // Re-runs use the existing target URL or workspace directory context
        }),
      });

      const data = await res.json();
      if (data.scanId) {
        router.push(`/audits/secure-audit?scanId=${data.scanId}`);
      } else if (data.error) {
        showAlert({ title: "Scan Limit / Error", message: data.error, type: "warning", ctaText: "Dismiss" });
      }
    } catch (err) {
      console.error(err);
      showAlert({ title: "Error Starting Scan", message: "Failed to initialize scan.", type: "error", ctaText: "Try Again" });
    } finally {
      setRescanLoadingId(null);
    }
  };

  // Handle standard website scans
  const handleStartScan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!websiteUrl.trim()) {
      showAlert({ title: "Input Error", message: "Please enter a website URL", type: "warning", ctaText: "Ok" });
      return;
    }

    let cleanUrl = websiteUrl.trim();
    if (!/^https?:\/\//i.test(cleanUrl)) {
      cleanUrl = `https://${cleanUrl}`;
    }

    try {
      new URL(cleanUrl);
    } catch {
      showAlert({ title: "Input Error", message: "Invalid website URL format", type: "warning", ctaText: "Ok" });
      return;
    }

    setAuditLoading(true);
    try {
      const res = await fetch('/api/scan/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: cleanUrl,
          scanModel: selectedModel,
          loginUrl: authEnabled ? loginUrl : null,
          loginEmail: authEnabled ? loginEmail : null,
          loginPassword: authEnabled ? loginPassword : null,
          mode: 'website'
        }),
      });

      const data = await res.json();
      if (data.scanId) {
        router.push(`/audits/secure-audit?scanId=${data.scanId}`);
      } else if (data.error) {
        showAlert({ title: "Scan Limit / Error", message: data.error, type: "warning", ctaText: "Dismiss" });
      }
    } catch (err) {
      console.error(err);
      showAlert({ title: "Error Starting Scan", message: "Failed to initialize scan.", type: "error", ctaText: "Try Again" });
    } finally {
      setAuditLoading(false);
    }
  };

  // Handle codebase scans (GitHub or ZIP)
  const handleStartCodebaseScan = async (mode: 'github' | 'zip') => {
    if (mode === 'github') {
      if (!githubUrl.trim()) {
        showAlert({ title: "Input Error", message: "Please enter a GitHub repository URL", type: "warning", ctaText: "Ok" });
        return;
      }
      if (!githubUrl.toLowerCase().includes('github.com')) {
        showAlert({ title: "Input Error", message: "Repository URL must be a valid github.com link", type: "warning", ctaText: "Ok" });
        return;
      }
    } else {
      if (!zipData) {
        showAlert({ title: "Input Error", message: "Please select or drag-and-drop a project ZIP file", type: "warning", ctaText: "Ok" });
        return;
      }
    }

    setAuditLoading(true);
    try {
      const url = mode === 'github' ? githubUrl.trim() : `zip:${zipFileName}`;
      const res = await fetch('/api/scan/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url,
          mode,
          scanModel: selectedModel,
          zipData: mode === 'zip' ? zipData : null,
          zipFileName: mode === 'zip' ? zipFileName : null,
        }),
      });

      const data = await res.json();
      if (data.scanId) {
        router.push(`/audits/secure-audit?scanId=${data.scanId}`);
      } else if (data.error) {
        showAlert({ title: "Scan Limit / Error", message: data.error, type: "warning", ctaText: "Dismiss" });
      }
    } catch (err) {
      console.error(err);
      showAlert({ title: "Error Starting Scan", message: "Failed to initialize codebase scan.", type: "error", ctaText: "Try Again" });
    } finally {
      setAuditLoading(false);
    }
  };

  const handleZipUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setZipFile(file);
    setZipFileName(file.name);
    
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setZipData(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  // Available Tools click scroll & select tab
  const focusToolInput = (tab: 'website' | 'github' | 'zip') => {
    setScanTab(tab);
    if (inputSectionRef.current) {
      inputSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  };

  // Calculations for KPIs
  const allScans = sites.flatMap(site => 
    (site.scans || []).map(scan => ({
      ...scan,
      siteLabel: site.label,
      siteUrl: site.url
    }))
  ).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());

  const displayedHistory = showAllHistory ? allScans : allScans.slice(0, 8);

  const completedScans = allScans.filter(s => s.status === 'complete' && s.overall_score !== null);
  const avgScore = completedScans.length > 0 
    ? Math.round(completedScans.reduce((sum, s) => sum + (s.overall_score || 0), 0) / completedScans.length) 
    : 100;

  const highRiskSites = completedScans.filter(s => (s.overall_score || 0) < 60).length;

  // 1. SVG Line Chart Points (Last 8 scans)
  const trendScans = [...completedScans].reverse().slice(-8);
  const chartWidth = 500;
  const chartHeight = 160;
  const chartPoints = trendScans.map((scan, i) => {
    const x = trendScans.length > 1 ? (i * (440 / (trendScans.length - 1))) + 30 : 250;
    const score = scan.overall_score || 0;
    const y = chartHeight - 20 - (score / 100) * 110; 
    return { x, y, score, date: new Date(scan.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) };
  });

  const linePath = chartPoints.length > 0
    ? `M ${chartPoints[0].x} ${chartPoints[0].y} ` + chartPoints.slice(1).map(p => `L ${p.x} ${p.y}`).join(' ')
    : '';

  const areaPath = chartPoints.length > 0
    ? `${linePath} L ${chartPoints[chartPoints.length - 1].x} ${chartHeight - 15} L ${chartPoints[0].x} ${chartHeight - 15} Z`
    : '';

  // 2. SVG Bar Chart Data
  const latestScan = completedScans[0];
  const barCategories = [
    { label: 'SEC', val: latestScan?.security_score ?? 88, color: '#f43f5e' },
    { label: 'SEO', val: latestScan?.seo_score ?? 92, color: '#ff6308' },
    { label: 'GEO', val: latestScan?.geo_score ?? 84, color: '#eab308' },
    { label: 'PERF', val: latestScan?.performance_score ?? 90, color: '#10b981' },
    { label: 'A11Y', val: latestScan?.accessibility_score ?? 86, color: '#14b8a6' },
    { label: 'GDPR', val: latestScan?.gdpr_score ?? 95, color: '#6366f1' }
  ];

  // Mouse movement inside history row for floating details card popup
  const handleRowMouseMove = (e: React.MouseEvent, scan: any, index: number) => {
    setHoveredScan(scan);
    setRowHoveredIndex(index);
    setHoverPos({
      x: e.clientX,
      y: e.clientY
    });
  };

  const handleRowMouseLeave = () => {
    setHoveredScan(null);
    setRowHoveredIndex(null);
  };

  // Score Badge Class
  const getScoreBadgeClass = (score: number) => {
    if (score >= 90) return 'text-emerald-400 border border-emerald-500/20 bg-emerald-500/5';
    if (score >= 70) return 'text-amber-400 border border-amber-500/20 bg-amber-500/5';
    return 'text-rose-400 border border-rose-500/20 bg-rose-500/5';
  };

  if (!mounted) {
    return (
      <div className="flex-1 flex justify-center items-center py-32">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-6xl mx-auto px-4 md:px-0 relative">
      
      {/* Floating Detail Card Popup on Hover */}
      {hoveredScan && (() => {
        let hoveredDomain = '';
        if (hoveredScan.siteUrl) {
          try {
            const urlStr = hoveredScan.siteUrl;
            const urlWithProto = urlStr.startsWith('http') ? urlStr : `https://${urlStr}`;
            hoveredDomain = new URL(urlWithProto).hostname;
          } catch (e) {
            hoveredDomain = hoveredScan.siteUrl;
          }
        }
        const faviconUrl = `https://www.google.com/s2/favicons?sz=64&domain=${hoveredDomain}`;

        return (
          <div 
            style={{
              position: 'fixed',
              left: `${hoverPos.x + 20}px`,
              top: `${hoverPos.y - 140}px`,
              zIndex: 9999,
              pointerEvents: 'none'
            }}
            className="w-[350px] bg-black/95 border border-[#1c1d22] p-6 rounded-2xl shadow-2xl shadow-primary/25 backdrop-blur-lg animate-in fade-in zoom-in-95 duration-150 flex flex-col gap-5"
          >
            {/* Dynamic Radial Glow */}
            <div className={`absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] ${
              hoveredScan.overall_score !== null && hoveredScan.overall_score !== undefined
                ? (hoveredScan.overall_score >= 90 ? 'from-emerald-500/10' : hoveredScan.overall_score >= 70 ? 'from-amber-500/10' : 'from-rose-500/10')
                : 'from-primary/5'
            } via-transparent to-transparent pointer-events-none`} />

            {/* Top Row: Favicon, Domain & Grade */}
            <div className="relative z-10 flex items-center justify-between gap-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className={`h-10 w-10 flex items-center justify-center shrink-0 overflow-hidden relative z-10 ${
                  (!imgErrors[hoveredScan.id] && hoveredDomain && !hoveredScan.siteUrl.startsWith('zip:')) 
                    ? 'bg-transparent border-0' 
                    : 'rounded-xl bg-gray-900/80 border border-gray-800'
                }`}>
                  {!imgErrors[hoveredScan.id] && hoveredDomain && !hoveredScan.siteUrl.startsWith('zip:') ? (
                    <img
                      src={faviconUrl}
                      alt="logo"
                      className="h-6 w-6 object-contain"
                      onError={() => setImgErrors(prev => ({ ...prev, [hoveredScan.id]: true }))}
                    />
                  ) : (
                    <Globe className="h-5 w-5 text-primary" />
                  )}
                </div>
                <div className="min-w-0">
                  <h4 className="text-sm font-bold text-white truncate leading-none">
                    {hoveredScan.siteLabel || (hoveredScan.siteUrl ? new URL(hoveredScan.siteUrl).hostname : 'Workspace Scan')}
                  </h4>
                  <span className="text-[10px] text-[#7d8187] font-mono block truncate mt-1">
                    {hoveredScan.siteUrl}
                  </span>
                </div>
              </div>

              {hoveredScan.status === 'complete' && hoveredScan.overall_score !== null && hoveredScan.overall_score !== undefined ? (
                <div className={`h-11 w-11 rounded-xl border flex flex-col items-center justify-center font-mono shrink-0 select-none ${
                  hoveredScan.overall_score >= 90 ? 'text-emerald-400 border-emerald-500/20 bg-emerald-500/5' :
                  hoveredScan.overall_score >= 70 ? 'text-amber-400 border-amber-500/20 bg-amber-500/5' :
                  'text-rose-400 border-rose-500/20 bg-rose-500/5'
                }`}>
                  <span className="text-[7px] text-[#7d8187] font-extrabold uppercase tracking-widest">Grade</span>
                  <span className="text-sm font-black mt-0.5 leading-none">{Math.round(hoveredScan.overall_score)}</span>
                </div>
              ) : (
                <div className="px-2.5 py-1.5 rounded-xl border border-gray-800 bg-gray-900/40 text-gray-400 text-[9px] font-bold font-mono uppercase tracking-wider shrink-0 select-none">
                  {hoveredScan.status}
                </div>
              )}
            </div>

            {/* Category Scores breakdown */}
            {hoveredScan.status === 'complete' && (
              <div className="relative z-10 grid grid-cols-6 gap-1 border border-[#1f2228] py-3.5 my-0.5 bg-black/35 backdrop-blur-md rounded-xl px-2">
                {[
                  { label: 'SEC', score: hoveredScan.security_score },
                  { label: 'SEO', score: hoveredScan.seo_score },
                  { label: 'GEO', score: hoveredScan.geo_score },
                  { label: 'PERF', score: hoveredScan.performance_score },
                  { label: 'GDPR', score: hoveredScan.gdpr_score },
                  { label: 'A11Y', score: hoveredScan.accessibility_score },
                ].map(({ label, score }) => (
                  <div key={label} className="flex flex-col items-center gap-1">
                    <span className="text-[8px] font-mono text-gray-500 font-bold tracking-tight uppercase">{label}</span>
                    <span className={`text-[11px] font-mono font-extrabold ${
                      score === undefined || score === null ? 'text-gray-500' :
                      score >= 90 ? 'text-emerald-400' :
                      score >= 70 ? 'text-amber-400' : 'text-rose-400'
                    }`}>
                      {score !== undefined && score !== null ? Math.round(score) : '—'}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {/* Date and count */}
            <div className="relative z-10 flex items-center justify-between text-xs mt-1">
              <span className="text-gray-500 font-medium">
                Last scan: {hoveredScan.completed_at ? new Date(hoveredScan.completed_at).toLocaleDateString() : 'Awaiting completion'}
              </span>
              <span className="text-gray-400 font-mono text-[10px]">
                {hoveredScan.pages_crawled || 0} pages checked
              </span>
            </div>
          </div>
        );
      })()}

      {/* Hero Welcome Banner */}
      <div className="relative rounded-2xl overflow-hidden border border-[#1f2228] bg-black/45 backdrop-blur-md p-6 md:p-8 shadow-2xl flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mt-2">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
        
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308] animate-pulse" />
            <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">Vibe Audit Production Suite</span>
          </div>
          <h1 className="font-sans font-normal text-white text-luminous tracking-tight text-xl md:text-2xl mt-1.5" style={{ letterSpacing: '-0.02em' }}>
            Verify Codebases. Audit Sites. Fix Instantly.
          </h1>
          <p className="text-gray-400 text-xs mt-1 max-w-xl font-sans">
            AI-powered scans catching broken logic, boilerplate content, security leakage, and SEO vulnerabilities. Supports repository audits and deployment crawling.
          </p>
        </div>

        {/* Global user stats badge */}
        <div className="flex items-center gap-6 w-full md:w-auto mt-2 md:mt-0 border-t md:border-t-0 md:border-l border-[#1f2228] pt-4 md:pt-0 md:pl-8 shrink-0">
          <div className="flex gap-8">
            <div className="flex flex-col">
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">Audited Targets</span>
              <span className="font-sans text-xl font-normal text-white text-luminous mt-0.5" style={{ letterSpacing: '-0.02em' }}>{sites.length} Active</span>
            </div>
            <div className="flex flex-col">
              <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">Scan History</span>
              <span className="font-sans text-xl font-normal text-white text-luminous mt-0.5" style={{ letterSpacing: '-0.02em' }}>{allScans.length} Run</span>
            </div>
          </div>
        </div>
      </div>

      {/* Top 4 KPI row cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Monitored Workspaces */}
        <div className="group relative rounded-2xl p-5 border border-[#1c1d22] bg-gradient-to-br from-[#0c0c0e] via-black to-[#ff6308]/35 hover:border-[#ff6308]/50 transition-all duration-300 flex flex-col justify-between h-36 shadow-lg shadow-black/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                <Globe className="h-3.5 w-3.5 text-primary" />
              </div>
              <span className="font-sans font-normal text-xs text-gray-400 group-hover:text-white transition-colors" style={{ letterSpacing: '-0.02em' }}>Monitored Sites</span>
            </div>
            <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
              <span className="text-[8px] font-mono text-gray-500 uppercase font-bold">View all</span>
              <ArrowUpRight className="h-3 w-3 text-gray-500" />
            </div>
          </div>
          <div>
            <div className="font-sans text-3xl font-extrabold text-white leading-none tracking-tight">{sites.length}</div>
            <p className="text-[10px] text-[#ff6308] font-bold font-sans mt-2">+12.4% from previous weeks</p>
          </div>
        </div>

        {/* KPI 2: Total Audits */}
        <div className="group relative rounded-2xl p-5 border border-[#1c1d22] bg-gradient-to-br from-[#0c0c0e] via-black to-[#ff6308]/35 hover:border-[#ff6308]/50 transition-all duration-300 flex flex-col justify-between h-36 shadow-lg shadow-black/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                <History className="h-3.5 w-3.5 text-primary" />
              </div>
              <span className="font-sans font-normal text-xs text-gray-400 group-hover:text-white transition-colors" style={{ letterSpacing: '-0.02em' }}>Audits Run</span>
            </div>
            <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
              <span className="text-[8px] font-mono text-gray-500 uppercase font-bold">View all</span>
              <ArrowUpRight className="h-3 w-3 text-gray-500" />
            </div>
          </div>
          <div>
            <div className="font-sans text-3xl font-extrabold text-white leading-none tracking-tight">{allScans.length}</div>
            <p className="text-[10px] text-[#ff6308] font-bold font-sans mt-2">+28.3% from previous weeks</p>
          </div>
        </div>

        {/* KPI 3: Average Score */}
        <div className="group relative rounded-2xl p-5 border border-[#1c1d22] bg-gradient-to-br from-[#0c0c0e] via-black to-[#ff6308]/35 hover:border-[#ff6308]/50 transition-all duration-300 flex flex-col justify-between h-36 shadow-lg shadow-black/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                <BarChart3 className="h-3.5 w-3.5 text-primary" />
              </div>
              <span className="font-sans font-normal text-xs text-gray-400 group-hover:text-white transition-colors" style={{ letterSpacing: '-0.02em' }}>Average Health</span>
            </div>
            <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
              <span className="text-[8px] font-mono text-gray-500 uppercase font-bold">View all</span>
              <ArrowUpRight className="h-3 w-3 text-gray-500" />
            </div>
          </div>
          <div>
            <div className="font-sans text-3xl font-extrabold text-white leading-none tracking-tight">
              {avgScore}<span className="text-sm font-semibold text-gray-500">/100</span>
            </div>
            <p className="text-[10px] text-[#ff6308] font-bold font-sans mt-2">+2.1% from previous weeks</p>
          </div>
        </div>

        {/* KPI 4: High Risk Targets */}
        <div className="group relative rounded-2xl p-5 border border-[#1c1d22] bg-gradient-to-br from-[#0c0c0e] via-black to-[#ff6308]/35 hover:border-[#ff6308]/50 transition-all duration-300 flex flex-col justify-between h-36 shadow-lg shadow-black/40">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-full bg-white/10 flex items-center justify-center text-white shrink-0">
                <AlertTriangle className="h-3.5 w-3.5 text-primary" />
              </div>
              <span className="font-sans font-normal text-xs text-gray-400 group-hover:text-white transition-colors" style={{ letterSpacing: '-0.02em' }}>High-Risk Targets</span>
            </div>
            <div className="flex items-center gap-1 opacity-60 group-hover:opacity-100 transition-opacity">
              <span className="text-[8px] font-mono text-gray-500 uppercase font-bold">View all</span>
              <ArrowUpRight className="h-3 w-3 text-gray-500" />
            </div>
          </div>
          <div>
            <div className="font-sans text-3xl font-extrabold text-white leading-none tracking-tight">{highRiskSites}</div>
            <p className="text-[10px] text-gray-500 font-bold font-sans mt-2">0.0% from previous weeks</p>
          </div>
        </div>

      </div>

      {/* Plots Row (Line Chart + Bar Chart) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Plot 1: Audit score trend over time (SVG) */}
        <div className="group relative rounded-2xl border border-gray-900/60 bg-[#050506] p-6 flex flex-col gap-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-sans font-normal text-white text-sm leading-tight tracking-tight" style={{ letterSpacing: '-0.02em' }}>Readiness Trend</h3>
              <p className="text-[10px] text-gray-500 leading-normal mt-0.5">Lighthouse and security compliance over time (last 8 scans)</p>
            </div>
            <span className="text-[9px] font-mono bg-primary/10 text-primary border border-primary/20 rounded px-1.5 py-0.5 uppercase tracking-wide">Historical Timeline</span>
          </div>

          <div className="w-full flex items-center justify-center py-2 h-44 bg-black/20 rounded-xl border border-gray-900/60 overflow-hidden">
            {chartPoints.length > 1 ? (
              <svg width="100%" height="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible select-none">
                <defs>
                  <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#ff6308" stopOpacity="0.25" />
                    <stop offset="100%" stopColor="#ff6308" stopOpacity="0" />
                  </linearGradient>
                </defs>
                {/* Horizontal reference grid lines */}
                {[0, 25, 50, 75, 100].map((gridVal) => {
                  const y = chartHeight - 20 - (gridVal / 100) * 110;
                  return (
                    <g key={gridVal}>
                      <line x1="25" y1={y} x2={chartWidth - 25} y2={y} stroke="#17181c" strokeWidth="1" strokeDasharray="3 3" />
                      <text x="18" y={y + 3} fill="#4b5563" fontSize="8" fontFamily="monospace" textAnchor="end">{gridVal}</text>
                    </g>
                  );
                })}
                {/* Area path */}
                <path d={areaPath} fill="url(#areaGradient)" />
                {/* Line path */}
                <path d={linePath} fill="none" stroke="#ff6308" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                {/* Score nodes */}
                {chartPoints.map((pt, idx) => (
                  <g key={idx}>
                    <circle cx={pt.x} cy={pt.y} r="5" fill="#000000" stroke="#ff6308" strokeWidth="2.5" className="hover:r-6 cursor-crosshair transition-all" />
                    <text x={pt.x} y={pt.y - 9} fill="#ffffff" fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">{pt.score}</text>
                    <text x={pt.x} y={chartHeight - 4} fill="#4b5563" fontSize="8" fontFamily="monospace" textAnchor="middle">{pt.date}</text>
                  </g>
                ))}
              </svg>
            ) : (
              <div className="flex flex-col items-center justify-center text-center gap-1.5 text-gray-500 px-6">
                <HelpCircle className="h-6 w-6 text-gray-600" />
                <span className="text-[11px] font-mono leading-none">Awaiting Scans data...</span>
                <p className="text-[10px] text-gray-600 max-w-[240px]">Once you run multiple scans, your timeline progress will populate here.</p>
              </div>
            )}
          </div>
        </div>

        {/* Plot 2: Score distribution by category (SVG) */}
        <div className="group relative rounded-2xl border border-gray-900/60 bg-[#050506] p-6 flex flex-col gap-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-sans font-normal text-white text-sm leading-tight tracking-tight" style={{ letterSpacing: '-0.02em' }}>Latest Audit Distribution</h3>
              <p className="text-[10px] text-gray-500 leading-normal mt-0.5">Diagnostic score grades for the latest audited target</p>
            </div>
            <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded px-1.5 py-0.5 uppercase tracking-wide">Category Matrix</span>
          </div>

          <div className="w-full flex items-center justify-center py-2 h-44 bg-black/20 rounded-xl border border-gray-900/60 overflow-hidden">
            <svg width="100%" height="100%" viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="overflow-visible select-none">
              {/* Category Grid boundaries */}
              {[0, 25, 50, 75, 100].map((gridVal) => {
                const y = chartHeight - 20 - (gridVal / 100) * 110;
                return (
                  <line key={gridVal} x1="30" y1={y} x2={chartWidth - 20} y2={y} stroke="#17181c" strokeWidth="1" strokeDasharray="3 3" />
                );
              })}
              {/* Render Bars */}
              {barCategories.map((bar, i) => {
                const barSpacing = (chartWidth - 50) / barCategories.length;
                const x = 40 + i * barSpacing;
                const barW = 26;
                const barH = (bar.val / 100) * 110;
                const y = chartHeight - 20 - barH;

                return (
                  <g key={bar.label}>
                    {/* Background track */}
                    <rect x={x} y={chartHeight - 130} width={barW} height="110" fill="#131416" rx="4" />
                    {/* Data bar */}
                    <rect x={x} y={y} width={barW} height={barH} fill={bar.color} rx="4" className="hover:opacity-90 transition-opacity" />
                    {/* Score value above */}
                    <text x={x + barW / 2} y={y - 6} fill="#ffffff" fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">{bar.val}</text>
                    {/* Category tag label below */}
                    <text x={x + barW / 2} y={chartHeight - 4} fill="#6b7280" fontSize="9" fontFamily="monospace" fontWeight="bold" textAnchor="middle">{bar.label}</text>
                  </g>
                );
              })}
            </svg>
          </div>
        </div>

      </div>

      {/* Unified Input Card Section */}
      <div ref={inputSectionRef} className="relative rounded-2xl overflow-hidden border border-gray-900/60 bg-[#050506] p-6 md:p-8 shadow-2xl flex flex-col gap-6">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-gray-900 pb-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
              <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase">Audit Terminal</span>
            </div>
            <h3 className="font-sans font-normal text-white text-luminous tracking-tight text-lg leading-tight" style={{ letterSpacing: '-0.02em' }}>
              Run Codebase / Website Scanner
            </h3>
            <p className="text-gray-400 text-xs font-sans mt-0.5">
              Enter target details below to analyze website compliance, security keys, performance, or code smells.
            </p>
          </div>

          {/* Model Selection */}
          <div className="flex items-center gap-2 bg-black border border-gray-800 p-0.5 rounded-full">
            <button
              type="button"
              onClick={() => setSelectedModel('thinkfast')}
              className={`rounded-full px-3 py-1 font-mono text-[9px] tracking-wider uppercase transition-all cursor-pointer ${
                selectedModel === 'thinkfast'
                  ? 'bg-gray-800 text-white border border-gray-700 font-bold'
                  : 'text-gray-500 hover:text-gray-300 border border-transparent'
              }`}
            >
              <Zap className="h-3 w-3 inline mr-1 -mt-0.5" /> ThinkFast
            </button>
            <button
              type="button"
              onClick={() => setSelectedModel('thinkdeep')}
              className={`rounded-full px-3 py-1 font-mono text-[9px] tracking-wider uppercase transition-all cursor-pointer ${
                selectedModel === 'thinkdeep'
                  ? 'bg-gray-800 text-white border border-gray-700 font-bold'
                  : 'text-gray-500 hover:text-gray-300 border border-transparent'
              }`}
            >
              <Brain className="h-3 w-3 inline mr-1 -mt-0.5" /> ThinkDeep
            </button>
          </div>
        </div>

        {/* Tab Selection */}
        <div className="flex gap-2 border-b border-gray-900 pb-1">
          <button
            onClick={() => setScanTab('website')}
            className={`px-4 py-2 font-mono text-xs tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
              scanTab === 'website' ? 'border-[#ff6308] text-white font-bold' : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            <Globe className="h-3 w-3 inline mr-1.5 -mt-0.5" /> Website URL
          </button>
          <button
            onClick={() => setScanTab('github')}
            className={`px-4 py-2 font-mono text-xs tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
              scanTab === 'github' ? 'border-[#ff6308] text-white font-bold' : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            <GitBranch className="h-3 w-3 inline mr-1.5 -mt-0.5" /> GitHub Repository
          </button>
          <button
            onClick={() => setScanTab('zip')}
            className={`px-4 py-2 font-mono text-xs tracking-wider uppercase border-b-2 transition-all cursor-pointer ${
              scanTab === 'zip' ? 'border-[#ff6308] text-white font-bold' : 'border-transparent text-gray-500 hover:text-gray-300'
            }`}
          >
            <Upload className="h-3 w-3 inline mr-1.5 -mt-0.5" /> Folder ZIP Upload
          </button>
        </div>

        {/* Form area depending on scanTab */}
        <div className="relative z-10 w-full min-h-[90px]">
          
          {/* TAB 1: WEBSITE URL */}
          {scanTab === 'website' && (
            <form onSubmit={handleStartScan} className="flex flex-col gap-4">
              <div 
                className={`relative flex items-center w-full px-5 py-3 rounded-xl bg-[#0c0c0b] border transition-all duration-200 ${
                  websiteUrl ? 'border-primary/50' : 'border-gray-800'
                }`}
              >
                <input
                  type="text"
                  value={websiteUrl}
                  onChange={(e) => setWebsiteUrl(e.target.value)}
                  disabled={auditLoading}
                  placeholder="Enter website URL to crawl... (e.g. example.com)"
                  className="w-full bg-transparent border-0 outline-none text-white text-base placeholder-[#7d8187] font-sans"
                />

                {/* Credentials Lock toggle */}
                <button
                  type="button"
                  onClick={() => setAuthEnabled(!authEnabled)}
                  className={`shrink-0 flex items-center gap-1.5 mr-2 font-mono text-[9px] tracking-[0.8px] uppercase px-3 py-1.5 rounded-full border transition-all duration-200 ${
                    authEnabled
                      ? 'border-primary/60 bg-primary/10 text-primary font-bold'
                      : 'border-[#1f2228] text-gray-500 hover:text-gray-300 hover:border-gray-700'
                  }`}
                >
                  <Lock className="h-3 w-3" />
                  <span>{authEnabled ? 'Auth Active' : 'Auth Drawer'}</span>
                </button>

                <button
                  type="submit"
                  disabled={auditLoading}
                  className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-gray-800 hover:border-white text-white transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {auditLoading ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowUp className="h-4 w-4" />
                  )}
                </button>
              </div>

              {selectedModel === 'thinkfast' && (
                <div className="text-[10px] text-amber-500 bg-amber-500/5 border border-amber-500/10 rounded-xl px-4 py-2.5 flex items-center gap-2.5 w-full mt-1">
                  <AlertTriangle className="h-3.5 w-3.5 text-amber-500 shrink-0" />
                  <span>
                    <strong>ThinkFast Limitation</strong>: Fastest scan. Inspects index home route only. Upgrade to <strong>ThinkDeep</strong> model for page crawler and subpage inspections.
                  </span>
                </div>
              )}

              {/* Authenticated Scan Drawer */}
              {authEnabled && (
                <div className="border border-primary/20 bg-[#090a0c] p-5 rounded-2xl flex flex-col gap-4 animate-in slide-in-from-top-3 duration-200">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="h-3.5 w-3.5 text-primary" />
                    <span className="font-mono text-[9px] tracking-[1.4px] text-primary uppercase font-bold">
                      Authenticated Crawl Drawer — Transmitted Securely
                    </span>
                  </div>
                  <p className="font-mono text-[10px] text-gray-500 leading-relaxed">
                    Credentials are used only to log in during crawl sandbox and are <strong className="text-gray-300">never saved</strong> to database.
                  </p>

                  <div className="grid sm:grid-cols-3 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="font-mono text-[9px] tracking-[1px] uppercase text-gray-500">Login Page URL</label>
                      <input
                        type="text"
                        value={loginUrl}
                        onChange={e => setLoginUrl(e.target.value)}
                        placeholder="https://site.com/login"
                        className="bg-[#0c0c0b] border border-gray-850 px-3 py-2 text-white text-[12px] font-sans outline-none focus:border-primary/50 transition-colors rounded-lg placeholder-gray-600"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-mono text-[9px] tracking-[1px] uppercase text-gray-500">Email/Username</label>
                      <input
                        type="text"
                        value={loginEmail}
                        onChange={e => setLoginEmail(e.target.value)}
                        placeholder="admin@site.com"
                        className="bg-[#0c0c0b] border border-gray-850 px-3 py-2 text-white text-[12px] font-sans outline-none focus:border-primary/50 transition-colors rounded-lg placeholder-gray-600"
                      />
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <label className="font-mono text-[9px] tracking-[1px] uppercase text-gray-500">Password</label>
                      <div className="relative">
                        <input
                          type={showPassword ? 'text' : 'password'}
                          value={loginPassword}
                          onChange={e => setLoginPassword(e.target.value)}
                          placeholder="••••••••"
                          className="w-full bg-[#0c0c0b] border border-gray-850 px-3 py-2 pr-9 text-white text-[12px] font-sans outline-none focus:border-primary/50 transition-colors rounded-lg placeholder-gray-600"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors"
                        >
                          {showPassword ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </form>
          )}

          {/* TAB 2: GITHUB REPO */}
          {scanTab === 'github' && (
            <div className="flex flex-col gap-4">
              <div 
                className={`relative flex items-center w-full px-5 py-3 rounded-xl bg-[#0c0c0b] border transition-all duration-200 ${
                  githubUrl ? 'border-primary/50' : 'border-gray-800'
                }`}
              >
                <input
                  type="text"
                  value={githubUrl}
                  onChange={(e) => setGithubUrl(e.target.value)}
                  disabled={auditLoading}
                  placeholder="Paste GitHub Repository URL... (e.g. https://github.com/user/repo)"
                  className="w-full bg-transparent border-0 outline-none text-white text-base placeholder-[#7d8187] font-sans"
                />

                <button
                  type="button"
                  onClick={() => handleStartCodebaseScan('github')}
                  disabled={auditLoading}
                  className="shrink-0 flex items-center justify-center w-10 h-10 rounded-full border border-gray-800 hover:border-white text-white transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {auditLoading ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    <ArrowUp className="h-4 w-4" />
                  )}
                </button>
              </div>
              <p className="text-[10px] text-gray-500 font-mono flex items-center gap-1.5 pl-1.5">
                <AlertTriangle className="h-3.5 w-3.5 text-primary shrink-0" />
                This will clone the codebase locally to run static code smells, secret leakage, and UI placeholder analysis.
              </p>
            </div>
          )}

          {/* TAB 3: PROJECT ZIP */}
          {scanTab === 'zip' && (
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-3 w-full">
                {/* File picker drop area */}
                <div className="flex-1 relative flex items-center justify-center border border-dashed border-gray-800 hover:border-primary/50 transition-colors rounded-xl bg-[#0b0c0d] py-5 px-6 cursor-pointer">
                  <input
                    type="file"
                    accept=".zip"
                    onChange={handleZipUpload}
                    disabled={auditLoading}
                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  />
                  <div className="flex items-center gap-3 text-gray-400">
                    <Upload className="h-5 w-5 text-gray-500" />
                    <span className="text-xs font-mono">
                      {zipFileName ? `Selected: ${zipFileName}` : "Select project ZIP file..."}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => handleStartCodebaseScan('zip')}
                  disabled={auditLoading || !zipData}
                  className="shrink-0 flex items-center justify-center w-12 h-12 rounded-xl bg-white hover:bg-white/90 text-black font-semibold transition-all active:scale-95 disabled:opacity-50 cursor-pointer"
                  title="Run Audit"
                >
                  {auditLoading ? (
                    <RefreshCw className="h-5 w-5 animate-spin" />
                  ) : (
                    <ArrowUp className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>
          )}

        </div>
      </div>

      {/* Available Tools (Horizontal Auto-Scroll) */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-mono text-[10px] tracking-[1.6px] text-[#7d8187] uppercase">Vibe Audit Modules</h2>
          <div className="flex items-center gap-1.5 z-10">
            <button 
              onClick={scrollToolsLeft}
              className="h-6 w-6 rounded-full border border-gray-800 hover:border-gray-600 flex items-center justify-center text-gray-400 hover:text-white transition-colors cursor-pointer"
              title="Scroll Left"
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </button>
            <button 
              onClick={scrollToolsRight}
              className="h-6 w-6 rounded-full border border-gray-800 hover:border-gray-600 bg-black/60 flex items-center justify-center text-gray-400 hover:text-white transition-colors cursor-pointer"
              title="Scroll Right"
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        <div className="relative">
          {/* Left and Right side fading gradients (Transparent backdrop blurs) */}
          <div 
            style={{ WebkitMaskImage: 'linear-gradient(to right, black, transparent)', maskImage: 'linear-gradient(to right, black, transparent)' }} 
            className="absolute left-0 top-0 bottom-0 w-16 backdrop-blur-[4px] pointer-events-none z-10" 
          />
          <div 
            style={{ WebkitMaskImage: 'linear-gradient(to left, black, transparent)', maskImage: 'linear-gradient(to left, black, transparent)' }} 
            className="absolute right-0 top-0 bottom-0 w-16 backdrop-blur-[4px] pointer-events-none z-10" 
          />

          <div 
            ref={toolsScrollRef} 
            onScroll={handleToolsScroll}
            className="flex gap-4 overflow-x-auto pb-4 pt-6 snap-x scrollbar-none scroll-smooth"
          >
            {renderToolCards(1)}
            {renderToolCards(2)}
            {renderToolCards(3)}
          </div>
        </div>
      </div>

      {/* Audit History List Section */}
      <div className="flex flex-col gap-4 mt-2">
        <div className="flex items-center justify-between border-b border-gray-900 pb-3">
          <h2 className="font-mono text-[10px] tracking-[1.6px] text-[#7d8187] uppercase flex items-center gap-2">
            <History className="h-4 w-4 text-[#7d8187]" /> Complete Audit History
          </h2>
          <span className="font-mono text-[10px] text-[#7d8187]">
            {allScans.length} Audits Run
          </span>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-16">
            <RefreshCw className="h-6 w-6 text-primary animate-spin" />
          </div>
        ) : allScans.length === 0 ? (
          <div className="text-center py-16 border border-dashed border-gray-800 rounded-2xl bg-card/10 flex flex-col items-center justify-center">
            <span className="text-sm font-semibold text-gray-400">No audits found</span>
            <p className="text-xs text-gray-500 mt-1 max-w-xs">Run a Website URL or Git audit above to create your first report.</p>
          </div>
        ) : (
          <div className="rounded-2xl border border-gray-900/60 bg-[#050506] overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#1f2228] bg-black/40 text-[#7d8187] font-mono text-[9px] tracking-[1.5px] uppercase">
                    <th className="p-4">Target Workspace / Url</th>
                    <th className="p-4">Model</th>
                    <th className="p-4">Date & Time</th>
                    <th className="p-4">Pages</th>
                    <th className="p-4">Overall Score</th>
                    <th className="p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-900/50">
                  {displayedHistory.map((scan, idx) => {
                    const dateStr = new Date(scan.created_at).toLocaleString();
                    const score = scan.overall_score !== null && scan.overall_score !== undefined ? Math.round(scan.overall_score) : null;
                    const isCodebase = scan.siteUrl?.startsWith('zip:') || scan.siteUrl?.includes('github.com');
                    
                    let rowDomain = '';
                    if (scan.siteUrl) {
                      try {
                        const urlStr = scan.siteUrl;
                        const urlWithProto = urlStr.startsWith('http') ? urlStr : `https://${urlStr}`;
                        rowDomain = new URL(urlWithProto).hostname;
                      } catch (e) {
                        rowDomain = scan.siteUrl;
                      }
                    }
                    const rowFaviconUrl = `https://www.google.com/s2/favicons?sz=64&domain=${rowDomain}`;

                    return (
                      <tr 
                        key={scan.id} 
                        onMouseMove={(e) => handleRowMouseMove(e, scan, idx)}
                        onMouseLeave={handleRowMouseLeave}
                        className={`border-b border-[#1f2228] last:border-b-0 transition-colors duration-150 cursor-crosshair ${
                          rowHoveredIndex === idx ? 'bg-white/[0.02]' : 'hover:bg-white/[0.01]'
                        }`}
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-2.5">
                            {isCodebase ? (
                              <div className="h-5 w-5 rounded bg-gray-900 border border-gray-800 flex items-center justify-center shrink-0">
                                <FileCode className="h-3 w-3 text-primary" />
                              </div>
                            ) : !imgErrors[scan.id] && rowDomain && !scan.siteUrl.startsWith('zip:') ? (
                              <div className="h-5 w-5 flex items-center justify-center shrink-0 overflow-hidden bg-transparent">
                                <img
                                  src={rowFaviconUrl}
                                  alt="logo"
                                  className="h-4.5 w-4.5 object-contain"
                                  onError={() => setImgErrors(prev => ({ ...prev, [scan.id]: true }))}
                                />
                              </div>
                            ) : (
                              <div className="h-5 w-5 rounded bg-gray-900 border border-gray-800 flex items-center justify-center shrink-0">
                                <Globe className="h-3 w-3 text-primary" />
                              </div>
                            )}
                            <div className="flex flex-col min-w-0">
                              <div className="font-sans font-normal text-white text-xs tracking-tight truncate max-w-[240px]" style={{ letterSpacing: '-0.02em' }}>
                                {scan.siteLabel || (scan.siteUrl ? new URL(scan.siteUrl).hostname : 'Workspace Scan')}
                              </div>
                              <div className="text-[10px] text-[#7d8187] font-sans font-normal mt-0.5 max-w-[320px] truncate" style={{ letterSpacing: '-0.02em' }}>
                                {scan.siteUrl}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 font-mono text-[9px]">
                          {scan.scan_model === 'thinkdeep' ? (
                            <span className="text-[#ff6308] font-bold flex items-center gap-1">
                              <Brain className="h-3 w-3" /> ThinkDeep
                            </span>
                          ) : (
                            <span className="text-[#7d8187] flex items-center gap-1">
                              <Zap className="h-3 w-3" /> ThinkFast
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-gray-400">{dateStr}</td>
                        <td className="p-4 text-gray-400 font-mono">{scan.pages_crawled || 0}</td>
                        <td className="p-4">
                          {scan.status === 'complete' && score !== null ? (
                            <span className={`px-2 py-0.5 rounded text-[10px] font-bold font-mono ${getScoreBadgeClass(score)}`}>
                              {score}/100
                            </span>
                          ) : scan.status === 'failed' ? (
                            <span className="text-rose-500 font-mono text-[9px] uppercase tracking-wider font-bold">Failed</span>
                          ) : (
                            <span className="text-primary font-mono text-[9px] uppercase tracking-wider animate-pulse font-bold">{scan.status}</span>
                          )}
                        </td>
                        <td 
                          className="p-4 text-right whitespace-nowrap"
                          onMouseEnter={(e) => {
                            e.stopPropagation();
                            setHoveredScan(null);
                            setRowHoveredIndex(null);
                          }}
                          onMouseMove={(e) => {
                            e.stopPropagation();
                            setHoveredScan(null);
                            setRowHoveredIndex(null);
                          }}
                          onMouseLeave={handleRowMouseLeave}
                        >
                          <div className="inline-flex items-center gap-2">
                            <button
                              onClick={() => handleRescan(scan)}
                              disabled={rescanLoadingId === scan.id}
                              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-transparent border border-[#333] hover:border-gray-500 text-gray-300 hover:text-white font-sans font-medium text-[11px] transition duration-200 cursor-pointer disabled:opacity-50"
                            >
                              {rescanLoadingId === scan.id ? (
                                <RefreshCw className="h-3 w-3 animate-spin" />
                              ) : (
                                <RefreshCw className="h-3 w-3" />
                              )}
                              Re-scan
                            </button>

                            {scan.status === 'complete' ? (
                              <Link
                                href={`/audits/secure-audit?scanId=${scan.id}`}
                                className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-white hover:bg-white/90 text-black font-sans font-medium text-[11px] transition duration-200 cursor-pointer shadow-md"
                              >
                                View Report <ArrowRight className="h-3.5 w-3.5" />
                              </Link>
                            ) : (
                              <span className="inline-block px-3 py-1.5 rounded-full bg-[#0d0e12] border border-gray-900 text-gray-500 font-mono text-[9px] uppercase tracking-wide">
                                {scan.status}
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {allScans.length > 8 && (
          <div className="flex justify-center mt-2">
            <button
              onClick={() => setShowAllHistory(!showAllHistory)}
              className="px-5 py-2 border border-[#474747] hover:border-white bg-transparent text-white font-sans text-[11px] tracking-wider rounded-full transition-all cursor-pointer uppercase font-mono"
            >
              {showAllHistory ? 'Show Less Audits' : `View All Scan History (${allScans.length})`}
            </button>
          </div>
        )}
      </div>

    </div>
  );
}

'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Swords, BookOpen, CheckCircle2, Settings,
  User, ChevronLeft, ChevronRight, BarChart3,
  Zap, LogOut, Menu, X, Sparkles, Users, Lock, Eye, 
  Code2, Layers, Smartphone, Diff, Package, Rocket, ChevronDown, ChevronUp,
  ShieldCheck
} from 'lucide-react';
import Logo from '../brand/Logo';

interface NavItem {
  href: string;
  label: string;
  icon: React.ElementType;
  badge?: string;
  badgeColor?: string;
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/prompts', label: 'Prompt Library', icon: BookOpen, badge: '14', badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const AUDIT_TOOLS = [
  { id: 'secure-audit', label: 'Secure Audit', icon: ShieldCheck, href: '/audits/secure-audit' },
  { id: 'compare', label: 'Compare', icon: Swords, href: '/compare' },
  { id: 'hallucination', label: 'Hallucination', icon: Sparkles, href: '/audits/hallucination' },
  { id: 'conversion', label: 'Conversion', icon: BarChart3, href: '/audits/conversion' },
  { id: 'auth-crawl', label: 'Auth Crawling', icon: Lock, href: '/audits/auth-crawl' },
  { id: 'ux-audit', label: 'AI UX Audit', icon: Eye, href: '/audits/ux-audit' },
  { id: 'code-smells', label: 'Code Smell', icon: Code2, href: '/audits/code-smells' },
  { id: 'accessibility', label: 'Accessibility', icon: Layers, href: '/audits/accessibility' },
  { id: 'mobile', label: 'Mobile Responsive', icon: Smartphone, href: '/audits/mobile' },
  { id: 'visual-regression', label: 'Visual Regression', icon: Diff, href: '/audits/visual-regression' },
  { id: 'dependency', label: 'Dependencies', icon: Package, href: '/audits/dependency' },
  { id: 'deployment', label: 'Deployment', icon: Rocket, href: '/audits/deployment' },
];

interface DashboardSidebarProps {
  userEmail?: string;
  userPlan?: string;
  isAdmin?: boolean;
}

export default function DashboardSidebar({ userEmail, userPlan, isAdmin }: DashboardSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [auditsExpanded, setAuditsExpanded] = useState(true);
  const [featureFlags, setFeatureFlags] = useState<Record<string, boolean>>({});

  // Persist collapse state & fetch feature flags
  useEffect(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    if (saved === 'true') setCollapsed(true);

    fetch('/api/features')
      .then(res => res.json())
      .then(data => {
        if (data.features) setFeatureFlags(data.features);
      })
      .catch(() => {});
  }, []);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('sidebar-collapsed', String(next));
  };

  const isActive = (href: string) => {
    const base = href.split('?')[0];
    if (base === '/dashboard') {
      return pathname === '/dashboard';
    }
    return pathname === base;
  };

  const sidebarContent = (
    <div className={`flex flex-col h-full transition-all duration-300 ${collapsed ? 'w-[60px]' : 'w-[220px]'} bg-[#050506]`}>
      {/* Logo + Collapse Toggle */}
      <div className={`flex items-center border-b border-gray-900/60 py-4 px-4 ${collapsed ? 'justify-center' : 'justify-start'}`}>
        <button
          onClick={toggleCollapse}
          className="flex items-center cursor-pointer select-none focus:outline-none hover:opacity-85 transition-opacity"
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {collapsed ? <Logo size={28} iconOnly /> : <Logo size={28} />}
        </button>
      </div>

      {/* Main nav - Scrollable if expanded, hidden scrollbars for clean looks */}
      {/* Main nav - Scrollable if expanded, hidden scrollbars for clean looks */}
      <nav className="flex-1 px-2 py-3 flex flex-col gap-0.5 overflow-y-auto scrollbar-none">
        {!collapsed && (
          <span className="font-mono text-[9px] tracking-[1.4px] text-[#7d8187] uppercase px-2 pb-1.5 pt-1 select-none">
            Navigation
          </span>
        )}

        {/* 1. Dashboard */}
        <Link
          href="/dashboard"
          onClick={() => setMobileOpen(false)}
          title={collapsed ? 'Dashboard' : undefined}
          className={`group flex items-center gap-2.5 px-2 py-2 rounded-lg transition-all duration-150 relative border ${
            isActive('/dashboard')
              ? 'bg-[#ff6308]/10 text-white border-[#ff6308]/30'
              : 'text-[#7d8187] hover:text-white hover:bg-white/5 border-transparent'
          }`}
        >
          {isActive('/dashboard') && (
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-[#ff6308] rounded-r-full" />
          )}
          <LayoutDashboard className={`h-4 w-4 shrink-0 ${isActive('/dashboard') ? 'text-[#ff6308]' : ''}`} />
          {!collapsed && <span className="text-[12px] font-sans font-medium flex-1">Dashboard</span>}
        </Link>

        {/* 2. Audit Modules (Vertical Expand / Shrink) */}
        <div className="flex flex-col gap-0.5">
          {!collapsed ? (
            <button
              onClick={() => setAuditsExpanded(!auditsExpanded)}
              className="group flex items-center gap-2.5 px-2 py-2 rounded-lg transition-all duration-150 border w-full text-left cursor-pointer text-[#7d8187] hover:text-white hover:bg-white/5 border-transparent"
            >
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#7d8187] group-hover:text-white" />
              <span className="text-[12px] font-sans font-medium flex-1">Audit Modules</span>
              {auditsExpanded ? (
                <ChevronUp className="h-3.5 w-3.5 text-[#7d8187] group-hover:text-white" />
              ) : (
                <ChevronDown className="h-3.5 w-3.5 text-[#7d8187] group-hover:text-white" />
              )}
            </button>
          ) : (
            <div className="h-px bg-gray-900/60 my-3" />
          )}

          {(!collapsed ? auditsExpanded : false) && (
            <div className="flex flex-col gap-0.5 pl-1.5 transition-all">
              {AUDIT_TOOLS.filter(({ id }) => isAdmin || featureFlags[id] !== false).map(({ id, href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={label}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg transition-all duration-150 border ${
                      active
                        ? 'bg-[#ff6308]/10 text-white border-[#ff6308]/20'
                        : 'text-[#7d8187] hover:text-white hover:bg-white/5 border-transparent'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#ff6308]' : ''}`} />
                    <span className="text-[11px] font-sans truncate flex-1">{label}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {collapsed && (
            <div className="flex flex-col items-center gap-2 mt-1">
              {AUDIT_TOOLS.filter(({ id }) => isAdmin || featureFlags[id] !== false).map(({ id, href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={label}
                    href={href}
                    title={label}
                    className={`h-7 w-7 rounded-lg flex items-center justify-center transition-all ${
                      active ? 'bg-[#ff6308]/10 text-[#ff6308]' : 'text-[#474747] hover:text-white'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        {/* 3. Prompt Library */}
        {(isAdmin || featureFlags['prompts'] !== false) && (
          <Link
            href="/prompts"
            onClick={() => setMobileOpen(false)}
            title={collapsed ? 'Prompt Library' : undefined}
            className={`group flex items-center gap-2.5 px-2 py-2 rounded-lg transition-all duration-150 relative border ${
              isActive('/prompts')
                ? 'bg-[#ff6308]/10 text-white border-[#ff6308]/30'
                : 'text-[#7d8187] hover:text-white hover:bg-white/5 border-transparent'
            }`}
          >
            {isActive('/prompts') && (
              <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-[#ff6308] rounded-r-full" />
            )}
            <BookOpen className={`h-4 w-4 shrink-0 ${isActive('/prompts') ? 'text-[#ff6308]' : ''}`} />
            {!collapsed && (
              <>
                <span className="text-[12px] font-sans font-medium flex-1">Prompt Library</span>
                <span className="font-mono text-[8px] tracking-[0.5px] uppercase px-1.5 py-0.5 rounded-full border text-emerald-400 bg-emerald-500/10 border-emerald-500/20">
                  14
                </span>
              </>
            )}
          </Link>
        )}

        {/* 4. Settings */}
        <Link
          href="/settings"
          onClick={() => setMobileOpen(false)}
          title={collapsed ? 'Settings' : undefined}
          className={`group flex items-center gap-2.5 px-2 py-2 rounded-lg transition-all duration-150 relative border ${
            isActive('/settings')
              ? 'bg-[#ff6308]/10 text-white border-[#ff6308]/30'
              : 'text-[#7d8187] hover:text-white hover:bg-white/5 border-transparent'
          }`}
        >
          {isActive('/settings') && (
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-[#ff6308] rounded-r-full" />
          )}
          <Settings className={`h-4 w-4 shrink-0 ${isActive('/settings') ? 'text-[#ff6308]' : ''}`} />
          {!collapsed && <span className="text-[12px] font-sans font-medium flex-1">Settings</span>}
        </Link>

        {/* Admin Section */}
        {isAdmin && !collapsed && (
          <>
            <span className="font-mono text-[9px] tracking-[1.4px] text-[#474747] uppercase px-2 pb-1.5 pt-4">
              Admin
            </span>
            <Link
              href="/admin"
              onClick={() => setMobileOpen(false)}
              className={`flex items-center gap-2.5 px-2 py-2 rounded-lg transition-all duration-150 border ${
                isActive('/admin')
                  ? 'bg-rose-500/10 text-white border-rose-500/30'
                  : 'text-[#7d8187] hover:text-white hover:bg-white/5 border-transparent'
              }`}
            >
              <User className="h-4 w-4 shrink-0 text-rose-400" />
              <span className="text-[12px] font-sans font-medium">Admin Panel</span>
            </Link>
          </>
        )}
      </nav>

      {/* User area */}
      <div className={`border-t border-gray-900/60 ${collapsed ? 'p-2' : 'p-3'}`}>
        {!collapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-full bg-[#ff6308]/15 border border-[#ff6308]/20 flex items-center justify-center shrink-0">
              <User className="h-3.5 w-3.5 text-[#ff6308]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-[11px] font-sans truncate">{userEmail || 'User'}</div>
              <div className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider">{userPlan || 'Free'} plan</div>
            </div>
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                title="Sign out"
                className="h-6 w-6 rounded-lg border border-gray-900/60 flex items-center justify-center text-[#7d8187] hover:text-rose-400 hover:border-rose-500/30 transition-colors cursor-pointer"
              >
                <LogOut className="h-3 w-3" />
              </button>
            </form>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-1.5">
            <div className="h-7 w-7 rounded-full bg-[#ff6308]/15 border border-[#ff6308]/20 flex items-center justify-center">
              <User className="h-3.5 w-3.5 text-[#ff6308]" />
            </div>
          </div>
        )}
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile hamburger button */}
      <button
        onClick={() => setMobileOpen(true)}
        className="fixed top-4 left-4 z-50 lg:hidden h-9 w-9 rounded-xl border border-gray-900/60 bg-black/80 backdrop-blur-md flex items-center justify-center text-white"
      >
        <Menu className="h-4 w-4" />
      </button>

      {/* Mobile overlay */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-black/70 z-40 lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Mobile drawer */}
      <div className={`fixed top-0 left-0 h-full z-50 bg-[#050506] border-r border-gray-900/60 transition-transform duration-300 lg:hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute top-4 right-4 h-7 w-7 rounded-full border border-gray-900/60 flex items-center justify-center text-[#7d8187] hover:text-white cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        {sidebarContent}
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex h-screen border-r border-gray-900/60 bg-[#050506] sticky top-0 overflow-hidden flex-shrink-0">
        {sidebarContent}
      </div>
    </>
  );
}

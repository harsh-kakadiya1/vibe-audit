'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard, Swords, BookOpen, CheckCircle2, Settings,
  User, ChevronLeft, ChevronRight, ShieldCheck, BarChart3,
  Globe, Zap, LogOut, Menu, X, Search, Sparkles, Users, Lock, Eye, 
  Code2, Layers, Smartphone, Diff, Package, Rocket, ChevronDown, ChevronUp, TrendingUp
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
  { href: '/audits', label: 'All Audits', icon: CheckCircle2, badge: 'Hub', badgeColor: 'text-[#ff6308] bg-[#ff6308]/10 border-[#ff6308]/20' },
  { href: '/compare', label: 'Compare', icon: Swords },
  { href: '/prompts', label: 'Prompt Library', icon: BookOpen, badge: '14', badgeColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
  { href: '/settings', label: 'Settings', icon: Settings },
];

const AUDIT_TOOLS = [
  { id: 'security-plus', label: 'Security++', icon: ShieldCheck, href: '/audits/security-plus' },
  { id: 'seo-plus', label: 'SEO++', icon: Search, href: '/audits/seo-plus' },
  { id: 'geo', label: 'GEO (AI Search)', icon: Globe, href: '/audits/geo' },
  { id: 'health-score', label: 'Health Score', icon: TrendingUp, href: '/audits/health-score' },
  { id: 'hallucination', label: 'Hallucinations', icon: Sparkles, href: '/audits/hallucination' },
  { id: 'conversion', label: 'Conversion', icon: Users, href: '/audits/conversion' },
  { id: 'auth-crawl', label: 'Auth Crawling', icon: Lock, href: '/audits/auth-crawl' },
  { id: 'ux-audit', label: 'AI UX Audit', icon: Eye, href: '/audits/ux-audit' },
  { id: 'code-smells', label: 'Code Smells', icon: Code2, href: '/audits/code-smells' },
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

  // Persist collapse state
  useEffect(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    if (saved === 'true') setCollapsed(true);
  }, []);

  const toggleCollapse = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('sidebar-collapsed', String(next));
  };

  const isActive = (href: string) => {
    const base = href.split('?')[0];
    return pathname === base || (base !== '/dashboard' && pathname.startsWith(base));
  };

  const sidebarContent = (
    <div className={`flex flex-col h-full transition-all duration-300 ${collapsed ? 'w-[60px]' : 'w-[220px]'}`}>
      {/* Logo + Collapse Toggle */}
      <div className={`flex items-center border-b border-[#1f2228] py-4 ${collapsed ? 'justify-center px-2' : 'justify-between px-4'}`}>
        {!collapsed && (
          <Link href="/dashboard" onClick={() => setMobileOpen(false)}>
            <Logo size={28} />
          </Link>
        )}
        {collapsed && (
          <Link href="/dashboard">
            <Logo size={28} iconOnly />
          </Link>
        )}
        {!collapsed && (
          <button
            onClick={toggleCollapse}
            className="h-6 w-6 rounded-full border border-[#1f2228] flex items-center justify-center text-[#474747] hover:text-white hover:border-[#474747] transition-colors cursor-pointer"
          >
            <ChevronLeft className="h-3 w-3" />
          </button>
        )}
      </div>

      {/* Collapsed expand button */}
      {collapsed && (
        <button
          onClick={toggleCollapse}
          className="mx-auto mt-2 h-6 w-6 rounded-full border border-[#1f2228] flex items-center justify-center text-[#474747] hover:text-white hover:border-[#474747] transition-colors cursor-pointer"
        >
          <ChevronRight className="h-3 w-3" />
        </button>
      )}

      {/* Plan badge */}
      {!collapsed && userPlan && (
        <div className="px-4 pt-3 pb-1">
          <span className="font-mono text-[9px] tracking-[1.2px] uppercase px-2 py-0.5 rounded-full border border-[#ff6308]/30 bg-[#ff6308]/10 text-[#ff6308]">
            {userPlan} Plan
          </span>
        </div>
      )}

      {/* Main nav - Scrollable if expanded, hidden scrollbars for clean looks */}
      <nav className="flex-1 px-2 py-3 flex flex-col gap-0.5 overflow-y-auto scrollbar-none">
        {!collapsed && (
          <span className="font-mono text-[9px] tracking-[1.4px] text-[#474747] uppercase px-2 pb-1.5 pt-1">
            Navigation
          </span>
        )}

        {NAV_ITEMS.map(({ href, label, icon: Icon, badge, badgeColor }) => {
          const active = isActive(href);
          return (
            <Link
              key={href}
              href={href}
              onClick={() => setMobileOpen(false)}
              title={collapsed ? label : undefined}
              className={`group flex items-center gap-2.5 px-2 py-2 rounded-lg transition-all duration-150 relative ${
                active
                  ? 'bg-[#ff6308]/10 text-white border border-[#ff6308]/30'
                  : 'text-[#7d8187] hover:text-white hover:bg-white/5 border border-transparent'
              }`}
            >
              {active && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-0.5 h-4 bg-[#ff6308] rounded-r-full" />
              )}
              <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-[#ff6308]' : ''}`} />
              {!collapsed && (
                <>
                  <span className="text-[12px] font-sans font-medium flex-1">{label}</span>
                  {badge && (
                    <span className={`font-mono text-[8px] tracking-[0.5px] uppercase px-1.5 py-0.5 rounded-full border ${badgeColor}`}>
                      {badge}
                    </span>
                  )}
                </>
              )}
            </Link>
          );
        })}

        {/* Expandable Audit Tools Sub-Menu */}
        <div className="flex flex-col gap-0.5">
          {!collapsed ? (
            <button
              onClick={() => setAuditsExpanded(!auditsExpanded)}
              className="flex items-center justify-between w-full px-2 pb-1.5 pt-4 text-left font-mono text-[9px] tracking-[1.4px] text-[#474747] uppercase hover:text-gray-400 transition-colors cursor-pointer"
            >
              <span>Audit Modules</span>
              {auditsExpanded ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
            </button>
          ) : (
            <div className="h-px bg-[#1f2228] my-3" />
          )}

          {(!collapsed ? auditsExpanded : false) && (
            <div className="flex flex-col gap-0.5 pl-1 transition-all">
              {AUDIT_TOOLS.map(({ href, label, icon: Icon }) => {
                const active = isActive(href);
                return (
                  <Link
                    key={label}
                    href={href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all duration-150 border ${
                      active
                        ? 'bg-[#ff6308]/5 text-white border-[#ff6308]/20'
                        : 'text-[#474747] hover:text-[#7d8187] hover:bg-white/5 border-transparent'
                    }`}
                  >
                    <Icon className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#ff6308]' : ''}`} />
                    <span className="text-[11px] font-sans truncate">{label}</span>
                  </Link>
                );
              })}
            </div>
          )}

          {collapsed && (
            <div className="flex flex-col items-center gap-2 mt-1">
              {AUDIT_TOOLS.map(({ href, label, icon: Icon }) => {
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
      <div className={`border-t border-[#1f2228] ${collapsed ? 'p-2' : 'p-3'}`}>
        {!collapsed ? (
          <div className="flex items-center gap-2.5">
            <div className="h-7 w-7 rounded-full bg-[#ff6308]/15 border border-[#ff6308]/20 flex items-center justify-center shrink-0">
              <User className="h-3.5 w-3.5 text-[#ff6308]" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-white text-[11px] font-sans truncate">{userEmail || 'User'}</div>
              <div className="font-mono text-[9px] text-[#474747] uppercase tracking-wider">{userPlan || 'Free'} plan</div>
            </div>
            <form action="/api/auth/logout" method="POST">
              <button
                type="submit"
                title="Sign out"
                className="h-6 w-6 rounded-lg border border-[#1f2228] flex items-center justify-center text-[#474747] hover:text-rose-400 hover:border-rose-500/30 transition-colors cursor-pointer"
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
        className="fixed top-4 left-4 z-50 lg:hidden h-9 w-9 rounded-xl border border-[#1f2228] bg-black/80 backdrop-blur-md flex items-center justify-center text-white"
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
      <div className={`fixed top-0 left-0 h-full z-50 bg-[#0c0c0b] border-r border-[#1f2228] transition-transform duration-300 lg:hidden ${mobileOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <button
          onClick={() => setMobileOpen(false)}
          className="absolute top-4 right-4 h-7 w-7 rounded-full border border-[#1f2228] flex items-center justify-center text-[#474747] hover:text-white cursor-pointer"
        >
          <X className="h-3.5 w-3.5" />
        </button>
        {sidebarContent}
      </div>

      {/* Desktop sidebar */}
      <div className="hidden lg:flex h-screen border-r border-[#1f2228] bg-[#0c0c0b] sticky top-0 overflow-hidden flex-shrink-0">
        {sidebarContent}
      </div>
    </>
  );
}

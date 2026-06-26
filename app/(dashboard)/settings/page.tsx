'use client';

import React, { useEffect, useState } from 'react';
import { Shield, Sparkles, CreditCard, User, LogOut, Check, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useNotification } from '../../../components/layout/NotificationContext';

export default function SettingsPage() {
  const router = useRouter();
  const { showAlert } = useNotification();
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      try {
        const res = await fetch('/api/profile');
        if (res.ok) {
          const data = await res.json();
          setProfile(data);
        } else {
          router.push('/login');
        }
      } catch (err) {
        console.error('Failed to load profile:', err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleSignOut = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } catch (err) {
      console.error('Logout failed:', err);
    }
  };


  const handleBillingAction = async (action: 'portal' | 'checkout', priceId?: string) => {
    setActionLoading(priceId || action);
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, priceId }),
      });
      const data = await res.json();
      if (data.url) {
        window.location.href = data.url;
      } else if (data.error) {
        showAlert({
          title: "Billing Error",
          message: data.error,
          type: "error",
          ctaText: "Dismiss"
        });
      }
    } catch (err) {
      console.error(err);
      showAlert({
        title: "Billing Error",
        message: "An error occurred with billing. Please try again.",
        type: "error",
        ctaText: "Try Again"
      });
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-8 px-4 md:px-0">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-primary animate-pulse" />
          <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">System Preferences</span>
        </div>
        <h1 className="font-sans font-normal text-white text-luminous tracking-tight text-xl md:text-2xl mt-1.5" style={{ letterSpacing: '-0.02em' }}>
          Account Settings
        </h1>
        <p className="text-gray-400 text-xs font-sans mt-0.5">
          Manage your VibeAudit subscription, usage, and security profile.
        </p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left Side: Profile info */}
        <div className="md:col-span-1 flex flex-col gap-6">
          <div className="relative rounded-3xl overflow-hidden border border-[#1f2228] bg-black/45 backdrop-blur-md p-6 shadow-2xl flex flex-col gap-4">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
            <div className="relative z-10 flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary shrink-0">
                <User className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="font-mono text-[9px] uppercase tracking-wider text-[#7d8187] block">Logged in as</span>
                <span className="text-xs font-sans font-normal text-white truncate block mt-0.5">{profile?.email}</span>
              </div>
            </div>

            <div className="relative z-10 border-t border-[#1f2228] pt-4 flex flex-col gap-2">
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 font-sans">Plan level</span>
                <span className="font-mono text-[10px] tracking-wider text-primary uppercase bg-primary/10 border border-primary/20 rounded-full px-2 py-0.5 font-bold">{profile?.plan || 'Free'}</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-gray-500 font-sans">Scans used today</span>
                <span className="font-mono text-gray-300 font-bold">{profile?.scans_used_today || 0} / {profile?.plan === 'free' ? 1 : '∞'}</span>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="relative z-10 w-full bg-rose-950/20 hover:bg-rose-950/40 text-rose-450 border border-rose-950/30 rounded-full py-2.5 px-4 text-xs font-sans flex items-center justify-center gap-2 transition active:scale-95 mt-2 cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" /> Sign Out
            </button>
          </div>
        </div>

        {/* Right Side: Subscription management */}
        <div className="md:col-span-2 flex flex-col gap-6">
          {profile?.plan && profile.plan !== 'free' ? (
            <div className="relative rounded-3xl overflow-hidden border border-[#1f2228] bg-black/45 backdrop-blur-md p-6 shadow-2xl flex flex-col gap-4">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-transparent to-transparent pointer-events-none" />
              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <h3 className="text-sm font-sans font-normal text-white flex items-center gap-2">
                    <CreditCard className="h-4.5 w-4.5 text-primary" /> Active Pro Subscription
                  </h3>
                  <p className="text-xs text-gray-400 mt-1 font-sans">
                    Your account is currently upgraded. Thank you for supporting VibeAudit!
                  </p>
                </div>
                <span className="font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  Active
                </span>
              </div>

              <div className="relative z-10 border-t border-[#1f2228] pt-4 mt-2">
                <button
                  onClick={() => handleBillingAction('portal')}
                  disabled={actionLoading === 'portal'}
                  className="bg-white text-black hover:bg-white/90 rounded-full px-6 py-2.5 text-xs font-normal flex items-center gap-1.5 transition active:scale-95 disabled:opacity-50 cursor-pointer"
                >
                  {actionLoading === 'portal' ? (
                    <RefreshCw className="h-4 w-4 animate-spin" />
                  ) : (
                    'Manage Subscription & Billing'
                  )}
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col gap-6">
              <div className="relative rounded-3xl overflow-hidden border border-[#1f2228] bg-black/45 backdrop-blur-md p-6 shadow-2xl">
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-yellow-500/5 via-transparent to-transparent pointer-events-none" />
                <h3 className="relative z-10 text-sm font-sans font-normal text-white flex items-center gap-2 mb-1">
                  <Sparkles className="h-4.5 w-4.5 text-yellow-400 animate-pulse" /> Upgrade your plan
                </h3>
                <p className="relative z-10 text-xs text-gray-400 mb-6 font-sans">
                  Get unlimited audits, unlock full AI-prompt resolutions, and analyze up to 50 pages of your codebase.
                </p>

                <div className="relative z-10 grid sm:grid-cols-2 gap-4">
                  {/* Pro card */}
                  <div className="bg-[#0c0c0b]/80 border border-[#1f2228] rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-sans text-white">Pro Plan</h4>
                        <span className="font-mono text-[9px] uppercase tracking-wider text-gray-500">For solo developers</span>
                      </div>
                      <span className="font-sans text-lg font-normal text-white">$19<span className="font-mono text-[10px] text-gray-500 font-normal">/mo</span></span>
                    </div>

                    <ul className="text-[11px] text-gray-400 flex flex-col gap-2 font-sans">
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary shrink-0" /> Unlimited scans</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary shrink-0" /> View all issues (no gating)</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary shrink-0" /> File-specific, line-aware prompts</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary shrink-0" /> Crawl up to 20 pages</li>
                    </ul>

                    <button
                      onClick={() => handleBillingAction('checkout', process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID)}
                      disabled={!!actionLoading}
                      className="w-full bg-[#ff6308] hover:bg-[#ff6308]/90 text-white rounded-full py-2.5 text-xs font-semibold transition active:scale-95 disabled:opacity-50 mt-auto cursor-pointer flex items-center justify-center shadow-lg shadow-[#ff6308]/20"
                    >
                      {actionLoading === process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        'Upgrade to Pro'
                      )}
                    </button>
                  </div>

                  {/* Team card */}
                  <div className="bg-[#0c0c0b]/80 border border-[#1f2228] rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="text-sm font-sans text-white">Team Plan</h4>
                        <span className="font-mono text-[9px] uppercase tracking-wider text-gray-500">For agencies & startups</span>
                      </div>
                      <span className="font-sans text-lg font-normal text-white">$49<span className="font-mono text-[10px] text-gray-500 font-normal">/mo</span></span>
                    </div>

                    <ul className="text-[11px] text-gray-400 flex flex-col gap-2 font-sans font-normal">
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary shrink-0" /> Unlimited scans</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary shrink-0" /> View all issues (no gating)</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary shrink-0" /> Custom AI fix formatting</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary shrink-0" /> Crawl up to 50 pages</li>
                    </ul>

                    <button
                      onClick={() => handleBillingAction('checkout', process.env.NEXT_PUBLIC_STRIPE_TEAM_PRICE_ID)}
                      disabled={!!actionLoading}
                      className="w-full bg-transparent text-white border border-[#1f2228] hover:border-[#ff6308] hover:bg-[#ff6308]/5 rounded-full py-2.5 text-xs font-normal transition active:scale-95 disabled:opacity-50 mt-auto cursor-pointer flex items-center justify-center"
                    >
                      {actionLoading === process.env.NEXT_PUBLIC_STRIPE_TEAM_PRICE_ID ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        'Upgrade to Team'
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '../../../lib/supabase/client';
import { Shield, Sparkles, CreditCard, User, LogOut, Check, RefreshCw } from 'lucide-react';
import { useRouter } from 'next/navigation';
import { useNotification } from '../../../components/layout/NotificationContext';

export default function SettingsPage() {
  const supabase = createClient();
  const router = useRouter();
  const { showAlert } = useNotification();
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    async function loadData() {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);

      if (user) {
        const res = await fetch('/api/profile');
        const data = await res.json();
        setProfile(data);
      }
      setLoading(false);
    }
    loadData();
  }, []);

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/login');
    router.refresh();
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
    <div className="max-w-4xl mx-auto w-full flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-extrabold tracking-tight text-white mb-2">Account Settings</h1>
        <p className="text-gray-400 text-sm">Manage your VibeAudit subscription, usage, and security profile.</p>
      </div>

      <div className="grid md:grid-cols-3 gap-8">
        {/* Left Side: Profile info */}
        <div className="md:col-span-1 flex flex-col gap-6">
          <div className="glass-panel rounded-2xl p-6 border border-gray-800 flex flex-col gap-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
                <User className="h-5 w-5" />
              </div>
              <div className="min-w-0">
                <span className="text-xs text-gray-500 font-medium block">Logged in as</span>
                <span className="text-sm font-bold text-white truncate block">{user?.email}</span>
              </div>
            </div>

            <div className="border-t border-gray-800 pt-4 flex flex-col gap-2 text-xs">
              <div className="flex justify-between">
                <span className="text-gray-500">Plan level</span>
                <span className="font-bold text-primary uppercase">{profile?.plan || 'Free'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-500">Scans used today</span>
                <span className="font-mono text-gray-300 font-bold">{profile?.scans_used_today || 0} / {profile?.plan === 'free' ? 1 : '∞'}</span>
              </div>
            </div>

            <button
              onClick={handleSignOut}
              className="w-full bg-red-950/20 hover:bg-red-950/40 text-red-400 border border-red-950/30 rounded-xl py-2 px-4 text-xs font-semibold flex items-center justify-center gap-2 transition active:scale-95 mt-2"
            >
              <LogOut className="h-4 w-4" /> Sign Out
            </button>
          </div>
        </div>

        {/* Right Side: Subscription management */}
        <div className="md:col-span-2 flex flex-col gap-6">
          {profile?.plan && profile.plan !== 'free' ? (
            <div className="glass-panel rounded-2xl p-6 border border-gray-800 flex flex-col gap-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-lg font-bold text-white flex items-center gap-2">
                    <CreditCard className="h-5 w-5 text-primary" /> Active Pro Subscription
                  </h3>
                  <p className="text-xs text-gray-400 mt-1">
                    Your account is currently upgraded. Thank you for supporting VibeAudit!
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  Active
                </span>
              </div>

              <div className="border-t border-gray-800 pt-4 mt-2">
                <button
                  onClick={() => handleBillingAction('portal')}
                  disabled={actionLoading === 'portal'}
                  className="bg-primary hover:bg-primary-hover text-white rounded-xl px-5 py-3 text-xs font-semibold flex items-center gap-1.5 transition active:scale-95 disabled:opacity-50"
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
              <div className="glass-panel rounded-2xl p-6 border border-gray-800">
                <h3 className="text-lg font-bold text-white flex items-center gap-2 mb-2">
                  <Sparkles className="h-5 w-5 text-yellow-400 animate-pulse" /> Upgrade your plan
                </h3>
                <p className="text-xs text-gray-400 mb-6">
                  Get unlimited audits, unlock full AI-prompt resolutions, and analyze up to 50 pages of your codebase.
                </p>

                <div className="grid sm:grid-cols-2 gap-4">
                  {/* Pro card */}
                  <div className="bg-card/30 border border-gray-800 rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-white">Pro Plan</h4>
                        <span className="text-xs text-gray-500">For solo developers</span>
                      </div>
                      <span className="text-lg font-black text-white">$19<span className="text-xs text-gray-500 font-normal">/mo</span></span>
                    </div>

                    <ul className="text-[11px] text-gray-400 flex flex-col gap-2">
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Unlimited scans</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> View all issues (no gating)</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> File-specific, line-aware prompts</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Crawl up to 20 pages</li>
                    </ul>

                    <button
                      onClick={() => handleBillingAction('checkout', process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID)}
                      disabled={!!actionLoading}
                      className="w-full bg-primary hover:bg-primary-hover text-white rounded-xl py-2.5 text-xs font-semibold transition active:scale-95 disabled:opacity-50 mt-auto"
                    >
                      {actionLoading === process.env.NEXT_PUBLIC_STRIPE_PRO_PRICE_ID ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin mx-auto" />
                      ) : (
                        'Upgrade to Pro'
                      )}
                    </button>
                  </div>

                  {/* Team card */}
                  <div className="bg-card/30 border border-gray-800 rounded-2xl p-5 flex flex-col gap-4 relative overflow-hidden">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-bold text-white">Team Plan</h4>
                        <span className="text-xs text-gray-500">For agencies & startups</span>
                      </div>
                      <span className="text-lg font-black text-white">$49<span className="text-xs text-gray-500 font-normal">/mo</span></span>
                    </div>

                    <ul className="text-[11px] text-gray-400 flex flex-col gap-2">
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Unlimited scans</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> View all issues (no gating)</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Custom AI tool fix formatting</li>
                      <li className="flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Crawl up to 50 pages</li>
                    </ul>

                    <button
                      onClick={() => handleBillingAction('checkout', process.env.NEXT_PUBLIC_STRIPE_TEAM_PRICE_ID)}
                      disabled={!!actionLoading}
                      className="w-full bg-gray-905 hover:bg-gray-800 text-gray-300 border border-gray-800 rounded-xl py-2.5 text-xs font-semibold transition active:scale-95 disabled:opacity-50 mt-auto"
                    >
                      {actionLoading === process.env.NEXT_PUBLIC_STRIPE_TEAM_PRICE_ID ? (
                        <RefreshCw className="h-3.5 w-3.5 animate-spin mx-auto" />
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

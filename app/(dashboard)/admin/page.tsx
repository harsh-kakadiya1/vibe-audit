'use client';

import React, { useEffect, useState } from 'react';
import {
  Users, Globe, RefreshCw, TrendingUp, ShieldAlert,
  Eye, Check, ChevronRight, X, UserCheck, Trash2, ToggleLeft, ToggleRight,
  ShieldCheck, Swords, Sparkles, BarChart3, Lock, Code2, Layers,
  Smartphone, Diff, Package, Rocket, BookOpen, Plus, UserPlus, AlertCircle
} from 'lucide-react';
import { useNotification } from '../../../components/layout/NotificationContext';

const ICONS: Record<string, React.ElementType> = {
  'secure-audit': ShieldCheck,
  'compare': Swords,
  'hallucination': Sparkles,
  'conversion': BarChart3,
  'auth-crawl': Lock,
  'ux-audit': Eye,
  'code-smells': Code2,
  'accessibility': Layers,
  'mobile': Smartphone,
  'visual-regression': Diff,
  'dependency': Package,
  'deployment': Rocket,
  'prompts': BookOpen,
};

export default function AdminDashboardPage() {
  const { showAlert } = useNotification();
  const [adminTab, setAdminTab] = useState<'telemetry' | 'features'>('telemetry');
  
  // Telemetry & Users state
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Selected user details for modal drill-down
  const [selectedUserDetail, setSelectedUserDetail] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Feature Flags & Access Control state
  const [featuresList, setFeaturesList] = useState<any[]>([]);
  const [globalFlags, setGlobalFlags] = useState<Record<string, boolean>>({});
  const [userOverrides, setUserOverrides] = useState<Record<string, Record<string, boolean>>>({});
  const [featuresLoading, setFeaturesLoading] = useState(false);
  const [togglingFeatureId, setTogglingFeatureId] = useState<string | null>(null);

  // User override management modal/drawer
  const [selectedFeatureForOverride, setSelectedFeatureForOverride] = useState<any | null>(null);
  const [newOverrideEmail, setNewOverrideEmail] = useState('');
  const [newOverrideStatus, setNewOverrideStatus] = useState<boolean>(true); // true = Grant, false = Block
  const [savingOverride, setSavingOverride] = useState(false);

  async function loadAdminData() {
    setLoading(true);
    try {
      const [statsRes, usersRes] = await Promise.all([
        fetch('/api/admin/stats'),
        fetch('/api/admin/users')
      ]);

      if (statsRes.status === 403 || usersRes.status === 403) {
        showAlert({
          title: "Access Denied",
          message: "Super Admin permission is required to view this panel.",
          type: "error",
          ctaText: "Return to Dashboard",
          onConfirm: () => {
            window.location.href = '/dashboard';
          }
        });
        return;
      }

      const statsData = await statsRes.json();
      const usersData = await usersRes.json();

      setStats(statsData);
      setUsers(usersData);
    } catch (err) {
      console.error('Error loading admin dashboard:', err);
    } finally {
      setLoading(false);
    }
  }

  async function loadFeaturesData() {
    setFeaturesLoading(true);
    try {
      const res = await fetch('/api/admin/features');
      if (res.ok) {
        const data = await res.json();
        setFeaturesList(data.features || []);
        setGlobalFlags(data.globalFlags || {});
        setUserOverrides(data.userOverrides || {});
      }
    } catch (err) {
      console.error('Error loading feature flags:', err);
    } finally {
      setFeaturesLoading(false);
    }
  }

  useEffect(() => {
    loadAdminData();
    loadFeaturesData();
  }, []);

  const handleToggleGlobal = async (featureId: string, currentEnabled: boolean) => {
    setTogglingFeatureId(featureId);
    const newStatus = !currentEnabled;
    try {
      const res = await fetch('/api/admin/features', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'toggle-global',
          featureId,
          enabled: newStatus,
        }),
      });

      if (res.ok) {
        setGlobalFlags((prev) => ({ ...prev, [featureId]: newStatus }));
        showAlert({
          title: newStatus ? "Feature Activated Globally" : "Feature Disabled Globally",
          message: `Feature "${featureId}" is now ${newStatus ? 'enabled' : 'disabled'} for all standard users.`,
          type: newStatus ? "success" : "warning",
          ctaText: "Acknowledge"
        });
      }
    } catch (err) {
      console.error('Error toggling feature:', err);
    } finally {
      setTogglingFeatureId(null);
    }
  };

  const handleSaveUserOverride = async () => {
    if (!selectedFeatureForOverride || !newOverrideEmail.trim()) {
      alert('Please provide a valid user email.');
      return;
    }

    setSavingOverride(true);
    try {
      const res = await fetch('/api/admin/features', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'set-user-override',
          featureId: selectedFeatureForOverride.id,
          userIdentifier: newOverrideEmail.trim(),
          enabled: newOverrideStatus,
        }),
      });

      if (res.ok) {
        // Refresh feature flags
        await loadFeaturesData();
        setNewOverrideEmail('');
        showAlert({
          title: "Override Saved",
          message: `Custom access for ${newOverrideEmail} on "${selectedFeatureForOverride.name}" set to ${newOverrideStatus ? 'GRANTED' : 'BLOCKED'}.`,
          type: "success",
          ctaText: "Done"
        });
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSavingOverride(false);
    }
  };

  const handleRemoveUserOverride = async (featureId: string, userIdentifier: string) => {
    try {
      const res = await fetch('/api/admin/features', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'set-user-override',
          featureId,
          userIdentifier,
          enabled: null, // null removes the override
        }),
      });

      if (res.ok) {
        await loadFeaturesData();
        showAlert({
          title: "Override Removed",
          message: `Removed custom override for ${userIdentifier}. User will now inherit the global setting.`,
          type: "info",
          ctaText: "Acknowledge"
        });
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleUpdateUser = async (userId: string, updates: { plan?: string; credits?: number; is_admin?: boolean }) => {
    setUpdatingUserId(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      const data = await res.json();
      if (data.error) {
        showAlert({
          title: "Update Error",
          message: data.error,
          type: "error",
          ctaText: "Dismiss"
        });
      } else {
        setUsers(users.map(u => u.id === userId ? { ...u, ...data } : u));
        if (selectedUserDetail && selectedUserDetail.profile.id === userId) {
          setSelectedUserDetail({
            ...selectedUserDetail,
            profile: { ...selectedUserDetail.profile, ...data }
          });
        }
        const statsRes = await fetch('/api/admin/stats');
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (err) {
      console.error(err);
      showAlert({
        title: "Update Failed",
        message: "Failed to update user details.",
        type: "error",
        ctaText: "Dismiss"
      });
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleDeleteUser = async (userId: string, email: string) => {
    if (!confirm(`Are you absolutely sure you want to permanently delete the user account "${email}"? This action is irreversible.`)) {
      return;
    }
    
    setUpdatingUserId(userId);
    try {
      const res = await fetch(`/api/admin/users/${userId}`, {
        method: 'DELETE',
      });
      const data = await res.json();
      if (data.error) {
        showAlert({
          title: "Deletion Failed",
          message: data.error,
          type: "error",
          ctaText: "Dismiss"
        });
      } else {
        setUsers(users.filter(u => u.id !== userId));
        if (selectedUserDetail && selectedUserDetail.profile.id === userId) {
          setSelectedUserDetail(null);
        }
        const statsRes = await fetch('/api/admin/stats');
        const statsData = await statsRes.json();
        setStats(statsData);
      }
    } catch (err) {
      console.error(err);
      showAlert({
        title: "Error",
        message: "Failed to delete user account.",
        type: "error",
        ctaText: "Dismiss"
      });
    } finally {
      setUpdatingUserId(null);
    }
  };

  const handleViewUserDetail = async (userId: string) => {
    setDetailLoading(true);
    try {
      const res = await fetch(`/api/admin/users/${userId}`);
      const data = await res.json();
      setSelectedUserDetail(data);
    } catch (err) {
      console.error(err);
      showAlert({
        title: "Error",
        message: "Failed to fetch user details.",
        type: "error",
        ctaText: "Dismiss"
      });
    } finally {
      setDetailLoading(false);
    }
  };

  const filteredUsers = users.filter(u =>
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Helper to extract overrides for a specific feature
  const getOverridesForFeature = (featureId: string) => {
    const list: { identifier: string; enabled: boolean }[] = [];
    for (const [userKey, map] of Object.entries(userOverrides)) {
      if (map[featureId] !== undefined) {
        list.push({ identifier: userKey, enabled: map[featureId] });
      }
    }
    return list;
  };

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-40 gap-4">
        <RefreshCw className="h-8 w-8 text-primary animate-spin" />
        <span className="font-mono text-[10px] tracking-[1.4px] text-gray-500 uppercase animate-pulse">Securing system configurations...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-7xl mx-auto px-4 md:px-0 relative">

      {/* Header section */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-500 animate-pulse" />
            <span className="font-mono text-[10px] tracking-[1.4px] text-[#7d8187] uppercase">Super Admin Center</span>
          </div>
          <h1 className="font-sans font-normal text-white tracking-tight text-xl md:text-2xl mt-1.5" style={{ letterSpacing: '-0.02em' }}>
            System Administration
          </h1>
          <p className="text-gray-400 text-xs font-sans mt-0.5">
            Manage global feature availability, per-user whitelist permissions, and database telemetry.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              loadAdminData();
              loadFeaturesData();
            }}
            className="flex items-center gap-2 bg-transparent border border-[#1f2228] hover:border-[#474747] text-white rounded-full px-5 py-2 text-xs font-normal transition active:scale-95 cursor-pointer shrink-0"
          >
            <RefreshCw className="h-3.5 w-3.5" /> Refresh Telemetry
          </button>
        </div>
      </div>

      {/* ─── Navigation Tabs (Landing page sharp cornery style) ─── */}
      <div className="border-b border-[#1f2228] flex items-center gap-2">
        <button
          onClick={() => setAdminTab('telemetry')}
          className={`py-3 px-5 font-mono text-[11px] tracking-[1.4px] uppercase transition-all border-b-2 cursor-pointer ${
            adminTab === 'telemetry'
              ? 'border-[#ff6308] text-white font-bold bg-[#141619]/40'
              : 'border-transparent text-[#7d8187] hover:text-white'
          }`}
        >
          [ 01. System Telemetry & Accounts ]
        </button>
        <button
          onClick={() => setAdminTab('features')}
          className={`py-3 px-5 font-mono text-[11px] tracking-[1.4px] uppercase transition-all border-b-2 cursor-pointer flex items-center gap-2 ${
            adminTab === 'features'
              ? 'border-[#ff6308] text-white font-bold bg-[#141619]/40'
              : 'border-transparent text-[#7d8187] hover:text-white'
          }`}
        >
          <span>[ 02. Feature Access & Gating Control ]</span>
          <span className="px-1.5 py-0.2 rounded-full text-[9px] font-mono bg-[#ff6308]/15 border border-[#ff6308]/30 text-[#ff6308]">
            {featuresList.length || 13}
          </span>
        </button>
      </div>

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* TAB 1: SYSTEM TELEMETRY & USERS                                    */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {adminTab === 'telemetry' && (
        <div className="flex flex-col gap-8 animate-in fade-in duration-150">
          {/* Stats Cards */}
          {stats && (
            <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
              {[
                { label: 'Total Users', value: stats.totalUsers, icon: Users, color: 'text-indigo-400', bg: 'from-indigo-500/5' },
                { label: 'Monitored Sites', value: stats.totalSites, icon: Globe, color: 'text-sky-400', bg: 'from-sky-500/5' },
                { label: 'Completed Scans', value: stats.totalScans, icon: RefreshCw, color: 'text-emerald-400', bg: 'from-emerald-500/5' },
                { label: 'Issues Identified', value: stats.totalIssues, icon: ShieldAlert, color: 'text-rose-400', bg: 'from-rose-500/5' },
              ].map((stat) => {
                const Icon = stat.icon;
                return (
                  <div key={stat.label} className="border border-[#1f2228] bg-[#0c0c0b] p-5 flex flex-col gap-1.5 rounded-none">
                    <div className="flex items-center justify-between">
                      <div className={`h-8 w-8 border border-[#1f2228] bg-[#111316] flex items-center justify-center shrink-0 ${stat.color}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                      <span className="font-mono text-[9px] text-[#7d8187] uppercase tracking-wider">{stat.label}</span>
                    </div>
                    <span className="font-sans text-2xl font-normal text-white mt-2" style={{ letterSpacing: '-0.02em' }}>{stat.value}</span>
                  </div>
                );
              })}

              <div className="border border-[#ff6308]/30 bg-[#0c0c0b] p-5 flex flex-col gap-1.5 rounded-none col-span-2 md:col-span-1">
                <div className="flex items-center justify-between">
                  <div className="h-8 w-8 border border-[#ff6308]/30 bg-[#ff6308]/10 flex items-center justify-center shrink-0 text-[#ff6308]">
                    <TrendingUp className="h-4 w-4" />
                  </div>
                  <span className="font-mono text-[9px] text-[#ff6308] uppercase tracking-wider font-bold">Est. Monthly</span>
                </div>
                <span className="font-sans text-2xl font-normal text-white mt-2" style={{ letterSpacing: '-0.02em' }}>${stats.estimatedMonthlyRevenue}</span>
              </div>
            </div>
          )}

          {/* Users Table */}
          <div className="border border-[#1f2228] bg-[#0c0c0b] p-6 flex flex-col gap-6 rounded-none">
            <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
              <div>
                <h3 className="text-sm font-sans font-normal text-white">System Accounts</h3>
                <p className="text-xs text-[#7d8187] font-sans mt-0.5">Manage user authorization and change active pricing plans manually.</p>
              </div>
              <div className="relative max-w-sm w-full">
                <input
                  type="text"
                  placeholder="Search by email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-black border border-[#1f2228] rounded-none px-4 py-2 text-xs text-white outline-none focus:border-[#ff6308] placeholder-gray-600 transition font-mono"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse font-sans">
                <thead>
                  <tr className="border-b border-[#1f2228] text-[10px] text-gray-500 font-bold uppercase tracking-wider font-mono">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Plan Level</th>
                    <th className="py-3 px-4">Credits</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1f2228] text-xs">
                  {filteredUsers.map((u) => (
                    <tr key={u.id} className="hover:bg-white/[0.02] transition">
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-white">{u.email}</div>
                        <div className="font-mono text-[10px] text-gray-600 truncate max-w-[200px]">{u.id}</div>
                      </td>
                      <td className="py-3.5 px-4">
                        <select
                          disabled={updatingUserId === u.id}
                          value={u.plan || 'free'}
                          onChange={(e) => handleUpdateUser(u.id, { plan: e.target.value })}
                          className="bg-black border border-[#1f2228] rounded-none px-2.5 py-1 text-[11px] text-white uppercase font-mono font-medium focus:outline-none focus:border-[#ff6308]"
                        >
                          <option value="free">FREE</option>
                          <option value="pro">PRO</option>
                          <option value="team">TEAM</option>
                        </select>
                      </td>
                      <td className="py-3.5 px-4 font-mono">
                        <input
                          type="number"
                          disabled={updatingUserId === u.id}
                          defaultValue={u.credits ?? 0}
                          onBlur={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!isNaN(val) && val !== u.credits) {
                              handleUpdateUser(u.id, { credits: val });
                            }
                          }}
                          className="w-16 bg-black border border-[#1f2228] rounded-none px-2 py-1 text-[11px] text-white focus:outline-none focus:border-[#ff6308]"
                        />
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          disabled={updatingUserId === u.id}
                          onClick={() => handleUpdateUser(u.id, { is_admin: !u.is_admin })}
                          className={`font-mono text-[9px] uppercase tracking-wider px-2 py-0.5 rounded-none border cursor-pointer ${
                            u.is_admin
                              ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                              : 'bg-neutral-900 text-gray-400 border-neutral-800 hover:text-white'
                          }`}
                        >
                          {u.is_admin ? 'SUPER ADMIN' : 'USER'}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleViewUserDetail(u.id)}
                            className="p-1.5 rounded-none border border-[#1f2228] text-gray-400 hover:text-white hover:border-[#ff6308] transition"
                            title="View Sites & Telemetry"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteUser(u.id, u.email)}
                            className="p-1.5 rounded-none border border-[#1f2228] text-gray-400 hover:text-rose-400 hover:border-rose-500/40 transition"
                            title="Delete User"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ═══════════════════════════════════════════════════════════════════ */}
      {/* TAB 2: FEATURE ACCESS & GATING CONTROL (GLOBAL + PER-USER)         */}
      {/* ═══════════════════════════════════════════════════════════════════ */}
      {adminTab === 'features' && (
        <div className="flex flex-col gap-8 animate-in fade-in duration-150">
          
          {/* Header Banner */}
          <div className="border border-[#1f2228] bg-[#0c0c0b] p-6 sm:p-8 rounded-none flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex flex-col gap-1 max-w-2xl">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase">
                <span className="h-1.5 w-1.5 rounded-full bg-[#ff6308] animate-pulse" />
                Live Feature Gating & Access Control
              </div>
              <h2 className="text-xl sm:text-2xl font-normal text-white">
                Global Toggles & Granular User Overrides
              </h2>
              <p className="text-xs text-[#7d8187] leading-relaxed">
                Turn any audit module on or off globally across all regular users. When a feature is disabled globally, you can grant explicit access to specific user emails (whitelisting/beta testing).
              </p>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <button
                onClick={loadFeaturesData}
                className="px-4 py-2 border border-[#1f2228] hover:border-[#ff6308] text-white font-mono text-xs uppercase rounded-none transition flex items-center gap-1.5 cursor-pointer"
              >
                <RefreshCw className={`h-3.5 w-3.5 ${featuresLoading ? 'animate-spin' : ''}`} /> Reload Flags
              </button>
            </div>
          </div>

          {/* Features Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 divide-y md:divide-y-0 md:divide-x divide-[#1f2228] border border-[#1f2228] bg-[#0c0c0b] rounded-none">
            {featuresList.map((f, idx) => {
              const isGloballyEnabled = globalFlags[f.id] ?? true;
              const overrides = getOverridesForFeature(f.id);
              const Icon = ICONS[f.id] || ShieldCheck;
              const isToggling = togglingFeatureId === f.id;

              return (
                <div 
                  key={f.id}
                  className="p-6 sm:p-7 flex flex-col justify-between gap-6 hover:bg-[#121316]/40 transition-colors border-b border-[#1f2228] rounded-none"
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="h-8 w-8 border border-[#1f2228] bg-[#111316] flex items-center justify-center text-[#ff6308]">
                          <Icon className="h-4 w-4" />
                        </div>
                        <div>
                          <h3 className="font-sans font-normal text-base text-white">{f.name}</h3>
                          <span className="font-mono text-[9px] uppercase tracking-wider text-[#7d8187]">{f.category}</span>
                        </div>
                      </div>

                      {/* Global Status Pill */}
                      <span className={`px-2 py-0.5 text-[9px] font-mono uppercase tracking-[1.2px] border ${
                        isGloballyEnabled
                          ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                          : 'border-rose-500/30 text-rose-400 bg-rose-500/10'
                      }`}>
                        {isGloballyEnabled ? 'ACTIVE GLOBALLY' : 'DISABLED GLOBALLY'}
                      </span>
                    </div>

                    <p className="font-sans text-[12.5px] leading-relaxed text-[#7d8187]">
                      {f.description}
                    </p>

                    {/* Overrides Badge / Preview */}
                    <div className="pt-2 flex items-center justify-between font-mono text-[10px]">
                      <span className="text-[#474747]">User Whitelist Overrides:</span>
                      <span className={overrides.length > 0 ? 'text-[#ff6308] font-bold' : 'text-gray-500'}>
                        {overrides.length} user{overrides.length !== 1 ? 's' : ''} with custom access
                      </span>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="pt-4 border-t border-[#1f2228] flex items-center justify-between gap-3">
                    {/* Global Toggle Button */}
                    <button
                      disabled={isToggling}
                      onClick={() => handleToggleGlobal(f.id, isGloballyEnabled)}
                      className={`px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider border rounded-none flex items-center gap-1.5 transition cursor-pointer ${
                        isGloballyEnabled
                          ? 'border-rose-500/40 hover:bg-rose-500/10 text-rose-400'
                          : 'border-emerald-500/40 hover:bg-emerald-500/10 text-emerald-400'
                      }`}
                    >
                      {isToggling ? (
                        <RefreshCw className="h-3 w-3 animate-spin" />
                      ) : isGloballyEnabled ? (
                        <>
                          <ToggleRight className="h-3.5 w-3.5" /> Disable Globally
                        </>
                      ) : (
                        <>
                          <ToggleLeft className="h-3.5 w-3.5" /> Enable Globally
                        </>
                      )}
                    </button>

                    {/* Manage User Overrides Button */}
                    <button
                      onClick={() => {
                        setSelectedFeatureForOverride(f);
                        setNewOverrideEmail('');
                        setNewOverrideStatus(true);
                      }}
                      className="px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider border border-[#1f2228] hover:border-[#ff6308] hover:text-white text-[#7d8187] rounded-none transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <UserPlus className="h-3.5 w-3.5 text-[#ff6308]" /> Manage Overrides ({overrides.length})
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

        </div>
      )}

      {/* ─── MODAL: USER SPECIFIC FEATURE OVERRIDES ─── */}
      {selectedFeatureForOverride && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-xl border border-[#1f2228] bg-[#0c0c0b] p-6 rounded-none flex flex-col gap-6 shadow-2xl relative animate-in fade-in zoom-in-95 duration-150">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-[#1f2228] pb-4">
              <div className="flex flex-col gap-1">
                <span className="font-mono text-[10px] tracking-[1.4px] text-[#ff6308] uppercase">
                  User Whitelist & Access Overrides
                </span>
                <h3 className="text-lg font-normal text-white">
                  {selectedFeatureForOverride.name}
                </h3>
                <span className="font-mono text-[10px] text-gray-400">
                  Global State: {globalFlags[selectedFeatureForOverride.id] ? 'ENABLED' : 'DISABLED'}
                </span>
              </div>
              <button
                onClick={() => setSelectedFeatureForOverride(null)}
                className="h-7 w-7 border border-[#1f2228] hover:border-white text-gray-400 hover:text-white flex items-center justify-center transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Add New Override Form */}
            <div className="border border-[#1f2228] bg-black/40 p-4 flex flex-col gap-3 rounded-none">
              <span className="font-mono text-[10px] uppercase tracking-wider text-white font-semibold">
                Grant or Block User Access
              </span>
              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="email"
                  placeholder="user@example.com"
                  value={newOverrideEmail}
                  onChange={(e) => setNewOverrideEmail(e.target.value)}
                  className="flex-1 bg-black border border-[#1f2228] rounded-none px-3 py-1.5 text-xs text-white font-mono focus:border-[#ff6308] outline-none"
                />
                <select
                  value={newOverrideStatus ? 'grant' : 'block'}
                  onChange={(e) => setNewOverrideStatus(e.target.value === 'grant')}
                  className="bg-black border border-[#1f2228] rounded-none px-3 py-1.5 text-xs font-mono text-white focus:border-[#ff6308] outline-none"
                >
                  <option value="grant">Grant Access (Whitelist)</option>
                  <option value="block">Block Access</option>
                </select>
                <button
                  disabled={savingOverride}
                  onClick={handleSaveUserOverride}
                  className="px-4 py-1.5 bg-[#ff6308] hover:bg-[#e05607] text-black font-semibold font-sans text-xs whitespace-nowrap transition cursor-pointer disabled:opacity-50"
                >
                  {savingOverride ? 'Saving...' : 'Add Override'}
                </button>
              </div>
              <span className="text-[10px] text-gray-500 font-sans">
                Overrides take immediate precedence over the global flag for this specific email.
              </span>
            </div>

            {/* List of Existing Overrides */}
            <div className="flex flex-col gap-2">
              <span className="font-mono text-[10px] uppercase tracking-wider text-gray-400">
                Active User Overrides ({getOverridesForFeature(selectedFeatureForOverride.id).length})
              </span>

              {getOverridesForFeature(selectedFeatureForOverride.id).length === 0 ? (
                <div className="border border-[#1f2228] bg-black/20 p-6 text-center text-xs text-gray-500 font-mono">
                  No user overrides set. All accounts currently inherit the global flag.
                </div>
              ) : (
                <div className="border border-[#1f2228] bg-black/30 divide-y divide-[#1f2228] max-h-60 overflow-y-auto">
                  {getOverridesForFeature(selectedFeatureForOverride.id).map((ov) => (
                    <div key={ov.identifier} className="p-3 flex items-center justify-between text-xs font-mono">
                      <div className="flex items-center gap-3">
                        <span className="text-white">{ov.identifier}</span>
                        <span className={`px-2 py-0.5 text-[9px] uppercase font-bold border ${
                          ov.enabled
                            ? 'border-emerald-500/30 text-emerald-400 bg-emerald-500/10'
                            : 'border-rose-500/30 text-rose-400 bg-rose-500/10'
                        }`}>
                          {ov.enabled ? 'ACCESS GRANTED' : 'ACCESS BLOCKED'}
                        </span>
                      </div>
                      <button
                        onClick={() => handleRemoveUserOverride(selectedFeatureForOverride.id, ov.identifier)}
                        className="text-gray-500 hover:text-rose-400 text-xs font-mono transition cursor-pointer"
                        title="Remove override"
                      >
                        Remove ✕
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border-t border-[#1f2228] pt-3 flex justify-end">
              <button
                onClick={() => setSelectedFeatureForOverride(null)}
                className="px-4 py-2 border border-[#1f2228] hover:border-white text-white font-mono text-xs uppercase transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* User Detail Drawer modal */}
      {selectedUserDetail && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex justify-end">
          <div className="w-full max-w-lg bg-[#0c0c0b] border-l border-[#1f2228] h-full overflow-y-auto p-6 flex flex-col gap-6 shadow-2xl animate-in slide-in-from-right duration-200">
            <div className="flex justify-between items-center border-b border-[#1f2228] pb-4">
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs text-[#ff6308] uppercase font-bold">Account Profile</span>
              </div>
              <button
                onClick={() => setSelectedUserDetail(null)}
                className="p-1.5 border border-[#1f2228] hover:border-white text-gray-400 hover:text-white transition cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex flex-col gap-3 font-mono text-xs">
              <div className="text-white font-bold text-sm">{selectedUserDetail.profile.email}</div>
              <div className="text-gray-500 text-[10px]">ID: {selectedUserDetail.profile.id}</div>
              <div className="text-gray-400">Plan: <span className="text-[#ff6308] uppercase">{selectedUserDetail.profile.plan}</span></div>
              <div className="text-gray-400">Credits: <span className="text-white">{selectedUserDetail.profile.credits}</span></div>
            </div>

            <div className="border-t border-[#1f2228] pt-4 flex flex-col gap-3">
              <span className="font-mono text-[10px] text-gray-400 uppercase">Monitored Sites ({selectedUserDetail.sites.length})</span>
              {selectedUserDetail.sites.length === 0 ? (
                <div className="text-xs text-gray-600 font-mono">No sites registered by this user.</div>
              ) : (
                <div className="flex flex-col gap-3 font-mono text-xs">
                  {selectedUserDetail.sites.map((s: any) => (
                    <div key={s.id} className="border border-[#1f2228] p-3 flex flex-col gap-1">
                      <div className="text-white font-bold">{s.label || s.url}</div>
                      <div className="text-gray-500 text-[10px] truncate">{s.url}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

    </div>
  );
}

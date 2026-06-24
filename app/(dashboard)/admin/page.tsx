'use client';

import React, { useEffect, useState } from 'react';
import {
  Users, Globe, RefreshCw, TrendingUp, ShieldAlert,
  Settings, Eye, Check, ChevronRight, X, UserCheck, Trash2
} from 'lucide-react';
import { useNotification } from '../../../components/layout/NotificationContext';

export default function AdminDashboardPage() {
  const { showAlert } = useNotification();
  const [stats, setStats] = useState<any>(null);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [updatingUserId, setUpdatingUserId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Selected user details for modal drill-down
  const [selectedUserDetail, setSelectedUserDetail] = useState<any>(null);
  const [detailLoading, setDetailLoading] = useState(false);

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

  useEffect(() => {
    loadAdminData();
  }, []);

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
        // Update local users state
        setUsers(users.map(u => u.id === userId ? { ...u, ...data } : u));

        // Update the drawer detail profile view if open
        if (selectedUserDetail && selectedUserDetail.profile.id === userId) {
          setSelectedUserDetail({
            ...selectedUserDetail,
            profile: { ...selectedUserDetail.profile, ...data }
          });
        }

        // Reload stats to reflect changes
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
    if (!confirm(`Are you absolutely sure you want to permanently delete the user account "${email}"? This action is irreversible and will delete all their sites and scans.`)) {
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
        // Remove from local list
        setUsers(users.filter(u => u.id !== userId));
        
        // If the drawer was open for this user, close it
        if (selectedUserDetail && selectedUserDetail.profile.id === userId) {
          setSelectedUserDetail(null);
        }
        
        // Reload stats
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

  if (loading) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center py-40">
        <RefreshCw className="h-10 w-10 text-primary animate-spin mb-4" />
        <span className="text-gray-400 text-sm font-medium">Securing system configurations...</span>
      </div>
    );
  }

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-7xl mx-auto relative">

      {/* Header section */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2.5">
            <UserCheck className="h-8 w-8 text-primary" /> Super Admin Control
          </h1>
          <p className="text-gray-400 text-sm mt-1">Manage global system settings, update user subscriptions, and analyze usage telemetry.</p>
        </div>
        <button
          onClick={loadAdminData}
          className="flex items-center gap-2 bg-gray-905 hover:bg-gray-800 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-gray-300 transition active:scale-95"
        >
          <RefreshCw className="h-4 w-4" /> Refresh
        </button>
      </div>

      {/* Stats Cards */}
      {stats && (
        <div className="grid grid-cols-2 md:grid-cols-5 gap-6">
          <div className="glass-panel p-5 rounded-2xl border border-gray-800 relative overflow-hidden flex flex-col gap-1.5">
            <div className="h-9 w-9 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
              <Users className="h-5 w-5" />
            </div>
            <span className="text-2xl font-black text-white mt-2">{stats.totalUsers}</span>
            <span className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider">Total Users</span>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-gray-800 relative overflow-hidden flex flex-col gap-1.5">
            <div className="h-9 w-9 rounded-xl bg-sky-500/10 border border-sky-500/20 flex items-center justify-center text-sky-400">
              <Globe className="h-5 w-5" />
            </div>
            <span className="text-2xl font-black text-white mt-2">{stats.totalSites}</span>
            <span className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider">Monitored Sites</span>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-gray-800 relative overflow-hidden flex flex-col gap-1.5">
            <div className="h-9 w-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <RefreshCw className="h-5 w-5" />
            </div>
            <span className="text-2xl font-black text-white mt-2">{stats.totalScans}</span>
            <span className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider">Completed Scans</span>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-gray-800 relative overflow-hidden flex flex-col gap-1.5">
            <div className="h-9 w-9 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <span className="text-2xl font-black text-white mt-2">{stats.totalIssues}</span>
            <span className="text-[11px] text-gray-400 font-semibold uppercase tracking-wider">Issues Identified</span>
          </div>

          <div className="glass-panel p-5 rounded-2xl border border-primary/20 bg-gradient-to-br from-primary/5 to-transparent relative overflow-hidden flex flex-col gap-1.5 col-span-2 md:col-span-1">
            <div className="h-9 w-9 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center text-primary">
              <TrendingUp className="h-5 w-5" />
            </div>
            <span className="text-2xl font-black text-white mt-2">${stats.estimatedMonthlyRevenue}</span>
            <span className="text-[11px] text-primary font-bold uppercase tracking-wider">Est. Monthly Revenue</span>
          </div>
        </div>
      )}

      {/* Main section: Users Table */}
      <div className="glass-panel rounded-3xl border border-gray-800/85 p-6 flex flex-col gap-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h3 className="text-lg font-bold text-white">System Accounts</h3>
            <p className="text-xs text-gray-400 mt-0.5">Manage user authorization and change active pricing plans manually.</p>
          </div>
          <div className="relative max-w-sm w-full">
            <input
              type="text"
              placeholder="Search by email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-black/40 border border-gray-800 rounded-xl px-4 py-2.5 text-xs text-white outline-none focus:border-primary placeholder-gray-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-gray-800/60 text-[10px] text-gray-500 font-bold uppercase tracking-wider">
                <th className="pb-3 pl-2">User Account</th>
                <th className="pb-3">Plan Level</th>
                <th className="pb-3">Credits</th>
                <th className="pb-3">Sites Monitored</th>
                <th className="pb-3">Total Scans</th>
                <th className="pb-3">Created Date</th>
                <th className="pb-3 text-right pr-2">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-900/40 text-xs">
              {filteredUsers.map((userAccount) => (
                <tr key={userAccount.id} className="hover:bg-white/[0.01] transition-colors group">
                  <td className="py-4 pl-2 font-mono text-gray-300 font-medium">
                    {userAccount.email}
                    {userAccount.is_admin && (
                      <span className="ml-2 px-1.5 py-0.5 rounded text-[8px] bg-red-500/10 border border-red-500/20 text-red-400 font-bold uppercase">
                        Admin
                      </span>
                    )}
                  </td>
                  <td className="py-4">
                    <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase border ${userAccount.plan === 'team'
                        ? 'bg-purple-500/10 border-purple-500/20 text-purple-400'
                        : userAccount.plan === 'pro'
                          ? 'bg-primary/10 border-primary/20 text-primary'
                          : 'bg-gray-800/40 border-gray-800 text-gray-400'
                      }`}>
                      {userAccount.plan}
                    </span>
                  </td>
                  <td className="py-4 text-gray-300 font-mono pl-2">
                    {userAccount.credits ?? 0}
                  </td>
                  <td className="py-4 text-gray-400 font-semibold pl-4">{userAccount.sites_count || 0}</td>
                  <td className="py-4 text-gray-400 font-semibold pl-4">{userAccount.scans_count || 0}</td>
                  <td className="py-4 text-gray-500">{new Date(userAccount.created_at).toLocaleDateString()}</td>
                  <td className="py-4 text-right pr-2">
                    <div className="flex items-center justify-end gap-2">
                      {/* Plan update selector */}
                      <select
                        value={userAccount.plan}
                        disabled={updatingUserId === userAccount.id}
                        onChange={(e) => handleUpdateUser(userAccount.id, { plan: e.target.value })}
                        className="bg-black/35 border border-gray-800 text-gray-300 rounded-lg text-[10px] py-1 px-2.5 outline-none hover:border-gray-700 transition"
                      >
                        <option value="free" className="bg-[#0c0c0b] text-white">Free</option>
                        <option value="pro" className="bg-[#0c0c0b] text-white">Pro</option>
                        <option value="team" className="bg-[#0c0c0b] text-white">Team</option>
                      </select>

                      <button
                        onClick={() => handleViewUserDetail(userAccount.id)}
                        disabled={detailLoading}
                        className="h-7 w-7 rounded-lg bg-gray-900 border border-gray-800 flex items-center justify-center text-gray-400 hover:text-white hover:border-gray-700 transition active:scale-95"
                        title="View Sites & Scans"
                      >
                        <Eye className="h-3.5 w-3.5" />
                      </button>

                      <button
                        onClick={() => handleDeleteUser(userAccount.id, userAccount.email)}
                        disabled={updatingUserId === userAccount.id}
                        className="h-7 w-7 rounded-lg bg-red-950/20 border border-red-900/30 flex items-center justify-center text-red-400 hover:text-red-350 hover:bg-red-900/20 hover:border-red-900/60 transition active:scale-95"
                        title="Delete User Account"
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

      {/* User Detail Slide-out Overlay */}
      {selectedUserDetail && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex justify-end">
          <div className="w-full max-w-2xl bg-card border-l border-gray-800 min-h-screen p-8 flex flex-col gap-6 relative shadow-2xl overflow-y-auto">
            <button
              onClick={() => setSelectedUserDetail(null)}
              className="absolute top-6 right-6 h-8 w-8 rounded-xl bg-gray-900 border border-gray-800 flex items-center justify-center text-gray-400 hover:text-white transition active:scale-95"
            >
              <X className="h-4 w-4" />
            </button>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-primary">User Insight</span>
              <h2 className="text-xl font-bold text-white mt-1 truncate max-w-[90%]">{selectedUserDetail.profile.email}</h2>
              <p className="text-xs text-gray-500 font-mono mt-0.5">ID: {selectedUserDetail.profile.id}</p>
            </div>

            <div className="grid grid-cols-4 gap-4 border-y border-gray-800 py-4 text-xs">
              <div>
                <span className="text-gray-500 block">Plan Level</span>
                <span className="font-bold text-white uppercase mt-0.5 block">{selectedUserDetail.profile.plan}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Scans Used Today</span>
                <span className="font-bold text-white mt-0.5 block">{selectedUserDetail.profile.scans_used_today} / {selectedUserDetail.profile.plan === 'free' ? 1 : '∞'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Credits</span>
                <span className="font-bold text-white mt-0.5 block">{selectedUserDetail.profile.credits ?? 0}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Joined Date</span>
                <span className="font-bold text-white mt-0.5 block">{new Date(selectedUserDetail.profile.created_at).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Quick Admin Actions (Edit Plan, Credits, and Role) */}
            <div className="bg-black/30 border border-gray-800/90 rounded-2xl p-5 flex flex-col gap-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400">Account Access Management</span>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-semibold text-gray-500 uppercase">Change Plan</label>
                  <select
                    value={selectedUserDetail.profile.plan}
                    disabled={updatingUserId === selectedUserDetail.profile.id}
                    onChange={(e) => handleUpdateUser(selectedUserDetail.profile.id, { plan: e.target.value })}
                    className="bg-black/50 border border-gray-800 text-gray-200 rounded-xl text-xs py-2 px-3 outline-none focus:border-primary transition"
                  >
                    <option value="free" className="bg-[#0c0c0b] text-white">Free</option>
                    <option value="pro" className="bg-[#0c0c0b] text-white">Pro</option>
                    <option value="team" className="bg-[#0c0c0b] text-white">Team</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] font-semibold text-gray-500 uppercase">Scan Credits Balance</label>
                  <input
                    type="number"
                    min="0"
                    value={selectedUserDetail.profile.credits ?? 0}
                    disabled={updatingUserId === selectedUserDetail.profile.id}
                    onChange={(e) => handleUpdateUser(selectedUserDetail.profile.id, { credits: parseInt(e.target.value) || 0 })}
                    className="bg-black/50 border border-gray-800 text-gray-200 rounded-xl text-xs py-2 px-3 outline-none focus:border-primary transition font-mono"
                  />
                </div>
              </div>

              {/* Admin Privileges Toggle */}
              <div className="border-t border-gray-900/60 pt-4 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-white">Administrator Privileges</span>
                  <span className="text-[10px] text-gray-500 mt-0.5">Allows the user to access this Super Admin control panel.</span>
                </div>
                <button
                  type="button"
                  disabled={updatingUserId === selectedUserDetail.profile.id}
                  onClick={() => handleUpdateUser(selectedUserDetail.profile.id, { is_admin: !selectedUserDetail.profile.is_admin })}
                  className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${selectedUserDetail.profile.is_admin ? 'bg-primary' : 'bg-gray-800'
                    }`}
                >
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${selectedUserDetail.profile.is_admin ? 'translate-x-5' : 'translate-x-0'
                      }`}
                  />
                </button>
              </div>

              {/* Danger Zone: Delete Account */}
              <div className="border-t border-gray-900/60 pt-4 mt-2 flex items-center justify-between">
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-red-400">Danger Zone</span>
                  <span className="text-[10px] text-gray-500 mt-0.5">Permanently delete this account and all associated telemetry.</span>
                </div>
                <button
                  type="button"
                  disabled={updatingUserId === selectedUserDetail.profile.id}
                  onClick={() => handleDeleteUser(selectedUserDetail.profile.id, selectedUserDetail.profile.email)}
                  className="bg-red-900/40 hover:bg-red-900/70 border border-red-900/40 text-red-200 rounded-xl text-xs py-2 px-4 font-semibold transition active:scale-95 disabled:opacity-50"
                >
                  Delete Account
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-4">
              <h4 className="text-sm font-semibold text-gray-300">Monitored Codebases ({selectedUserDetail.sites.length})</h4>

              {selectedUserDetail.sites.length === 0 ? (
                <div className="text-center py-10 border border-dashed border-gray-800 rounded-2xl bg-black/10">
                  <span className="text-xs text-gray-500">No websites monitored yet.</span>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  {selectedUserDetail.sites.map((site: any) => (
                    <div key={site.id} className="bg-black/20 border border-gray-800/80 rounded-2xl p-4 flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <span className="text-xs font-bold text-white">{site.label || site.url}</span>
                        <a
                          href={`/scan/${site.scans[0]?.id}`}
                          target="_blank"
                          rel="noreferrer"
                          className="text-[10px] text-primary hover:underline flex items-center gap-1 font-semibold"
                        >
                          View Scan <ChevronRight className="h-3 w-3" />
                        </a>
                      </div>

                      <div className="text-[11px] text-gray-500 font-mono truncate">{site.url}</div>

                      {/* Scans list inside site */}
                      <div className="border-t border-gray-900/60 pt-3 mt-1 flex flex-col gap-2">
                        <span className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">Scan Runs</span>
                        {site.scans.slice(0, 3).map((scanRun: any) => (
                          <div key={scanRun.id} className="flex justify-between items-center bg-black/40 rounded-xl px-3 py-2 text-[11px]">
                            <div className="flex items-center gap-2.5">
                              <span className={`h-2 w-2 rounded-full ${scanRun.status === 'complete'
                                  ? 'bg-emerald-500'
                                  : scanRun.status === 'failed'
                                    ? 'bg-rose-500'
                                    : 'bg-yellow-500 animate-pulse'
                                }`}></span>
                              <span className="text-gray-400 font-semibold">{new Date(scanRun.created_at).toLocaleDateString()}</span>
                            </div>
                            {scanRun.status === 'complete' && (
                              <div className="flex items-center gap-3">
                                <span className="text-gray-500">Overall: <span className="text-emerald-400 font-bold font-mono">{scanRun.overall_score}</span></span>
                                <span className="text-gray-500">Pages: <span className="text-gray-300 font-bold font-mono">{scanRun.pages_crawled}</span></span>
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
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

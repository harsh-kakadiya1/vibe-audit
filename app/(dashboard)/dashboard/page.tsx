'use client';

import React, { useEffect, useState } from 'react';
import { createClient } from '../../../lib/supabase/client';
import UrlInput from '../../../components/dashboard/UrlInput';
import SiteCard from '../../../components/dashboard/SiteCard';
import { Site, Scan } from '../../../types';
import { ShieldCheck, Plus, RefreshCw, Layers } from 'lucide-react';
import { useRouter } from 'next/navigation';

export default function DashboardPage() {
  const supabase = createClient();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [sites, setSites] = useState<(Site & { scans?: Scan[] })[]>([]);
  const [auditLoading, setAuditLoading] = useState(false);
  const [rescanLoadingId, setRescanLoadingId] = useState<string | null>(null);

  async function loadSites() {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return;

    const res = await fetch('/api/sites');
    const sitesData = await res.json();

    if (sitesData) {
      // Sort scans inside each site by created_at desc
      const formattedSites = sitesData.map((site: any) => {
        const sortedScans = (site.scans || []).sort(
          (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
        );
        return { ...site, scans: sortedScans };
      });
      setSites(formattedSites);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadSites();
  }, []);

  const handleStartScan = async (url: string) => {
    setAuditLoading(true);
    try {
      const res = await fetch('/api/scan/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url }),
      });
      
      const data = await res.json();
      if (data.scanId) {
        router.push(`/scan/${data.scanId}`);
      } else if (data.error) {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to initialize scan.');
    } finally {
      setAuditLoading(false);
    }
  };

  const handleRescan = async (url: string, siteId: string) => {
    setRescanLoadingId(siteId);
    try {
      const res = await fetch('/api/scan/start', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ url, siteId }),
      });
      
      const data = await res.json();
      if (data.scanId) {
        router.push(`/scan/${data.scanId}`);
      } else if (data.error) {
        alert(data.error);
      }
    } catch (err) {
      console.error(err);
      alert('Failed to initialize re-scan.');
    } finally {
      setRescanLoadingId(null);
    }
  };

  return (
    <div className="flex-1 flex flex-col gap-8 w-full max-w-6xl mx-auto">
      {/* Welcome / Action Header */}
      <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight text-white flex items-center gap-2">
            <ShieldCheck className="h-8 w-8 text-primary" /> Secure Auditor
          </h1>
          <p className="text-gray-400 text-sm mt-1">Audit any project endpoint for exposed credentials, SEO gaps, or latency.</p>
        </div>
      </div>

      {/* URL Input Area */}
      <div className="glass-panel rounded-3xl p-6 border border-gray-800/80">
        <h3 className="text-sm font-semibold text-gray-300 mb-4 flex items-center gap-2">
          <Plus className="h-4 w-4 text-primary" /> Audit New Target
        </h3>
        <UrlInput onSubmit={handleStartScan} loading={auditLoading} />
      </div>

      {/* Sites Listing */}
      <div className="flex flex-col gap-4">
        <h2 className="text-lg font-bold text-white flex items-center gap-2">
          <Layers className="h-5 w-5 text-gray-400" /> Monitored Codebases
        </h2>

        {loading ? (
          <div className="flex justify-center items-center py-20">
            <RefreshCw className="h-8 w-8 text-primary animate-spin" />
          </div>
        ) : sites.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-gray-800 rounded-3xl bg-card/10 flex flex-col items-center justify-center">
            <span className="text-sm font-semibold text-gray-400">No websites monitored yet</span>
            <p className="text-xs text-gray-500 mt-1 max-w-xs">Submit a URL in the box above to generate your first audit report.</p>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {sites.map((site) => (
              <SiteCard
                key={site.id}
                site={site}
                onRescan={handleRescan}
                isRescanning={rescanLoadingId === site.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

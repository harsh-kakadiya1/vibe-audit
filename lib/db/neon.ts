import { neon } from '@neondatabase/serverless';
import { getMockUuidForEmail } from '../supabase/mockAuthHelper';
import crypto from 'crypto';

const databaseUrl = process.env.DATABASE_URL;

interface MockDb {
  profiles: any[];
  sites: any[];
  scans: any[];
  issues: any[];
}

const getMockDb = (): MockDb => {
  const g = global as any;
  if (!g.__mockDb) {
    g.__mockDb = {
      profiles: [
        {
          id: '2f08e5f3-6ad1-4bed-a4f3-f07e2a2fceb1',
          email: 'admin2026@gmail.com',
          plan: 'free',
          scans_used_today: 0,
          scans_reset_at: new Date().toISOString(),
          credits: 0,
          is_admin: true,
          created_at: new Date().toISOString(),
        },
        {
          id: '00000000-0000-0000-0000-000000000000',
          email: 'developer@example.com',
          plan: 'free',
          scans_used_today: 0,
          scans_reset_at: new Date().toISOString(),
          credits: 0,
          is_admin: true,
          created_at: new Date().toISOString(),
        }
      ],
      sites: [],
      scans: [],
      issues: [],
    };
  }
  return g.__mockDb;
};

// Simple database client helper that connects to Neon
// If DATABASE_URL is missing, it logs a warning and uses a mock client to prevent crash in build/local dev
export const sql = databaseUrl
  ? neon(databaseUrl)
  : (() => {
      console.warn('DATABASE_URL is not set. Database queries will run against a mock database client.');
      
      const mockClient = async (queryStrings: TemplateStringsArray, ...values: any[]) => {
        const queryText = queryStrings.join('?');
        const normalized = queryText.toLowerCase().replace(/\s+/g, ' ').replace(/public\./g, '').trim();
        console.log(`[MOCK DB RUN NORMALIZED]: "${normalized}"`, values);
        
        let mockUserId = '00000000-0000-0000-0000-000000000000';
        let mockEmail = 'developer@example.com';
        try {
          const { cookies } = require('next/headers');
          const cookieStore = await cookies();
          const session = cookieStore.get('vibe_audit_session');
          if (session?.value) {
            const parts = session.value.split('|');
            if (parts.length === 4) {
              mockEmail = parts[0];
              mockUserId = parts[1];
            }
          } else {
            const mockSession = cookieStore.get('vibe-audit-mock-session');
            if (mockSession?.value) {
              mockEmail = mockSession.value;
              mockUserId = getMockUuidForEmail(mockEmail);
            }
          }
        } catch {
          // Fallback if cookies are unavailable (e.g., during build-time page rendering)
        }
        
        const db = getMockDb();

        // Make sure user profile is added to the in-memory db if mockSession email is present and not yet saved
        if (mockEmail && !db.profiles.find(p => p.id === mockUserId)) {
          db.profiles.push({
            id: mockUserId,
            email: mockEmail,
            plan: 'free',
            scans_used_today: 0,
            scans_reset_at: new Date().toISOString(),
            credits: 0,
            is_admin: mockEmail === 'developer@example.com' || mockEmail.includes('admin'),
            created_at: new Date().toISOString(),
          });
        }

        // --- PROFILES HANDLERS ---
        if (normalized.includes('insert into profiles') || normalized.includes('insert into public.profiles')) {
          const id = values[0];
          const email = values[1];
          let profile = db.profiles.find(p => p.id === id);
          if (profile) {
            profile.email = email;
          } else {
            profile = {
              id,
              email,
              plan: 'free',
              scans_used_today: 0,
              scans_reset_at: new Date().toISOString(),
              credits: 0,
              is_admin: email === 'developer@example.com' || email.includes('admin'),
              created_at: new Date().toISOString(),
            };
            db.profiles.push(profile);
          }
          return [profile];
        }

        if (normalized.includes('from profiles') && (normalized.includes('where id = ?') || normalized.includes('where id=?')) && !normalized.includes('join') && !normalized.includes('count')) {
          const id = values[0];
          const profile = db.profiles.find(p => p.id === id);
          return profile ? [profile] : [];
        }

        if (normalized.includes('from profiles') && (normalized.includes('where email = ?') || normalized.includes('where email='))) {
          const email = values[0];
          const profile = db.profiles.find(p => p.email === email);
          return profile ? [profile] : [];
        }

        if (normalized.includes('select is_admin from profiles') || normalized.includes('select is_admin from public.profiles')) {
          const id = values[0];
          const profile = db.profiles.find(p => p.id === id);
          return [{ is_admin: profile ? profile.is_admin : false }];
        }

        if (normalized.includes('update profiles') || normalized.includes('update public.profiles')) {
          if (normalized.includes('set plan = ? , stripe_customer_id = ? , stripe_subscription_id = ? where email = ?')) {
            const [plan, stripeCustomerId, stripeSubscriptionId, email] = values;
            const profile = db.profiles.find(p => p.email === email);
            if (profile) {
              profile.plan = plan;
              profile.stripe_customer_id = stripeCustomerId;
              profile.stripe_subscription_id = stripeSubscriptionId;
            }
            return [];
          }
          if (normalized.includes("set plan = 'free' , stripe_subscription_id = null where stripe_subscription_id = ?")) {
            const [subId] = values;
            const profile = db.profiles.find(p => p.stripe_subscription_id === subId);
            if (profile) {
              profile.plan = 'free';
              profile.stripe_subscription_id = null;
            }
            return [];
          }
          if (normalized.includes("set plan = 'free' where stripe_customer_id = ?")) {
            const [custId] = values;
            const profile = db.profiles.find(p => p.stripe_customer_id === custId);
            if (profile) {
              profile.plan = 'free';
            }
            return [];
          }
          if (normalized.includes('set scans_used_today = ? , scans_reset_at = ? where id = ?')) {
            const [scansUsed, resetAt, id] = values;
            const profile = db.profiles.find(p => p.id === id);
            if (profile) {
              profile.scans_used_today = scansUsed;
              profile.scans_reset_at = resetAt;
            }
            return [];
          }
          if (normalized.includes('set plan = ? , credits = ? , is_admin = ? where id = ? returning *')) {
            const [plan, credits, isAdmin, id] = values;
            const profile = db.profiles.find(p => p.id === id);
            if (profile) {
              profile.plan = plan;
              profile.credits = credits;
              profile.is_admin = isAdmin;
            }
            return profile ? [profile] : [];
          }
          if (normalized.includes('set plan = ? where id = ? returning *')) {
            const [plan, id] = values;
            const profile = db.profiles.find(p => p.id === id);
            if (profile) {
              profile.plan = plan;
            }
            return profile ? [profile] : [];
          }
          if (normalized.includes('set credits = ? where id = ?')) {
            const [credits, id] = values;
            const profile = db.profiles.find(p => p.id === id);
            if (profile) {
              profile.credits = credits;
            }
            return [];
          }
        }

        if (normalized.includes('delete from profiles') || normalized.includes('delete from public.profiles')) {
          const id = values[0];
          db.profiles = db.profiles.filter(p => p.id !== id);
          return [];
        }

        // --- SITES HANDLERS ---
        if (normalized.includes('select id from sites') || normalized.includes('select id from public.sites')) {
          const url = values[0];
          const userId = values[1] || null;
          const site = db.sites.find(s => s.url === url && s.user_id === userId);
          return site ? [{ id: site.id }] : [];
        }

        if (normalized.includes('insert into sites') || normalized.includes('insert into public.sites')) {
          const siteId = crypto.randomUUID();
          const site = {
            id: siteId,
            user_id: values[0] || null,
            url: values[1],
            label: values[2],
            created_at: new Date().toISOString()
          };
          db.sites.push(site);
          return [{ id: siteId }];
        }

        if (normalized.includes('from sites') && normalized.includes('where user_id =') && !normalized.includes('join')) {
          const userId = values[0];
          return db.sites
            .filter(s => s.user_id === userId)
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }

        // --- SCANS HANDLERS ---
        if (normalized.includes('insert into scans') || normalized.includes('insert into public.scans')) {
          const scanId = crypto.randomUUID();
          const scan = {
            id: scanId,
            site_id: values[0],
            user_id: values[1] || null,
            status: values[2] || 'queued',
            scan_model: values[3] || 'thinkfast',
            security_score: null,
            seo_score: null,
            performance_score: null,
            gdpr_score: null,
            accessibility_score: null,
            geo_score: null,
            overall_score: null,
            pages_crawled: null,
            started_at: null,
            completed_at: null,
            created_at: new Date().toISOString(),
            page_analysis_unlocked: false
          };
          db.scans.push(scan);
          return [{ id: scanId }];
        }

        if (normalized.includes('update scans') || normalized.includes('update public.scans')) {
          if (normalized.includes('set status = ? , started_at = ? where id = ?')) {
            const [status, startedAt, id] = values;
            const scan = db.scans.find(s => s.id === id);
            if (scan) {
              scan.status = status;
              scan.started_at = startedAt;
            }
            return [];
          }
          if (normalized.includes('set status = ? where id = ?')) {
            const [status, id] = values;
            const scan = db.scans.find(s => s.id === id);
            if (scan) {
              scan.status = status;
            }
            return [];
          }
          if (normalized.includes('page_analysis_unlocked = true where id = ?')) {
            const [id] = values;
            const scan = db.scans.find(s => s.id === id);
            if (scan) {
              scan.page_analysis_unlocked = true;
            }
            return [];
          }
          if (normalized.includes("status = 'failed'")) {
            const id = values[0];
            const scan = db.scans.find(s => s.id === id);
            if (scan) {
              scan.status = 'failed';
              scan.completed_at = new Date().toISOString();
            }
            return [];
          }
          if (normalized.includes("status = 'complete'")) {
            const [
              security_score,
              seo_score,
              performance_score,
              gdpr_score,
              accessibility_score,
              geo_score,
              overall_score,
              pages_crawled,
              id
            ] = values;
            const scan = db.scans.find(s => s.id === id);
            if (scan) {
              scan.status = 'complete';
              scan.completed_at = new Date().toISOString();
              scan.security_score = security_score;
              scan.seo_score = seo_score;
              scan.performance_score = performance_score;
              scan.gdpr_score = gdpr_score;
              scan.accessibility_score = accessibility_score;
              scan.geo_score = geo_score;
              scan.overall_score = overall_score;
              scan.pages_crawled = pages_crawled;
            }
            return [];
          }
        }

        if (normalized.includes('select status from scans') || normalized.includes('select status from public.scans')) {
          const id = values[0];
          const scan = db.scans.find(s => s.id === id);
          return scan ? [{ status: scan.status }] : [];
        }

        if (normalized.includes('select pages_crawled from scans') || normalized.includes('select pages_crawled from public.scans')) {
          const id = values[0];
          const scan = db.scans.find(s => s.id === id);
          return scan ? [{ pages_crawled: scan.pages_crawled }] : [];
        }

        if (normalized.includes('join sites') && (normalized.includes('scans.id = ?') || normalized.includes('scans.id=?'))) {
          const id = values[0];
          const scan = db.scans.find(s => s.id === id);
          if (!scan) return [];
          const site = db.sites.find(s => s.id === scan.site_id);
          return [{
            ...scan,
            url: site ? site.url : 'https://example.com',
            label: site ? site.label : 'example.com'
          }];
        }

        if (normalized.includes('from scans') && normalized.includes('where site_id =')) {
          const siteId = values[0];
          return db.scans
            .filter(s => s.site_id === siteId)
            .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }

        if (normalized.includes('from scans') && (normalized.includes('where id = ?') || normalized.includes('where id=?')) && !normalized.includes('join')) {
          const id = values[0];
          const scan = db.scans.find(s => s.id === id);
          return scan ? [scan] : [];
        }

        // --- ISSUES HANDLERS ---
        if (normalized.includes('insert into issues') || normalized.includes('insert into public.issues')) {
          const issueId = crypto.randomUUID();
          const issue = {
            id: issueId,
            scan_id: values[0],
            category: values[1],
            severity: values[2],
            title: values[3],
            description: values[4],
            affected_file: values[5] || null,
            affected_line: values[6] || null,
            affected_url: values[7] || null,
            fix_prompt: values[8] || null,
            tool_hint: values[9] || null,
            is_resolved: false,
            resolved_at: null,
            created_at: new Date().toISOString()
          };
          db.issues.push(issue);
          return [];
        }

        if (normalized.includes('select count(*)') && normalized.includes('from issues') && normalized.includes('scan_id = ?')) {
          const scanId = values[0];
          const count = db.issues.filter(i => i.scan_id === scanId).length;
          return [{ count }];
        }

        if (normalized.includes('from issues') && normalized.includes('where scan_id = ?')) {
          const scanId = values[0];
          const severityOrder = { critical: 4, high: 3, medium: 2, low: 1 };
          const filtered = db.issues.filter(i => i.scan_id === scanId);
          filtered.sort((a, b) => {
            const sevA = severityOrder[a.severity as keyof typeof severityOrder] || 0;
            const sevB = severityOrder[b.severity as keyof typeof severityOrder] || 0;
            if (sevA !== sevB) {
              return sevB - sevA; // higher severity first
            }
            return new Date(b.created_at).getTime() - new Date(a.created_at).getTime(); // newest first
          });
          return filtered;
        }

        if (normalized.includes('update issues') || normalized.includes('update public.issues')) {
          const id = values[0];
          const issue = db.issues.find(i => i.id === id);
          if (issue) {
            issue.is_resolved = true;
            issue.resolved_at = new Date().toISOString();
          }
          return issue ? [issue] : [];
        }

        // --- GLOBAL ADMIN / COUNTS HANDLERS ---
        if (normalized === 'select count(*)::integer as count from profiles' || normalized === 'select count(*)::integer as count from public.profiles') {
          return [{ count: db.profiles.length }];
        }

        if (normalized.includes('group by plan')) {
          const counts: Record<string, number> = {};
          for (const p of db.profiles) {
            counts[p.plan] = (counts[p.plan] || 0) + 1;
          }
          return Object.entries(counts).map(([plan, count]) => ({ plan, count }));
        }

        if (normalized === 'select count(*)::integer as count from sites' || normalized === 'select count(*)::integer as count from public.sites') {
          return [{ count: db.sites.length }];
        }

        if (normalized === 'select count(*)::integer as count from scans' || normalized === 'select count(*)::integer as count from public.scans') {
          return [{ count: db.scans.length }];
        }

        if (normalized === 'select count(*)::integer as count from issues' || normalized === 'select count(*)::integer as count from public.issues') {
          return [{ count: db.issues.length }];
        }

        if (normalized.includes('select p.*') || normalized.includes('select p.* , ( select count(*)::integer from sites s where s.user_id = p.id ) as sites_count')) {
          return db.profiles.map(p => {
            const sites_count = db.sites.filter(s => s.user_id === p.id).length;
            const scans_count = db.scans.filter(sc => sc.user_id === p.id).length;
            return { ...p, sites_count, scans_count };
          }).sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
        }

        return [];
      };

      return mockClient as any;
    })();


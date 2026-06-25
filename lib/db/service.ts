import { sql } from './neon';
import { Profile, Site, Scan, Issue } from '../../types';

export async function getProfileById(id: string): Promise<Profile | null> {
  const result = await sql`
    SELECT * FROM public.profiles 
    WHERE id = ${id}
    LIMIT 1
  `;
  return (result[0] as Profile) || null;
}

export async function getProfileByEmail(email: string): Promise<Profile | null> {
  const result = await sql`
    SELECT * FROM public.profiles 
    WHERE email = ${email}
    LIMIT 1
  `;
  return (result[0] as Profile) || null;
}

export async function createProfile(id: string, email: string): Promise<Profile> {
  const result = await sql`
    INSERT INTO public.profiles (id, email, plan, scans_used_today, scans_reset_at)
    VALUES (${id}, ${email}, 'free', 0, NOW())
    ON CONFLICT (id) DO UPDATE 
    SET email = EXCLUDED.email
    RETURNING *
  `;
  return result[0] as Profile;
}

export async function updateProfilePlan(
  email: string,
  plan: string,
  stripeCustomerId: string,
  stripeSubscriptionId: string
): Promise<void> {
  await sql`
    UPDATE public.profiles
    SET plan = ${plan},
        stripe_customer_id = ${stripeCustomerId},
        stripe_subscription_id = ${stripeSubscriptionId}
    WHERE email = ${email}
  `;
}

export async function cancelSubscription(stripeSubscriptionId: string): Promise<void> {
  await sql`
    UPDATE public.profiles
    SET plan = 'free',
        stripe_subscription_id = NULL
    WHERE stripe_subscription_id = ${stripeSubscriptionId}
  `;
}

export async function downgradeProfileByCustomer(stripeCustomerId: string): Promise<void> {
  await sql`
    UPDATE public.profiles
    SET plan = 'free'
    WHERE stripe_customer_id = ${stripeCustomerId}
  `;
}

export async function updateProfileScanLimits(
  id: string,
  scansUsedToday: number,
  scansResetAt: string
): Promise<void> {
  await sql`
    UPDATE public.profiles
    SET scans_used_today = ${scansUsedToday},
        scans_reset_at = ${scansResetAt}
    WHERE id = ${id}
  `;
}

export async function findOrCreateSite(url: string, userId: string | null): Promise<string> {
  // Try to find site first
  let result;
  if (userId) {
    result = await sql`
      SELECT id FROM public.sites 
      WHERE url = ${url} AND user_id = ${userId}
      LIMIT 1
    `;
  } else {
    result = await sql`
      SELECT id FROM public.sites 
      WHERE url = ${url} AND user_id IS NULL
      LIMIT 1
    `;
  }

  if (result && result.length > 0) {
    return result[0].id;
  }

  // Create new site
  const hostname = new URL(url).hostname;
  const insertResult = await sql`
    INSERT INTO public.sites (user_id, url, label)
    VALUES (${userId}, ${url}, ${hostname})
    RETURNING id
  `;
  return insertResult[0].id;
}

export async function createScan(siteId: string, userId: string | null, scanModel: string = 'thinkfast'): Promise<string> {
  const result = await sql`
    INSERT INTO public.scans (site_id, user_id, status, scan_model)
    VALUES (${siteId}, ${userId}, 'queued', ${scanModel})
    RETURNING id
  `;
  return result[0].id;
}

export async function updateScanStatus(scanId: string, status: string, startedAt?: string): Promise<void> {
  if (startedAt) {
    await sql`
      UPDATE public.scans
      SET status = ${status},
          started_at = ${startedAt}
      WHERE id = ${scanId}
    `;
  } else {
    await sql`
      UPDATE public.scans
      SET status = ${status}
      WHERE id = ${scanId}
    `;
  }
}

export async function completeScan(
  scanId: string,
  scores: {
    securityScore: number;
    seoScore: number;
    performanceScore: number;
    gdprScore: number;
    accessibilityScore: number;
    geoScore: number;
    overallScore: number;
    pagesCrawled: number;
  }
): Promise<void> {
  await sql`
    UPDATE public.scans
    SET status = 'complete',
        completed_at = NOW(),
        security_score = ${scores.securityScore},
        seo_score = ${scores.seoScore},
        performance_score = ${scores.performanceScore},
        gdpr_score = ${scores.gdprScore},
        accessibility_score = ${scores.accessibilityScore},
        geo_score = ${scores.geoScore},
        overall_score = ${scores.overallScore},
        pages_crawled = ${scores.pagesCrawled}
    WHERE id = ${scanId}
  `;
}

export async function failScan(scanId: string): Promise<void> {
  await sql`
    UPDATE public.scans
    SET status = 'failed',
        completed_at = NOW()
    WHERE id = ${scanId}
  `;
}

export async function insertIssues(issues: any[]): Promise<void> {
  if (issues.length === 0) return;

  for (const issue of issues) {
    await sql`
      INSERT INTO public.issues (
        scan_id, category, severity, title, description, 
        affected_file, affected_line, affected_url, fix_prompt, 
        tool_hint, is_resolved
      )
      VALUES (
        ${issue.scan_id}, ${issue.category}, ${issue.severity}, ${issue.title}, ${issue.description},
        ${issue.affected_file}, ${issue.affected_line}, ${issue.affected_url}, ${issue.fix_prompt},
        ${issue.tool_hint}, false
      )
    `;
  }
}

export async function getScanStatus(scanId: string): Promise<any> {
  const scans = await sql`
    SELECT status FROM public.scans
    WHERE id = ${scanId}
    LIMIT 1
  `;
  if (scans.length === 0) return null;

  const countPages = await sql`
    SELECT pages_crawled FROM public.scans
    WHERE id = ${scanId}
    LIMIT 1
  `;

  const countIssues = await sql`
    SELECT COUNT(*)::integer as count FROM public.issues
    WHERE scan_id = ${scanId}
  `;

  return {
    status: scans[0].status,
    pagesScrawled: countPages[0]?.pages_crawled || 0,
    issuesFound: countIssues[0]?.count || 0,
  };
}

export async function getScanResults(scanId: string): Promise<any> {
  const scans = await sql`
    SELECT scans.*, sites.url, sites.label 
    FROM public.scans
    JOIN public.sites ON scans.site_id = sites.id
    WHERE scans.id = ${scanId}
    LIMIT 1
  `;
  if (scans.length === 0) return null;

  const scanData = scans[0];
  
  // Format to match Supabase's joined sites format
  const scan = {
    ...scanData,
    sites: {
      url: scanData.url,
      label: scanData.label,
    }
  };

  const issues = await sql`
    SELECT * FROM public.issues
    WHERE scan_id = ${scanId}
    ORDER BY severity = 'critical' DESC, severity = 'high' DESC, severity = 'medium' DESC, severity = 'low' DESC, created_at DESC
  `;

  return {
    scan,
    issues: issues as Issue[],
  };
}

export async function resolveIssue(issueId: string): Promise<Issue | null> {
  const result = await sql`
    UPDATE public.issues
    SET is_resolved = true,
        resolved_at = NOW()
    WHERE id = ${issueId}
    RETURNING *
  `;
  return (result[0] as Issue) || null;
}

export async function getUserSitesWithScans(userId: string): Promise<any[]> {
  const sites = await sql`
    SELECT * FROM public.sites
    WHERE user_id = ${userId}
    ORDER BY created_at DESC
  `;

  const sitesWithScans = [];
  for (const site of sites) {
    const scans = await sql`
      SELECT * FROM public.scans
      WHERE site_id = ${site.id}
      ORDER BY created_at DESC
    `;
    sitesWithScans.push({
      ...site,
      scans,
    });
  }

  return sitesWithScans;
}

export async function isAdmin(userId: string): Promise<boolean> {
  const res = await sql`
    SELECT is_admin FROM public.profiles WHERE id = ${userId} LIMIT 1
  `;
  return res[0]?.is_admin === true;
}

export async function getAdminStats(): Promise<any> {
  // 1. Total users
  const usersCount = await sql`SELECT COUNT(*)::integer as count FROM public.profiles`;
  
  // 2. Plan breakdowns
  const plans = await sql`
    SELECT plan, COUNT(*)::integer as count 
    FROM public.profiles 
    GROUP BY plan
  `;
  const planStats = { free: 0, pro: 0, team: 0 };
  plans.forEach((p: any) => {
    if (p.plan === 'free') planStats.free = p.count;
    else if (p.plan === 'pro') planStats.pro = p.count;
    else if (p.plan === 'team') planStats.team = p.count;
  });

  // 3. Total sites
  const sitesCount = await sql`SELECT COUNT(*)::integer as count FROM public.sites`;

  // 4. Total scans
  const scansCount = await sql`SELECT COUNT(*)::integer as count FROM public.scans`;

  // 5. Total issues
  const issuesCount = await sql`SELECT COUNT(*)::integer as count FROM public.issues`;

  // 6. Estimate Monthly Revenue (Pro is $19, Team is $49)
  const monthlyRev = (planStats.pro * 19) + (planStats.team * 49);

  return {
    totalUsers: usersCount[0]?.count || 0,
    planStats,
    totalSites: sitesCount[0]?.count || 0,
    totalScans: scansCount[0]?.count || 0,
    totalIssues: issuesCount[0]?.count || 0,
    estimatedMonthlyRevenue: monthlyRev,
  };
}

export async function adminGetAllUsers(): Promise<any[]> {
  const users = await sql`
    SELECT p.*, 
      (SELECT COUNT(*)::integer FROM public.sites s WHERE s.user_id = p.id) as sites_count,
      (SELECT COUNT(*)::integer FROM public.scans sc WHERE sc.user_id = p.id) as scans_count
    FROM public.profiles p
    ORDER BY p.created_at DESC
  `;
  return users;
}

export async function adminUpdatePlan(userId: string, plan: string): Promise<any> {
  const result = await sql`
    UPDATE public.profiles
    SET plan = ${plan}
    WHERE id = ${userId}
    RETURNING *
  `;
  return result[0] || null;
}

export async function adminGetUserDetail(userId: string): Promise<any> {
  const profile = await getProfileById(userId);
  if (!profile) return null;

  const sites = await sql`
    SELECT * FROM public.sites WHERE user_id = ${userId} ORDER BY created_at DESC
  `;

  const sitesWithScans = [];
  for (const site of sites) {
    const scans = await sql`
      SELECT * FROM public.scans WHERE site_id = ${site.id} ORDER BY created_at DESC
    `;
    sitesWithScans.push({
      ...site,
      scans,
    });
  }

  return {
    profile,
    sites: sitesWithScans,
  };
}

export async function adminUpdateUser(userId: string, plan: string, credits: number, isAdmin: boolean): Promise<any> {
  const result = await sql`
    UPDATE public.profiles
    SET plan = ${plan},
        credits = ${credits},
        is_admin = ${isAdmin}
    WHERE id = ${userId}
    RETURNING *
  `;
  return result[0] || null;
}

export async function updateProfileCredits(id: string, credits: number): Promise<void> {
  await sql`
    UPDATE public.profiles
    SET credits = ${credits}
    WHERE id = ${id}
  `;
}

export async function unlockScanPageAnalysis(scanId: string): Promise<void> {
  await sql`
    UPDATE public.scans
    SET page_analysis_unlocked = true
    WHERE id = ${scanId}
  `;
}

export async function adminDeleteUser(userId: string): Promise<void> {
  await sql`
    DELETE FROM public.profiles
    WHERE id = ${userId}
  `;
}


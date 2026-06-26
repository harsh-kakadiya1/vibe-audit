export type PlanType = 'free' | 'pro' | 'team';
export type ScanStatus = 'queued' | 'running' | 'complete' | 'failed';
export type IssueCategory = 'security' | 'seo' | 'performance' | 'gdpr' | 'accessibility' | 'geo' | 'content' | 'conversion' | 'code-smells' | 'mobile' | 'visual-regression' | 'dependency' | 'deployment' | 'ux-audit';
export type IssueSeverity = 'critical' | 'high' | 'medium' | 'low';
export type ToolHint = 'cursor' | 'bolt' | 'windsurf' | 'any';
export type SiteFramework = 'nextjs' | 'vite' | 'remix' | 'unknown';

export interface Profile {
  id: string;
  email: string;
  plan: PlanType;
  is_admin: boolean;
  stripe_customer_id?: string;
  stripe_subscription_id?: string;
  scans_used_today: number;
  scans_reset_at: string;
  credits: number;
  created_at: string;
}

export interface Site {
  id: string;
  user_id: string;
  url: string;
  label?: string;
  created_at: string;
}

export interface Scan {
  id: string;
  site_id: string;
  user_id: string;
  status: ScanStatus;
  security_score?: number;
  seo_score?: number;
  performance_score?: number;
  gdpr_score?: number;
  accessibility_score?: number;
  geo_score?: number;
  overall_score?: number;
  pages_crawled: number;
  scan_model?: string;
  page_analysis_unlocked?: boolean;
  started_at?: string;
  completed_at?: string;
  created_at: string;
}

export interface Issue {
  id: string;
  scan_id: string;
  category: IssueCategory;
  severity: IssueSeverity;
  title: string;
  description: string;
  affected_file?: string;
  affected_line?: number;
  affected_url?: string;
  fix_prompt: string;
  tool_hint?: ToolHint;
  is_resolved: boolean;
  resolved_at?: string;
  created_at: string;
  is_gated?: boolean;
}

export interface CrawlPageData {
  url: string;
  html: string;
  status: number;
  headers: Record<string, string>;
  loadTimeMs: number;
  text?: string;  // Plain text extraction of page content
  scripts?: string[];  // JS code snippets for secret scanning
}

export interface CrawlData {
  url: string;
  pages: CrawlPageData[];
  jsBundles: string[];
  responseHeaders: Record<string, string>;
  networkLog: {
    url: string;
    method: string;
    status: number;
    resourceType: string;
    transferSize: number; // bytes
  }[];
  framework: SiteFramework;
  robotsTxt?: string;          // Content of /robots.txt
  llmsTxtContent?: string;     // Content of /llms.txt
}

export interface IssueDraft {
  category: IssueCategory;
  severity: IssueSeverity;
  title: string;
  description: string;
  affected_file?: string;
  affected_line?: number;
  affected_url?: string;
  tool_hint?: ToolHint;
  detected_code?: string;
}

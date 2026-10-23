import fs from 'fs';
import path from 'path';

export interface FeatureDefinition {
  id: string;
  name: string;
  category: string;
  description: string;
  defaultEnabled: boolean;
}

export const AVAILABLE_FEATURES: FeatureDefinition[] = [
  {
    id: 'secure-audit',
    name: 'Secure Audit',
    category: 'Security',
    description: 'API key leak detection, JWT in localStorage, CORS wildcards, and security headers.',
    defaultEnabled: true,
  },
  {
    id: 'compare',
    name: 'Compare & Benchmark',
    category: 'Analytics',
    description: 'Side-by-side URL benchmarking against competitors across 6 audit vectors.',
    defaultEnabled: true,
  },
  {
    id: 'hallucination',
    name: 'AI Hallucination Detector',
    category: 'Content',
    description: 'Scans for placeholder text, lorem ipsum, fake emails, and AI hallucinated copy.',
    defaultEnabled: true,
  },
  {
    id: 'conversion',
    name: 'Conversion Audit',
    category: 'Growth',
    description: 'Analyzes CTA prominence, above-the-fold placement, testimonials, and trust badges.',
    defaultEnabled: true,
  },
  {
    id: 'auth-crawl',
    name: 'Authenticated Crawling',
    category: 'Security',
    description: 'Playwright-powered login flow to audit protected dashboard, billing, and settings routes.',
    defaultEnabled: true,
  },
  {
    id: 'ux-audit',
    name: 'AI UX Audit',
    category: 'Design',
    description: 'Heuristic layout and UX consistency checks across navigation and components.',
    defaultEnabled: true,
  },
  {
    id: 'code-smells',
    name: 'Code Smell Detection',
    category: 'Code Quality',
    description: 'Monolithic components, callback hell, inline event handlers, and duplicated CSS.',
    defaultEnabled: true,
  },
  {
    id: 'accessibility',
    name: 'Accessibility AI',
    category: 'Inclusion',
    description: 'WCAG 2.1 AA color contrast diagnostics and keyboard navigation compliance.',
    defaultEnabled: true,
  },
  {
    id: 'mobile',
    name: 'Mobile Responsive Audit',
    category: 'Design',
    description: 'Viewport scaling, layout tables, and flexbox overflow diagnostics for mobile screens.',
    defaultEnabled: true,
  },
  {
    id: 'visual-regression',
    name: 'Visual Regression',
    category: 'Testing',
    description: 'Layout shift and visual styling comparison diagnostics before/after production deploy.',
    defaultEnabled: true,
  },
  {
    id: 'dependency',
    name: 'Dependency Audit',
    category: 'Security',
    description: 'Checks third-party scripts and dependencies for outdated and vulnerable library versions.',
    defaultEnabled: true,
  },
  {
    id: 'deployment',
    name: 'Deployment Audit',
    category: 'Performance',
    description: 'CDN edge active verification, Brotli/gzip compression, and Cache-Control headers.',
    defaultEnabled: true,
  },
  {
    id: 'prompts',
    name: 'Prompt Library',
    category: 'Workflow',
    description: '14 curated AI fix prompt templates for Cursor Composer, Copilot, and Bolt.',
    defaultEnabled: true,
  },
];

interface FeatureStateData {
  globalFlags: Record<string, boolean>;
  userOverrides: Record<string, Record<string, boolean>>; // userIdentifier (email or userId) -> { featureId: boolean }
}

const STORAGE_FILE = path.resolve(process.cwd(), 'temp', 'feature_flags.json');

function getInitialState(): FeatureStateData {
  const globalFlags: Record<string, boolean> = {};
  for (const f of AVAILABLE_FEATURES) {
    globalFlags[f.id] = f.defaultEnabled;
  }
  return {
    globalFlags,
    userOverrides: {},
  };
}

export function loadFeatureFlagsState(): FeatureStateData {
  try {
    if (fs.existsSync(STORAGE_FILE)) {
      const raw = fs.readFileSync(STORAGE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      // Ensure all features are present
      for (const f of AVAILABLE_FEATURES) {
        if (parsed.globalFlags[f.id] === undefined) {
          parsed.globalFlags[f.id] = f.defaultEnabled;
        }
      }
      return parsed;
    }
  } catch (err) {
    console.error('[FeatureFlags] Error reading storage file:', err);
  }

  const initial = getInitialState();
  saveFeatureFlagsState(initial);
  return initial;
}

export function saveFeatureFlagsState(state: FeatureStateData): void {
  try {
    const dir = path.dirname(STORAGE_FILE);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(STORAGE_FILE, JSON.stringify(state, null, 2), 'utf-8');
  } catch (err) {
    console.error('[FeatureFlags] Error saving storage file:', err);
  }
}

/**
 * Check if a specific user has access to a feature.
 * - Super Admins ALWAYS have access.
 * - Specific user override takes priority (if granted or revoked).
 * - Otherwise falls back to global flag state.
 */
export function isFeatureAccessible(
  featureId: string,
  user?: { id?: string; email?: string; is_admin?: boolean } | null
): boolean {
  if (user?.is_admin) return true;

  const state = loadFeatureFlagsState();
  const email = user?.email?.toLowerCase().trim();
  const userId = user?.id;

  // Check user overrides (by email or userId)
  if (email && state.userOverrides[email] && state.userOverrides[email][featureId] !== undefined) {
    return state.userOverrides[email][featureId];
  }

  if (userId && state.userOverrides[userId] && state.userOverrides[userId][featureId] !== undefined) {
    return state.userOverrides[userId][featureId];
  }

  // Fall back to global flag
  if (state.globalFlags[featureId] !== undefined) {
    return state.globalFlags[featureId];
  }

  return true;
}

/**
 * Returns access map for all features for a given user
 */
export function getAllUserFeatureAccess(
  user?: { id?: string; email?: string; is_admin?: boolean } | null
): Record<string, boolean> {
  const access: Record<string, boolean> = {};
  for (const f of AVAILABLE_FEATURES) {
    access[f.id] = isFeatureAccessible(f.id, user);
  }
  return access;
}

/**
 * Update global feature toggle
 */
export function setGlobalFeatureToggle(featureId: string, enabled: boolean): void {
  const state = loadFeatureFlagsState();
  state.globalFlags[featureId] = enabled;
  saveFeatureFlagsState(state);
}

/**
 * Set or remove a user-specific override
 * enabled: true (explicitly grant), false (explicitly block), null (remove override / inherit global)
 */
export function setUserFeatureOverride(
  userIdentifier: string,
  featureId: string,
  enabled: boolean | null
): void {
  const state = loadFeatureFlagsState();
  const cleanId = userIdentifier.toLowerCase().trim();

  if (!state.userOverrides[cleanId]) {
    state.userOverrides[cleanId] = {};
  }

  if (enabled === null) {
    delete state.userOverrides[cleanId][featureId];
    if (Object.keys(state.userOverrides[cleanId]).length === 0) {
      delete state.userOverrides[cleanId];
    }
  } else {
    state.userOverrides[cleanId][featureId] = enabled;
  }

  saveFeatureFlagsState(state);
}

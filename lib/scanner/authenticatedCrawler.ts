/**
 * Authenticated Crawler — Playwright-based login + crawl for protected routes
 *
 * Credentials are NEVER persisted to disk or database.
 * They are held in memory only for the duration of this function call.
 *
 * Requires: playwright package installed (`npm install playwright`)
 * On Vercel: works with maxDuration=300 + fluid compute
 * On self-hosted: works with any Node.js 18+ runtime
 */

export interface AuthCrawlConfig {
  targetUrl: string;
  loginUrl: string;
  loginEmail: string;
  loginPassword: string;
  maxPages?: number;
}

export interface AuthCrawlResult {
  success: boolean;
  pagesFound: string[];
  errorMessage?: string;
  loginDetected: boolean;
  screenshotBase64?: string; // optional: post-login screenshot for verification
}

/**
 * Perform an authenticated crawl using Playwright.
 * Returns all discovered internal page URLs after login.
 */
export async function runAuthenticatedCrawl(config: AuthCrawlConfig): Promise<AuthCrawlResult> {
  const { targetUrl, loginUrl, loginEmail, loginPassword, maxPages = 20 } = config;

  // Dynamically import playwright to avoid build errors if not installed
  let chromium: any;
  try {
    // eslint-disable-next-line @typescript-eslint/ban-ts-comment
    // @ts-ignore — playwright is an optional peer dep; install with: npm install playwright
    const pw = await import('playwright');
    chromium = pw.chromium;
  } catch {
    return {
      success: false,
      pagesFound: [],
      errorMessage: 'Playwright is not installed. Run: npm install playwright && npx playwright install chromium',
      loginDetected: false,
    };
  }

  const browser = await chromium.launch({
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--disable-gpu',
    ],
  });

  const context = await browser.newContext({
    userAgent: 'Mozilla/5.0 (compatible; VibeAudit/1.0; +https://vibeaudit.com/bot)',
    viewport: { width: 1280, height: 900 },
  });

  const page = await context.newPage();

  try {
    // ── Step 1: Navigate to login page ──────────────────────────────
    console.log(`[AuthCrawl] Navigating to login page: ${loginUrl}`);
    await page.goto(loginUrl, { waitUntil: 'networkidle', timeout: 30000 });

    // ── Step 2: Find and fill email field ───────────────────────────
    // Heuristic selectors ordered by specificity
    const emailSelectors = [
      'input[type="email"]',
      'input[name="email"]',
      'input[name="username"]',
      'input[id*="email"]',
      'input[placeholder*="email" i]',
      'input[placeholder*="username" i]',
    ];

    let emailFilled = false;
    for (const sel of emailSelectors) {
      const el = page.locator(sel).first();
      if (await el.count() > 0) {
        await el.fill(loginEmail);
        emailFilled = true;
        console.log(`[AuthCrawl] Filled email using selector: ${sel}`);
        break;
      }
    }

    if (!emailFilled) {
      throw new Error('Could not find email/username input field on login page');
    }

    // ── Step 3: Find and fill password field ────────────────────────
    const passwordSelectors = [
      'input[type="password"]',
      'input[name="password"]',
      'input[id*="password"]',
    ];

    let passwordFilled = false;
    for (const sel of passwordSelectors) {
      const el = page.locator(sel).first();
      if (await el.count() > 0) {
        await el.fill(loginPassword);
        passwordFilled = true;
        console.log(`[AuthCrawl] Filled password using selector: ${sel}`);
        break;
      }
    }

    if (!passwordFilled) {
      throw new Error('Could not find password input field on login page');
    }

    // ── Step 4: Submit the login form ───────────────────────────────
    const submitSelectors = [
      'button[type="submit"]',
      'input[type="submit"]',
      'button:has-text("Login")',
      'button:has-text("Log in")',
      'button:has-text("Sign in")',
      'button:has-text("Continue")',
    ];

    let submitted = false;
    for (const sel of submitSelectors) {
      const el = page.locator(sel).first();
      if (await el.count() > 0) {
        await el.click();
        submitted = true;
        console.log(`[AuthCrawl] Clicked submit using selector: ${sel}`);
        break;
      }
    }

    if (!submitted) {
      // Fallback: press Enter on the password field
      await page.keyboard.press('Enter');
    }

    // ── Step 5: Wait for URL transition or network idle after login ──
    console.log('[AuthCrawl] Waiting for URL transition...');
    await page.waitForURL((url: URL) => {
      const u = url.toString().toLowerCase();
      const loginU = loginUrl.toLowerCase();
      return u !== loginU && !u.includes('/login') && !u.includes('/signin');
    }, { timeout: 8000 }).catch(() => {
      console.warn('[AuthCrawl] Page did not redirect URL within 8s');
    });

    await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {
      console.warn('[AuthCrawl] Network did not become idle after login, continuing anyway');
    });

    const postLoginUrl = page.url();
    const loginDetected = postLoginUrl.toLowerCase() !== loginUrl.toLowerCase() && !postLoginUrl.includes('/login') && !postLoginUrl.includes('/signin');

    if (!loginDetected) {
      // Check for error messages on the page
      const errorText = await page.locator('[class*="error"], [class*="alert"], [role="alert"]').first().textContent().catch(() => '');
      throw new Error(`Login may have failed. Current URL: ${postLoginUrl}. ${errorText ? `Error: ${errorText}` : 'Check your credentials.'}`);
    }

    console.log(`[AuthCrawl] Login successful. Now at: ${postLoginUrl}`);

    // ── Step 6: Crawl all internal pages ────────────────────────────
    const baseOrigin = new URL(targetUrl).origin;
    const visited = new Set<string>();
    const queue: string[] = [postLoginUrl];

    // Also seed queue from nav/sidebar links
    const navLinks = await page.evaluate((origin: string) => {
      const links = Array.from(document.querySelectorAll('a[href]')) as HTMLAnchorElement[];
      return links
        .map(a => a.href)
        .filter(href => href.startsWith(origin) && !href.includes('#') && !href.match(/\.(png|jpg|gif|svg|css|js|ico|pdf|zip)$/i));
    }, baseOrigin);
    queue.push(...navLinks);

    while (queue.length > 0 && visited.size < maxPages) {
      const nextUrl = queue.shift()!;
      const normalised = nextUrl.split('?')[0].replace(/\/$/, '');

      if (visited.has(normalised)) continue;
      visited.add(normalised);

      try {
        await page.goto(nextUrl, { waitUntil: 'domcontentloaded', timeout: 15000 });
        await page.waitForLoadState('networkidle', { timeout: 8000 }).catch(() => {});

        // Collect more links from this page
        const newLinks = await page.evaluate((origin: string) => {
          const anchors = Array.from(document.querySelectorAll('a[href]')) as HTMLAnchorElement[];
          return anchors
            .map(a => a.href)
            .filter(href => href.startsWith(origin) && !href.includes('#') && !href.match(/\.(png|jpg|gif|svg|css|js|ico|pdf|zip)$/i));
        }, baseOrigin);

        for (const link of newLinks) {
          const norm = link.split('?')[0].replace(/\/$/, '');
          if (!visited.has(norm)) queue.push(link);
        }
      } catch (e) {
        console.warn(`[AuthCrawl] Skipping ${nextUrl}: ${e}`);
      }
    }

    console.log(`[AuthCrawl] Discovered ${visited.size} authenticated pages`);

    return {
      success: true,
      pagesFound: Array.from(visited),
      loginDetected: true,
    };
  } catch (err: any) {
    console.error('[AuthCrawl] Error:', err.message);
    return {
      success: false,
      pagesFound: [],
      errorMessage: err.message,
      loginDetected: false,
    };
  } finally {
    // Credentials vanish here — context and page are destroyed
    await context.close();
    await browser.close();
  }
}

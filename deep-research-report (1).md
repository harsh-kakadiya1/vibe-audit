# Production-Ready AI Website Audit: Feature Design and Prompts

We propose a comprehensive suite of AI-powered audits for “vibe-coded” sites, going beyond static SEO or security checks. Each feature is defined with its objectives and success metrics, plus a detailed AI prompt and example. References to industry best practices and tools are cited for each.  

## 1. AI Code Smell Detection  
**Objective:** Identify poor coding practices and anti-patterns in AI-generated code. This includes duplicate logic or components, excessively large files, dead/unreachable code, unused libraries, redundant API calls, and common framework-specific smells (e.g. React anti-patterns). The goal is to improve maintainability, reduce technical debt, and prevent bugs. For example, a code smell detector scans the codebase to flag “duplicate logic, bloated functions, [and] unreadable classes” that increase complexity.  
**Success Metrics:** Number of code smells detected (e.g. duplicates, long methods), reduction in cyclomatic complexity, drop in reported technical debt, and increased score in static analysis tools (like SonarQube). A decrease in build size or bundle size (after refactoring) is also a sign of success.  

**Detailed Prompt:** We can use an LLM to parse code and suggest refactors. For example:  

```text
You are a senior software engineer performing a code review. Analyze the following codebase and list all code smells: duplicate functions or components, large monolithic files, dead (unused) code, unused dependencies, redundant API calls, and common React anti-patterns. For each issue, explain why it’s a problem and suggest a refactoring that preserves behavior. 
``` 

**Example:** If the code contains two nearly identical React components or duplicated helper functions, the AI might output: *“**Duplicate Component:** The file has two `Card` components with almost the same code. We should extract the shared parts into one component to avoid maintenance overhead.”* It could then show a diff snippet or pseudocode refactoring (e.g. “before: `function Card1(){...} function Card2(){...}`, after: `function Card(props){...}` with different props).  

Citations: Modern code-quality tools emphasize catching design flaws early, and AI-based detectors (e.g. CodeAnt) can even find semantic duplication: “CodeAnt AI… understands code behavior, detecting duplicated logic even when variable names change”.  

## 2. AI Prompt Optimizer  
**Objective:** Turn vague user prompts into rich, effective instructions for AI agents. Many users type high-level tasks (“Fix SEO”) without detail. The Prompt Optimizer adds context, roles, and step-by-step guidance. For instance, instead of “Fix SEO,” it might generate: *“You are a senior SEO engineer. Update the page metadata (title, meta description), improve Open Graph tags, and add JSON-LD structured data. Preserve existing Tailwind classes and do not alter the UI layout.”* This clarity often yields much better AI outputs.  

**Success Metrics:** Improvement in downstream output quality (measured by user ratings or automated checks), fewer prompt iterations needed, and higher “prompt effectiveness” scores from tools like PromptPerfect or PromptLoop.  

**Detailed Prompt:** We can use an LLM to refine the prompt itself. For example:  

```text
Refine this user request into a detailed task prompt: "Improve SEO on this website."
``` 

The AI should respond with a full instruction (as above). Tools like MaxAI’s Prompt Enhancer describe exactly this use-case: *“AI Prompt Enhancer… analyzes your initial prompt, provides constructive feedback, and guides you towards more powerful, precise instructions”*. Braintrust’s Loop tool similarly “suggests prompt modifications” and evaluates them.  

**Example:** Input: *Improve SEO*. Output might be: *“You are an SEO expert. Audit and enhance the site’s SEO: update meta titles/descriptions, add relevant Open Graph and Twitter card tags, and generate JSON-LD schemas for structured data. Do not modify the visual design or Tailwind CSS classes.”* 

## 3. Prompt Library  
**Objective:** Offer a curated library of prompt templates for common tasks (security fixes, performance tuning, etc.). Users can copy category-specific prompts instead of writing from scratch. For example, under “Security → Improve CSP”, the library provides: *“Add a strong Content-Security-Policy header to this Next.js app to prevent XSS, allowing scripts only from self and trusted domains.”* Similarly for performance, accessibility, analytics, etc.  

**Success Metrics:** Number of available prompts and categories, template usage metrics, and user feedback on coverage and relevance.  

**Detailed Prompt:** No single prompt; instead, this is the repository of ready prompts. We might use an LLM to auto-generate or vet templates. For instance:  

- **Category:** Security → **Topic:** CSP  
  **Prompt Template:** `“As a security engineer, ensure this web app has a Content-Security-Policy header that blocks inline scripts and only allows trusted sources (list domains). Provide the Next.js config changes.”`  

- **Category:** Performance → **Topic:** Bundle Size  
  **Prompt Template:** `“You are a performance optimization specialist. Analyze this project’s code and suggest how to reduce bundle size (e.g. code splitting, removing dead code). Keep existing functionality identical.”`  

**Example:** Projects like prompts.chat demonstrate the value of prompt libraries. Their GitHub advertises: *“the world’s largest open-source prompt library”* compatible with ChatGPT, Claude, etc.. Another tool, PromptHub, offers a “built-in community library” of reusable templates. We would similarly assemble a categorized library (Security, SEO, UX, etc.) with editable templates for users to apply.  

## 4. AI Hallucination Detector  
**Objective:** Detect placeholder or fake content on a site that likely came from AI or dummy data. This includes spotting *Lorem ipsum* text, “John Doe” placeholders, generic email addresses (e.g. `test@test.com`), filler images/icons, fake testimonials, etc. Such content is common in quick prototypes and should be replaced before launch.  

**Success Metrics:** Number of placeholders or dummy data items flagged, and successful replacement with real content.  

**Detailed Prompt:** We can instruct an AI to scan visible text and images for known dummy patterns. For example:  

```text
Scan the provided website content for common placeholder text or images: phrases like 'Lorem ipsum', 'John Doe', 'dummy', or generic fake testimonials. List any items found and suggest realistic replacements or removal.
``` 

**Example:** If a product page still has a block of *“Lorem ipsum dolor sit amet…”* or a testimonial by “John Doe”, the tool would flag these: *“Placeholder detected: Hero section description uses Lorem Ipsum. Suggest writing a real summary of the product.”* It might also check for `alt` texts like “image placeholder”. Though there’s no direct reference, this practice parallels linting for dummy data and ensures no test artifacts slip into production.  

## 5. SEO++ (Search & Social Previews)  
**Objective:** Go beyond basic SEO checks to ensure rich search and social media presence. In addition to verifying titles and meta descriptions, include: 
- **Search Snippet Preview:** Show how the Google search result (title, URL, snippet) will appear. 
- **Social Previews:** Render Open Graph (Facebook/LinkedIn) and Twitter card previews, checking that appropriate `og:image`, `twitter:card`, etc. are set. 
- **AI/Search Engine Snippet:** Assess structured data (JSON-LD) and FAQ/schema so that sites can be cited in AI answers.  

**Success Metrics:** Presence of SEO tags (title, description, robots.txt), valid structured data, and correctness of social meta tags. Measured improvements could include higher simulated CTR (via snippet preview tools) or structured data test pass rates.  

**Detailed Prompt:** An AI prompt might be:  

```text
You are an SEO specialist. Evaluate the site’s SEO and social tags. Verify the title and meta description exist and are well-formed. Check Open Graph and Twitter Card tags for correct images and sizes. Provide a Google snippet preview and a social sharing preview for Twitter and LinkedIn. Also check for JSON-LD schema (e.g., FAQ or Product) that would help AI search engines (ChatGPT, Bing) answer user queries.
``` 

**Example:** The output could be: *“Missing Title Tag: Add `<title>Best Widgets in 2026</title>`. Meta Description OK. Facebook Preview: image is too small (expected 1200×630), replace it. JSON-LD: Add FAQ schema for product Q&A to improve chances in AI answer boxes”*.  

References: While Open Graph doesn’t directly boost Google rank, it “meaningfully improve[s] indirect SEO outcomes: better-looking previews drive higher click-through rates, shares, and inbound links”. InsightLand notes structured data is vital for AI visibility: *“structured data…helps models understand each part of the page…increasing chances your content will be cited in AI-generated answers”*. 

## 6. GEO (Generative Engine Optimization)  
**Objective:** Optimize content for *AI-driven search* (chatbot assistants) in addition to traditional SEO. This includes: 
- **Semantic Markup:** Ensure headings, schema.org markup (FAQ, HowTo, Q&A, Product) are present so LLMs can interpret content structure. 
- **Entity-rich Content:** Use clear terms and citations. 
- **Answer Blocks:** Mark up FAQ or Q&A so that AI engines recognize them as direct answers. 
- **LLMs.txt & Robots.txt:** Include an `llms.txt` at site root listing high-value pages (like a sitemap for AI), and ensure `robots.txt` does not inadvertently block AI crawlers.  

**Success Metrics:** Presence and correctness of schema markup, existence of `llms.txt`, and positive validation in SEO tools for structured data. Potential metrics: number of answer snippets generated from the site, or ranking in AI answers.  

**Detailed Prompt:** Example task prompt:  

```text
You are an AI content optimizer. Audit the site for AI-readiness. Check that headings are structured, FAQs have schema, and key entities are defined (Schema.org markup). Verify a llms.txt file exists with links to main sections, and that robots.txt allows AI crawlers. List missing elements and suggest how to optimize content for ChatGPT, Claude and Gemini to read (e.g., add JSON-LD answer markup, structured data).
``` 

**Example:** The tool might report: *“No llms.txt found – adding one with your site’s sitemap can guide GPT bots. Missing FAQ schema on FAQ page – adding `FAQPage` JSON-LD can make Q&A parseable by AI. Ensure robots.txt does not block GPTBot or Claude with wildcards.”*  

References: The concept of `llms.txt` is gaining traction. SearchEngineLand explains it as a “treasure map for AI,” improving odds by telling models where to look. Goodie’s SEO guide advises allowing known AI crawlers in `robots.txt` and using both files in tandem: *“robots.txt is the gatekeeper, LLMs.txt is the tour guide”*. Structured data is “not a shortcut to AI visibility, but…a vital support mechanism” that increases content citation in AI answers. 

## 7. Security++  
**Objective:** Perform an in-depth security audit beyond basic header checks. In addition to verifying HTTPS and common headers, look for exposed secrets and vulnerabilities: 
- **Secret/API key leaks:** Detect hardcoded environment variables, Firebase or Supabase keys, or any tokens in public code. 
- **Cookie and Storage Issues:** Identify JWTs or sensitive data stored insecurely (e.g. in `localStorage` instead of httpOnly cookies). 
- **Web Vulnerabilities:** Scan for XSS, CSRF holes, open redirects, or missing rate limits. 
- **Misconfigurations:** Check for missing CSP headers, clickjacking protection (`X-Frame-Options`), or insecure CORS. 
- **API Exposure:** Ensure internal APIs aren’t publicly accessible without auth.  

**Success Metrics:** Count of high-risk issues found (and then fixed). Key metrics: number of exposed secrets caught, number of OWASP Top-10 issues flagged, and resulting vulnerability scan reports (e.g. CVSS scores).  

**Detailed Prompt:** Example prompt:  

```text
You are a security auditor. Scan the site’s code and configuration for security issues. Look for exposed credentials or API keys (Firebase, Supabase, etc.) and flag any secrets. Check session management (no JWT in localStorage, secure cookie flags), CSP header presence, and common web flaws (XSS, CSRF, open redirect). List each finding, its risk level, and how to fix it.
``` 

**Example:** The AI might find: *“**Exposed Firebase Key:** Found a public Firebase API key in code, which should be kept secret or protected by security rules. **Missing CSP:** Add `Content-Security-Policy` header to prevent XSS. **JWT in LocalStorage:** Move JWT to httpOnly cookie. **No Rate Limit:** Implement throttling on login API.”*  

References: Tools like `npm audit` catch vulnerable libraries, and the npm docs emphasize that “security audits…find and fix known vulnerabilities in dependencies”. Secret scanning is also crucial; for example, Jacob Alcock’s FireScan tool automates checks for open Firebase databases and storage buckets. Many issues (open DBs, exposed keys) are discovered in penetration tests, underscoring the need for dedicated scanning.

## 8. AI UX Audit  
**Objective:** Use AI to evaluate the site’s user interface and visual design quality. Instead of manual review, feed page screenshots to an AI (like an image-capable LLM) to check layout, spacing, typography, color contrast, CTA prominence, alignment, and consistency. The AI returns a diagnostic and a score.  

**Success Metrics:** Score on a design quality rubric (consistency, clarity, aesthetic). Reduction of flagged UI issues over time. For example, find misaligned elements or inconsistent use of styles.  

**Detailed Prompt:** One can prompt an LLM (with image input) as follows:  

```text
Analyze this UI screenshot and identify: layout structure and hierarchy, primary CTAs, areas of visual tension or inconsistency, and missing states (hover, focus, error). Comment on spacing, typography, color contrast, alignment, and visual hierarchy. Return structured feedback with severity.
``` 

Another consistency prompt could be:  

```text
Given screenshots of multiple pages, identify any visual inconsistencies such as misaligned spacing, irregular corner radii, color mismatches, or inconsistent iconography. List issues and suggest fixes for system-wide consistency.
``` 

**Example:** As demonstrated by UX experts, ChatGPT (with vision) can inspect a design image to extract fonts and layout details. The AI might respond: *“Your primary CTA (‘Buy Now’) is clearly visible, but on mobile the header text overlaps the hero image. Spacing below the image varies by page – a consistent bottom margin is needed. The product cards on different pages use different border radii (8px vs 16px).”* In a study, ChatGPT was indeed prompted to catch “misaligned spacing, irregular corner radii, color mismatches, or inconsistent iconography” from screenshots.  

References: Nick Babich shows sample prompts and results: “ChatGPT is very good at inspecting images” and can list layout/typography issues. By giving it multiple screenshots, it can list detected UI issues and remedies. We would build on this approach for our UI audit.

## 9. Conversion Audit  
**Objective:** Evaluate key conversion-focused UX elements on landing/product pages. Ask AI to check whether the value proposition is immediately clear, if primary CTAs are prominent and above the fold, and if trust signals (reviews, testimonials, badges) are present. Also detect excessive or confusing CTAs.  

**Success Metrics:** Binary flags (yes/no) for each heuristic, estimated lift (e.g. +X% conversion by adding testimonials), or severity of problems. For example, check if the headline answers “What is this product?” in ~5 seconds, or if trust badges exist.  

**Detailed Prompt:** An example prompt:  

```text
Perform a conversion audit of this page. Can a user understand the product value within 5 seconds? Is there a single, clear primary CTA above the fold with descriptive text? Are pricing/options presented clearly? Check for trust indicators: testimonials, SSL badges, media mentions. Are there too many or misleading buttons? Provide feedback on each point.
``` 

**Example:** The AI might note: *“Value Prop: The hero tagline ‘Widgets 2.0’ is vague – explain the benefit. CTA: ‘Learn More’ is below the fold; a more urgent ‘Get Started’ button above fold is better. Testimonials: None present; adding customer quotes could boost trust (92% of consumers read reviews). Trust Badges: Add an SSL icon near the checkout CTA.”* Conversion experts recommend exactly these checks: e.g. a “5 second test” to see if the offering is clear, placing testimonials and trust seals near checkout, and having one standout CTA. Our AI would encapsulate these principles.  

References: CommonNinja’s conversion audit guide emphasizes understanding the value in 5s and having visible testimonials and trust badges. We can encode these into AI prompts.

## 10. Accessibility AI  
**Objective:** Beyond Lighthouse, use AI (in combination with tooling) to check a11y issues. The audit would verify WCAG compliance: button labels, ARIA attributes, color contrast, keyboard navigation, focus order, form labeling, alt text, etc. The AI can analyze HTML or screenshots to find missing `aria-labels`, low contrast text, or missing focus states.  

**Success Metrics:** WCAG success criteria covered, e.g. number of errors (from an accessibility testing tool) found and fixed. Contrast ratios for text should meet 4.5:1.  

**Detailed Prompt:** For example:  

```text
Conduct an accessibility audit of this page. Verify that all interactive elements (buttons, links) have accessible names or `aria-labels`. Check that text contrast meets WCAG guidelines (normal text ≥4.5:1, large text ≥3:1). Ensure logical keyboard navigation order and visible focus outlines. Identify missing form labels, alt text for images, or any violations (like interactive elements without roles).  
``` 

**Example:** The tool might output: *“Found low-contrast text: header uses light gray (#aaa) on white (contrast 2.8:1) – change to darker shade (contrast ≥4.5:1). Link with text ‘Click here’ has no contextual label – replace with descriptive text or add `aria-label`. The tab order is out of sequence: after header nav, focus jumps to a hidden CTA; fix DOM order. An image `<img src="hero.jpg">` lacks `alt`; add alt text describing the image.”*  

References: WebAIM notes key a11y rules: ensuring focus is visible and order matches visual layout. WCAG specifies contrast ≥4.5:1 for normal text. Our AI checks would mirror these guidelines (and could incorporate automated tools like axe-core under the hood, augmented by LLM reasoning).

## 11. Mobile Responsive Audit  
**Objective:** Ensure the site works across devices. Automatically render or screenshot pages at key viewports (smartphone, tablet, foldable, desktop) and check for layout breakage (overflowing elements, hidden text, misalignment). Highlight any responsive layout issues.  

**Success Metrics:** Number of broken layouts or overflows detected. Score from mobile-friendly tests.  

**Detailed Prompt:** We can script this with tools like Playwright or BrowserStack. For example:  

```text
Use the BrowserStack Responsive tool (or similar) to capture the homepage on iPhone, Android phone, iPad, and a desktop at 1920px. Compare screenshots for layout issues: identify any elements that overflow viewport, overlap, or hide content. For each viewport, report any broken padding, unreadable text, or missing content.
``` 

**Example:** The report might say: *“On iPhone X: the main nav hamburger overlaps the logo due to too-small margin. On tablet (1024px), the hero image isn’t resized and cuts off text. On foldable layout, a button is pushed off-screen. All images should be responsive using `srcset` to avoid overflow.”*  

References: Cross-device testing platforms exist for this: BrowserStack offers a “Responsive Design Testing” feature, letting you “check website responsiveness on multiple iOS & Android devices”. We would automate similar multi-viewport checks.

## 12. Screenshot Difference (Visual Regression)  
**Objective:** Compare page screenshots before and after changes (or against a baseline) to catch subtle UI regressions: broken padding, hidden text, overflow, or misaligned buttons. Essentially, automate visual regression testing.  

**Success Metrics:** Number of visual diffs found and confirmed as issues. Lower visual regression test failures over time.  

**Detailed Prompt:** The process is more procedural than a prompt. We would:  
- Take baseline screenshots (e.g. current production).  
- Crawl the site to capture new screenshots.  
- Use an image diff algorithm (or AI) to highlight changes.  

A possible AI prompt after capturing diffs:  

```text
Compare the baseline and current screenshots of the homepage. Highlight any layout differences that indicate errors (e.g. buttons no longer aligned, text overflow, missing images). Provide annotations or mark the areas of concern.
``` 

**Example:** As illustrated by visual testing examples, suppose after a deploy the “Subscribe” button moved off-screen. The diff tool would highlight this: *“Difference: ‘Continue’ button now overlaps footer text (red highlight). Likely padding issue. The AI diff correctly flags the unusable button as a visual bug.”* In the Applitools example, adding a new button row “pushed up the login button so that it is unusable,” and the Visual AI diff highlighted exactly the moved button and new content.  

References: Visual regression testing compares pre- and post-screenshots. Applitools describes how an automated visual diff “highlights only the relevant areas of change” so a tester can see UI issues (e.g. a button pushed out of view). We would use similar techniques (pixel or AI-based diffs) to flag broken layouts.

## 13. Component Inventory  
**Objective:** Generate an inventory of all UI components present on the site (buttons, cards, forms, navbars, tables, etc.) and their styles. This helps identify duplicates or inconsistencies and aids redesign.  

**Success Metrics:** A catalog listing each component type with counts. We measure completeness (are all seen?) and uniformity (e.g. multiple button variants).  

**Detailed Prompt:** This is a mix of static analysis and prompting. For example:  

```text
Crawl the site and list all distinct UI components and patterns found: 
- Buttons (and their styles),  
- Cards or panels,  
- Form inputs and labels,  
- Navigation bars or menus,  
- Dialogs or modals,  
- Tables or data grids,  
- Chart or widget components,  
- Any reusable widget (image gallery, carousel, etc.). 
Return a structured inventory of component types and where they appear.
```  

**Example:** The output might be: *“Found button styles: Primary (blue, rounded), Secondary (outline), and Disabled. Two card designs (square vs rounded). Navigation includes topbar and side drawer. Form fields: text input, dropdown, checkbox. Inventory complete.”* According to design-system best practices, an “interface inventory” catalogs exactly these elements. For instance, Mainmatter lists common components: *“Buttons, Cards, Input fields, Navigation, Pagination, Tabs, Tables”*. We would produce a similar list automatically.  

References: Mainmatter’s UI inventory guide explicitly enumerates typical components (buttons, cards, forms, nav, etc.). We use this as a model for our detected inventory.

## 14. API Audit  
**Objective:** Analyze network/API calls for performance and correctness. Check for slow endpoints, HTTP errors, duplicate requests, and missing optimizations (like caching).  

**Success Metrics:** API response time metrics (average/95th percentile), count of 4xx/5xx errors, number of redundant calls per page, total payload size.  

**Detailed Prompt:** An example diagnostic process (not a single prompt):  
- Use a headless browser to record all network requests.  
- Identify any calls with status 404 or 500.  
- Detect duplicate calls (same URL called twice in one page load).  
- Compute total size of API responses and check Cache-Control headers.  
- Flag any missing cache (e.g. responses without `Cache-Control`).  

A possible AI prompt (given collected data):  

```text
We have logged all network requests for the site’s main flows. Analyze the list: highlight any endpoints with 4xx/5xx errors, unusually long response times (>500ms), or identical requests made multiple times. Also note any API calls lacking caching headers. Suggest server-side fixes (e.g. retry logic, caching).
``` 

**Example:** The audit might reveal: *“API /user/profile returns 500 (server error). The product list endpoint is called twice; collapse it into one call. The image service responses have no Cache-Control header; enable caching. A large JSON payload (1.2MB) for product details should be paginated or compressed.”* These insights are typically gleaned from performance tools (e.g. Chrome DevTools network waterfall) and then summarized by AI.

## 15. AI Content Audit  
**Objective:** Check on-page text content for quality and consistency. This includes grammar/spelling errors, repetitive phrasing, tone and brand voice consistency, missing keywords, weak calls-to-action, and appropriate reading level.  

**Success Metrics:** Counts of grammatical errors, reading level grade (e.g. Flesch-Kincaid score), keyword density coverage, and tone match to brand guidelines.  

**Detailed Prompt:** A sample prompt to an AI might be:  

```text
Analyze the page content for writing quality. Identify any spelling or grammar mistakes, repetitive sentences, missing calls-to-action, or sections that seem inconsistent in tone. Assess if the reading level is appropriate for our audience (target ~8th grade). Check if key SEO keywords (e.g. 'AI coding tool') are present naturally. Suggest any edits to improve clarity and brand voice consistency.
``` 

**Example:** The AI output could be: *“Grammar: Fix subject-verb agreement in paragraph 2. Repetition: The phrase ‘secure and user-friendly’ is used twice; vary wording. CTA: Only generic ‘Learn More’ present – add a more compelling CTA like ‘Start Free Trial’. Tone: The second paragraph shifts from professional to casual; make it consistent. Reading level appears Grade 10; simplify some sentences to reach Grade 8.”* Describely’s Content Audit similarly promises to “spot errors, enforce brand consistency” and “catch spelling, grammar…before it impacts customers”. Our audit would replicate that on general site text.

References: Describely advertises automated content checks: *“Spot errors, enforce brand consistency”* and auto-fix spelling/grammar. We would extend this to all site copy.

## 16. Dark Mode Audit  
**Objective:** Ensure the site works in dark mode if supported. Automatically toggle dark mode (via CSS or OS setting) and compare. Detect issues like unreadable text (dark text on dark bg), incorrect inverted images (e.g. dark logos on dark background), or missing theme variants for components.  

**Success Metrics:** All contrast checks passing in dark mode, no hidden or unreadable elements, and existence of a dark stylesheet or `prefers-color-scheme` support.  

**Detailed Prompt:** A possible approach:  

```text
Render each page in light and dark mode. Compare screenshots to find any text or icons that become invisible or low-contrast in dark mode. List any color mismatches or images that need dark-mode versions.
``` 

**Example:** It might find: *“The footer text (#333) on dark background (#222) has only 1.1:1 contrast – fail. The site logo (black text on transparent) is invisible; provide a white variant for dark mode. A white background is not switched to dark on product cards.”*  

(No citation here; this is a straightforward extension of UI testing.)

## 17. Dependency Audit  
**Objective:** Analyze project dependencies and build artifacts. Check for outdated packages, known vulnerabilities (CVE), unused packages, and overweight libraries.  

**Success Metrics:** Number of outdated or vulnerable packages (from `npm outdated`/`npm audit`), count of unused deps (by static analysis), and bundle size attribution (e.g. which libraries dominate).  

**Detailed Prompt:** This involves tooling:  
- Run `npm outdated` and `npm audit`.  
- Use tools like Depcheck to find unused imports.  
- Use bundle analyzers to identify large modules.  

An example prompt to the AI after gathering data:  

```text
We have a list of dependencies and their versions, plus results from a vulnerability scan. Summarize which packages are outdated or have security issues (with severity). Also note any listed dependencies that appear unused. Suggest which libraries should be updated or removed.
``` 

**Example:** The tool could report: *“Outdated: React 17 (vulnerable) – update to 18. Security: lodash 4.17.21 has CVE-XYZ (high) – upgrade. Unused: dependencies `chalk`, `jquery` are never imported. Large: Moment.js adds 70KB gzipped, consider using date-fns.”*  

References: npm’s own docs describe `npm audit` as a way to “find and fix known vulnerabilities in dependencies”. We leverage such scans in our dependency audit.

## 18. Deployment Audit  
**Objective:** Review production deployment settings for performance and best practices. Check: HTTP compression (gzip/Brotli), use of CDN for static assets, proper cache headers, whether HTTP/2 or HTTP/3 is enabled, presence of security and performance headers (HSTS, etc.), and optimizations (image compression, font loading, lazy loading).  

**Success Metrics:** Response header scores (e.g. HTTP2 enabled), percentage of assets served compressed, use of CDN, and improved Lighthouse/Pagespeed metrics (e.g. better performance scores).  

**Detailed Prompt:** Example checks (scripted, not an LLM prompt per se):  
- **Compression:** Verify `Content-Encoding` header (gzip/Brotli) is present on text assets.  
- **CDN/Caching:** Check if `cdn.example.com` domain is used, and `Cache-Control` max-age is set.  
- **HTTP2/3:** Use an online test or telnet to check if server negotiates HTTP/2 or 3.  
- **Headers:** Look for security headers: HSTS, X-Content-Type-Options, etc.  
- **Images:** Confirm images use modern formats (WebP) and have `loading="lazy"`.  

For example, prompt AI with header logs:  

```text
Given the site’s HTTP response headers and asset list, identify missing optimizations: is gzip/Brotli enabled? Are static assets served with long cache lifetimes? Are images served in WebP or PNG/JPEG only? Is HTTP/2 supported? Flag any missing headers or features.
``` 

**Example:** The audit might find: *“Compression: `Content-Encoding: gzip` present (good). CDN: assets served from origin server (no CDN) – consider using a CDN. Caching: no `Cache-Control` on JS (add 1y cache). HTTP/2: supported (yes). Images: SVGs are unoptimized, large PNGs should be WebP. Fonts: no `font-display` set – add `font-display: swap`.”*  

References: Google’s Web Fundamentals and PageSpeed docs recommend these practices. For instance, Web.Dev notes use of `loading="lazy"` for images. We would check each item.

## 19. AI Fix Button (One-Click Remediation)  
**Objective:** Facilitate immediate fixes by integrating with AI coding tools. Instead of copying prompts manually, provide “Open in IDE/AI” links that launch the suggested fix in platforms like Cursor, Claude Code, GitHub Copilot, etc. For example, after flagging an issue, offer a “Fix this in Cursor” button.  

**Success Metrics:** Usage count of one-click fixes, reduced time to implement fixes, and improved fix quality.  

**Detailed Prompt:** This is a UI integration rather than a user prompt. However, we can describe it:  
- After an issue (like a missing CSP header) is identified, generate a Git diff snippet. Then present buttons: 
  - “Open in Cursor (AI IDE)” with pre-loaded diff and prompt. 
  - “Open in GitHub Copilot” (via GitHub dev tools integration). 
  - “Copy to Claude Code” or “Open in Windsurf”.  

**Example:** Suppose the tool finds *“Add `<title>` tag.”* The fix button might say: **Open in Cursor**. Clicking it would launch Cursor’s web IDE with a prompt:  
```
Add a <title> tag to the HTML head. Ensure it matches the page content.
``` 
and the code on screen. Cursor advertises itself as “your coding agent for building ambitious software”, so this integration is natural. The user edits or accepts the AI’s insertion.  

References: Cursor’s site calls it an “AI coding agent” that automates tasks. We emulate this by linking our audit prompts to such AI coders.

## 20. Project Health Score  
**Objective:** Compute an overall “Production Readiness” score by aggregating sub-scores (Security, SEO, Performance, Accessibility, UX, etc.). The tool would present a dashboard, e.g.:  

| Category        | Score (0–100) |
| --------------- | ------------: |
| Security        | 93           |
| SEO             | 81           |
| Accessibility   | 79           |
| Performance     | 91           |
| Code Quality    | 88           |
| Conversion      | 74           |
| Deployment      | 96           |
| **Overall**     | **87**       |

Each sub-score comes from the audits above. The report highlights missing items (❌) and improvements (✅). For example:  

- ❌ No CSP header (Security -5)  
- ✅ Title and OG tags present (SEO +10)  
- ❌ Analytics not set up (Conversion -7)  

The tool can suggest “Fix order” (highest impact first) and show expected score improvements. This gamified score motivates fixes and provides a roadmap to 100%.  

**Example Report:** 

> **Project Health: 63% (C-grade)**  
> *Security (50%)*: Missing CSP, exposed Firebase key. (*Fixing these could raise to 90%.*)  
> *SEO (80%)*: Titles and meta good, but no AI-answer schema.  
> *Accessibility (70%)*: Poor contrast on buttons, missing alt text.  
> *Performance (60%)*: Large bundle and no image optimization.  
> *Conversion (50%)*: No testimonials or trust badges.  
>
> **Suggested Fix Order:** 1) Add CSP header (+10%), 2) Optimize images (+5%), 3) Add testimonials (+5%), etc.  

(This scoring system is inspired by DevOps dashboards and “Tech Radar” metrics, though we created it for engagement.)

---

## Playwright-based Authenticated Crawling Strategy  
Crawling authenticated dashboards is challenging. We would use Playwright/Selenium to login and then explore. Options include:  
- **Credential Entry:** Ask the user to provide a login URL, username, and password. Playwright script automates: open login page, fill credentials, submit, then crawl logged-in pages. This covers 80% of cases.  
- **Recorded Flow:** Let the user click “Start recording,” log in manually (through a Playwright recorder), navigate through Dashboard → Projects → Settings, etc., then stop. The recorded script can be saved and replayed for future audits.  
- **Session Cookie Import:** Provide a browser extension or manual cookie import. The user logs in normally, then exports session cookies (e.g. via extension) into our crawler. Playwright then injects these cookies and visits the dashboard without re-logging.  
- **AI Login Agent (Future):** Use an LLM-driven agent: prompt it to “Find login form, enter credentials, click submit, then navigate menu.” This is complex but possible with GPT-5 vision + web interface.  

Cited example: Playwright docs show how to authenticate once and reuse state: you “save storage state” after login to reuse in tests. We would similarly script and store an auth state file for crawling the private site.  

Once authenticated, our crawler should extract links from menus, sidebars, and dynamic routers. It should scroll infinite lists, expand accordions, and capture any SPA route changes. Combined with the public crawl, this ensures all pages (including those behind login) are audited.

## AI-Fix Workflows (Git Diffs and Integrations)  
For each issue found, generate a suggested fix with a Git diff. For instance, if a CSP header is missing, the tool creates a diff patch (in `next.config.js` or server code) adding it. These diffs are shown to the user in the report. Ideally, we integrate “one-click” options:  
- **Open in Editor/AI:** Buttons to open the diff in Cursor (AI IDE), in GitHub (via Copilot CLI or editor integration), in Claude Code, etc. The user can then apply the fix with AI assistance.  
- **Direct CLI Integration:** For users of tools like Google’s Gemini CLI or Microsoft’s Copilot CLI, provide a ready command or prompt. For example, “gemini code --apply-fix [diff]” or a markdown to copy into VS Code Copilot chat.  
- **Estimated Impact:** Each suggestion includes an “expected impact” metric (e.g. “+12% security score” for adding CSP).  

This turns the audit report into an actionable development roadmap. For example, after listing “Missing CSP”, the report shows a diff with the header code to add and a button “Open in GitHub Copilot” to implement it in the repository. Cursor’s site calls itself an “AI coding agent” to build and fix software—we leverage exactly that idea for quick remediation.

## Prioritized Roadmap & Reporting  
Finally, we present a *prioritized roadmap* and sample report. The audit results produce a checklist of issues sorted by severity or impact (e.g. security holes first). Each item has:  
- **Issue** (e.g. “Missing CSP header”)  
- **Priority** (High/Medium/Low)  
- **Estimated Impact** (e.g. security score +12%)  
- **Suggested Fix** (brief)  
- **AI Prompt or Diff** (button to apply fix)  

The report may start with a summary like:  
> **Overall Production Readiness: 63/100**  
> *Security: 50 (-10) – Missing CSP, open redirect found*  
> *SEO: 85 (+0) – No critical issues, but can add FAQ schema*  
> *Performance: 60 (-15) – Large bundles, no image compression*  
> *Accessibility: 70 (-10) – Contrast and alt text issues*  
> *Conversion: 50 (-20) – Missing trust signals*  

Followed by **next steps**: a ranked list of fixes (e.g. “1) Add CSP header, 2) Optimize images, 3) Add testimonials…” with links to apply each fix. We include an example scoring table and detailed breakdown as above. This transforms the audit from static reporting to a dynamic plan: users can click “Fix this” and watch their score improve. 

In summary, this end-to-end suite (from crawling through AI audits to one-click fixes) ensures AI-generated sites go from “prototype” to “production-ready.” It addresses both automated code/security issues and higher-level UX/SEO concerns, all guided by AI intelligence. 

**Sources:** Industry resources on code smell detection, prompt engineering tools, UI auditing with AI, SEO and structured data guidance, security scanning techniques, and conversion best practices were used to inform this design. (Playwright login flow is based on the official docs.) These citations back up the feature rationale and methodologies proposed.
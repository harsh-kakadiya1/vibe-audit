import fs from 'fs';
import path from 'path';

export interface HallucinationIssue {
  type:
    | 'placeholder_text'
    | 'dummy_user_data'
    | 'fake_testimonials'
    | 'fake_metrics'
    | 'placeholder_images'
    | 'broken_icons'
    | 'fake_dashboards'
    | 'generated_faqs'
    | 'ai_fingerprints'
    | 'fake_contacts'
    | 'seo_boilerplate'
    | 'hidden_artifacts';
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  confidence: number; // 0-100
  files: string[]; // "file:line" formats
  impact: string;
  why: string;
  fix: string;
  cursorPrompt: string;
  scoreDeduction: number;
  detectedCode?: string;
}

export interface HallucinationReport {
  overallScore: number;
  riskLevel: 'high' | 'medium' | 'low';
  trustLoss: number;
  counts: {
    placeholderText: number;
    dummyUserData: number;
    fakeTestimonials: number;
    fakeMetrics: number;
    placeholderImages: number;
    brokenIcons: number;
    fakeDashboards: number;
    generatedFAQs: number;
    aiContentFingerprints: number;
    fakeContacts: number;
    seoBoilerplate: number;
    hiddenArtifacts: number;
  };
  issues: HallucinationIssue[];
}

// Helper to find the line number of a character index inside file content
function getLineNumber(content: string, index: number): number {
  return content.substring(0, index).split('\n').length;
}

// Helper to recursively find files in a directory
function globFiles(dir: string, extensions: string[] = ['.js', '.jsx', '.ts', '.tsx', '.html', '.css', '.json']): string[] {
  let results: string[] = [];
  if (!fs.existsSync(dir)) return results;

  const list = fs.readdirSync(dir);
  for (const file of list) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    if (stat && stat.isDirectory()) {
      const name = file.toLowerCase();
      if (
        name !== 'node_modules' &&
        name !== '.next' &&
        name !== '.git' &&
        name !== 'dist' &&
        name !== 'temp' &&
        name !== '.vite' &&
        name !== '.turbo' &&
        name !== '.cache' &&
        name !== 'coverage' &&
        name !== 'build' &&
        name !== 'out'
      ) {
        results = results.concat(globFiles(filePath, extensions));
      }
    } else {
      const ext = path.extname(file);
      if (extensions.includes(ext)) {
        results.push(filePath);
      }
    }
  }
  return results;
}

export async function runHallucinationScanner(baseDir: string): Promise<HallucinationReport> {
  const issues: HallucinationIssue[] = [];
  const files = globFiles(baseDir);

  // Counters
  let placeholderTextCount = 0;
  let dummyUserDataCount = 0;
  let fakeTestimonialsCount = 0;
  let fakeMetricsCount = 0;
  let placeholderImagesCount = 0;
  let brokenIconsCount = 0;
  let fakeDashboardsCount = 0;
  let generatedFAQsCount = 0;
  let aiContentFingerprintsCount = 0;
  let fakeContactsCount = 0;
  let seoBoilerplateCount = 0;
  let hiddenArtifactsCount = 0;

  // Read all file contents
  const fileContents: Record<string, string> = {};
  const relativePaths: Record<string, string> = {};

  for (const f of files) {
    try {
      const content = fs.readFileSync(f, 'utf-8');
      fileContents[f] = content;
      relativePaths[f] = path.relative(baseDir, f).replace(/\\/g, '/');
    } catch (e) {
      console.error(`Failed to read file: ${f}`, e);
    }
  }

  const allFilePaths = Object.keys(fileContents);

  // 1. MODULE: Placeholder Text Detector
  const placeholderPatterns = [
    { regex: /lorem\s+ipsum/gi, name: 'Lorem Ipsum', conf: 100 },
    { regex: /dolor\s+sit\s+amet/gi, name: 'Dolor Sit Amet', conf: 100 },
    { regex: /\bcoming\s+soon\b/gi, name: 'Coming Soon', conf: 75 },
    { regex: /\bunder\s+construction\b/gi, name: 'Under Construction', conf: 85 },
    { regex: /\b(?:insert\s+here|replace\s+(?:me|this)|dummy\s+text)\b/gi, name: 'Replace Me / Placeholder', conf: 90 },
    { regex: /\bwrite\s+something\b/gi, name: 'Write Something', conf: 65 },
    { regex: /\b(?:todo|fixme)\b/gi, name: 'Developer TODO / FIXME', conf: 80 }
  ];

  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    for (const pattern of placeholderPatterns) {
      let match;
      pattern.regex.lastIndex = 0;
      if ((match = pattern.regex.exec(content)) !== null) {
        placeholderTextCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'placeholder_text',
          title: `Placeholder Text Detected: "${pattern.name}"`,
          severity: pattern.conf > 80 ? 'high' : 'medium',
          confidence: pattern.conf,
          files: [`${relPath}:L${lineNum}`],
          impact: 'Brand Integrity ↓, Customer Trust ↓',
          why: `Found placeholder text "${match[0]}" inside ${path.basename(f)}. Shipped placeholders signal an unfinished or draft website to your users.`,
          fix: `Replace the placeholder with actual product copy or descriptive labels tailored to your website's service.`,
          cursorPrompt: `Find the placeholder text "${match[0]}" in ${relPath} around line ${lineNum}. Replace it with professional production-ready copywriting matching the context and brand theme.`,
          scoreDeduction: pattern.conf > 80 ? 12 : 6,
          detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
        });
        break; // One per pattern per file is enough
      }
    }
  }

  // 2. MODULE: Dummy User Data Detector
  const userDataPatterns = [
    { regex: /\bjohn\s+doe\b/gi, name: 'John Doe', conf: 95 },
    { regex: /\bjane\s+smith\b/gi, name: 'Jane Smith', conf: 95 },
    { regex: /\bdemo\s+user\b/gi, name: 'Demo User', conf: 85 },
    { regex: /\b(?:test@test\.com|user@example\.com|admin@example\.com|email@email\.com|admin@test)\b/gi, name: 'Fake Email Address', conf: 95 },
    { regex: /\b(?:1234567890|\+?1-234-567-8901)\b/g, name: 'Fake Phone Number', conf: 75 }
  ];

  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    for (const pattern of userDataPatterns) {
      let match;
      pattern.regex.lastIndex = 0;
      if ((match = pattern.regex.exec(content)) !== null) {
        dummyUserDataCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'dummy_user_data',
          title: `Dummy User Data: "${pattern.name}"`,
          severity: 'high',
          confidence: pattern.conf,
          files: [`${relPath}:L${lineNum}`],
          impact: 'Trust Rating ↓, Professionalism ↓',
          why: `Found dummy record "${match[0]}" inside ${path.basename(f)}. Exposing default user profiles or test emails makes your dashboard or CRM look empty and generated.`,
          fix: `Replace the demo records with realistic client information or seed actual database records.`,
          cursorPrompt: `Find dummy mock user data "${match[0]}" in ${relPath} around line ${lineNum}. Replace it with structured, realistic production mock data.`,
          scoreDeduction: 10,
          detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
        });
        break;
      }
    }
  }

  // 3. MODULE: Fake Testimonials Detector
  const testimonialPatterns = [
    { regex: /great\s+product.*lorem/gi, name: 'Lorem Testimonial', conf: 95 },
    { regex: /"this\s+(?:product|service|app)\s+is\s+(?:amazing|great|wonderful)"?\s*[-—]\s*(?:john|jane|sarah|michael|cto|ceo)/gi, name: 'Template Praise Testimonial', conf: 85 }
  ];

  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    for (const pattern of testimonialPatterns) {
      let match;
      pattern.regex.lastIndex = 0;
      if ((match = pattern.regex.exec(content)) !== null) {
        fakeTestimonialsCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'fake_testimonials',
          title: `Suspicious Fake Testimonial`,
          severity: 'medium',
          confidence: pattern.conf,
          files: [`${relPath}:L${lineNum}`],
          impact: 'Authenticity Rating ↓, Trust Factor ↓',
          why: `Testimonials section contains generic template praise ("${match[0]}") without measurable outcomes or authentic client details.`,
          fix: `Replace the placeholder quote with verified customer case studies, actual results, or integrate a testimonial widget (e.g. Senja, Testimonial.to).`,
          cursorPrompt: `Replace the templated testimonial "${match[0]}" in ${relPath} near line ${lineNum} with realistic reviews containing specific outcomes and job titles.`,
          scoreDeduction: 7,
          detectedCode: content.substring(Math.max(0, match.index - 60), Math.min(content.length, match.index + match[0].length + 60))
        });
        break;
      }
    }
  }

  // 4. MODULE: Fake Metrics / Claim Inconsistencies
  const metricClaims: { file: string; line: number; label: string; value: number }[] = [];
  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;
    const matches = content.matchAll(/(\d+[,.]?\d*[kM]?)\+?\s+(?:users|customers|clients|downloads)/gi);
    for (const m of matches) {
      const raw = m[1] || '';
      let val = parseFloat(raw.replace(/,/g, ''));
      if (raw.toLowerCase().endsWith('m')) val *= 1000000;
      else if (raw.toLowerCase().endsWith('k')) val *= 1000;
      const lineNum = getLineNumber(content, m.index || 0);
      metricClaims.push({ file: relPath, line: lineNum, label: m[0], value: val });
    }
  }

  if (metricClaims.length >= 2) {
    const values = metricClaims.map(c => c.value);
    const maxVal = Math.max(...values);
    const minVal = Math.min(...values);
    if (maxVal > minVal * 5 && minVal > 0) {
      fakeMetricsCount++;
      issues.push({
        type: 'fake_metrics',
        title: `Business Claims Inconsistency`,
        severity: 'high',
        confidence: 90,
        files: metricClaims.map(c => `${c.file}:L${c.line}`),
        impact: 'Client Trust ↓, Compliance Risk ↑',
        why: `Detected mismatch in your marketing claims: one file claims "${metricClaims.find(c => c.value === maxVal)?.label}" while another claims "${metricClaims.find(c => c.value === minVal)?.label}". Conflict makes metrics appear fake or generated.`,
        fix: `Review and align metric numbers across all pages to match verified KPIs.`,
        cursorPrompt: `Look at the conflicting claims: ${metricClaims.map(c => `${c.label} in ${c.file} at line ${c.line}`).join(', ')}. Harmonize the figures to use the correct KPI.`,
        scoreDeduction: 12
      });
    }
  }

  // 5. MODULE: Placeholder Images Detector
  const imagePatterns = [
    { regex: /(?:images\.unsplash\.com|unsplash\.com\/photo-|dummyimage\.com|via\.placeholder|placehold\.co)/gi, name: 'Unsplash/Placeholder Asset', conf: 95 },
    { regex: /\b(?:default-avatar|avatar-placeholder|avatar\.png|placeholder\.png)\b/gi, name: 'Generic Avatar Placeholder', conf: 85 },
    { regex: /\b(?:hero-final-final\.png|temp-image\.jpg|draft-banner\.png)\b/gi, name: 'Draft Filename Tag', conf: 90 }
  ];

  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    for (const pattern of imagePatterns) {
      let match;
      pattern.regex.lastIndex = 0;
      if ((match = pattern.regex.exec(content)) !== null) {
        placeholderImagesCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'placeholder_images',
          title: `Placeholder Images / Assets: "${pattern.name}"`,
          severity: 'medium',
          confidence: pattern.conf,
          files: [`${relPath}:L${lineNum}`],
          impact: 'Aesthetic Premiumness ↓, SEO Ranking ↓',
          why: `Found stock photo or mock asset URL "${match[0]}" inside ${path.basename(f)}. Standard stock images signal generated, low-premium builds.`,
          fix: `Generate custom assets matching your brand color palette using your asset generator or upload verified team photos.`,
          cursorPrompt: `Find asset reference "${match[0]}" in ${relPath} around line ${lineNum}. Replace it with a dedicated production asset link or clean vector asset.`,
          scoreDeduction: 6,
          detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
        });
        break;
      }
    }
  }

  // 6. MODULE: Broken Icons Detector
  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    const brokenIconRegex = /□|\b(?:missing\s+svg|broken\s+icon|icon-error)\b/gi;
    let match;
    brokenIconRegex.lastIndex = 0;
    if ((match = brokenIconRegex.exec(content)) !== null) {
      brokenIconsCount++;
      const lineNum = getLineNumber(content, match.index);
      issues.push({
        type: 'broken_icons',
        title: `Broken Icons / Empty Visual Boxes`,
        severity: 'high',
        confidence: 90,
        files: [`${relPath}:L${lineNum}`],
        impact: 'Visual Polishing ↓, UX Breaks ↑',
        why: `Detected empty unicode square '□' or missing SVG label inside ${path.basename(f)}. This indicates a broken rendering character or non-configured Lucide/FontAwesome wrapper.`,
        fix: `Configure correct unicode properties or import missing SVG elements.`,
        cursorPrompt: `Fix the broken icon character "${match[0]}" in ${relPath} around line ${lineNum}. Import the correct SVG component.`,
        scoreDeduction: 8,
        detectedCode: content.substring(Math.max(0, match.index - 40), Math.min(content.length, match.index + match[0].length + 40))
      });
    }
  }

  // 7. MODULE: Fake Dashboard Simulator
  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    const chartRegex = /data:\s*\[\s*\d+\s*,\s*\d+\s*,\s*\d+[\s\d,]*\]/gi;
    let match;
    chartRegex.lastIndex = 0;
    if ((match = chartRegex.exec(content)) !== null) {
      fakeDashboardsCount++;
      const lineNum = getLineNumber(content, match.index);
      issues.push({
        type: 'fake_dashboards',
        title: `Static Simulated Chart / Dashboard`,
        severity: 'high',
        confidence: 85,
        files: [`${relPath}:L${lineNum}`],
        impact: 'Product Trust ↓, Interactivity Blocked',
        why: `Dashboard charts in ${path.basename(f)} contain static, hardcoded data matrices. This renders static graphs that never fetch real database analytics.`,
        fix: `Connect a dynamic data provider, write state bindings, or set up mock API response routes.`,
        cursorPrompt: `Refactor the static hardcoded chart dataset "${match[0]}" in ${relPath} at line ${lineNum} to load dynamic values from a fetch promise or component state.`,
        scoreDeduction: 12,
        detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
      });
    }
  }

  // 8. MODULE: Generated FAQ Detector
  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    const faqRegex = /(?:how\s+secure\s+are\s+we\??\s*very\s+secure|is\s+there\s+a\s+free\s+trial\??\s*yes)/gi;
    let match;
    faqRegex.lastIndex = 0;
    if ((match = faqRegex.exec(content)) !== null) {
      generatedFAQsCount++;
      const lineNum = getLineNumber(content, match.index);
      issues.push({
        type: 'generated_faqs',
        title: `Generic Templated FAQ Section`,
        severity: 'medium',
        confidence: 80,
        files: [`${relPath}:L${lineNum}`],
        impact: 'Brand Value proposition ↓, SEO Indexing ↓',
        why: `Found boilerplate generated FAQ text "${match[0]}" inside ${path.basename(f)}. Generic Q&A sections are uninformative and look generated.`,
        fix: `Replace boilerplate FAQs with specific guidelines concerning billing models, technology layers, or deployment rules.`,
        cursorPrompt: `Rewrite the FAQ question/answer block "${match[0]}" in ${relPath} near line ${lineNum} to address actual product and billing specifics.`,
        scoreDeduction: 5,
        detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
      });
    }
  }

  // 9. MODULE: AI Content Fingerprint Detector
  const fingerprintPatterns = [
    /\bin\s+today's\s+digital\s+world\b/gi,
    /\bdiscover\s+powerful\b/gi,
    /\bseamless\s+experience\b/gi,
    /\btransform\s+your\s+business\b/gi,
    /\bin\s+conclusion,\s+it's\s+important\b/gi
  ];

  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    for (const pat of fingerprintPatterns) {
      let match;
      pat.lastIndex = 0;
      if ((match = pat.exec(content)) !== null) {
        aiContentFingerprintsCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'ai_fingerprints',
          title: `AI Filler Cliche / Content Fingerprint`,
          severity: 'low',
          confidence: 75,
          files: [`${relPath}:L${lineNum}`],
          impact: 'Brand Voice Hygiene ↓, Copy Premiumness ↓',
          why: `Found AI writing fingerprint phrase "${match[0]}" inside ${path.basename(f)}. Robotic expressions lower the authenticity of your marketing pitch.`,
          fix: `Rewrite the copy using a more human, direct tone focusing on specific value outcomes instead of filler adjectives.`,
          cursorPrompt: `Locate the AI-fingerprint phrase "${match[0]}" in ${relPath} around line ${lineNum}. Rewrite the surrounding text to sound natural, human, and outcome-focused.`,
          scoreDeduction: 3,
          detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
        });
        break;
      }
    }
  }

  // 10. MODULE: Fake Contact Details
  const contactPatterns = [
    /\b123\s+Main\s+St\b/gi,
    /\bCity,\s+State,\s+Zip\b/gi,
    /\bcontact@example\.com\b/gi,
    /\b\+1234567890\b/gi
  ];

  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    for (const pat of contactPatterns) {
      let match;
      pat.lastIndex = 0;
      if ((match = pat.exec(content)) !== null) {
        fakeContactsCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'fake_contacts',
          title: `Fake Contact Details / Address Placeholder`,
          severity: 'high',
          confidence: 90,
          files: [`${relPath}:L${lineNum}`],
          impact: 'Business Legitimacy ↓, Lead Capture Failure',
          why: `Contact details include placeholder values like "${match[0]}" in ${path.basename(f)}. Unconfigured support mailboxes lead to lost customer messages.`,
          fix: `Configure your verified contact address, customer support mailbox, and actual billing phone line.`,
          cursorPrompt: `Find placeholder contact detail "${match[0]}" in ${relPath} around line ${lineNum}. Replace it with verified business support contact details.`,
          scoreDeduction: 10,
          detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
        });
        break;
      }
    }
  }

  // 11. MODULE: SEO Boilerplate Detector
  for (const f of allFilePaths) {
    if (f.endsWith('.html') || f.endsWith('.tsx') || f.endsWith('.jsx')) {
      const content = fileContents[f]!;
      const relPath = relativePaths[f]!;

      const seoBoilerplateRegex = /content=["'](?:best\s+product\s+ever|meta\s+description\s+goes\s+here|insert\s+description\s+here|todo\s+description|placeholder\s+description)["']/gi;
      let match;
      seoBoilerplateRegex.lastIndex = 0;
      if ((match = seoBoilerplateRegex.exec(content)) !== null) {
        seoBoilerplateCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'seo_boilerplate',
          title: `SEO Metadata Boilerplate content`,
          severity: 'medium',
          confidence: 95,
          files: [`${relPath}:L${lineNum}`],
          impact: 'SEO Crawling Indexing ↓, Search Engine Visibility ↓',
          why: `Found default placeholder meta tags: "${match[0]}" in ${path.basename(f)}. Missing unique descriptions impacts Google snippet crawls.`,
          fix: `Compose a descriptive search snippet explaining your platform's features.`,
          cursorPrompt: `Rewrite default meta tag description content "${match[0]}" in ${relPath} around line ${lineNum} with a clean search engine snippet.`,
          scoreDeduction: 8,
          detectedCode: content.substring(Math.max(0, match.index - 40), Math.min(content.length, match.index + match[0].length + 40))
        });
      }
    }
  }

  // 12. MODULE: Hidden AI Artifacts
  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    const commentRegex = /\b(?:TODO\s+GPT|generated\s+by\s+claude|created\s+by\s+cursor|ai-generated)\b/gi;
    let match;
    commentRegex.lastIndex = 0;
    if ((match = commentRegex.exec(content)) !== null) {
      hiddenArtifactsCount++;
      const lineNum = getLineNumber(content, match.index);
      issues.push({
        type: 'hidden_artifacts',
        title: `Hidden AI Comment / Development Artifact`,
        severity: 'medium',
        confidence: 95,
        files: [`${relPath}:L${lineNum}`],
        impact: 'Repository Hygiene ↓, IP Audits Flagged',
        why: `Developer files contain comments or identifiers like "${match[0]}" in ${path.basename(f)}. This signals vibe coding generation directly in source repositories.`,
        fix: `Prune AI comments from source modules before push/deploy.`,
        cursorPrompt: `Find and delete the AI developer comment "${match[0]}" in ${relPath} around line ${lineNum}.`,
        scoreDeduction: 6,
        detectedCode: content.substring(Math.max(0, match.index - 45), Math.min(content.length, match.index + match[0].length + 45))
      });
    }
  }

  const totalDeductions = issues.reduce((sum, i) => sum + i.scoreDeduction, 0);
  const overallScore = Math.max(10, 100 - totalDeductions);
  const trustLoss = Math.min(50, Math.round(totalDeductions * 0.7));
  const riskLevel = overallScore < 60 ? 'high' : overallScore < 85 ? 'medium' : 'low';

  return {
    overallScore,
    riskLevel,
    trustLoss,
    counts: {
      placeholderText: placeholderTextCount,
      dummyUserData: dummyUserDataCount,
      fakeTestimonials: fakeTestimonialsCount,
      fakeMetrics: fakeMetricsCount,
      placeholderImages: placeholderImagesCount,
      brokenIcons: brokenIconsCount,
      fakeDashboards: fakeDashboardsCount,
      generatedFAQs: generatedFAQsCount,
      aiContentFingerprints: aiContentFingerprintsCount,
      fakeContacts: fakeContactsCount,
      seoBoilerplate: seoBoilerplateCount,
      hiddenArtifacts: hiddenArtifactsCount
    },
    issues
  };
}

export async function enrichHallucinationWithAI(issue: HallucinationIssue, apiKey: string): Promise<HallucinationIssue> {
  if (!apiKey) return issue;

  try {
    const userPrompt = `You are an expert Production Readiness Assessor and Brand Architect. We detected an AI Hallucination/Placeholder issue in our codebase static scan.
Issue details:
Title: ${issue.title}
Type: ${issue.type}
Severity: ${issue.severity}
Files: ${JSON.stringify(issue.files)}
Matched text: ${issue.why}
Current suggested fix: ${issue.fix}

Please generate an enriched JSON object containing:
- "why": Technical detail explaining why shipping this placeholder is dangerous for conversions, trust, or metrics.
- "fix": Architectural remedy to overwrite it with clean content.
- "cursorPrompt": A copyable, framework-specific Cursor Composer Prompt that guides Cursor's AI chat window to rewrite the exact section of the file, replacing the placeholder with premium, production-grade copies.

You MUST respond with a valid JSON object ONLY. No wrapper text, no extra markdown markup.
JSON structure:
{
  "why": "...",
  "fix": "...",
  "cursorPrompt": "..."
}`;

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'You are a brand architect. You output structured JSON recommendations.' },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 1200,
        temperature: 0.25,
      }),
    });

    if (!res.ok) return issue;

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (content) {
      const parsed = JSON.parse(content);
      return {
        ...issue,
        why: parsed.why || issue.why,
        fix: parsed.fix || issue.fix,
        cursorPrompt: parsed.cursorPrompt || issue.cursorPrompt
      };
    }
  } catch (e) {
    console.error('Error enriching hallucination with Groq:', e);
  }

  return issue;
}

// Clean HTML to text to optimize token usage for Groq API
export function cleanHtmlToText(html: string): string {
  if (!html) return '';
  // Strip script tags
  let text = html.replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
  // Strip style tags
  text = text.replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');
  // Replace tags leaving only images and meta tag markers
  text = text.replace(/<[^>]*>/g, (tag) => {
    const lower = tag.toLowerCase();
    if (lower.startsWith('<img') || lower.startsWith('<meta')) {
      return ` ${tag} `; // Keep image references and meta tags
    }
    return ' ';
  });
  // Clean multiple whitespace spacing
  return text.replace(/\s+/g, ' ').trim();
}

// Perform AI-powered scan on crawled webpage content using Groq completions
export async function analyzeUrlContentWithGroq(
  websiteUrl: string,
  htmlContent: string,
  apiKey: string
): Promise<HallucinationIssue[]> {
  if (!apiKey) return [];

  const cleanedText = cleanHtmlToText(htmlContent).substring(0, 8000);

  try {
    const userPrompt = `You are an expert Website Hallucination Auditor. We scraped a live website and extracted the readable text, meta tags, and image elements.
Target Webpage URL: ${websiteUrl}

Scraped Content:
${cleanedText}

Analyze this scraped content and identify any AI Hallucinations or Placeholder elements that were accidentally published to production.
Check for:
- Placeholder text like "lorem ipsum", "coming soon", "under construction", "dummy text", etc.
- Mock/test data like "John Doe", "Jane Smith", "test@test.com", fake phone numbers.
- Fake testimonials with generic reviews or stock names.
- Inconsistent claims or suspiciously unrealistic statistics.
- Default placeholder images or unsplash stock images.
- Boilerplate FAQs or generic AI content cliches ("In today's digital world...").
- Fake contact details (e.g. "123 Main St", "contact@example.com").

Respond with a JSON object containing an "issues" list of detected hallucinations.
Each issue in the list must match this exact TypeScript interface:
interface HallucinationIssue {
  type: 'placeholder_text' | 'dummy_user_data' | 'fake_testimonials' | 'fake_metrics' | 'placeholder_images' | 'broken_icons' | 'fake_dashboards' | 'generated_faqs' | 'ai_fingerprints' | 'fake_contacts' | 'seo_boilerplate';
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  confidence: number; // 0-100
  files: string[]; // Set this to ["${websiteUrl}"]
  impact: string; // e.g. "Brand Integrity ↓"
  why: string; // Detailed technical explanation of what you found and why it's a hallucination
  fix: string; // Actionable fix
  cursorPrompt: string; // Copyable prompt to refactor the file/content
  scoreDeduction: number; // 3 to 15 based on severity
}

You MUST respond with a valid JSON object ONLY. Do not write any markdown code block wrap, introduction, or text outside the JSON.
JSON Structure:
{
  "issues": [
    ...
  ]
}`;

    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        response_format: { type: 'json_object' },
        messages: [
          { role: 'system', content: 'You are a web auditor. You output valid JSON list of issues.' },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 1500,
        temperature: 0.2,
      }),
    });

    if (!res.ok) {
      console.error('Groq URL analysis failed with status:', res.status);
      return [];
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (content) {
      const parsed = JSON.parse(content);
      if (Array.isArray(parsed.issues)) {
        return parsed.issues;
      }
    }
  } catch (e) {
    console.error('Error in analyzeUrlContentWithGroq:', e);
  }

  return [];
}

// Live URL crawl-friendly regex scanner using the same rules on HTML strings
export async function runHallucinationScannerForUrl(
  websiteUrl: string,
  pages: { url: string; html: string }[]
): Promise<HallucinationReport> {
  const issues: HallucinationIssue[] = [];

  // Counters
  let placeholderTextCount = 0;
  let dummyUserDataCount = 0;
  let fakeTestimonialsCount = 0;
  let fakeMetricsCount = 0;
  let placeholderImagesCount = 0;
  let brokenIconsCount = 0;
  let fakeDashboardsCount = 0;
  let generatedFAQsCount = 0;
  let aiContentFingerprintsCount = 0;
  let fakeContactsCount = 0;
  let seoBoilerplateCount = 0;
  let hiddenArtifactsCount = 0;

  // 1. MODULE: Placeholder Text Detector
  const placeholderPatterns = [
    { regex: /lorem\s+ipsum/gi, name: 'Lorem Ipsum', conf: 100 },
    { regex: /dolor\s+sit\s+amet/gi, name: 'Dolor Sit Amet', conf: 100 },
    { regex: /\bcoming\s+soon\b/gi, name: 'Coming Soon', conf: 75 },
    { regex: /\bunder\s+construction\b/gi, name: 'Under Construction', conf: 85 },
    { regex: /\b(?:insert\s+here|replace\s+(?:me|this)|dummy\s+text)\b/gi, name: 'Replace Me / Placeholder', conf: 90 },
    { regex: /\bwrite\s+something\b/gi, name: 'Write Something', conf: 65 }
  ];

  for (const page of pages) {
    const content = page.html;
    const pageUrl = page.url;

    for (const pattern of placeholderPatterns) {
      let match;
      pattern.regex.lastIndex = 0;
      if ((match = pattern.regex.exec(content)) !== null) {
        placeholderTextCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'placeholder_text',
          title: `Placeholder Text Detected: "${pattern.name}"`,
          severity: pattern.conf > 80 ? 'high' : 'medium',
          confidence: pattern.conf,
          files: [`${pageUrl}:L${lineNum}`],
          impact: 'Brand Integrity ↓, Customer Trust ↓',
          why: `Found placeholder text "${match[0]}" inside target webpage. Shipped placeholders signal an unfinished or draft website to your users.`,
          fix: `Replace the placeholder with actual product copy or descriptive labels tailored to your website's service.`,
          cursorPrompt: `Find the placeholder text "${match[0]}" around line ${lineNum} in this page. Replace it with professional production-ready copywriting matching the context and brand theme.`,
          scoreDeduction: pattern.conf > 80 ? 12 : 6,
          detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
        });
        break; // One per pattern per page
      }
    }
  }

  // 2. MODULE: Dummy User Data Detector
  const userDataPatterns = [
    { regex: /\bjohn\s+doe\b/gi, name: 'John Doe', conf: 95 },
    { regex: /\bjane\s+smith\b/gi, name: 'Jane Smith', conf: 95 },
    { regex: /\bdemo\s+user\b/gi, name: 'Demo User', conf: 85 },
    { regex: /\b(?:test@test\.com|user@example\.com|admin@example\.com|email@email\.com|admin@test)\b/gi, name: 'Fake Email Address', conf: 95 },
    { regex: /\b(?:1234567890|\+?1-234-567-8901)\b/g, name: 'Fake Phone Number', conf: 75 }
  ];

  for (const page of pages) {
    const content = page.html;
    const pageUrl = page.url;

    for (const pattern of userDataPatterns) {
      let match;
      pattern.regex.lastIndex = 0;
      if ((match = pattern.regex.exec(content)) !== null) {
        dummyUserDataCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'dummy_user_data',
          title: `Dummy User Data: "${pattern.name}"`,
          severity: 'high',
          confidence: pattern.conf,
          files: [`${pageUrl}:L${lineNum}`],
          impact: 'Trust Rating ↓, Professionalism ↓',
          why: `Found dummy record "${match[0]}" inside webpage. Exposing default user profiles or test emails makes your dashboard or CRM look empty and generated.`,
          fix: `Replace the demo records with realistic client information or seed actual database records.`,
          cursorPrompt: `Find dummy mock user data "${match[0]}" around line ${lineNum} in this page. Replace it with structured, realistic production mock data.`,
          scoreDeduction: 10,
          detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
        });
        break;
      }
    }
  }

  // 3. MODULE: Fake Testimonials Detector
  const testimonialPatterns = [
    { regex: /great\s+product.*lorem/gi, name: 'Lorem Testimonial', conf: 95 },
    { regex: /"this\s+(?:product|service|app)\s+is\s+(?:amazing|great|wonderful)"?\s*[-—]\s*(?:john|jane|sarah|michael|cto|ceo)/gi, name: 'Template Praise Testimonial', conf: 85 }
  ];

  for (const page of pages) {
    const content = page.html;
    const pageUrl = page.url;

    for (const pattern of testimonialPatterns) {
      let match;
      pattern.regex.lastIndex = 0;
      if ((match = pattern.regex.exec(content)) !== null) {
        fakeTestimonialsCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'fake_testimonials',
          title: `Suspicious Fake Testimonial`,
          severity: 'medium',
          confidence: pattern.conf,
          files: [`${pageUrl}:L${lineNum}`],
          impact: 'Authenticity Rating ↓, Trust Factor ↓',
          why: `Testimonials section contains generic template praise ("${match[0]}") without measurable outcomes or authentic client details.`,
          fix: `Replace the placeholder quote with verified customer case studies, actual results, or integrate a testimonial widget (e.g. Senja, Testimonial.to).`,
          cursorPrompt: `Replace the templated testimonial "${match[0]}" near line ${lineNum} with realistic reviews containing specific outcomes and job titles.`,
          scoreDeduction: 7,
          detectedCode: content.substring(Math.max(0, match.index - 60), Math.min(content.length, match.index + match[0].length + 60))
        });
        break;
      }
    }
  }

  // 4. MODULE: Fake Metrics / Claim Inconsistencies
  const metricClaims: { file: string; line: number; label: string; value: number }[] = [];
  for (const page of pages) {
    const content = page.html;
    const pageUrl = page.url;
    const matches = content.matchAll(/(\d+[,.]?\d*[kM]?)\+?\s+(?:users|customers|clients|downloads)/gi);
    for (const m of matches) {
      const raw = m[1] || '';
      let val = parseFloat(raw.replace(/,/g, ''));
      if (raw.toLowerCase().endsWith('m')) val *= 1000000;
      else if (raw.toLowerCase().endsWith('k')) val *= 1000;
      const lineNum = getLineNumber(content, m.index || 0);
      metricClaims.push({ file: pageUrl, line: lineNum, label: m[0], value: val });
    }
  }

  if (metricClaims.length >= 2) {
    const values = metricClaims.map(c => c.value);
    const maxVal = Math.max(...values);
    const minVal = Math.min(...values);
    if (maxVal > minVal * 5 && minVal > 0) {
      fakeMetricsCount++;
      issues.push({
        type: 'fake_metrics',
        title: `Business Claims Inconsistency`,
        severity: 'high',
        confidence: 90,
        files: metricClaims.map(c => `${c.file}:L${c.line}`),
        impact: 'Client Trust ↓, Compliance Risk ↑',
        why: `Detected mismatch in your marketing claims: one page claims "${metricClaims.find(c => c.value === maxVal)?.label}" while another claims "${metricClaims.find(c => c.value === minVal)?.label}". Conflict makes metrics appear fake or generated.`,
        fix: `Review and align metric numbers across all pages to match verified KPIs.`,
        cursorPrompt: `Look at the conflicting claims: ${metricClaims.map(c => `${c.label} in ${c.file} at line ${c.line}`).join(', ')}. Harmonize the figures to use the correct KPI.`,
        scoreDeduction: 12
      });
    }
  }

  // 5. MODULE: Placeholder Images Detector
  const imagePatterns = [
    { regex: /(?:images\.unsplash\.com|unsplash\.com\/photo-|dummyimage\.com|via\.placeholder|placehold\.co)/gi, name: 'Unsplash/Placeholder Asset', conf: 95 },
    { regex: /\b(?:default-avatar|avatar-placeholder|avatar\.png|placeholder\.png)\b/gi, name: 'Generic Avatar Placeholder', conf: 85 }
  ];

  for (const page of pages) {
    const content = page.html;
    const pageUrl = page.url;

    for (const pattern of imagePatterns) {
      let match;
      pattern.regex.lastIndex = 0;
      if ((match = pattern.regex.exec(content)) !== null) {
        placeholderImagesCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'placeholder_images',
          title: `Placeholder Images / Assets: "${pattern.name}"`,
          severity: 'medium',
          confidence: pattern.conf,
          files: [`${pageUrl}:L${lineNum}`],
          impact: 'Aesthetic Premiumness ↓, SEO Ranking ↓',
          why: `Found stock photo or mock asset URL "${match[0]}" inside page content. Standard stock images signal generated, low-premium builds.`,
          fix: `Generate custom assets matching your brand color palette using your asset generator or upload verified team photos.`,
          cursorPrompt: `Find asset reference "${match[0]}" around line ${lineNum} in this page. Replace it with a dedicated production asset link or clean vector asset.`,
          scoreDeduction: 6,
          detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
        });
        break;
      }
    }
  }

  // 6. MODULE: Broken Icons Detector
  for (const page of pages) {
    const content = page.html;
    const pageUrl = page.url;

    const brokenIconRegex = /□|\b(?:missing\s+svg|broken\s+icon|icon-error)\b/gi;
    let match;
    brokenIconRegex.lastIndex = 0;
    if ((match = brokenIconRegex.exec(content)) !== null) {
      brokenIconsCount++;
      const lineNum = getLineNumber(content, match.index);
      issues.push({
        type: 'broken_icons',
        title: `Broken Icons / Empty Visual Boxes`,
        severity: 'high',
        confidence: 90,
        files: [`${pageUrl}:L${lineNum}`],
        impact: 'Visual Polishing ↓, UX Breaks ↑',
        why: `Detected empty unicode square '□' or missing SVG label inside webpage. This indicates a broken rendering character or non-configured Lucide/FontAwesome wrapper.`,
        fix: `Configure correct unicode properties or import missing SVG elements.`,
        cursorPrompt: `Fix the broken icon character "${match[0]}" around line ${lineNum} in this page. Import the correct SVG component.`,
        scoreDeduction: 8,
        detectedCode: content.substring(Math.max(0, match.index - 40), Math.min(content.length, match.index + match[0].length + 40))
      });
    }
  }

  // 7. MODULE: Fake Dashboard Simulator
  for (const page of pages) {
    const content = page.html;
    const pageUrl = page.url;

    const chartRegex = /data:\s*\[\s*\d+\s*,\s*\d+\s*,\s*\d+[\s\d,]*\]/gi;
    let match;
    chartRegex.lastIndex = 0;
    if ((match = chartRegex.exec(content)) !== null) {
      fakeDashboardsCount++;
      const lineNum = getLineNumber(content, match.index);
      issues.push({
        type: 'fake_dashboards',
        title: `Static Simulated Chart / Dashboard`,
        severity: 'high',
        confidence: 85,
        files: [`${pageUrl}:L${lineNum}`],
        impact: 'Product Trust ↓, Interactivity Blocked',
        why: `Dashboard charts contain static, hardcoded data matrices. This renders static graphs that never fetch real database analytics.`,
        fix: `Connect a dynamic data provider, write state bindings, or set up mock API response routes.`,
        cursorPrompt: `Refactor the static hardcoded chart dataset "${match[0]}" in this page at line ${lineNum} to load dynamic values from a fetch promise or component state.`,
        scoreDeduction: 12,
        detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
      });
    }
  }

  // 8. MODULE: Generated FAQ Detector
  for (const page of pages) {
    const content = page.html;
    const pageUrl = page.url;

    const faqRegex = /(?:how\s+secure\s+are\s+we\??\s*very\s+secure|is\s+there\s+a\s+free\s+trial\??\s*yes)/gi;
    let match;
    faqRegex.lastIndex = 0;
    if ((match = faqRegex.exec(content)) !== null) {
      generatedFAQsCount++;
      const lineNum = getLineNumber(content, match.index);
      issues.push({
        type: 'generated_faqs',
        title: `Generic Templated FAQ Section`,
        severity: 'medium',
        confidence: 80,
        files: [`${pageUrl}:L${lineNum}`],
        impact: 'Brand Value proposition ↓, SEO Indexing ↓',
        why: `Found boilerplate generated FAQ text "${match[0]}" inside webpage. Generic Q&A sections are uninformative and look generated.`,
        fix: `Replace boilerplate FAQs with specific guidelines concerning billing models, technology layers, or deployment rules.`,
        cursorPrompt: `Rewrite the FAQ question/answer block "${match[0]}" in this page near line ${lineNum} to address actual product and billing specifics.`,
        scoreDeduction: 5,
        detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
      });
    }
  }

  // 9. MODULE: AI Content Fingerprint Detector
  const fingerprintPatterns = [
    /\bin\s+today's\s+digital\s+world\b/gi,
    /\bdiscover\s+powerful\b/gi,
    /\bseamless\s+experience\b/gi,
    /\btransform\s+your\s+business\b/gi,
    /\bin\s+conclusion,\s+it's\s+important\b/gi
  ];

  for (const page of pages) {
    const content = page.html;
    const pageUrl = page.url;

    for (const pat of fingerprintPatterns) {
      let match;
      pat.lastIndex = 0;
      if ((match = pat.exec(content)) !== null) {
        aiContentFingerprintsCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'ai_fingerprints',
          title: `AI Filler Cliche / Content Fingerprint`,
          severity: 'low',
          confidence: 75,
          files: [`${pageUrl}:L${lineNum}`],
          impact: 'Brand Voice Hygiene ↓, Copy Premiumness ↓',
          why: `Found AI writing fingerprint phrase "${match[0]}" inside webpage. Robotic expressions lower the authenticity of your marketing pitch.`,
          fix: `Rewrite the copy using a more human, direct tone focusing on specific value outcomes instead of filler adjectives.`,
          cursorPrompt: `Locate the AI-fingerprint phrase "${match[0]}" around line ${lineNum} in this page. Rewrite the surrounding text to sound natural, human, and outcome-focused.`,
          scoreDeduction: 3,
          detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
        });
        break;
      }
    }
  }

  // 10. MODULE: Fake Contact Details
  const contactPatterns = [
    /\b123\s+Main\s+St\b/gi,
    /\bCity,\s+State,\s+Zip\b/gi,
    /\bcontact@example\.com\b/gi,
    /\b\+1234567890\b/gi
  ];

  for (const page of pages) {
    const content = page.html;
    const pageUrl = page.url;

    for (const pat of contactPatterns) {
      let match;
      pat.lastIndex = 0;
      if ((match = pat.exec(content)) !== null) {
        fakeContactsCount++;
        const lineNum = getLineNumber(content, match.index);
        issues.push({
          type: 'fake_contacts',
          title: `Fake Contact Details / Address Placeholder`,
          severity: 'high',
          confidence: 90,
          files: [`${pageUrl}:L${lineNum}`],
          impact: 'Business Legitimacy ↓, Lead Capture Failure',
          why: `Contact details include placeholder values like "${match[0]}" in webpage. Unconfigured support mailboxes lead to lost customer messages.`,
          fix: `Configure your verified contact address, customer support mailbox, and actual billing phone line.`,
          cursorPrompt: `Find placeholder contact detail "${match[0]}" around line ${lineNum} in this page. Replace it with verified business support contact details.`,
          scoreDeduction: 10,
          detectedCode: content.substring(Math.max(0, match.index - 50), Math.min(content.length, match.index + match[0].length + 50))
        });
        break;
      }
    }
  }

  // 11. MODULE: SEO Boilerplate Detector
  for (const page of pages) {
    const content = page.html;
    const pageUrl = page.url;

    const seoBoilerplateRegex = /content=["'](?:best\s+product\s+ever|meta\s+description\s+goes\s+here|insert\s+description\s+here|todo\s+description|placeholder\s+description)["']/gi;
    let match;
    seoBoilerplateRegex.lastIndex = 0;
    if ((match = seoBoilerplateRegex.exec(content)) !== null) {
      seoBoilerplateCount++;
      const lineNum = getLineNumber(content, match.index);
      issues.push({
        type: 'seo_boilerplate',
        title: `SEO Metadata Boilerplate content`,
        severity: 'medium',
        confidence: 95,
        files: [`${pageUrl}:L${lineNum}`],
        impact: 'SEO Crawling Indexing ↓, Search Engine Visibility ↓',
        why: `Found default placeholder meta tags: "${match[0]}" inside webpage header. Missing unique descriptions impacts Google snippet crawls.`,
        fix: `Compose a descriptive search snippet explaining your platform's features.`,
        cursorPrompt: `Rewrite default meta tag description content "${match[0]}" in this page around line ${lineNum} with a clean search engine snippet.`,
        scoreDeduction: 8,
        detectedCode: content.substring(Math.max(0, match.index - 40), Math.min(content.length, match.index + match[0].length + 40))
      });
    }
  }

  const totalDeductions = issues.reduce((sum, i) => sum + i.scoreDeduction, 0);
  const overallScore = Math.max(10, 100 - totalDeductions);
  const trustLoss = Math.min(50, Math.round(totalDeductions * 0.7));
  const riskLevel = overallScore < 60 ? 'high' : overallScore < 85 ? 'medium' : 'low';

  return {
    overallScore,
    riskLevel,
    trustLoss,
    counts: {
      placeholderText: placeholderTextCount,
      dummyUserData: dummyUserDataCount,
      fakeTestimonials: fakeTestimonialsCount,
      fakeMetrics: fakeMetricsCount,
      placeholderImages: placeholderImagesCount,
      brokenIcons: brokenIconsCount,
      fakeDashboards: fakeDashboardsCount,
      generatedFAQs: generatedFAQsCount,
      aiContentFingerprints: aiContentFingerprintsCount,
      fakeContacts: fakeContactsCount,
      seoBoilerplate: seoBoilerplateCount,
      hiddenArtifacts: hiddenArtifactsCount
    },
    issues
  };
}


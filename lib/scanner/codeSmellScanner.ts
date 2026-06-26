import fs from 'fs';
import path from 'path';

export interface CodeSmellIssue {
  type: string;
  title: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  files: string[];
  impact: string;
  why: string;
  fix: string;
  cursorPrompt: string;
  scoreDeduction: number;
}

export interface CodeSmellReport {
  overallScore: number;
  deductions: {
    maintainability: number;
    performance: number;
  };
  counts: {
    duplicatedComponents: number;
    deadFiles: number;
    hugePages: number;
    unusedPackages: number;
    apiWaterfalls: number;
    reactAntiPatterns: number;
    repeatedFunctions: number;
  };
  issues: CodeSmellIssue[];
}

// Helper to find the line number of a character index inside file content
function getLineNumber(content: string, index: number): number {
  return content.substring(0, index).split('\n').length;
}

// Helper to recursively find files in a directory
function globFiles(dir: string, extensions: string[] = ['.js', '.jsx', '.ts', '.tsx']): string[] {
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

// Simplified similarity index (LCS-style line overlap)
function calculateStringSimilarity(str1: string, str2: string): number {
  const clean = (s: string) => s.replace(/\s+/g, '').toLowerCase();
  const s1 = clean(str1);
  const s2 = clean(str2);
  if (!s1 || !s2) return 0;
  if (s1 === s2) return 1.0;

  // Simple token matching
  const len1 = s1.length;
  const len2 = s2.length;
  let matches = 0;
  const minLen = Math.min(len1, len2);
  
  // Quick window overlap
  const step = Math.max(1, Math.floor(minLen / 10));
  for (let i = 0; i < minLen; i += step) {
    if (s1[i] === s2[i]) {
      matches++;
    }
  }
  
  return matches / (minLen / step);
}

export async function runCodeSmellScanner(baseDir: string): Promise<CodeSmellReport> {
  const issues: CodeSmellIssue[] = [];
  const files = globFiles(baseDir);

  // Stats Counters
  let duplicatedComponentsCount = 0;
  let deadFilesCount = 0;
  let hugePagesCount = 0;
  let unusedPackagesCount = 0;
  let apiWaterfallsCount = 0;
  let reactAntiPatternsCount = 0;
  let repeatedFunctionsCount = 0;

  // Read all file contents into memory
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

  // 1. DETECTOR: Huge Files & Cyclomatic Complexity
  for (const f of allFilePaths) {
    const content = fileContents[f];
    const relPath = relativePaths[f];
    const lines = content.split('\n');
    const lineCount = lines.length;

    if (lineCount > 500) {
      hugePagesCount++;
      // Count control flows for complexity
      const matches = content.match(/\b(if|else\s+if|switch|for|while|catch)\b/g) || [];
      const complexity = matches.length + 1;
      
      const isCritical = lineCount > 1000;
      issues.push({
        type: 'huge_file',
        title: `${isCritical ? 'Critical' : 'Large'} Monolithic File: ${path.basename(f)}`,
        severity: isCritical ? 'critical' : 'high',
        files: [`${relPath}:L1`],
        impact: 'Maintainability ↓, Cognitive Load ↑',
        why: `File exceeds standard size guidelines with ${lineCount} lines and an estimated cyclomatic complexity of ${complexity}. Monolithic files are difficult to review, test, and debug.`,
        fix: `Split the file into smaller, modular helper modules or UI components (e.g. extraction into Header, Layout, and Sidebar components).`,
        cursorPrompt: `You are a senior React developer. Refactor the file ${relPath}. Extract logical child components and sub-render functions into separate, isolated files under components/ directory, preserving state flows and props interfaces without changing user layout.`,
        scoreDeduction: isCritical ? 15 : 8,
      });
    }
  }

  // 2. DETECTOR: Unused Packages
  const pkgPath = path.join(baseDir, 'package.json');
  const usedDeps = new Set<string>();
  if (fs.existsSync(pkgPath)) {
    try {
      const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf-8'));
      const deps = Object.keys(pkg.dependencies || {});
      
      for (const f of allFilePaths) {
        const content = fileContents[f];
        for (const dep of deps) {
          // Match standard imports like import ... from 'dep' or require('dep') or import('dep')
          const regex = new RegExp(`['"]${dep}(?:/.*)?['"]`, 'g');
          if (regex.test(content)) {
            usedDeps.add(dep);
          }
        }
      }

      const unused = deps.filter(d => !usedDeps.has(d) && d !== 'next' && d !== 'react' && d !== 'react-dom');
      if (unused.length > 0) {
        unusedPackagesCount += unused.length;

        // Find line numbers of unused packages in package.json
        const pkgContent = fs.readFileSync(pkgPath, 'utf-8');
        const pkgLines = pkgContent.split('\n');
        const affectedFiles = unused.map(dep => {
          const lineIdx = pkgLines.findIndex(l => l.includes(`"${dep}"`));
          const lineNum = lineIdx !== -1 ? lineIdx + 1 : 1;
          return `package.json:L${lineNum}`;
        });

        issues.push({
          type: 'unused_packages',
          title: `Unused package.json Dependencies (${unused.length} found)`,
          severity: 'medium',
          files: affectedFiles,
          impact: 'Bundle Size ↑, Security Exposure ↑',
          why: `Dependencies [${unused.join(', ')}] are declared in package.json but never imported in any source files. This inflates build sizing and exposes the codebase to supply-chain package security vulnerabilities.`,
          fix: `Run "npm uninstall ${unused.join(' ')}" to prune unused packages from node_modules and update package.json.`,
          cursorPrompt: `Open package.json. Remove the dependencies: ${unused.join(', ')} from the dependencies section. Verify that package-lock.json will compile successfully.`,
          scoreDeduction: Math.min(15, unused.length * 2),
        });
      }
    } catch (e) {
      console.error('Error scanning package.json:', e);
    }
  }

  // 3. DETECTOR: Duplicate Components
  // Compare JSX/TSX files
  const componentFiles = allFilePaths.filter(f => f.endsWith('.jsx') || f.endsWith('.tsx'));
  const checkedPairs = new Set<string>();

  for (let i = 0; i < componentFiles.length; i++) {
    for (let j = i + 1; j < componentFiles.length; j++) {
      const f1 = componentFiles[i]!;
      const f2 = componentFiles[j]!;
      const key = [f1, f2].sort().join('|');
      if (checkedPairs.has(key)) continue;
      checkedPairs.add(key);

      const c1 = fileContents[f1]!;
      const c2 = fileContents[f2]!;

      // Skip small helper components
      if (c1.length < 500 || c2.length < 500) continue;

      const sim = calculateStringSimilarity(c1, c2);
      if (sim > 0.85) {
        duplicatedComponentsCount++;
        issues.push({
          type: 'duplicate_component',
          title: `Duplicate UI Components Found (${Math.round(sim * 100)}% Similarity)`,
          severity: 'high',
          files: [`${relativePaths[f1]!}:L1`, `${relativePaths[f2]!}:L1`],
          impact: 'Maintainability ↓, Technical Debt ↑',
          why: `Components "${path.basename(f1)}" and "${path.basename(f2)}" share duplicate structures and rendering trees. Vibe coding often creates duplicated button, inputs, or cards instead of reusing existing components.`,
          fix: `Consolidate common rendering patterns and UI slots into a single reusable component located in the shared directory (e.g. Button or Card), passing dynamic properties via props.`,
          cursorPrompt: `Compare ${relativePaths[f1]} and ${relativePaths[f2]} which are ${Math.round(sim * 100)}% structurally identical. Extract their shared JSX markup and CSS styling rules into a new reusable component, and update both files to import the new component.`,
          scoreDeduction: 10,
        });
        break; // Only flag once per component to avoid log spam
      }
    }
  }

  // 4. DETECTOR: Repeated Functions
  // Match function bodies and check signatures
  const functionRegex = /(?:export\s+)?(?:const|let)\s+([a-zA-Z0-9_$]+)\s*=\s*(?:\([^)]*\)|[a-zA-Z0-9_$]+)\s*=>\s*\{([\s\S]*?)\}/g;
  const functionBodies: { name: string; file: string; body: string; index: number }[] = [];

  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    let match;
    // Reset regex index
    functionRegex.lastIndex = 0;
    while ((match = functionRegex.exec(content)) !== null) {
      const name = match[1];
      const body = match[2];
      if (name && body && body.trim().length > 100) {
        functionBodies.push({ name, file: f, body: body.trim(), index: match.index });
      }
    }
  }

  const checkedFnPairs = new Set<string>();
  for (let i = 0; i < functionBodies.length; i++) {
    for (let j = i + 1; j < functionBodies.length; j++) {
      const fn1 = functionBodies[i]!;
      const fn2 = functionBodies[j]!;
      // Skip if in same file
      if (fn1.file === fn2.file) continue;

      const key = [fn1.name, fn2.name].sort().join('|');
      if (checkedFnPairs.has(key)) continue;
      checkedFnPairs.add(key);

      const sim = calculateStringSimilarity(fn1.body, fn2.body);
      if (sim > 0.90) {
        repeatedFunctionsCount++;
        const lineFn1 = getLineNumber(fileContents[fn1.file]!, fn1.index);
        const lineFn2 = getLineNumber(fileContents[fn2.file]!, fn2.index);

        issues.push({
          type: 'repeated_functions',
          title: `Duplicate Logic: Repeated Functions ("${fn1.name}" vs "${fn2.name}")`,
          severity: 'medium',
          files: [`${relativePaths[fn1.file]!}:L${lineFn1}`, `${relativePaths[fn2.file]!}:L${lineFn2}`],
          impact: 'Code Duplication ↑, Maintenance Overheads ↑',
          why: `Functions "${fn1.name}" in ${path.basename(fn1.file)} and "${fn2.name}" in ${path.basename(fn2.file)} implement duplicate logical patterns, likely copy-pasted or auto-generated separately.`,
          fix: `Extract the common logic into a utility helper file in "lib/utils" or similar helper module, making it a generic helper function.`,
          cursorPrompt: `You are senior React architect. Refactor duplicate functions "${fn1.name}" in ${relativePaths[fn1.file]} and "${fn2.name}" in ${relativePaths[fn2.file]}. Create a unified helper function under lib/utils and export it, then update imports in both files.`,
          scoreDeduction: 6,
        });
        break;
      }
    }
  }

  // 5. DETECTOR: Dead Code (Unused Files)
  const normalizePath = (p: string) => p.replace(/\\/g, '/').toLowerCase();
  const normalizedImported = new Set<string>();
  
  // Regexes to capture all imports: ES module from, bare imports, and require()/import() statements
  const importRegexes = [
    /(?:import|export)\s+[\s\S]*?\s+from\s+['"]([^'"]+)['"]/gi,
    /import\s+['"]([^'"]+)['"]/gi,
    /(?:import|require)\s*\(\s*['"]([^'"]+)['"]\s*\)/gi
  ];

  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    
    for (const regex of importRegexes) {
      let match;
      regex.lastIndex = 0;
      while ((match = regex.exec(content)) !== null) {
        const rawImport = match[1];
        if (rawImport) {
          let resolved: string | null = null;
        if (rawImport.startsWith('.')) {
          resolved = path.resolve(path.dirname(f), rawImport);
        } else if (rawImport.startsWith('@/')) {
          const checkPaths = [
            path.join(baseDir, rawImport.substring(2)),
            path.join(baseDir, 'src', rawImport.substring(2))
          ];
          for (const cp of checkPaths) {
            const resolvedExt = ['.js', '.jsx', '.ts', '.tsx'].find(ext => {
              return fs.existsSync(cp + ext) || fs.existsSync(path.join(cp, `index${ext}`));
            });
            if (resolvedExt) {
              resolved = cp;
              break;
            } else if (fs.existsSync(cp)) {
              resolved = cp;
              break;
            }
          }
        } else if (rawImport.startsWith('~/')) {
          const checkPaths = [
            path.join(baseDir, rawImport.substring(2)),
            path.join(baseDir, 'src', rawImport.substring(2))
          ];
          for (const cp of checkPaths) {
            const resolvedExt = ['.js', '.jsx', '.ts', '.tsx'].find(ext => {
              return fs.existsSync(cp + ext) || fs.existsSync(path.join(cp, `index${ext}`));
            });
            if (resolvedExt) {
              resolved = cp;
              break;
            } else if (fs.existsSync(cp)) {
              resolved = cp;
              break;
            }
          }
        }

        if (resolved) {
          const resolvedExt = ['.js', '.jsx', '.ts', '.tsx'].find(ext => {
            return fs.existsSync(resolved + ext) || fs.existsSync(path.join(resolved, `index${ext}`));
          });
          if (resolvedExt) {
            normalizedImported.add(normalizePath(resolved + resolvedExt));
          } else if (fs.existsSync(resolved)) {
            normalizedImported.add(normalizePath(resolved));
          }
        }
      }
    }
  }
}

  // Find files that are never imported
  const deadFiles = allFilePaths.filter(f => {
    const basename = path.basename(f).toLowerCase();
    const entrypoints = [
      'page.tsx', 'page.jsx', 'layout.tsx', 'layout.jsx',
      'middleware.ts', 'middleware.js', 'next.config.ts', 'next.config.js',
      'route.ts', 'route.js', 'main.jsx', 'main.tsx', 'index.jsx',
      'index.tsx', 'server.js', 'app.js', 'index.js', 'vite.config.js',
      'vite.config.ts', 'tailwind.config.js', 'tailwind.config.ts',
      'postcss.config.js', 'postcss.config.cjs', 'setup-env.js',
      'eslint.config.js', 'eslint.config.cjs', 'eslint.config.mjs'
    ];
    if (entrypoints.includes(basename)) return false;

    const norm = normalizePath(f);
    if (norm.includes('/api/') || norm.includes('/app/') || norm.includes('/pages/')) return false;

    return !normalizedImported.has(norm);
  });

  if (deadFiles.length > 0) {
    deadFilesCount += deadFiles.length;
    const items = deadFiles.map(d => relativePaths[d]!).slice(0, 5);
    issues.push({
      type: 'dead_code',
      title: `Dead Code: Unused Source Files (${deadFiles.length} found)`,
      severity: 'medium',
      files: deadFiles.map(d => `${relativePaths[d]!}:L1`),
      impact: 'Maintainability ↓, Project Bloat ↑',
      why: `The files [${items.join(', ')}] are present in your directories but never imported or loaded by any active modules. They clutter the repository and add maintenance debt.`,
      fix: `Safe-delete these unused files after verifying they are indeed obsolete or remove their declarations completely.`,
      cursorPrompt: `Review and remove the unused dead files: ${deadFiles.map(d => relativePaths[d]!).join(', ')}. Generate a cleanup summary.`,
      scoreDeduction: Math.min(10, deadFiles.length * 2),
    });
  }

  // 6. DETECTOR: Unnecessary API calls / Waterfalls
  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    // Scan for useEffect containing multiple async calls without promise.all
    const waterfallRegex = /useEffect\s*\(\s*(?:async\s*)?\(\s*\)\s*=>\s*\{[\s\S]*?await\s+[a-zA-Z0-9_$]+\([\s\S]*?await\s+[a-zA-Z0-9_$]+\(/gi;
    let match = waterfallRegex.exec(content);
    if (match) {
      apiWaterfallsCount++;
      const lineNum = getLineNumber(content, match.index);
      issues.push({
        type: 'api_waterfall',
        title: `API Request Waterfall in useEffect`,
        severity: 'high',
        files: [`${relPath}:L${lineNum}`],
        impact: 'Performance ↓, Load Latency ↑',
        why: `Detected sequential async API fetches inside a useEffect block on ${relPath}. This forces queries to wait for previous ones to finish, stalling page updates.`,
        fix: `Use Promise.all to fetch concurrent data points in parallel, or integrate libraries like React Query (TanStack Query) for declarative caching.`,
        cursorPrompt: `Refactor the useEffect hook in ${relPath} that triggers sequential await request chains. Convert them to run concurrently using Promise.all or extract them into custom loaders.`,
        scoreDeduction: 8,
      });
    }
  }

  // 7. DETECTOR: React Anti-Patterns (Prop Drilling, state duplication, anonymous components)
  for (const f of allFilePaths) {
    const content = fileContents[f]!;
    const relPath = relativePaths[f]!;

    // Dynamic props patterns check (crude heuristic)
    const anonRegex = /export\s+default\s+(?:\(\s*\)\s*=>|function\s*\(\s*\))/g;
    let anonMatch = anonRegex.exec(content);
    if (anonMatch) {
      reactAntiPatternsCount++;
      const lineNum = getLineNumber(content, anonMatch.index);
      issues.push({
        type: 'react_anti_pattern',
        title: `Anonymous Default Export`,
        severity: 'low',
        files: [`${relPath}:L${lineNum}`],
        impact: 'Debugging Difficulty ↑, React DevTools Hygiene ↓',
        why: `Exporting anonymous components (e.g. export default () => ...) makes files difficult to identify in stack traces and React DevTools.`,
        fix: `Assign a clear, readable name to the component before exporting.`,
        cursorPrompt: `Find the anonymous default component export in ${relPath}. Define it as a named constant or function and export that named reference.`,
        scoreDeduction: 2,
      });
    }

    // Massive useEffect blocks (>100 lines)
    const massiveEffectRegex = /useEffect\s*\(\s*\(\s*\)\s*=>\s*\{([\s\S]{3000,})\}\s*,\s*\[/g;
    let massiveMatch = massiveEffectRegex.exec(content);
    if (massiveMatch) {
      reactAntiPatternsCount++;
      const lineNum = getLineNumber(content, massiveMatch.index);
      issues.push({
        type: 'react_anti_pattern',
        title: `Bloated React useEffect Block`,
        severity: 'high',
        files: [`${relPath}:L${lineNum}`],
        impact: 'Maintainability ↓, Unexpected Re-renders ↑',
        why: `The useEffect block in this component contains extensive procedural logic. Giant useEffect hooks lead to synchronization bugs, infinite loops, and debugging complexity.`,
        fix: `Extract logic into helper hook functions, state machines, or slice it into multiple focused useEffect modules.`,
        cursorPrompt: `Refactor the large useEffect block in ${relPath}. Split its logic into separate hooks or focus state reactions under smaller, independent hooks.`,
        scoreDeduction: 7,
      });
    }
  }

  // Calculate scores
  const totalDeductions = issues.reduce((sum, i) => sum + i.scoreDeduction, 0);
  const overallScore = Math.max(10, 100 - totalDeductions);

  // Split deductions between maintainability and performance
  const maintainabilityDeductions = issues
    .filter(i => i.type === 'huge_file' || i.type === 'duplicate_component' || i.type === 'dead_code' || i.type === 'repeated_functions' || i.type === 'react_anti_pattern')
    .reduce((sum, i) => sum + i.scoreDeduction, 0);

  const performanceDeductions = issues
    .filter(i => i.type === 'unused_packages' || i.type === 'api_waterfall')
    .reduce((sum, i) => sum + i.scoreDeduction, 0);

  return {
    overallScore,
    deductions: {
      maintainability: Math.round(Math.min(40, maintainabilityDeductions * 0.8)),
      performance: Math.round(Math.min(40, performanceDeductions * 0.8)),
    },
    counts: {
      duplicatedComponents: duplicatedComponentsCount,
      deadFiles: deadFilesCount,
      hugePages: hugePagesCount,
      unusedPackages: unusedPackagesCount,
      apiWaterfalls: apiWaterfallsCount,
      reactAntiPatterns: reactAntiPatternsCount,
      repeatedFunctions: repeatedFunctionsCount,
    },
    issues,
  };
}

// Normalizes any JSON input (string, array, or nested object) to guarantee a clean string
function ensureString(val: any): string {
  if (val === undefined || val === null) {
    return '';
  }
  if (typeof val === 'string') {
    return val;
  }
  if (Array.isArray(val)) {
    return val.map(item => {
      if (typeof item === 'string') return item;
      if (typeof item === 'object' && item !== null) {
        const parts = [];
        if ('step' in item) parts.push(String(item.step));
        if ('description' in item) parts.push(String(item.description));
        if (parts.length > 0) return parts.join(': ');
        return JSON.stringify(item);
      }
      return String(item);
    }).join('\n');
  }
  if (typeof val === 'object') {
    if ('steps' in val || 'patterns' in val) {
      const parts = [];
      if (val.steps) {
        parts.push(`Steps:\n${ensureString(val.steps)}`);
      }
      if (val.patterns) {
        parts.push(`Patterns:\n${ensureString(val.patterns)}`);
      }
      return parts.join('\n\n');
    }
    const keys = Object.keys(val);
    if (keys.length === 2 && 'step' in val && 'description' in val) {
      return `${val.step}: ${val.description}`;
    }
    return Object.entries(val)
      .map(([k, v]) => `${k}: ${typeof v === 'object' ? JSON.stringify(v) : v}`)
      .join('\n');
  }
  return String(val);
}

// Call Groq API to enrich issues using structured explanations
export async function enrichCodeSmellsWithAI(issue: CodeSmellIssue, apiKey: string): Promise<CodeSmellIssue> {
  if (!apiKey) return issue;

  try {
    const userPrompt = `You are a Senior React Architect. Explain and enrich this code smell issue detected in our static scan.
Issue details:
Title: ${issue.title}
Type: ${issue.type}
Severity: ${issue.severity}
Files: ${JSON.stringify(issue.files)}
Current why: ${issue.why}
Current fix: ${issue.fix}

Please generate an enriched JSON object containing:
- "why": A clear technical explanation of why this is dangerous later.
- "impact": A brief business and maintainability impact summary.
- "fix": Actionable steps to refactor.
- "cursorPrompt": A detailed, concrete Cursor Prompt the developer can copy-paste into Cursor Composer/Chat to automatically fix it. Include framework patterns (React, Next.js, hooks).

You MUST respond with a valid JSON object ONLY. No markdown wrapper, no extra text.
JSON structure:
{
  "why": "...",
  "impact": "...",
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
          { role: 'system', content: 'You are a Senior React Architect. You only output structured JSON definitions.' },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 1200,
        temperature: 0.2,
      }),
    });

    if (!res.ok) return issue;

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (content) {
      const parsed = JSON.parse(content);
      return {
        ...issue,
        why: parsed.why ? ensureString(parsed.why) : issue.why,
        impact: parsed.impact ? ensureString(parsed.impact) : issue.impact,
        fix: parsed.fix ? ensureString(parsed.fix) : issue.fix,
        cursorPrompt: parsed.cursorPrompt ? ensureString(parsed.cursorPrompt) : issue.cursorPrompt,
      };
    }
  } catch (e) {
    console.error('Error enriching code smell with Groq:', e);
  }

  return issue;
}


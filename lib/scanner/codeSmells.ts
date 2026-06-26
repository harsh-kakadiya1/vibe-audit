import { CrawlData, IssueDraft } from '../../types';

export function runCodeSmellsChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];

  for (const page of data.pages) {
    const html = page.html;

    // 1. Inline event handlers smell (e.g. onClick={() => ...})
    const inlineHandlerRegex = /on[A-Z][a-zA-Z]+=\s*\{[^}]+\}/g;
    const handlers = html.match(inlineHandlerRegex) || [];
    if (handlers.length > 5 && handlers[0]) {
      issues.push({
        category: 'code-smells',
        severity: 'medium',
        title: `Excessive Inline Event Handlers (${handlers.length} found)`,
        description: `Found ${handlers.length} inline event handlers (e.g., onClick={() => ...}) on ${page.url}. Inline handlers can cause unnecessary component re-renders in React and clutter markup structure. Extract handlers to separate helper functions.`,
        affected_url: page.url,
        detected_code: handlers[0],
        tool_hint: 'cursor',
      });
    }

    // 2. Large monolithic components smell (bloated script footprints)
    const scripts = page.scripts || [];
    for (const script of scripts) {
      if (script.length > 20000) {
        issues.push({
          category: 'code-smells',
          severity: 'low',
          title: 'Bloated Component Script Footprint',
          description: `Detected a script/component block containing over 20,000 characters on ${page.url}. Large monolithic code blocks increase cognitive load and make maintenance harder. Consider refactoring into smaller, reusable components.`,
          affected_url: page.url,
          detected_code: script.substring(0, 100),
          tool_hint: 'cursor',
        });
      }
    }

    // 3. Callback hell (deeply nested Promise callbacks)
    const hasCallbackHell = /\.then\([^)]*=>[^)]*\.then\(/i.test(html) || (page.scripts && page.scripts.some(s => /\.then\([^)]*=>[^)]*\.then\(/i.test(s)));
    if (hasCallbackHell) {
      issues.push({
        category: 'code-smells',
        severity: 'high',
        title: 'Deeply Nested Promises (Callback Hell)',
        description: `Detected nested Promise handlers (.then chains inside callbacks) on ${page.url}. This makes the async control flow difficult to trace and debug. Refactor to modern async/await syntax.`,
        affected_url: page.url,
        tool_hint: 'any',
      });
    }

    // 4. Duplicate CSS styled declarations or classnames
    const duplicateClassesRegex = /class(?:Name)?="[^"]*\b([a-zA-Z0-9_-]+)\b[^"]*\b\1\b[^"]*"/gi;
    const duplicateMatch = html.match(duplicateClassesRegex);
    if (duplicateMatch && duplicateMatch[0]) {
      issues.push({
        category: 'code-smells',
        severity: 'low',
        title: 'Duplicate CSS/Tailwind Classes',
        description: `Found duplicate CSS utility classnames declared in the same element's class list on ${page.url}. Clean up the duplicate declarations to improve stylesheet hygiene.`,
        affected_url: page.url,
        detected_code: duplicateMatch[0].substring(0, 100),
        tool_hint: 'cursor',
      });
    }
  }

  return Promise.resolve(issues);
}

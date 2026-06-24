const apiKey = process.env.GROQ_API_KEY || '';

export async function generateFixPrompt(issue: {
  title: string;
  description: string;
  category: string;
  severity: string;
  affectedFile?: string;
  affectedLine?: number;
  affectedUrl?: string;
  siteFramework: string; // 'nextjs' | 'vite' | 'remix' | 'unknown'
  detectedCode?: string; // the actual problematic code snippet if found
  scanModel?: string;    // 'thinkfast' | 'thinkdeep'
}): Promise<string> {
  if (!apiKey) {
    // Return a mocked high-quality prompt if Groq is not configured
    return getFallbackPrompt(issue);
  }

  try {
    const res = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'llama-3.1-8b-instant',
        messages: [
          {
            role: 'system',
            content: issue.scanModel === 'thinkfast'
              ? `You generate fix prompts for AI coding assistants (like Cursor, Bolt, or Windsurf).
Your output is ONLY the prompt text — no preamble, no explanation, no markdown.
Make the instructions extremely short, concise, and direct. Keep it under 40 words.
For example: "Fix security in auth/route.ts by adding session verification using createClient."`
              : `You generate fix prompts for AI coding assistants (like Cursor, Bolt, or Windsurf).
Your output is ONLY the prompt text — no preamble, no explanation, no markdown.
The prompt must be specific, actionable, and completable in a single AI coding session.
Include exact file paths, variable names, and framework-specific patterns.
Write it as a direct instruction: "Fix the X issue in Y by doing Z. Specifically..."
Keep it under 120 words. Be precise, not generic.`,
          },
          {
            role: 'user',
            content: `Generate a fix prompt for this issue:
Title: ${issue.title}
Category: ${issue.category}
Severity: ${issue.severity}
File: ${issue.affectedFile ?? 'unknown'}
Line: ${issue.affectedLine ?? 'unknown'}
Framework: ${issue.siteFramework}
Detected code: ${issue.detectedCode ?? 'not available'}
Description: ${issue.description}`,
          },
        ],
        max_tokens: 500,
        temperature: 0.2,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      throw new Error(`Groq API responded with status ${res.status}: ${errText}`);
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    return content ? content.trim() : getFallbackPrompt(issue);
  } catch (error) {
    console.error('Error generating fix prompt via Groq:', error);
    return getFallbackPrompt(issue);
  }
}

export interface BatchIssueInput {
  tempId: string;
  title: string;
  description: string;
  category: string;
  severity: string;
  affectedFile?: string;
  affectedLine?: number;
  affectedUrl?: string;
  detectedCode?: string;
}

export async function generateFixPromptsBatch(
  issues: BatchIssueInput[],
  siteFramework: string,
  scanModel: string = 'thinkfast'
): Promise<Record<string, string>> {
  const fallbackMap: Record<string, string> = {};
  for (const issue of issues) {
    fallbackMap[issue.tempId] = getFallbackPrompt({
      ...issue,
      siteFramework,
      scanModel,
    });
  }

  if (!apiKey || issues.length === 0) {
    return fallbackMap;
  }

  try {
    const systemPrompt = scanModel === 'thinkfast'
      ? `You generate fix prompts for AI coding assistants (like Cursor, Bolt, or Windsurf).
You must return a valid JSON object with a single "fixes" key containing an array of objects.
Each object must have "id" (the tempId of the issue) and "fixPrompt" (extremely short, concise, and direct fix instructions under 40 words).
Example JSON response:
{
  "fixes": [
    {
      "id": "1",
      "fixPrompt": "Fix security in auth/route.ts by adding session verification using createClient."
    }
  ]
}`
      : `You generate fix prompts for AI coding assistants (like Cursor, Bolt, or Windsurf).
You must return a valid JSON object with a single "fixes" key containing an array of objects.
Each object must have "id" (the tempId of the issue) and "fixPrompt" (specific, actionable, and under 120 words. Include exact file paths and code instructions).
Example JSON response:
{
  "fixes": [
    {
      "id": "1",
      "fixPrompt": "Fix the Exposed API Key in lib/api.ts. Move the hardcoded secret 'sk_live_...' into a local .env.local file as process.env.STRIPE_SECRET_KEY, and retrieve it on a secure server-side API handler."
    }
  ]
}`;

    const userPrompt = `Here is a batch of issues detected in a ${siteFramework} application.
For each issue, generate its custom fix prompt.
Issues:
${JSON.stringify(
  issues.map((i) => ({
    tempId: i.tempId,
    title: i.title,
    category: i.category,
    severity: i.severity,
    file: i.affectedFile ?? 'unknown',
    line: i.affectedLine ?? 'unknown',
    description: i.description,
    detectedCode: i.detectedCode ?? 'not available'
  })),
  null,
  2
)}`;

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
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        max_tokens: 2000,
        temperature: 0.2,
      }),
    });

    if (!res.ok) {
      const errText = await res.text();
      console.warn(`Groq API responded with status ${res.status}: ${errText}`);
      return fallbackMap;
    }

    const data = await res.json();
    const content = data.choices?.[0]?.message?.content;
    if (content) {
      const parsed = JSON.parse(content);
      const fixesMap: Record<string, string> = {};
      if (Array.isArray(parsed.fixes)) {
        for (const f of parsed.fixes) {
          if (f.id && f.fixPrompt) {
            fixesMap[f.id] = f.fixPrompt.trim();
          }
        }
        
        // Fill in any missing ids that the LLM forgot to return
        for (const issue of issues) {
          if (!fixesMap[issue.tempId]) {
            fixesMap[issue.tempId] = fallbackMap[issue.tempId];
          }
        }
        return fixesMap;
      }
    }
    return fallbackMap;
  } catch (error) {
    console.error('Error generating batch fix prompts via Groq:', error);
    return fallbackMap;
  }
}


function getFallbackPrompt(issue: {
  title: string;
  description: string;
  category: string;
  severity: string;
  affectedFile?: string;
  affectedLine?: number;
  affectedUrl?: string;
  siteFramework: string;
  detectedCode?: string;
  scanModel?: string;
}): string {
  const file = issue.affectedFile || (issue.category === 'security' ? 'next.config.ts' : 'app/page.tsx');
  const details = issue.detectedCode ? `specifically addressing the line: ${issue.detectedCode}` : '';

  if (issue.scanModel === 'thinkfast') {
    return `Fix ${issue.title} in ${file} by resolving the security vulnerability or configuration error directly.`;
  }

  if (issue.category === 'security') {
    if (issue.title.includes('Exposed')) {
      return `Fix the exposed secret in ${file}. Move the hardcoded secret (${issue.detectedCode || 'API Key'}) into your .env.local file as a custom environment variable, load it server-side using secure API routes, and reference it via process.env. Ensure ${file} does not expose the key on the client.`;
    }
    if (issue.title.includes('Security Header')) {
      return `Add missing security headers in next.config.ts or next.config.js. Set the headers: Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Strict-Transport-Security, and Referrer-Policy. Use the standard Next.js security headers template to configure these headers for all paths.`;
    }
    return `Fix the security issue "${issue.title}" in ${file} ${details}. Implement input validation, escape SQL queries, and ensure endpoints require user authentication using Supabase helper functions before returning data.`;
  }

  if (issue.category === 'seo') {
    if (issue.title.includes('Meta')) {
      return `Add a unique meta description to ${file}. In your Next.js file, export const metadata: Metadata = { title: '...', description: 'Provide a concise, 120-160 character description of this page content.' }. Ensure it contains primary keywords naturally.`;
    }
    if (issue.title.includes('Title')) {
      return `Fix the page title on ${file}. Ensure there is a single, descriptive <title> tag under 60 characters that represents this page's content for search snippets.`;
    }
    if (issue.title.includes('Alt')) {
      return `Add descriptive alt attributes to all <img> tags in ${file}. For decorative images, use alt="" or role="presentation" to maintain web accessibility standards.`;
    }
    return `Resolve the SEO issue "${issue.title}" on ${file} by adding appropriate metadata tags, H1 page titles, and canonical links.`;
  }

  // Performance
  if (issue.title.includes('Image')) {
    return `Optimize the images on ${file}. Replace standard <img> tags with the Next.js <Image> component from 'next/image'. Provide width, height, and placeholder properties to enable lazy loading and prevent layout shifts.`;
  }
  return `Optimize performance of ${file} by resolving "${issue.title}". Implement lazy loading, defer external render-blocking scripts, and use dynamic imports for large libraries to improve page load speed.`;
}

import { CrawlData, IssueDraft } from '../../types';
import { safeFetch } from './securityUtils';

export async function runGeoChecks(data: CrawlData): Promise<IssueDraft[]> {
  const issues: IssueDraft[] = [];

  const addIssue = (draft: IssueDraft) => {
    issues.push(draft);
  };

  // 1. Check HTML Pages for semantic structure, citations, and schemas
  checkHtmlPages(data, addIssue);

  // 2. Check robots.txt for AI bots permission
  await checkRobotsTxtForAIBots(data, addIssue);

  return issues;
}

function checkHtmlPages(data: CrawlData, add: (i: IssueDraft) => void) {
  for (const page of data.pages) {
    const html = page.html;
    const url = page.url;

    // A. Check for JSON-LD Structured Data
    const hasJsonLd = /<script\s+[^>]*type=["']application\/ld\+json["']/i.test(html);
    if (!hasJsonLd) {
      add({
        category: 'geo',
        severity: 'medium',
        title: 'Missing AI-Friendly Structured Data (JSON-LD)',
        description: `The page ${url} does not have any JSON-LD structured data. Generative search engines (like SearchGPT, Perplexity, and Gemini) rely heavily on JSON-LD schemas to extract precise facts, FAQs, and product details.`,
        affected_url: url,
        tool_hint: 'cursor',
      });
    }

    // B. Check for Source Citation & E-E-A-T Anchors
    // LLMs prefer websites that clearly define facts, using tags like <cite>, bibliography schemas, or outgoing reference links with clean anchor text.
    const hasCite = /<cite[^>]*>/i.test(html);
    const hasAuthor = /author/i.test(html) || /publisher/i.test(html) || /property=["']article:author["']/i.test(html);
    const hasRefLinks = /href=["']https?:\/\//i.test(html); // Outgoing links for referencing claims

    if (!hasCite && !hasAuthor) {
      add({
        category: 'geo',
        severity: 'low',
        title: 'Low Fact-Citation Profile (E-E-A-T)',
        description: `The page ${url} contains no clear authorship meta tags or <cite> tags. AI search engines prioritize content with high verification signals (clear authors, references, and citations) to avoid hallucination.`,
        affected_url: url,
        tool_hint: 'any',
      });
    }

    // C. Check Subheading Density (Heading hierarchy for LLM chunking)
    // Generative indexers chunk pages using subheadings (H2/H3). If page text is long but lacks subheadings, it's hard to chunk.
    const bodyTextLength = html.replace(/<[^>]*>/g, '').length;
    const h2h3Count = (html.match(/<h[23][^>]*>/gi) || []).length;

    if (bodyTextLength > 1000 && h2h3Count === 0) {
      add({
        category: 'geo',
        severity: 'medium',
        title: 'Poor Content Chunking for AI Retrieval',
        description: `The page ${url} has over 1,000 characters of text but zero <h2> or <h3> subheadings. AI search retrievers (RAG systems) perform poorly on monolithic text blocks; break content into semantic sections.`,
        affected_url: url,
        tool_hint: 'cursor',
      });
    }

    // D. Check for Generative Engine Friendly Tables/Lists
    // Bullet points, tables, and lists are highly extractable and frequently used by LLMs to compile summaries.
    const hasListsOrTables = /<(ul|ol|table|dl)[^>]*>/i.test(html);
    if (bodyTextLength > 800 && !hasListsOrTables) {
      add({
        category: 'geo',
        severity: 'low',
        title: 'Missing Structured Lists or Tables',
        description: `The page ${url} contains informational text but lacks lists (<ul>/ol) or data tables (<table>). AI search models frequently pull summaries directly from bulleted lists and tables for quick responses.`,
        affected_url: url,
        tool_hint: 'any',
      });
    }
  }
}

async function checkRobotsTxtForAIBots(data: CrawlData, add: (i: IssueDraft) => void) {
  const origin = new URL(data.url).origin;
  const robotsUrl = `${origin}/robots.txt`;

  try {
    const res = await safeFetch(robotsUrl);
    if (!res.ok) return; // if no robots.txt, default is allow-all (which is fine for AI bots)

    const text = await res.text();
    
    // AI Agents/Bots commonly blocked
    const blockedBots = [
      { name: 'GPTBot', label: 'ChatGPT crawler (GPTBot)' },
      { name: 'ClaudeBot', label: 'Anthropic crawler (ClaudeBot)' },
      { name: 'Google-Extended', label: 'Google Gemini crawler (Google-Extended)' },
      { name: 'PerplexityBot', label: 'Perplexity Search crawler (PerplexityBot)' },
      { name: 'Anthropic-ai', label: 'Anthropic AI agent (Anthropic-ai)' },
      { name: 'OAI-SearchBot', label: 'OpenAI SearchGPT crawler (OAI-SearchBot)' },
    ];

    const lines = text.split('\n').map(l => l.trim().toLowerCase());
    let currentAgent = '';
    const agentDisallows: Record<string, string[]> = {};

    for (const line of lines) {
      if (line.startsWith('user-agent:')) {
        currentAgent = line.substring(11).trim();
      } else if (line.startsWith('disallow:') && currentAgent) {
        const path = line.substring(9).trim();
        if (!agentDisallows[currentAgent]) {
          agentDisallows[currentAgent] = [];
        }
        agentDisallows[currentAgent].push(path);
      }
    }

    // Check if any of our target AI bots are explicitly blocked on "/" or globally
    const blockedAIs: string[] = [];

    for (const bot of blockedBots) {
      const botKey = bot.name.toLowerCase();
      
      // Check specific bot block or global block '*'
      const disallows = [
        ...(agentDisallows[botKey] || []),
        ...(agentDisallows['*'] || [])
      ];

      if (disallows.includes('/') || disallows.includes('')) {
        blockedAIs.push(bot.label);
      }
    }

    if (blockedAIs.length > 0) {
      add({
        category: 'geo',
        severity: 'high',
        title: 'AI Crawlers Blocked in robots.txt',
        description: `Your robots.txt file restricts index access to the following AI engines: ${blockedAIs.join(', ')}. This prevents ChatGPT, Claude, Gemini, and Perplexity Search from crawl-referencing your website.`,
        affected_url: robotsUrl,
        detected_code: text,
        tool_hint: 'cursor',
      });
    }
  } catch {
    // Ignore fetch/network errors for robots.txt check
  }
}

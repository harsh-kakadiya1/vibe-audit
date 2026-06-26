/**
 * Conversion Audit
 * Analyzes landing page elements for conversion optimization:
 * CTA prominence, trust signals, value proposition clarity,
 * form usability, and social proof
 */

export interface ConversionIssue {
  id: string;
  category: 'cta' | 'trust' | 'value_prop' | 'friction' | 'social_proof' | 'pricing' | 'form';
  severity: 'critical' | 'high' | 'medium' | 'low';
  title: string;
  description: string;
  heuristic: string; // The conversion principle being violated
  fix: string;
  estimatedLift: string; // Expected conversion lift
}

export interface ConversionAuditResult {
  score: number;
  issues: ConversionIssue[];
  summary: string;
  checks: {
    hasPrimaryCta: boolean;
    ctaAboveFold: boolean;
    hasTrustSignals: boolean;
    hasTestimonials: boolean;
    hasPricing: boolean;
    hasValueProp: boolean;
    hasFaq: boolean;
    hasUrgency: boolean;
    hasGuarantee: boolean;
    formFieldCount: number;
  };
}

export function analyzeConversion(pageHtml: string): ConversionAuditResult {
  const issues: ConversionIssue[] = [];
  const text = pageHtml.toLowerCase();
  const upperHtml = pageHtml.slice(0, Math.min(pageHtml.length, 8000)); // above fold ≈ first 8KB

  // ── CTA Detection ────────────────────────────────────────────────────────
  const ctaButtonPatterns = [
    /get started/i,
    /start free/i,
    /try for free/i,
    /sign up/i,
    /get access/i,
    /start trial/i,
    /book a demo/i,
    /schedule demo/i,
    /get demo/i,
    /buy now/i,
    /subscribe/i,
    /join now/i,
    /create account/i,
  ];

  const weakCtaPatterns = [
    /\blearn more\b/i,
    /\bclick here\b/i,
    /\bread more\b/i,
    /\bsubmit\b/i,
    /\bsend\b/i,
  ];

  const hasPrimaryCta = ctaButtonPatterns.some(p => p.test(text));
  const hasWeakCta = weakCtaPatterns.some(p => p.test(text));
  const ctaAboveFold = ctaButtonPatterns.some(p => p.test(upperHtml));

  const checks = {
    hasPrimaryCta,
    ctaAboveFold,
    hasTrustSignals: false,
    hasTestimonials: false,
    hasPricing: false,
    hasValueProp: false,
    hasFaq: false,
    hasUrgency: false,
    hasGuarantee: false,
    formFieldCount: 0,
  };

  if (!hasPrimaryCta) {
    issues.push({
      id: 'missing-primary-cta',
      category: 'cta',
      severity: 'critical',
      title: 'No primary call-to-action found',
      description: 'Your page has no clear primary CTA button. Visitors have no clear next step.',
      heuristic: 'Every page needs a single, dominant action for users to take.',
      fix: 'Add a prominent CTA button with action-oriented text: "Start Free Trial", "Get Your Free Audit", "Book a Demo". Make it the most visually prominent element on the page.',
      estimatedLift: '+20-40% conversion lift',
    });
  } else if (!ctaAboveFold) {
    issues.push({
      id: 'cta-below-fold',
      category: 'cta',
      severity: 'high',
      title: 'Primary CTA is below the fold',
      description: '57% of users never scroll. If your CTA is below the fold, most visitors never see it.',
      heuristic: 'Primary CTAs must be visible without scrolling on any viewport.',
      fix: 'Move your primary CTA into the hero section, visible on all screen sizes. Test that it appears above the fold on mobile (375px width).',
      estimatedLift: '+15-25% conversion lift',
    });
  }

  if (hasWeakCta) {
    issues.push({
      id: 'weak-cta-text',
      category: 'cta',
      severity: 'medium',
      title: 'Generic/weak CTA text detected ("Learn More", "Click Here")',
      description: 'Vague CTAs like "Learn More" or "Click Here" underperform action-specific CTAs by up to 30%.',
      heuristic: 'CTA text should describe exactly what happens when clicked.',
      fix: 'Replace generic CTAs with specific, value-driven text:\n• "Learn More" → "See How It Works"\n• "Click Here" → "Start My Free Trial"\n• "Submit" → "Get My Audit Results"',
      estimatedLift: '+10-20% click-through improvement',
    });
  }

  // ── Trust Signals ────────────────────────────────────────────────────────
  const trustPatterns = [
    /ssl\s*secure/i, /https/i, /money.back/i, /guarantee/i,
    /trusted\s+by/i, /g2\s*crowd/i, /trustpilot/i, /capterra/i,
    /soc\s*2/i, /iso\s*27001/i, /gdpr\s*compliant/i,
    /as\s+seen\s+in/i, /featured\s+in/i, /press/i, /badge/i,
  ];

  const hasGuarantee = /money.back|guarantee|no\s+risk|risk.free|cancel\s+anytime/i.test(text);
  checks.hasGuarantee = hasGuarantee;
  checks.hasTrustSignals = trustPatterns.some(p => p.test(text));

  if (!checks.hasTrustSignals) {
    issues.push({
      id: 'missing-trust-signals',
      category: 'trust',
      severity: 'high',
      title: 'No trust signals detected',
      description: '88% of consumers trust online reviews as much as personal recommendations. Without trust signals, conversion rates drop significantly.',
      heuristic: 'Add credibility markers near high-intent moments (pricing, CTA, form).',
      fix: 'Add trust signals:\n• Security badges (SSL, SOC2, GDPR)\n• Customer counts ("10,000+ teams")\n• Press/media mentions\n• Award badges\n• Money-back guarantee',
      estimatedLift: '+10-15% conversion lift near CTAs',
    });
  }

  if (!hasGuarantee) {
    issues.push({
      id: 'missing-guarantee',
      category: 'trust',
      severity: 'medium',
      title: 'No money-back guarantee or risk-reduction messaging',
      description: 'Risk reversal dramatically reduces purchase anxiety. "Cancel anytime" or "30-day guarantee" removes the biggest barrier.',
      heuristic: 'Remove the risk of trying — make the downside of signing up feel zero.',
      fix: 'Add near your CTA: "30-day money-back guarantee" or "No credit card required" or "Cancel anytime. No questions asked."',
      estimatedLift: '+8-12% sign-up rate',
    });
  }

  // ── Social Proof / Testimonials ──────────────────────────────────────────
  const testimonialPatterns = [
    /testimonial/i, /review/i, /customer\s+stor/i, /what\s+our\s+customer/i,
    /said\s+about\s+us/i, /words\s+from/i, /our\s+client/i, /stars?/i,
    /⭐|★|☆/,
  ];

  checks.hasTestimonials = testimonialPatterns.some(p => p.test(text));
  if (!checks.hasTestimonials) {
    issues.push({
      id: 'missing-testimonials',
      category: 'social_proof',
      severity: 'high',
      title: 'No testimonials or customer reviews found',
      description: '92% of consumers read reviews before making a purchase. Social proof is one of the highest-impact conversion elements.',
      heuristic: 'Show that real people use and love your product.',
      fix: 'Add 3-5 real customer testimonials with:\n• Full name + company/title\n• Profile photo\n• Specific result or outcome\n• Star rating if applicable\n\nPlace near your pricing section and CTA.',
      estimatedLift: '+15-30% conversion lift',
    });
  }

  // ── Value Proposition ─────────────────────────────────────────────────────
  const h1Elements = pageHtml.match(/<h1[^>]*>([\s\S]*?)<\/h1>/gi) || [];
  checks.hasValueProp = h1Elements.length > 0 && (h1Elements[0]?.length ?? 0) > 20;

  if (!checks.hasValueProp) {
    issues.push({
      id: 'missing-value-prop',
      category: 'value_prop',
      severity: 'critical',
      title: 'Weak or missing value proposition',
      description: 'Visitors decide in 5 seconds whether to stay. Your headline must immediately communicate what you do and who it is for.',
      heuristic: '5-second test: can a visitor explain your product after seeing only your headline?',
      fix: 'Write a headline that answers: "What do you do? Who is it for? What\'s the benefit?"\n\nExample: "Production Readiness Audit for AI-Generated Websites"\n\nAvoid: "The Future of Work is Here", "We\'re Different"',
      estimatedLift: '+20-50% bounce rate reduction',
    });
  }

  // ── FAQ / Objection handling ───────────────────────────────────────────
  const faqPatterns = [/\bfaq\b/i, /frequently\s+asked/i, /common\s+question/i, /\bq&a\b/i];
  checks.hasFaq = faqPatterns.some(p => p.test(text));

  if (!checks.hasFaq) {
    issues.push({
      id: 'missing-faq',
      category: 'friction',
      severity: 'medium',
      title: 'No FAQ section found',
      description: 'FAQs address objections and reduce decision friction. They also help with SEO and AI search citations.',
      heuristic: 'Every question your prospect has is a potential drop-off point.',
      fix: 'Add an FAQ section answering top 5-7 objections:\n• "How is this different from X?"\n• "How long does it take?"\n• "Do I need technical skills?"\n• "What happens after my trial?"\n• "Is my data secure?"',
      estimatedLift: '+5-10% conversion lift for high-consideration products',
    });
  }

  // ── Pricing ───────────────────────────────────────────────────────────────
  const pricingPatterns = [
    /pricing/i, /price/i, /\$\d+/i, /per\s+month/i, /per\s+year/i,
    /free\s+plan/i, /pro\s+plan/i, /enterprise/i, /billing/i,
  ];
  checks.hasPricing = pricingPatterns.some(p => p.test(text));

  if (!checks.hasPricing) {
    issues.push({
      id: 'missing-pricing',
      category: 'pricing',
      severity: 'medium',
      title: 'No pricing information visible on this page',
      description: 'Hidden pricing increases drop-off. 76% of B2B buyers want to see pricing before contacting sales.',
      heuristic: 'Price transparency builds trust and pre-qualifies leads.',
      fix: 'Add a pricing section or at minimum a "See pricing" CTA link. If pricing is complex, add starting price ("From $29/month").',
      estimatedLift: '+10-15% qualified lead improvement',
    });
  }

  // ── Form fields ───────────────────────────────────────────────────────────
  const formInputs = (pageHtml.match(/<input[^>]*type="(?!hidden|submit|button|checkbox|radio)[^"]*"[^>]*>/gi) || []);
  checks.formFieldCount = formInputs.length;

  if (formInputs.length > 5) {
    issues.push({
      id: 'too-many-form-fields',
      category: 'form',
      severity: 'medium',
      title: `Too many form fields (${formInputs.length} inputs)`,
      description: 'Each additional form field reduces completion rate by 10-15%. Keep sign-up forms to 3 fields or fewer.',
      heuristic: 'Minimize friction at the moment of conversion.',
      fix: 'Reduce your form to the minimum required fields:\n• Email only for newsletters/waitlists\n• Email + Password for sign-ups\n• Name + Email + Company for enterprise leads\n\nCollect additional info during onboarding, not sign-up.',
      estimatedLift: '+20-30% form completion for each field removed',
    });
  }

  // ── Score ─────────────────────────────────────────────────────────────────
  const criticalCount = issues.filter(i => i.severity === 'critical').length;
  const highCount = issues.filter(i => i.severity === 'high').length;
  const medCount = issues.filter(i => i.severity === 'medium').length;
  const lowCount = issues.filter(i => i.severity === 'low').length;

  const score = Math.max(0, 100 - (criticalCount * 25) - (highCount * 15) - (medCount * 8) - (lowCount * 3));

  const summary = issues.length === 0
    ? 'Excellent conversion setup! All key conversion elements are in place.'
    : `Found ${issues.length} conversion issues. Estimated combined lift: ${Math.round(issues.reduce((acc, i) => acc + (i.severity === 'critical' ? 25 : i.severity === 'high' ? 15 : 8), 0))}%+ with fixes.`;

  return { score, issues, summary, checks };
}

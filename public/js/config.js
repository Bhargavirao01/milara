/* ============================================================================
   Milara Config — MRIS™, MCM™ 10 Dimensions, MVT™, Pricing, Principles & Legal
   ============================================================================ */
window.MILARA_CONFIG = {
  brand: {
    name: 'Milara',
    tagline: 'Verified People, Meaningful Connections',
    positioning: 'India’s AI-powered Relationship Intelligence Platform',
    version: 'MVP v1.0',
  },

  mcmDimensions: [
    { key: 'Core Values', short: 'Values', objective: 'Life priorities', signals: 'Integrity, beliefs, purpose', weight: 1.35 },
    { key: 'Communication Style', short: 'Comm.', objective: 'Interaction & repair style', signals: 'Directness, listening, pause habits', weight: 1.25 },
    { key: 'Emotional Awareness', short: 'Emotion', objective: 'Self-regulation', signals: 'Empathy, calm under stress', weight: 1.2 },
    { key: 'Lifestyle', short: 'Lifestyle', objective: 'Daily rhythm', signals: 'Health, travel, social battery', weight: 0.9 },
    { key: 'Family Expectations', short: 'Family', objective: 'Extended family norms', signals: 'Caregiving, autonomy, visits', weight: 1.15 },
    { key: 'Financial Outlook', short: 'Finance', objective: 'Money attitudes', signals: 'Saving, transparency, risk', weight: 1.1 },
    { key: 'Career Alignment', short: 'Career', objective: 'Professional goals', signals: 'Mobility, hours, ambition', weight: 0.95 },
    { key: 'Parenting Philosophy', short: 'Parenting', objective: 'Future family vision', signals: 'Children, timeline, style', weight: 1.05 },
    { key: 'Personal Growth', short: 'Growth', objective: 'Learning mindset', signals: 'Curiosity, adaptability', weight: 1.0 },
    { key: 'Long-term Vision', short: 'Vision', objective: 'Shared future', signals: 'Cities, retirement, legacy', weight: 1.15 },
  ],

  mrisModules: [
    { code: 'MVT™', name: 'Milara Verification Trust', color: 'emerald', desc: 'Layered identity, contact, live video selfie, and optional alumni/employer verification with explicit consent.' },
    { code: 'MAP™', name: 'Milara Adaptive Profiling', color: 'violet', desc: 'Gemini-powered conversational onboarding that adapts follow-up questions to each member’s stated priorities.' },
    { code: 'MBI™', name: 'Milara Behavioural Intelligence', color: 'gold', desc: 'Structured profile across communication, resilience, family rhythm, financial attitude, and growth mindset.' },
    { code: 'MCM™', name: 'Milara Compatibility Model', color: 'emerald', desc: 'Ten-dimensional advisory methodology built as decision support—never opaque scores or guarantees.' },
    { code: 'MCI™', name: 'Milara Compatibility Index', color: 'violet', desc: 'Transparent dimension-level dashboard showing exactly where two profiles align or differ.' },
    { code: 'MER™', name: 'Milara Explainable Recommendations', color: 'gold', desc: 'Plain-language briefs explaining strengths, constructive differences, and guided conversation topics.' },
    { code: 'MRL™', name: 'Milara Relationship Learning', color: 'emerald', desc: 'Privacy-preserving feedback loop improving recommendations only from explicitly consented user feedback.' },
  ],

  principles: [
    { num: '01', title: 'Trust Before Everything™', desc: 'Trust is the foundation of every product, verification, and business decision.' },
    { num: '02', title: 'People Before Algorithms™', desc: 'AI assists; humans decide. No hidden engagement traps or forced pairings.' },
    { num: '03', title: 'Compatibility Before Popularity™', desc: 'Optimize for meaningful long-term relationships, not swipe addiction.' },
    { num: '04', title: 'Transparency Creates Confidence™', desc: 'Every match recommendation comes with understandable reasons.' },
    { num: '05', title: 'Privacy is a Human Right™', desc: 'Data minimization, granular visibility, and user-controlled consent ledgers.' },
    { num: '06', title: 'Authenticity Over Perfection™', desc: 'Promote honest representation and clearly distinguish verified from unverified attributes.' },
    { num: '07', title: 'Families Matter, Individuals Lead™', desc: 'Respect thoughtful family participation while preserving individual agency.' },
    { num: '08', title: 'Science Before Assumptions™', desc: 'Ground frameworks in evidence, structured prompts, and ongoing validation.' },
    { num: '09', title: 'Diversity Without Bias™', desc: 'Design fairly across regions, professions, second marriages, and global NRI lifestyles.' },
    { num: '10', title: 'Long-Term Success Over Short-Term Growth™', desc: 'Measure real relationship outcomes, not time-on-app metrics.' },
    { num: '11', title: 'Continuous Learning™', desc: 'Refine compatibility guidance through consented feedback and research.' },
    { num: '12', title: 'Integrity Without Compromise™', desc: 'Ethics and member safety always outweigh short-term commercial pressure.' },
  ],

  pricingTiers: [
    {
      id: 'Free',
      name: 'Free',
      monthly: 0,
      annual: 0,
      badge: 'Get Started',
      summary: 'Explore Milara with verified onboarding and starter compatibility insights.',
      features: [
        'Create a verified member profile',
        'Contact OTP & starter MVT™ badge',
        'Browse curated limited matches',
        'Up to 5 interest requests / month',
        'MAP™ foundational interview preview',
      ],
      cta: 'Start Free',
      style: 'standard',
    },
    {
      id: 'Gold',
      name: 'Gold',
      monthly: 1499,
      annual: 1199,
      badge: 'Popular',
      summary: 'Full access to verified professionals, advanced filters, and direct communication.',
      features: [
        'Unlimited verified profile viewing',
        'Advanced career, city & NRI filters',
        'Unlimited interest requests & messaging',
        'Increased profile visibility in smart queue',
        'Privacy controls & photo blur options',
      ],
      cta: 'Choose Gold',
      style: 'standard',
    },
    {
      id: 'Platinum',
      name: 'Platinum',
      monthly: 2999,
      annual: 2399,
      badge: 'Best Value',
      summary: 'Unlock the complete Gemini-powered MER™ & MCI™ Relationship Intelligence suite.',
      features: [
        'Full 10-dimension MCI™ compatibility dashboard',
        'Live Gemini MER™ explainable match briefs',
        'Video verification priority badge (MVT™ L3)',
        'AI profile summary & conversation starters',
        'Priority support & profile optimization',
      ],
      cta: 'Upgrade to Platinum',
      style: 'featured',
    },
    {
      id: 'Elite Concierge',
      name: 'Elite Concierge',
      monthly: 12500,
      annual: 9999,
      badge: 'Invitation / High-Touch',
      summary: 'Dedicated human relationship manager paired with AI compatibility intelligence.',
      features: [
        'Dedicated Relationship Manager',
        'Hand-curated introductions & scheduling',
        'Respectful family consultation support',
        'Optional enhanced background checks',
        'Lifestyle & global NRI mobility assessment',
      ],
      cta: 'Request Concierge',
      style: 'elite',
    },
  ],

  projections: [
    { year: 'Year 1', users: '10,000', paid: '500', revenue: '₹25 Lakh', numericUsers: 10000, numericRev: 25, milestone: 'MVP launch, website, first 10k users, PMF validation' },
    { year: 'Year 2', users: '100,000', paid: '5,000', revenue: '₹3 Crore', numericUsers: 100000, numericRev: 300, milestone: 'Mobile apps, full AI matching rollout, alumni/corporate partnerships' },
    { year: 'Year 3', users: '500,000', paid: '25,000', revenue: '₹15 Crore', numericUsers: 500000, numericRev: 1500, milestone: 'Elite Concierge, NRI expansion, wedding & relationship ecosystem' },
  ],

  faqs: [
    {
      q: 'How is Milara different from traditional matrimony portals?',
      a: 'Traditional portals optimize for profile volume and basic demographic filtering. Milara is a Relationship Intelligence Platform built on layered verification (MVT™), adaptive conversational onboarding (MAP™), 10-dimension compatibility modeling (MCM™/MCI™), and plain-language explanations (MER™) that help you make informed decisions.',
    },
    {
      q: 'Does the AI compatibility score guarantee a successful marriage?',
      a: 'Never. Following our Responsible AI principles (MEDS™ Vol 31), AI provides transparent decision support—highlighting strengths, differences, and helpful discussion prompts. Final judgment always belongs to the individuals and their families.',
    },
    {
      q: 'How does Gemini AI protect my privacy?',
      a: 'In this app, your Gemini API key stays server-side in .env (or in your local browser session only) and requests are routed through our local proxy. We follow data-minimization principles: we never send identity documents or raw contact numbers to the AI model.',
    },
    {
      q: 'Can families participate in the journey?',
      a: 'Yes—under Principle 7 ("Families Matter, Individuals Lead™"), members can optionally enable a read-only family view toggle for shortlisted matches or conversations while keeping full personal control.',
    },
    {
      q: 'What if I am an NRI or seeking a second marriage?',
      a: 'Milara explicitly supports resident Indian professionals, global NRIs (UK, US, EU, Singapore, Middle East), and divorced or second-marriage professionals with equal dignity and zero stigma.',
    },
  ],

  legalDocs: {
    privacy: {
      title: 'Privacy Policy (MEDS™ Vol 31 Summary)',
      updated: 'December 2026 • Governance Draft v1.0',
      sections: [
        { h: 'Privacy by Design', p: 'Milara collects only the attributes strictly required for verification and compatibility analysis. Explicit user consent is logged for every optional verification layer and AI feedback preference.' },
        { h: 'Data Minimization & AI', p: 'Identity documents, phone numbers, and private emails are never shared with recommendation models. Only structured preference signals and non-identifying bio fields are used to generate MER™ explanations.' },
        { h: 'Your Rights', p: 'You may export your complete profile data as JSON, revoke MRL™ feedback consent, blur photos, pause visibility, or initiate full account deletion directly from Settings & Privacy.' },
        { h: 'Retention & Security', p: 'Production deployments use TLS encryption in transit, encryption at rest, RBAC with MFA for privileged reviewers, and documented audit trails.' },
      ],
    },
    terms: {
      title: 'Terms of Service',
      updated: 'December 2026 • Governance Draft v1.0',
      sections: [
        { h: 'Genuine Representation', p: 'Members agree to provide accurate personal, educational, and career information. Verified badges apply strictly to attributes reviewed through MVT™ workflows.' },
        { h: 'Respectful Conduct', p: 'Harassment, unsolicited commercial outreach, impersonation, and off-platform phishing links trigger automated behavioral risk flags and human moderation review.' },
        { h: 'Subscription Transparency', p: 'All membership tiers display clear pricing in INR with no hidden auto-renewals or opaque boosts.' },
      ],
    },
    aiNotice: {
      title: 'AI Transparency Notice',
      updated: 'December 2026 • Responsible AI Framework',
      sections: [
        { h: 'Decision Support, Not Guarantees', p: 'MRIS™, MCM™, MCI™, and MER™ are advisory tools powered by structured scoring and Google Gemini. They assist reflection and conversation but cannot predict relationship outcomes.' },
        { h: 'Explainability & Oversight', p: 'Every compatibility view exposes dimension-level scores and invites users to explore both strengths and productive differences. High-impact safety and verification decisions always involve human review.' },
        { h: 'Appeal & Feedback', p: 'Users can opt out of MRL™ feedback learning or report inaccurate AI summaries through Settings & Privacy.' },
      ],
    },
    refund: {
      title: 'Refund & Cancellation Policy',
      updated: 'December 2026 • Consumer Protection Standard',
      sections: [
        { h: 'Simple Cancellation', p: 'Cancel Gold, Platinum, or Concierge renewals anytime prior to the next billing cycle from your Subscription panel.' },
        { h: '7-Day Cooling Window', p: 'First-time paid subscribers who have not unlocked direct contact details may request a full refund within 7 days of purchase.' },
      ],
    },
    guidelines: {
      title: 'Community Guidelines',
      updated: 'December 2026 • Content Safety Standard',
      sections: [
        { h: 'Dignity & Respect', p: 'Communicate thoughtfully across cultures, backgrounds, professions, and marital histories.' },
        { h: 'Zero Fraud Tolerance', p: 'Duplicate accounts, stock/stolen imagery, and coercive financial requests lead to immediate suspension and audit logging.' },
      ],
    },
  },
};

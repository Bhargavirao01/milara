/* ============================================================================
   Milara Marketing Views (MEW™ Suite — MEW-01 / MEW-03 / MEW-04)
   Routes: home, platform, how-it-works, ai-compatibility, trust, pricing,
           about, investors, contact
   ============================================================================ */
window.MilaraMarketingViews = (() => {
  const esc = (s) => window.MilaraStore.esc(s);
  let billingCycle = 'annual';
  let previewMatchIdx = 0;

  function renderHome() {
    const state = window.MilaraStore.getState();
    const sample = state.candidates[previewMatchIdx % state.candidates.length];
    const comp = window.MilaraStore.computeCompatibility(sample);
    const live = window.MilaraAI.isLiveEnabled();

    return `
      <section class="section-dark hero">
        <div class="hero-orb hero-orb-1" aria-hidden="true"></div>
        <div class="hero-orb hero-orb-2" aria-hidden="true"></div>
        <div class="hero-orb hero-orb-3" aria-hidden="true"></div>
        <div class="container">
          <div class="grid-12 items-center" style="gap:36px;">
            <div class="col-7 hero-stagger">
              <div class="eyebrow">
                <span class="pulse-dot" style="background:#FF8DA8;"></span>
                AI-Powered Relationship Intelligence • India &amp; Global NRIs
              </div>
              <h1 class="hero-title">
                Where Verified Trust Meets <span class="gradient-text">Explainable Compatibility.</span>
              </h1>
              <p class="hero-sub">
                Built for India’s next-generation professionals, NRIs, and families who want more than endless profile browsing. Milara pairs layered identity verification (<strong>MVT™</strong>) with Gemini-powered 10-dimension compatibility intelligence (<strong>MCM™/MER™</strong>).
              </p>
              <div class="flex flex-wrap gap-3 mt-8">
                <a href="#/auth/register" class="btn btn-emerald btn-lg">Create Verified Profile</a>
                <a href="#/app/dashboard" class="btn btn-outline-dark btn-lg">Launch Interactive MVP</a>
                <a href="#/app/interview" class="btn btn-violet btn-lg">Try MAP™ AI Interview</a>
              </div>
              <div class="flex flex-wrap gap-3 mt-4" style="font-size:12.5px;color:#DDD7EE;">
                <span>✓ Free mutual-match messaging</span>
                <span>• ✓ Zero cold sales calls</span>
                <span>• ✓ No hidden auto-renewals</span>
              </div>
              <div class="hero-stats">
                <div>
                  <div class="hero-stat-value">10<span style="color:#FF8DA8;">D</span></div>
                  <div class="hero-stat-label">MCM™ Compatibility Dimensions</div>
                </div>
                <div>
                  <div class="hero-stat-value">&lt;48h</div>
                  <div class="hero-stat-label">Anti-Ghosting Active Pulse</div>
                </div>
                <div>
                  <div class="hero-stat-value">100%</div>
                  <div class="hero-stat-label">Explainable MER™ Insights</div>
                </div>
              </div>
            </div>

            <div class="col-5">
              <div class="glass-card float-gentle" style="box-shadow: var(--shadow-lg), var(--shadow-glow);">
                <div class="flex items-center justify-between mb-4">
                  <span class="badge badge-dark-emerald">✓ MVT™ Level 4 Preview</span>
                  <span class="badge badge-dark-violet mono">${live ? 'Gemini Live' : 'Advisory Preview'}</span>
                </div>
                <div class="flex items-center gap-4">
                  <div class="avatar avatar-lg" style="background:${sample.avatarGradient};box-shadow:0 0 0 2px rgba(255,141,168,0.78);">${esc(sample.initials)}</div>
                  <div style="min-width:0;flex:1;">
                    <div style="font-family:var(--font-heading);font-weight:800;font-size:19px;color:#fff;">${esc(sample.name)}, ${sample.age}</div>
                    <div style="font-size:13px;color:#CBD5E1;">${esc(sample.profession)}</div>
                    <div style="font-size:12px;color:#94A3B8;">${esc(sample.city)} • ${esc(sample.education)}</div>
                  </div>
                  ${window.MilaraCharts.ring(comp.overall, { size: 64, stroke: 6, dark: true })}
                </div>

                <div class="mt-4" style="padding:14px;border-radius:12px;background:rgba(15,23,42,0.55);border:1px solid rgba(255,255,255,0.1);">
                  <div style="font-family:var(--font-mono);font-size:10.5px;letter-spacing:0.08em;text-transform:uppercase;color:#FFD0DC;margin-bottom:6px;">MER™ Why This Match?</div>
                  <div style="font-size:13px;line-height:1.55;color:#E2E8F0;">
                    Aligned strongly on <strong>${esc(comp.topStrengths[0].key)} (${comp.topStrengths[0].alignment}%)</strong> and <strong>${esc(comp.topStrengths[1].key)} (${comp.topStrengths[1].alignment}%)</strong>. Constructive topic to explore early: <em>${esc(comp.exploreAreas[0].key)}</em>.
                  </div>
                </div>

                <div class="flex items-center justify-between mt-4" style="gap:8px;">
                  <button class="btn btn-outline-dark btn-sm" data-action="cycle-hero-preview">Next Sample Match →</button>
                  <a href="#/app/matches/${sample.id}" class="btn btn-gold btn-sm">Inspect Full 10D Radar</a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- Effortless 3-Step Quick-Start Strip -->
      <section class="section-sm" style="margin-top:-30px;position:relative;z-index:2;">
        <div class="container">
          <div class="quick-start-strip" data-reveal>
            <a href="#/auth/register" class="quick-step-pill">
              <span class="quick-step-num">1</span>
              <div>
                <div class="font-bold" style="font-size:14px;">Verify Once (MVT™)</div>
                <div class="form-hint">Zero ghost accounts • Takes 2 mins</div>
              </div>
            </a>
            <a href="#/app/interview" class="quick-step-pill">
              <span class="quick-step-num">2</span>
              <div>
                <div class="font-bold" style="font-size:14px;">Guided AI Chat (MAP™)</div>
                <div class="form-hint">Friendly 10D conversation, no long forms</div>
              </div>
            </a>
            <a href="#/app/dashboard" class="quick-step-pill">
              <span class="quick-step-num">3</span>
              <div>
                <div class="font-bold" style="font-size:14px;">Meet 3 Curated Matches</div>
                <div class="form-hint">Explainable briefs • Message free on mutual</div>
              </div>
            </a>
          </div>
        </div>
      </section>

      <!-- Value Propositions -->
      <section class="section">
        <div class="container">
          <div class="flex justify-between items-start flex-wrap gap-4 mb-6" data-reveal>
            <div>
              <div class="eyebrow">Global Market Edge • Built From Real User Feedback</div>
              <h2 class="section-title">What other matchmaking apps get wrong—solved.</h2>
              <p class="section-subtitle mt-2">We studied the biggest complaints across Shaadi, BharatMatrimony, Jeevansathi, Dil Mil, Aisle, and Hinge worldwide and engineered 6 signature selling points you won’t find together anywhere else.</p>
            </div>
            <a href="#/app/dashboard" class="btn btn-violet">Try All Features Live →</a>
          </div>
          <div class="grid-12 mt-6">
            ${[
              { badge: 'Anti-Ghosting', cls: 'emerald', title: 'Live Active Pulse & Reply Rate', desc: 'Other apps leave married or dead profiles live for years. Milara shows real reply rates (e.g., 94% within 4 hrs) and auto-pauses inactive accounts after 14 days.' },
              { badge: 'Zero Paywall Trap', cls: 'violet', title: 'Free Mutual-Match Messaging', desc: 'Say goodbye to pay-to-chat mazes, hidden auto-renewals, and relentless sales calls. Saying hello to a mutual match is always free—upgrade only for deeper AI & concierge.' },
              { badge: 'Slow Match™', cls: 'gold', title: '3 Curated Picks, Zero Burnout', desc: 'Toggle Slow Match™ to receive calm, high-alignment daily introductions with full explainable briefs instead of exhausting infinite swipe decks.' },
              { badge: 'Global Mobility', cls: 'emerald', title: 'Relocation & Timezone Sync', desc: 'Stop investing months before discovering neither wants to move. Every match shows relocation overlap (e.g., Bengaluru ↔ London) and timezone alignment up front.' },
              { badge: '60s Pulse', cls: 'violet', title: 'Life-Design Alignment Check', desc: 'Side-by-side cards compare money style, living setup, conflict repair, kids timeline, and weekend pace—turning awkward guesswork into calm, green/amber clarity.' },
              { badge: 'Family Brief', cls: 'gold', title: 'One-Tap Privacy-Safe Family Card', desc: 'When you are ready, share a dignified Family Brief highlighting verified compatibility—without exposing phone numbers, private emails, or raw chat history.' },
            ].map((item, idx) => `
              <div class="col-4" data-reveal style="--reveal-delay:${idx * 70}ms;">
                <div class="card card-hover" style="height:100%;">
                  <span class="badge badge-${item.cls} mono">${item.badge}</span>
                  <h3 style="font-size:19px;margin-top:14px;">${item.title}</h3>
                  <p class="text-secondary mt-2" style="font-size:14px;">${item.desc}</p>
                </div>
              </div>
            `).join('')}
          </div>
        </div>
      </section>

      <!-- MRIS Architecture Strip -->
      <section class="section section-dark">
        <div class="container">
          <div data-reveal>
            <div class="eyebrow">Proprietary Framework • MRIS™</div>
            <h2 class="section-title">The Milara Relationship Intelligence System</h2>
            <p class="section-subtitle mt-2">Seven integrated modules connecting verified identity, adaptive Gemini interviews, behavioral insights, explainable matching, and privacy-preserving learning.</p>
          </div>
          <div class="grid-12 mt-8">
            ${window.MILARA_CONFIG.mrisModules.map((m, idx) => `
              <div class="${idx < 4 ? 'col-3' : 'col-4'}" data-reveal style="--reveal-delay:${idx * 60}ms;">
                <div class="glass-card" style="height:100%;padding:20px;">
                  <span class="badge badge-dark-${m.color} mono">${m.code}</span>
                  <h4 style="font-size:16px;margin-top:12px;">${esc(m.name)}</h4>
                  <p style="font-size:13px;margin-top:8px;color:#DDD7EE;">${esc(m.desc)}</p>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="flex flex-wrap gap-3 mt-8" data-reveal>
            <a href="#/ai-compatibility" class="btn btn-emerald">Explore Interactive 10D MCM™ Explorer</a>
            <a href="#/trust" class="btn btn-outline-dark">Read Responsible AI Principles</a>
          </div>
        </div>
      </section>

      <!-- Comparison & No-Trap Pledge -->
      <section class="section">
        <div class="container">
          <div class="grid-12 items-start" style="gap:32px;">
            <div class="col-5" data-reveal>
              <div class="eyebrow">Target Audience</div>
              <h2 class="section-title">Designed for serious, high-trust communities worldwide</h2>
              <p class="text-secondary mt-3">Whether you are in Bengaluru, Mumbai, London, Toronto, Singapore, or San Francisco—or approaching a thoughtful second marriage—Milara puts quality first.</p>
              <div class="flex flex-wrap gap-2 mt-4">
                ${['Engineers & Architects', 'Doctors', 'Chartered Accountants', 'Lawyers', 'Entrepreneurs', 'Senior Corporate', 'Global NRIs', 'Families (Consent-led)', 'Second Marriages'].map((t) => `<span class="chip">${t}</span>`).join('')}
              </div>
              <div class="alert alert-emerald mt-6">
                <span style="font-size:18px;">✓</span>
                <div><strong>The Milara No-Trap Pledge:</strong> No cold sales calls. No hidden auto-renewals. Free messaging on every mutual match. Inactive profiles auto-paused after 14 days.</div>
              </div>
            </div>
            <div class="col-7" data-reveal style="--reveal-delay:100ms;">
              <div class="card">
                <div class="eyebrow">How Milara Compares Worldwide</div>
                <div class="table-wrap mt-2">
                  <table class="milara-table">
                    <thead>
                      <tr><th>Pain Point</th><th>Legacy Matrimony</th><th>Swipe Apps</th><th style="color:var(--rose-dark);">Milara</th></tr>
                    </thead>
                    <tbody>
                      <tr><td><strong>Ghost / Fake Profiles</strong></td><td class="text-muted">Common &amp; stale</td><td class="text-muted">Light photo check</td><td><strong>MVT™ + 14-day auto-pause</strong></td></tr>
                      <tr><td><strong>Chat Paywalls</strong></td><td class="text-muted">Heavy pay-to-chat</td><td class="text-muted">Boosts &amp; filters</td><td><strong>Free mutual-match chat</strong></td></tr>
                      <tr><td><strong>Why Matched?</strong></td><td class="text-muted">Static checklists</td><td class="text-muted">Opaque Elo score</td><td><strong>10D MCM™ + MER™ brief</strong></td></tr>
                      <tr><td><strong>Global Relocation</strong></td><td class="text-muted">Guesswork</td><td class="text-muted">Sparse NRI hubs</td><td><strong>Mobility &amp; timezone sync</strong></td></tr>
                      <tr><td><strong>Family Involvement</strong></td><td class="text-muted">Often takes over</td><td class="text-muted">Not supported</td><td><strong>Privacy-safe Family Brief</strong></td></tr>
                      <tr><td><strong>Burnout Control</strong></td><td class="text-muted">Endless search</td><td class="text-muted">Swipe fatigue</td><td><strong>Slow Match™ (3 picks)</strong></td></tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <!-- FAQ -->
      <section class="section" style="background:var(--surface);border-top:1px solid var(--border);border-bottom:1px solid var(--border);">
        <div class="container">
          <div style="max-width:780px;margin:0 auto;">
            <div class="eyebrow">Questions &amp; Answers</div>
            <h2 class="section-title mb-6">Frequently asked questions</h2>
            <div class="flex-col gap-3">
              ${window.MILARA_CONFIG.faqs.map((f, i) => `
                <div class="accordion-item">
                  <button class="accordion-trigger" data-action="toggle-faq" data-idx="${i}" aria-expanded="${i === 0 ? 'true' : 'false'}">
                    <span>${esc(f.q)}</span>
                    <span class="mono text-muted" style="font-size:18px;">${i === 0 ? '−' : '+'}</span>
                  </button>
                  <div class="accordion-body ${i === 0 ? '' : 'hidden'}" id="faq-body-${i}">${esc(f.a)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      </section>

      <!-- Waitlist Banner -->
      <section class="section">
        <div class="container">
          <div class="waitlist-panel">
            <div class="grid-12 items-center" style="gap:28px;">
              <div class="col-6">
                <span class="badge badge-dark-gold">Phase 1 Founding Cohort</span>
                <h2 class="section-title mt-3" style="color:#fff;">Join India’s most trusted matchmaking cohort</h2>
                <p style="color:#CBD5E1;margin-top:12px;">Reserve early access for founding verification perks, or jump straight into the live interactive prototype right now.</p>
              </div>
              <div class="col-6">
                <form id="waitlist-form" class="flex-col gap-3">
                  <div class="grid-12" style="gap:12px;">
                    <div class="col-6"><input class="input input-dark" name="name" placeholder="Full name" required></div>
                    <div class="col-6"><input class="input input-dark" name="city" placeholder="City (e.g., Bengaluru, London)" required></div>
                  </div>
                  <div class="grid-12" style="gap:12px;">
                    <div class="col-7"><input class="input input-dark" name="email" type="email" placeholder="you@company.com" required></div>
                    <div class="col-5">
                      <select class="select input-dark" name="intent">
                        <option value="Self" style="color:#111;">For Myself</option>
                        <option value="Family (with consent)" style="color:#111;">Family (with consent)</option>
                        <option value="NRI Professional" style="color:#111;">NRI Professional</option>
                        <option value="Investor / Partner" style="color:#111;">Investor / Partner</option>
                      </select>
                    </div>
                  </div>
                  <button type="submit" class="btn btn-emerald btn-lg">Join Milara Waitlist</button>
                  <div style="font-size:12px;color:#94A3B8;">By joining, you acknowledge Milara’s Privacy-by-Design commitment. Zero spam.</div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderPlatform() {
    const steps = [
      { n: '01', code: 'Auth', title: 'Trusted Registration & OTP', desc: 'Secure email/mobile OTP authentication with explicit consent checkboxes before collecting personal details.', link: '#/auth/register' },
      { n: '02', code: 'MVT™', title: 'Layered Verification', desc: 'Optional Gov ID, live video selfie liveness check, and alumni/employer verification with visible trust badges.', link: '#/app/verification' },
      { n: '03', code: 'MAP™', title: 'Gemini Adaptive Interview', desc: 'Conversational onboarding that adapts follow-up questions across all 10 compatibility dimensions in real time.', link: '#/app/interview' },
      { n: '04', code: 'MBI™', title: 'Behavioural Intelligence', desc: 'Translates interview reflections into structured traits across communication, resilience, family, and growth.', link: '#/app/profile' },
      { n: '05', code: 'MCM™/MCI™', title: 'Compatibility Dashboard', desc: 'Transparent 10-dimension scoring comparing you and each curated candidate without black-box hype.', link: '#/app/dashboard' },
      { n: '06', code: 'MER™', title: 'Explainable Match Brief', desc: 'Live Gemini narratives highlighting shared strengths, healthy differences, and starter conversation topics.', link: '#/app/matches/MLR-2041' },
      { n: '07', code: 'Chat', title: 'Privacy-First Messaging', desc: 'Mutual-interest messaging with Gemini conversation starters, family-view toggle, and safety controls.', link: '#/app/messages' },
      { n: '08', code: 'MRL™', title: 'Continuous Feedback Loop', desc: 'Optional consented feedback improves future recommendations while maintaining full human oversight.', link: '#/app/settings' },
    ];

    return `
      <section class="section-dark section-sm">
        <div class="container">
          <div class="eyebrow">Master Functional Architecture • MFA™ v1.0</div>
          <h1 class="section-title" style="font-size:clamp(30px,4vw,46px);">How Milara Works</h1>
          <p class="section-subtitle mt-2">One calm, respectful journey—from verified onboarding to explainable introductions and safe conversations.</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="grid-12">
            ${steps.map((s) => `
              <div class="col-3">
                <div class="card card-hover" style="height:100%;display:flex;flex-direction:column;justify-content:space-between;">
                  <div>
                    <div class="flex items-center justify-between mb-3">
                      <span class="mono font-bold text-muted" style="font-size:13px;">${s.n}</span>
                      <span class="badge badge-violet mono">${s.code}</span>
                    </div>
                    <h3 style="font-size:17px;">${s.title}</h3>
                    <p class="text-secondary mt-2" style="font-size:13.5px;">${s.desc}</p>
                  </div>
                  <a href="${s.link}" class="btn btn-outline btn-sm mt-4">Open Module →</a>
                </div>
              </div>
            `).join('')}
          </div>
          <div class="card mt-8" style="background:linear-gradient(135deg,#FAF5FF,#FFF1F5);">
            <div class="flex items-center justify-between flex-wrap gap-4">
              <div>
                <h3 style="font-size:20px;">Layered System Architecture</h3>
                <p class="text-secondary mt-1">Presentation (Web, Mobile, Admin) → Application Layer → Relationship Intelligence (MRIS™) → Encrypted Data → IAM &amp; Governance.</p>
              </div>
              <a href="#/admin" class="btn btn-primary">Inspect Admin Portal →</a>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderAICompatibility() {
    const state = window.MilaraStore.getState();
    const dims = window.MILARA_CONFIG.mcmDimensions;
    const cand = state.candidates[0];
    const comp = window.MilaraStore.computeCompatibility(cand);

    return `
      <section class="section-dark section-sm">
        <div class="container">
          <div class="eyebrow">MCM™ &amp; MCI™ Interactive Explorer</div>
          <h1 class="section-title" style="font-size:clamp(30px,4vw,46px);">See how explainable compatibility works</h1>
          <p class="section-subtitle mt-2">Adjust any of your 10 dimension priorities below and watch the live advisory radar compare against a verified profile (${esc(cand.name)}).</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="grid-12 items-start">
            <div class="col-7">
              <div class="card">
                <div class="flex items-center justify-between mb-4">
                  <h3 style="font-size:19px;">Your 10-Dimension Profile Sliders</h3>
                  <span class="badge badge-emerald mono">Live Preview</span>
                </div>
                <div class="grid-12" style="gap:16px;">
                  ${dims.map((d) => {
                    const val = state.currentUser.mcmScores[d.key] ?? 80;
                    return `
                      <div class="col-6">
                        <div class="flex justify-between items-center mb-1">
                          <label for="slider-${esc(d.short)}" class="form-label" style="font-size:12.5px;">${esc(d.key)}</label>
                          <span class="mono font-bold text-violet" id="slider-val-${esc(d.short)}" style="font-size:12.5px;">${val}</span>
                        </div>
                        <input type="range" min="40" max="100" value="${val}" id="slider-${esc(d.short)}"
                               data-action="mcm-slider" data-dim="${esc(d.key)}" data-short="${esc(d.short)}"
                               style="width:100%;accent-color:var(--violet);">
                        <div class="form-hint">${esc(d.objective)} • ${esc(d.signals)}</div>
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            </div>
            <div class="col-5">
              <div class="card" style="position:sticky;top:92px;">
                <div class="flex items-center justify-between">
                  <div>
                    <div class="eyebrow" style="margin-bottom:4px;">Advisory Index vs. ${esc(cand.name)}</div>
                    <div class="kpi-value" id="explorer-overall-score">${comp.overall}%</div>
                  </div>
                  ${window.MilaraCharts.ring(comp.overall, { size: 68, stroke: 6 })}
                </div>
                <div id="explorer-radar-box" class="mt-4">
                  ${window.MilaraCharts.radar(state.currentUser.mcmScores, cand.mcmScores, { size: 320 })}
                </div>
                <div class="flex justify-center gap-4 mt-2" style="font-size:12px;">
                  <span class="flex items-center gap-1"><span style="width:10px;height:10px;border-radius:50%;background:var(--violet);display:inline-block;"></span> You</span>
                  <span class="flex items-center gap-1"><span style="width:10px;height:10px;border-radius:50%;background:var(--rose);display:inline-block;"></span> ${esc(cand.name)}</span>
                </div>
                <div class="alert alert-gold mt-4" style="font-size:12.5px;">
                  <strong>Responsible AI Note:</strong> MCM™ scores guide meaningful reflection—they never predict or guarantee relationship outcomes.
                </div>
                <a href="#/app/interview" class="btn btn-violet btn-block mt-4">Refine via Gemini MAP™ Interview →</a>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderTrust() {
    return `
      <section class="section-dark section-sm">
        <div class="container">
          <div class="eyebrow">MEDS™ Vol 31 &amp; Corporate Constitution</div>
          <h1 class="section-title" style="font-size:clamp(30px,4vw,46px);">Trust, Safety &amp; Governance</h1>
          <p class="section-subtitle mt-2">Every feature at Milara passes the Milara Decision Test: Does it increase trust, improve decision quality, explain itself, and respect privacy?</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="grid-12 mb-8">
            <div class="col-4"><div class="card" style="height:100%;"><span class="badge badge-emerald">Privacy by Design</span><h3 class="mt-3" style="font-size:19px;">Minimal data, explicit consent</h3><p class="text-secondary mt-2" style="font-size:14px;">Collect only defined attributes, allow granular photo and contact controls, support instant JSON data exports, and maintain audit trails.</p></div></div>
            <div class="col-4"><div class="card" style="height:100%;"><span class="badge badge-violet">Responsible AI</span><h3 class="mt-3" style="font-size:19px;">Human-centered decision support</h3><p class="text-secondary mt-2" style="font-size:14px;">AI assists; humans decide. We require explainable outputs, bias reviews, human oversight for high-impact decisions, and opt-out controls.</p></div></div>
            <div class="col-4"><div class="card" style="height:100%;"><span class="badge badge-coral">Content Safety</span><h3 class="mt-3" style="font-size:19px;">Zero tolerance for fraud</h3><p class="text-secondary mt-2" style="font-size:14px;">Layered MVT™ verification, duplicate photo hashing, behavioral risk scoring, and one-click block &amp; report protect every member.</p></div></div>
          </div>

          <div class="eyebrow">The 12 Core Principles</div>
          <h2 class="section-title mb-6">Milara Corporate Constitution</h2>
          <div class="grid-12">
            ${window.MILARA_CONFIG.principles.map((p) => `
              <div class="col-4">
                <div class="card card-compact" style="height:100%;">
                  <div class="mono text-gold font-bold" style="font-size:12px;">PRINCIPLE ${p.num}</div>
                  <h4 style="font-size:16px;margin-top:6px;">${esc(p.title)}</h4>
                  <p class="text-secondary mt-2" style="font-size:13.5px;">${esc(p.desc)}</p>
                </div>
              </div>
            `).join('')}
          </div>

          <div class="flex flex-wrap gap-3 mt-8">
            <button class="btn btn-outline" data-action="open-legal" data-doc="privacy">Privacy Policy</button>
            <button class="btn btn-outline" data-action="open-legal" data-doc="aiNotice">AI Transparency Notice</button>
            <button class="btn btn-outline" data-action="open-legal" data-doc="guidelines">Community Guidelines</button>
            <button class="btn btn-outline" data-action="open-legal" data-doc="terms">Terms of Service</button>
          </div>
        </div>
      </section>
    `;
  }

  function renderPricing() {
    const state = window.MilaraStore.getState();
    const current = state.currentUser.membership;

    return `
      <section class="section-dark section-sm">
        <div class="container">
          <div class="eyebrow">Freemium Membership Model</div>
          <h1 class="section-title" style="font-size:clamp(30px,4vw,46px);">Transparent pricing. Zero hidden traps.</h1>
          <p class="section-subtitle mt-2">Start free with verified onboarding and upgrade only when you want full AI compatibility briefs or dedicated concierge matchmaking.</p>
          <div class="flex items-center gap-3 mt-6">
            <button class="btn btn-sm ${billingCycle === 'monthly' ? 'btn-emerald' : 'btn-outline-dark'}" data-action="set-billing" data-cycle="monthly">Monthly</button>
            <button class="btn btn-sm ${billingCycle === 'annual' ? 'btn-emerald' : 'btn-outline-dark'}" data-action="set-billing" data-cycle="annual">Annual (Save 20%)</button>
          </div>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="grid-12">
            ${window.MILARA_CONFIG.pricingTiers.map((t) => {
              const price = billingCycle === 'annual' ? t.annual : t.monthly;
              const isCurrent = current === t.id;
              return `
                <div class="col-3">
                  <div class="card pricing-card ${t.style === 'featured' ? 'featured' : t.style === 'elite' ? 'elite' : ''}">
                    <div>
                      <div class="flex items-center justify-between gap-2">
                        <h3 style="font-size:21px;">${esc(t.name)}</h3>
                        <span class="badge ${t.style === 'elite' ? 'badge-dark-gold' : t.style === 'featured' ? 'badge-violet' : 'badge-slate'}">${esc(t.badge)}</span>
                      </div>
                      <p class="mt-2" style="font-size:13.5px;${t.style === 'elite' ? '' : 'color:var(--text-secondary);'}">${esc(t.summary)}</p>
                      <div class="mt-4">
                        <span class="price-num">${price === 0 ? '₹0' : '₹' + price.toLocaleString('en-IN')}</span>
                        <span class="text-muted" style="font-size:13px;${t.style === 'elite' ? 'color:#94A3B8;' : ''}"> / month</span>
                      </div>
                      <ul class="feature-list">
                        ${t.features.map((f) => `<li><span style="color:var(--emerald);font-weight:800;">✓</span><span>${esc(f)}</span></li>`).join('')}
                      </ul>
                    </div>
                    <button class="btn btn-block ${isCurrent ? 'btn-outline' : t.style === 'featured' ? 'btn-violet' : t.style === 'elite' ? 'btn-gold' : 'btn-primary'}"
                            data-action="select-plan" data-plan="${esc(t.id)}" ${isCurrent ? 'disabled' : ''}>
                      ${isCurrent ? 'Current Active Plan ✓' : esc(t.cta)}
                    </button>
                  </div>
                </div>
              `;
            }).join('')}
          </div>
          <p class="text-muted mt-6" style="font-size:13px;text-align:center;">Demo note: Switching plans updates your active MVP tier immediately so you can explore every unlocked feature. Real Razorpay/Stripe checkout plugs in during production rollout.</p>
        </div>
      </section>
    `;
  }

  function renderAbout() {
    return `
      <section class="section-dark section-sm">
        <div class="container">
          <div class="eyebrow">About Milara</div>
          <h1 class="section-title" style="font-size:clamp(30px,4vw,46px);">Building an institution, not just a startup.</h1>
          <p class="section-subtitle mt-2">Our North Star Principle: every feature should help people make a better life decision—not simply spend more time on our platform.</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="grid-12">
            <div class="col-6">
              <div class="card" style="height:100%;">
                <span class="badge badge-emerald">Vision</span>
                <h3 class="mt-3" style="font-size:22px;">India’s most trusted Relationship Intelligence platform</h3>
                <p class="text-secondary mt-3">Empowering individuals and families to make one of life’s most important decisions with confidence, transparency, and integrity.</p>
              </div>
            </div>
            <div class="col-6">
              <div class="card" style="height:100%;">
                <span class="badge badge-violet">Mission</span>
                <h3 class="mt-3" style="font-size:22px;">Verified identity × Behavioral science × Responsible AI</h3>
                <p class="text-secondary mt-3">We replace opaque profile scrolling with layered verification, structured 10-dimension compatibility assessment, and empathetic human-centric matchmaking.</p>
              </div>
            </div>
          </div>
          <div class="card mt-6">
            <div class="eyebrow">Long-Term Relationship Ecosystem</div>
            <h3 style="font-size:22px;">Beyond Matchmaking</h3>
            <div class="flex flex-wrap gap-2 mt-4">
              ${['Wedding Vendor Partnerships', 'Financial Planning for Couples', 'Relationship Coaching', 'Family Advisory Services', 'International NRI Matchmaking', 'AI-Powered Relationship Guidance', 'Corporate HR Programs'].map((e) => `<span class="chip">${e}</span>`).join('')}
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderInvestors() {
    const projs = window.MILARA_CONFIG.projections;
    return `
      <section class="section-dark section-sm">
        <div class="container">
          <div class="eyebrow">Investor Relations • eBRD™ Executive Edition</div>
          <h1 class="section-title" style="font-size:clamp(30px,4vw,46px);">Trust as a durable moat in digital matchmaking</h1>
          <p class="section-subtitle mt-2">Directional Year 1–3 projections, phased execution roadmap, and modular architecture built for disciplined growth.</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="grid-12 mb-6">
            <div class="col-6">
              <div class="card">
                <h3 style="font-size:18px;" class="mb-2">Illustrative Revenue Growth (₹ Lakhs)</h3>
                ${window.MilaraCharts.barChart(projs.map((p, i) => ({
                  label: p.year,
                  value: p.numericRev,
                  display: p.revenue,
                  color: i === 0 ? '#6D40EC' : i === 1 ? '#FF567F' : '#E8A923',
                })), { height: 220 })}
              </div>
            </div>
            <div class="col-6">
              <div class="card">
                <h3 style="font-size:18px;" class="mb-2">Registered User Trajectory</h3>
                ${window.MilaraCharts.barChart(projs.map((p, i) => ({
                  label: p.year,
                  value: p.numericUsers,
                  display: p.users,
                  color: i === 0 ? '#3E277A' : i === 1 ? '#6D40EC' : '#FF567F',
                })), { height: 220 })}
              </div>
            </div>
          </div>

          <div class="card">
            <h3 style="font-size:19px;" class="mb-4">Financial Projection &amp; Growth Roadmap (Illustrative)</h3>
            <div class="table-wrap">
              <table class="milara-table">
                <thead><tr><th>Horizon</th><th>Registered Users</th><th>Paid Members</th><th>Est. Revenue</th><th>Key Objectives</th></tr></thead>
                <tbody>
                  ${projs.map((p) => `
                    <tr>
                      <td class="font-bold">${p.year}</td>
                      <td class="mono">${p.users}</td>
                      <td class="mono">${p.paid}</td>
                      <td class="mono font-bold text-emerald">${p.revenue}</td>
                      <td class="text-secondary">${esc(p.milestone)}</td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
            <p class="text-muted mt-3" style="font-size:12.5px;">These figures are directional estimates from the Milara Business Proposal and should be refined around pricing, conversion, CAC, and retention assumptions.</p>
          </div>

          <div class="grid-12 mt-6">
            <div class="col-6">
              <div class="card" style="height:100%;">
                <h3 style="font-size:18px;">8 Revenue Streams</h3>
                <ol class="mt-3 text-secondary" style="font-size:14px;padding-left:20px;line-height:1.9;">
                  <li>Premium subscriptions (Gold / Platinum)</li>
                  <li>Elite Concierge matchmaking services</li>
                  <li>Wedding vendor partnerships</li>
                  <li>Financial services partnerships</li>
                  <li>Wedding planning referrals</li>
                  <li>Relationship coaching</li>
                  <li>Corporate employee programs</li>
                  <li>Selective, premium brand sponsorships</li>
                </ol>
              </div>
            </div>
            <div class="col-6">
              <div class="card" style="height:100%;">
                <h3 style="font-size:18px;">Capital Allocation Priorities</h3>
                <div class="flex-col gap-3 mt-4">
                  ${[
                    { label: 'Product & AI Engineering', pct: 38, color: 'emerald' },
                    { label: 'Growth & Strategic Partnerships', pct: 26, color: '' },
                    { label: 'Trust, Verification & Cloud Infra', pct: 18, color: 'gold' },
                    { label: 'Customer Support & Operations', pct: 12, color: 'coral' },
                    { label: 'Legal, Compliance & Working Capital', pct: 6, color: '' },
                  ].map((a) => `
                    <div>
                      <div class="flex justify-between" style="font-size:13px;margin-bottom:4px;"><span>${a.label}</span><span class="mono font-bold">${a.pct}%</span></div>
                      <div class="progress-track"><div class="progress-fill ${a.color}" style="width:${a.pct}%;"></div></div>
                    </div>
                  `).join('')}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  function renderContact() {
    return `
      <section class="section-dark section-sm">
        <div class="container">
          <div class="eyebrow">Contact &amp; Partnerships</div>
          <h1 class="section-title" style="font-size:clamp(30px,4vw,46px);">Talk to the Milara team</h1>
          <p class="section-subtitle mt-2">Questions about founding membership, Elite Concierge, university/corporate partnerships, or investor briefings.</p>
        </div>
      </section>
      <section class="section">
        <div class="container">
          <div class="grid-12">
            <div class="col-7">
              <div class="card">
                <form id="contact-form" class="flex-col gap-4">
                  <div class="grid-12" style="gap:14px;">
                    <div class="col-6 form-group"><label class="form-label">Your Name</label><input class="input" name="name" required placeholder="Full name"></div>
                    <div class="col-6 form-group"><label class="form-label">Email</label><input class="input" type="email" name="email" required placeholder="name@domain.com"></div>
                  </div>
                  <div class="form-group">
                    <label class="form-label">Inquiry Topic</label>
                    <select class="select" name="topic">
                      <option>Founding Member Waitlist</option>
                      <option>Elite Concierge Matchmaking</option>
                      <option>Investor Briefing / Data Room</option>
                      <option>University / Corporate HR Partnership</option>
                      <option>Privacy &amp; Data Protection Request</option>
                    </select>
                  </div>
                  <div class="form-group"><label class="form-label">Message</label><textarea class="textarea" name="message" required placeholder="How can we help?"></textarea></div>
                  <button class="btn btn-primary btn-lg" type="submit">Send Inquiry</button>
                </form>
              </div>
            </div>
            <div class="col-5">
              <div class="flex-col gap-4">
                <div class="card"><div class="eyebrow">Channels</div><h4 class="mb-2">Direct Contacts</h4><p class="text-secondary" style="font-size:14px;">Members: <span class="mono">hello@milara.in</span><br>Trust &amp; Privacy: <span class="mono">privacy@milara.in</span><br>Investors: <span class="mono">investors@milara.in</span></p></div>
                <div class="card"><div class="eyebrow">Launch Hubs</div><h4 class="mb-2">Phase 1 Focus Cities</h4><div class="flex flex-wrap gap-2 mt-2">${['Bengaluru', 'Mumbai', 'Pune', 'Hyderabad', 'Delhi NCR', 'Chennai', 'London (NRI)', 'San Francisco (NRI)'].map((c) => `<span class="chip">${c}</span>`).join('')}</div></div>
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  return {
    renderHome,
    renderPlatform,
    renderAICompatibility,
    renderTrust,
    renderPricing,
    renderAbout,
    renderInvestors,
    renderContact,
    setBilling(cycle) { billingCycle = cycle; },
    cyclePreview() { previewMatchIdx += 1; },
  };
})();

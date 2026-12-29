/* ============================================================================
   Milara Platform Views — Auth/OTP, Dashboard, Match Detail (MER™),
   MAP™ AI Interview, MVT™ Verification, Profile, Chat, Notifications, Settings
   ============================================================================ */
window.MilaraPlatformViews = (() => {
  const esc = (s) => window.MilaraStore.esc(s);

  let filters = { q: '', tab: 'all', city: 'all', minScore: 60 };
  let slowMatchMode = false;
  let activeConvoCandidateId = null;
  let merCache = {}; // candidateId -> { mode, model, data }
  let startersCache = {}; // candidateId -> { mode, model, data }
  let authStep = 1;
  let pendingAuthEmail = '';
  let generatedOtp = '482910';

  function sidebar(activeRoute) {
    const state = window.MilaraStore.getState();
    const u = state.currentUser;
    const unreadMsg = window.MilaraStore.getUnreadMessagesCount();
    const unreadNotif = window.MilaraStore.getUnreadNotificationsCount();
    const pendingVerif = state.adminData.verificationQueue.filter((v) => v.status === 'pending').length;

    const item = (route, label, icon, count = 0) => `
      <a href="#/app/${route}" class="sidebar-link ${activeRoute === route ? 'active' : ''}">
        <span class="sidebar-link-inner"><span>${icon}</span><span>${label}</span></span>
        ${count > 0 ? `<span class="badge-count">${count}</span>` : ''}
      </a>
    `;

    return `
      <aside class="app-sidebar" aria-label="Platform navigation">
        <div class="user-mini-card">
          <div class="avatar avatar-sm avatar-verified-ring" style="background:${u.avatarGradient};">${esc(u.initials)}</div>
          <div style="min-width:0;flex:1;">
            <div class="font-bold" style="font-size:13px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(u.name)}</div>
            <div class="flex items-center gap-1 mt-1">
              <span class="badge badge-gold" style="padding:2px 6px;font-size:10px;">${esc(u.membership)}</span>
              <span class="badge badge-emerald" style="padding:2px 6px;font-size:10px;">MVT L${u.mvtLevel}</span>
            </div>
          </div>
        </div>

        <div class="sidebar-section-label">Matchmaking</div>
        ${item('dashboard', 'Compatibility', '◈')}
        ${item('interview', 'MAP™ AI Interview', '✦', Math.max(0, 10 - (u.coveredDimensions || []).length))}
        ${item('messages', 'Messages', '✉', unreadMsg)}
        ${item('notifications', 'Notifications', '◉', unreadNotif)}

        <div class="sidebar-section-label">Identity &amp; Control</div>
        ${item('verification', 'MVT™ Verification', '✓')}
        ${item('profile', 'My Profile', '◎')}
        ${item('settings', 'Privacy &amp; AI', '⚙')}

        <div class="sidebar-section-label">Governance</div>
        <a href="#/admin" class="sidebar-link">
          <span class="sidebar-link-inner"><span>▤</span><span>Admin Portal</span></span>
          ${pendingVerif > 0 ? `<span class="badge-count">${pendingVerif}</span>` : ''}
        </a>
        <a href="#/" class="sidebar-link">
          <span class="sidebar-link-inner"><span>←</span><span>Public Site</span></span>
        </a>
      </aside>
    `;
  }

  function wrapShell(activeRoute, content) {
    return `
      <div class="app-shell">
        ${sidebar(activeRoute)}
        <div class="app-main">${content}</div>
      </div>
    `;
  }

  /* ---- 1. Auth & OTP Onboarding ---- */
  function renderAuth(mode = 'register') {
    const isLogin = mode === 'login';
    return `
      <section class="section" style="min-height:calc(100vh - var(--header-h));display:flex;align-items:center;">
        <div class="container">
          <div class="grid-12 items-center" style="gap:36px;">
            <div class="col-5">
              <div class="eyebrow">Trusted Onboarding • BR-001</div>
              <h1 class="section-title" style="font-size:36px;">${isLogin ? 'Welcome back to Milara' : 'Start with trust, not swipe fatigue.'}</h1>
              <p class="text-secondary mt-3">Every Milara journey follows our privacy-by-design sequence: OTP identity confirmation → explicit consent → MVT™ verification → Gemini MAP™ adaptive interview.</p>
              <div class="card card-muted mt-6">
                <div class="mono text-emerald font-bold" style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;">Demo Quick Access</div>
                <p class="text-secondary mt-1" style="font-size:13.5px;">Already exploring? Jump directly into Aarav Deshmukh’s verified Platinum demo profile.</p>
                <a href="#/app/dashboard" class="btn btn-primary btn-sm mt-3">Enter Demo Workspace →</a>
              </div>
            </div>
            <div class="col-7">
              <div class="card" style="padding:32px;">
                <div class="stepper mb-6">
                  <div class="step-item ${authStep === 1 ? 'active' : 'done'}"><span class="step-num">1</span>${isLogin ? 'Credentials' : 'Account & Consent'}</div>
                  <div class="step-item ${authStep === 2 ? 'active' : authStep > 2 ? 'done' : ''}"><span class="step-num">2</span>OTP Verification</div>
                  <div class="step-item ${authStep === 3 ? 'active' : ''}"><span class="step-num">3</span>Launch MAP™</div>
                </div>

                ${authStep === 1 ? `
                  <form id="auth-step1-form" class="flex-col gap-4">
                    ${isLogin ? '' : `
                      <div class="grid-12" style="gap:12px;">
                        <div class="col-6 form-group"><label class="form-label">Full Name</label><input class="input" name="name" placeholder="e.g., Aarav Deshmukh" required value="Aarav Deshmukh"></div>
                        <div class="col-6 form-group"><label class="form-label">Current City</label><input class="input" name="city" placeholder="Bengaluru / London" required value="Bengaluru"></div>
                      </div>
                    `}
                    <div class="grid-12" style="gap:12px;">
                      <div class="col-7 form-group"><label class="form-label">Email Address</label><input class="input" type="email" name="email" required placeholder="you@domain.com" value="aarav.deshmukh@milara.demo"></div>
                      <div class="col-5 form-group"><label class="form-label">Mobile (for OTP)</label><input class="input" name="phone" required placeholder="+91 98201 44190" value="+91 98201 44190"></div>
                    </div>
                    ${isLogin ? '' : `
                      <label class="checkbox-row">
                        <input type="checkbox" required checked>
                        <span>I agree to Milara’s <button type="button" class="text-violet font-semibold" data-action="open-legal" data-doc="terms">Terms of Service</button> and <button type="button" class="text-violet font-semibold" data-action="open-legal" data-doc="privacy">Privacy Policy</button> (minimal data collection, revocable consent).</span>
                      </label>
                      <label class="checkbox-row">
                        <input type="checkbox" checked name="mrlConsent">
                        <span>Optional: Enable MRL™ consented feedback so Milara improves future recommendations responsibly.</span>
                      </label>
                    `}
                    <button type="submit" class="btn btn-emerald btn-lg mt-2">Send Verification OTP →</button>
                    <div class="text-muted" style="font-size:13px;text-align:center;">
                      ${isLogin ? 'New to Milara? <a href="#/auth/register" class="text-violet font-semibold">Create verified account</a>' : 'Already have an account? <a href="#/auth/login" class="text-violet font-semibold">Sign in</a>'}
                    </div>
                  </form>
                ` : authStep === 2 ? `
                  <form id="auth-otp-form" class="flex-col gap-4">
                    <div class="alert alert-violet">
                      <div><strong>Demo OTP Sent:</strong> Enter <span class="mono font-bold">${generatedOtp}</span> to verify <span class="mono">${esc(pendingAuthEmail)}</span>. (Simulated SMS/Email OTP gateway)</div>
                    </div>
                    <div class="form-group">
                      <label class="form-label">6-Digit OTP Code</label>
                      <input class="input mono" name="otp" maxlength="6" value="${generatedOtp}" style="font-size:20px;letter-spacing:0.3em;text-align:center;" required>
                    </div>
                    <div class="flex gap-3">
                      <button type="button" class="btn btn-outline" data-action="auth-back">← Back</button>
                      <button type="submit" class="btn btn-primary btn-lg" style="flex:1;">Verify OTP &amp; Continue</button>
                    </div>
                  </form>
                ` : `
                  <div class="flex-col items-center gap-4" style="text-align:center;padding:12px 0;">
                    <div style="width:64px;height:64px;border-radius:50%;background:var(--emerald-soft);color:var(--emerald-dark);display:flex;align-items:center;justify-content:center;font-size:28px;font-weight:800;">✓</div>
                    <h3 style="font-size:24px;">Identity Contact Verified!</h3>
                    <p class="text-secondary" style="max-width:420px;">Your MVT™ contact layer is active. Next, take the adaptive Gemini MAP™ interview or browse your curated compatibility dashboard.</p>
                    <div class="flex flex-wrap gap-3 justify-center mt-2">
                      <a href="#/app/interview" class="btn btn-violet btn-lg">Start MAP™ AI Interview</a>
                      <a href="#/app/dashboard" class="btn btn-emerald btn-lg">Go to Dashboard</a>
                    </div>
                  </div>
                `}
              </div>
            </div>
          </div>
        </div>
      </section>
    `;
  }

  /* ---- 2. Compatibility Dashboard & Smart Match List ---- */
  function renderDashboard() {
    const state = window.MilaraStore.getState();
    const u = state.currentUser;
    const allWithComp = state.candidates.map((c) => ({ c, comp: window.MilaraStore.computeCompatibility(c) }));

    const filtered = allWithComp
      .filter(({ c, comp }) => {
        if (filters.tab === 'shortlisted' && !c.shortlisted) return false;
        if (filters.tab === 'mutual' && c.interestStatus !== 'accepted' && c.interestStatus !== 'received') return false;
        if (filters.tab === 'nri' && !c.nriStatus.toLowerCase().includes('nri')) return false;
        if (filters.tab === 'l4' && c.mvtBadges.length < 4) return false;
        if (comp.overall < filters.minScore) return false;
        if (filters.city !== 'all' && c.city !== filters.city) return false;
        if (filters.q.trim()) {
          const hay = `${c.name} ${c.profession} ${c.city} ${c.education} ${c.company} ${c.summary}`.toLowerCase();
          if (!hay.includes(filters.q.toLowerCase())) return false;
        }
        return true;
      })
      .sort((a, b) => b.comp.overall - a.comp.overall);

    const cities = [...new Set(state.candidates.map((c) => c.city))];
    const interviewed = (u.coveredDimensions || []).length;
    const aiLive = window.MilaraAI.isLiveEnabled();
    const displayed = slowMatchMode ? allWithComp.sort((a, b) => b.comp.overall - a.comp.overall).slice(0, 3) : filtered;
    const topPick = [...allWithComp].sort((a, b) => b.comp.overall - a.comp.overall)[0];

    const content = `
      <div class="flex justify-between items-start flex-wrap gap-4 mb-6">
        <div>
          <div class="eyebrow">MCI™ Compatibility Dashboard</div>
          <h1 style="font-size:28px;font-weight:800;">Good day, ${esc(u.name.split(' ')[0])}</h1>
          <p class="text-secondary mt-1">Verified, active profiles ranked by explainable 10D alignment—zero ghost accounts, free mutual chat.</p>
        </div>
        <div class="flex flex-wrap gap-2">
          <button class="btn btn-sm ${slowMatchMode ? 'btn-emerald' : 'btn-outline'}" data-action="toggle-slow-match">
            ${slowMatchMode ? '✦ Slow Match™ ON (Top 3)' : '✦ Enable Slow Match™'}
          </button>
          <a href="#/app/interview" class="btn btn-violet btn-sm">MAP™ (${interviewed}/10)</a>
          <button class="btn btn-outline btn-sm" data-action="open-ai-settings">${aiLive ? '● Gemini Live' : '◐ AI Settings'}</button>
        </div>
      </div>

      ${topPick ? `
        <div class="slow-match-banner mb-6" data-reveal>
          <div class="flex items-center justify-between flex-wrap gap-4">
            <div class="flex items-center gap-4" style="min-width:0;">
              <div class="avatar avatar-lg avatar-verified-ring" style="background:${topPick.c.avatarGradient};">${esc(topPick.c.initials)}</div>
              <div style="min-width:0;">
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="badge badge-gold mono">★ Today’s Curated Pick</span>
                  <span class="badge badge-emerald" style="font-size:10.5px;"><span class="pulse-dot" style="width:6px;height:6px;"></span> ${topPick.c.responseRate || 94}% replies ${esc(topPick.c.avgReplyTime || '< 4h')}</span>
                </div>
                <div class="font-bold mt-1" style="font-size:18px;">${esc(topPick.c.name)}, ${topPick.c.age} — ${esc(topPick.c.profession)}</div>
                <div class="text-secondary" style="font-size:13px;">${esc(topPick.c.mobilityMatch || topPick.c.city)} • Strongest overlap: <strong>${esc(topPick.comp.topStrengths[0].key)} (${topPick.comp.topStrengths[0].alignment}%)</strong></div>
              </div>
            </div>
            <div class="flex items-center gap-3">
              ${window.MilaraCharts.ring(topPick.comp.overall, { size: 58, stroke: 5 })}
              <a href="#/app/matches/${topPick.c.id}" class="btn btn-primary btn-sm">Inspect Match →</a>
            </div>
          </div>
        </div>
      ` : ''}

      <!-- KPI Strip -->
      <div class="grid-12 mb-6" style="gap:16px;">
        <div class="col-3"><div class="card card-compact kpi-card"><div class="kpi-label">Profile Completion</div><div class="kpi-value">${u.profileCompletion}%</div><div class="progress-track mt-1"><div class="progress-fill" style="width:${u.profileCompletion}%;"></div></div></div></div>
        <div class="col-3"><div class="card card-compact kpi-card"><div class="kpi-label">MVT™ Trust Layer</div><div class="kpi-value text-emerald">Level ${u.mvtLevel}/4</div><div class="form-hint">4 verified checks active</div></div></div>
        <div class="col-3"><div class="card card-compact kpi-card"><div class="kpi-label">MAP™ Dimensions</div><div class="kpi-value text-violet">${interviewed}/10</div><div class="form-hint">Adaptively assessed</div></div></div>
        <div class="col-3"><div class="card card-compact kpi-card"><div class="kpi-label">Active Shortlist</div><div class="kpi-value text-gold">${state.candidates.filter((c) => c.shortlisted).length}</div><div class="form-hint">${state.candidates.filter((c) => c.interestStatus === 'received').length} awaiting reply</div></div></div>
      </div>

      ${!aiLive ? `
        <div class="alert alert-gold mb-6">
          <span style="font-size:18px;">✦</span>
          <div style="flex:1;"><strong>Live Gemini API Ready:</strong> Running in Local Advisory fallback right now. Add your <code>GEMINI_API_KEY</code> in <button class="font-bold text-gold" data-action="open-ai-settings" style="text-decoration:underline;">AI Settings</button> (or <code>.env</code>) to activate live Gemini MAP™ interviews, MER™ briefs, and conversation starters.</div>
        </div>
      ` : ''}

      <!-- Search & Filter Bar -->
      <div class="card card-compact mb-6">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="flex flex-wrap gap-2">
            ${[
              ['all', `All (${state.candidates.length})`],
              ['shortlisted', 'Shortlisted'],
              ['mutual', 'Mutual & Received'],
              ['nri', 'Global NRIs'],
              ['l4', 'MVT™ Level 4'],
            ].map(([k, lbl]) => `<button class="chip ${filters.tab === k ? 'active' : ''}" data-action="dash-tab" data-tab="${k}">${lbl}</button>`).join('')}
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <input class="input" id="dash-search" placeholder="Search role, city, college…" value="${esc(filters.q)}" style="width:210px;padding:7px 12px;font-size:13px;">
            <select class="select" id="dash-city" style="width:150px;padding:7px 10px;font-size:13px;">
              <option value="all">All Cities</option>
              ${cities.map((c) => `<option value="${esc(c)}" ${filters.city === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}
            </select>
            <label class="flex items-center gap-2 text-muted" style="font-size:12.5px;">
              Min <span class="mono font-bold text-violet" id="min-score-label">${filters.minScore}%</span>
              <input type="range" min="60" max="92" value="${filters.minScore}" id="dash-min-score" style="width:84px;accent-color:var(--violet);">
            </label>
          </div>
        </div>
      </div>

      <!-- Candidate Grid -->
      ${displayed.length === 0 ? `
        <div class="card" style="text-align:center;padding:48px 24px;">
          <h3>No profiles match those filters</h3>
          <p class="text-secondary mt-2">Try widening your city or minimum MCI™ advisory threshold.</p>
          <button class="btn btn-outline mt-4" data-action="dash-reset-filters">Reset Filters</button>
        </div>
      ` : `
        ${slowMatchMode ? `<div class="alert alert-violet mb-4"><span>✦</span><div><strong>Slow Match™ Anti-Burnout Mode is active:</strong> Showing only your top 3 highest-alignment, recently active profiles today so you can invest thoughtful energy instead of scrolling endlessly.</div></div>` : ''}
        <div class="grid-12">
          ${displayed.map(({ c, comp }) => `
            <div class="col-6">
              <div class="card card-hover" style="height:100%;display:flex;flex-direction:column;justify-content:space-between;">
                <div>
                  <div class="flex items-start justify-between gap-3">
                    <div class="flex items-center gap-3" style="min-width:0;">
                      <div class="avatar avatar-md avatar-verified-ring" style="background:${c.avatarGradient};">${esc(c.initials)}</div>
                      <div style="min-width:0;">
                        <div class="flex items-center gap-2 flex-wrap">
                          <h3 style="font-size:18px;">${esc(c.name)}, ${c.age}</h3>
                          <span class="badge badge-emerald" style="font-size:10.5px;">✓ MVT ${c.trustScore}</span>
                        </div>
                        <div class="text-secondary" style="font-size:13px;">${esc(c.profession)}</div>
                        <div class="text-muted" style="font-size:12px;">${esc(c.city)} • ${esc(c.education)}</div>
                      </div>
                    </div>
                    ${window.MilaraCharts.ring(comp.overall, { size: 58, stroke: 5 })}
                  </div>

                  <!-- Anti-Ghosting & Mobility Bar -->
                  <div class="flex flex-wrap gap-2 mt-3" style="font-size:11.5px;">
                    <span class="badge badge-slate" style="font-size:10.5px;"><span class="pulse-dot" style="width:6px;height:6px;"></span> ${c.responseRate || 92}% replies ${esc(c.avgReplyTime || '< 6h')}</span>
                    <span class="badge badge-gold" style="font-size:10.5px;">✈ ${esc(c.mobilityMatch || c.nriStatus)}</span>
                  </div>

                  <p class="text-secondary mt-3" style="font-size:13.5px;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden;">${esc(c.summary)}</p>

                  <!-- Top 3 Transparent Dimension Chips -->
                  <div class="flex flex-wrap gap-2 mt-3">
                    ${comp.topStrengths.map((s) => `<span class="badge badge-violet mono" style="font-size:11px;">${esc(s.short)} ${s.alignment}%</span>`).join('')}
                    ${c.interestStatus === 'accepted' ? '<span class="badge badge-emerald">Mutual Match</span>' : c.interestStatus === 'received' ? '<span class="badge badge-gold">Interest Received</span>' : c.interestStatus === 'sent' ? '<span class="badge badge-slate">Interest Sent</span>' : ''}
                  </div>
                </div>

                <div class="flex items-center justify-between gap-2 mt-4 pt-3" style="border-top:1px solid var(--border);padding-top:14px;">
                  <div class="flex gap-2">
                    <button class="btn btn-sm ${c.shortlisted ? 'btn-gold' : 'btn-outline'}" data-action="toggle-shortlist" data-id="${c.id}">
                      ${c.shortlisted ? '★ Shortlisted' : '☆ Shortlist'}
                    </button>
                    ${c.interestStatus === 'none' ? `<button class="btn btn-emerald btn-sm" data-action="send-interest" data-id="${c.id}">Send Interest</button>`
                      : c.interestStatus === 'received' ? `<button class="btn btn-emerald btn-sm" data-action="accept-interest" data-id="${c.id}">Accept Interest</button>`
                      : `<a href="#/app/messages" class="btn btn-outline btn-sm" data-action="open-chat-with" data-id="${c.id}">Message</a>`}
                  </div>
                  <a href="#/app/matches/${c.id}" class="btn btn-primary btn-sm">MER™ Brief →</a>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      `}
    `;

    return wrapShell('dashboard', content);
  }

  /* ---- 3. Match Detail & MER™ Explainable Brief ---- */
  function renderMatchDetail(candidateId) {
    const state = window.MilaraStore.getState();
    const c = window.MilaraStore.getCandidateById(candidateId) || state.candidates[0];
    const u = state.currentUser;
    const comp = window.MilaraStore.computeCompatibility(c);
    const cachedMer = merCache[c.id];

    const content = `
      <div class="flex items-center justify-between flex-wrap gap-3 mb-4">
        <a href="#/app/dashboard" class="btn btn-ghost btn-sm">← Back to Compatibility Dashboard</a>
        <div class="flex gap-2">
          <button class="btn btn-sm ${c.shortlisted ? 'btn-gold' : 'btn-outline'}" data-action="toggle-shortlist" data-id="${c.id}">${c.shortlisted ? '★ Shortlisted' : '☆ Shortlist'}</button>
          <button class="btn btn-sm btn-coral" data-action="report-profile" data-id="${c.id}">⚑ Report</button>
        </div>
      </div>

      <!-- Profile Header Card -->
      <div class="card mb-6" style="background:radial-gradient(circle at 85% 20%,rgba(255,86,127,0.3),transparent 45%),linear-gradient(135deg,#19173B 0%,#301E56 100%);color:#fff;border:none;box-shadow:var(--shadow-lg);">
        <div class="flex items-center justify-between flex-wrap gap-6">
          <div class="flex items-center gap-5">
            <div class="avatar avatar-xl" style="background:${c.avatarGradient};box-shadow:0 0 0 3px rgba(255,141,168,0.75);">${esc(c.initials)}</div>
            <div>
              <div class="flex items-center gap-2 flex-wrap">
                <h1 style="font-size:28px;color:#fff;">${esc(c.name)}, ${c.age}</h1>
                <span class="badge badge-dark-emerald">✓ Trust ${c.trustScore}/100</span>
                <span class="badge badge-dark-gold">${esc(c.membership)}</span>
              </div>
              <div style="font-size:15px;color:#E2E8F0;margin-top:4px;">${esc(c.profession)} • ${esc(c.company)}</div>
              <div style="font-size:13px;color:#94A3B8;margin-top:3px;">${esc(c.education)} • ${esc(c.city)}, ${esc(c.country)} (${esc(c.nriStatus)})</div>
              <div class="flex flex-wrap gap-2 mt-3">
                ${c.mvtBadges.map((b) => `<span class="badge badge-dark-violet mono" style="font-size:10.5px;">✓ ${esc(b)}</span>`).join('')}
              </div>
            </div>
          </div>
          <div class="flex items-center gap-4">
            <div style="text-align:right;">
              <div class="mono" style="font-size:10.5px;color:#FFD0DC;text-transform:uppercase;letter-spacing:0.08em;">MCI™ Advisory Index</div>
              <div style="font-size:12px;color:#CBD5E1;">10-dimension weighted</div>
            </div>
            ${window.MilaraCharts.ring(comp.overall, { size: 78, stroke: 7, dark: true })}
          </div>
        </div>
        <div class="flex flex-wrap gap-3 mt-5 pt-4" style="border-top:1px solid rgba(255,255,255,0.12);">
          ${c.interestStatus === 'none' ? `<button class="btn btn-emerald" data-action="send-interest" data-id="${c.id}">Send Verified Interest</button>`
            : c.interestStatus === 'received' ? `<button class="btn btn-emerald" data-action="accept-interest" data-id="${c.id}">Accept Mutual Interest</button>`
            : `<button class="btn btn-emerald" data-action="open-chat-with" data-id="${c.id}">Open Conversation</button>`}
          <button class="btn btn-violet" id="btn-generate-mer" data-action="generate-mer" data-id="${c.id}">
            ✦ ${cachedMer ? 'Regenerate' : 'Generate'} MER™ Brief ${window.MilaraAI.isLiveEnabled() ? '(Gemini Live)' : '(Advisory)'}
          </button>
          <button class="btn btn-outline-dark" data-action="open-family-brief" data-id="${c.id}">Share Family Brief</button>
          <span class="badge badge-dark-emerald" style="align-self:center;margin-left:auto;">● ${c.responseRate || 94}% replies ${esc(c.avgReplyTime || '< 4h')} • ${esc(c.timezone || 'IST')}</span>
        </div>
      </div>

      <div class="grid-12 items-start">
        <!-- Left: Radar & 10D Breakdown -->
        <div class="col-5">
          <div class="card mb-6">
            <h3 style="font-size:18px;" class="mb-2">10-Dimension MCM™ Radar</h3>
            ${window.MilaraCharts.radar(u.mcmScores, c.mcmScores, { size: 320 })}
            <div class="flex justify-center gap-4 mt-2" style="font-size:12px;">
              <span class="flex items-center gap-1"><span style="width:10px;height:10px;border-radius:50%;background:var(--violet);display:inline-block;"></span> You (${esc(u.name.split(' ')[0])})</span>
              <span class="flex items-center gap-1"><span style="width:10px;height:10px;border-radius:50%;background:var(--rose);display:inline-block;"></span> ${esc(c.name.split(' ')[0])}</span>
            </div>
            <div class="flex-col gap-3 mt-4">
              ${comp.breakdown.map((d) => `
                <div>
                  <div class="flex justify-between" style="font-size:12.5px;margin-bottom:3px;">
                    <span class="font-semibold">${esc(d.key)}</span>
                    <span class="mono ${d.alignment >= 88 ? 'text-emerald' : d.alignment >= 78 ? 'text-violet' : 'text-gold'} font-bold">${d.alignment}%</span>
                  </div>
                  <div class="progress-track"><div class="progress-fill ${d.alignment >= 88 ? 'emerald' : d.alignment >= 78 ? '' : 'gold'}" style="width:${d.alignment}%;"></div></div>
                </div>
              `).join('')}
            </div>
          </div>

          <div class="card">
            <h4 style="font-size:15px;">About &amp; Family Context</h4>
            <p class="text-secondary mt-2" style="font-size:13.5px;">${esc(c.summary)}</p>
            <div class="mt-4" style="font-size:13px;">
              <div><strong>Intent:</strong> ${esc(c.intent)}</div>
              <div class="mt-1"><strong>Family:</strong> ${esc(c.familyNote)}</div>
              <div class="mt-1"><strong>Languages:</strong> ${esc(c.languages.join(', '))}</div>
            </div>
            <div class="flex flex-wrap gap-2 mt-4">
              ${c.mbiTraits.map((t) => `<span class="chip" style="font-size:11.5px;">${esc(t)}</span>`).join('')}
            </div>
          </div>
        </div>

        <!-- Right: MER™ Explainable Narrative + MRL Feedback -->
        <div class="col-7">
          <div class="card mb-6" id="mer-brief-card">
            <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div>
                <div class="eyebrow" style="margin-bottom:2px;">MER™ Explainable Recommendation</div>
                <h3 style="font-size:20px;">Why Milara surfaced this match</h3>
              </div>
              <span class="badge ${cachedMer?.mode === 'gemini-live' ? 'badge-emerald' : 'badge-gold'} mono">
                ${cachedMer ? (cachedMer.mode === 'gemini-live' ? `Gemini Live • ${cachedMer.model}` : 'Local Advisory') : 'Ready to Analyze'}
              </span>
            </div>

            ${!cachedMer ? `
              <div style="padding:28px;border-radius:14px;background:var(--bg);border:1px dashed var(--border-strong);text-align:center;">
                <div style="font-size:28px;margin-bottom:8px;">✦</div>
                <h4>Generate a personalized MER™ Compatibility Brief</h4>
                <p class="text-secondary mt-1" style="font-size:13.5px;max-width:420px;margin:6px auto 16px;">Analyzes both profiles across all 10 MCM™ dimensions to surface real strengths, productive differences, and thoughtful first-call questions.</p>
                <button class="btn btn-violet" data-action="generate-mer" data-id="${c.id}">Generate MER™ Analysis</button>
              </div>
            ` : `
              <div style="padding:16px;border-radius:14px;background:linear-gradient(135deg,#F7F1FF,#FFF1F5);border:1px solid #EADCF8;">
                <div class="font-bold" style="font-size:16px;color:var(--midnight);">${esc(cachedMer.data.headline)}</div>
                <p class="text-secondary mt-2" style="font-size:14px;">${esc(cachedMer.data.executiveSummary)}</p>
              </div>

              <div class="grid-12 mt-4" style="gap:16px;">
                <div class="col-6">
                  <div class="font-bold text-emerald mb-2" style="font-size:13px;">✓ Key Strengths</div>
                  <div class="flex-col gap-2">
                    ${(cachedMer.data.strengths || []).map((s) => `
                      <div style="padding:11px 12px;border-radius:10px;background:var(--emerald-soft);font-size:13px;">
                        <div class="font-bold" style="color:#065F46;">${esc(s.title)}</div>
                        <div class="text-secondary mt-1">${esc(s.detail)}</div>
                      </div>
                    `).join('')}
                  </div>
                </div>
                <div class="col-6">
                  <div class="font-bold text-coral mb-2" style="font-size:13px;">↔ Differences to Explore</div>
                  <div class="flex-col gap-2">
                    ${(cachedMer.data.differencesToExplore || []).map((d) => `
                      <div style="padding:11px 12px;border-radius:10px;background:var(--coral-soft);font-size:13px;">
                        <div class="font-bold" style="color:#8A2D19;">${esc(d.title)}</div>
                        <div class="text-secondary mt-1">${esc(d.detail)}</div>
                      </div>
                    `).join('')}
                  </div>
                </div>
              </div>

              <div class="mt-4">
                <div class="font-bold mb-2" style="font-size:13.5px;">Guided Discussion Topics</div>
                <ul style="margin:0;padding-left:18px;font-size:13.5px;color:var(--text-secondary);line-height:1.75;">
                  ${(cachedMer.data.discussionTopics || []).map((t) => `<li>${esc(t)}</li>`).join('')}
                </ul>
              </div>

              <div class="alert alert-violet mt-4" style="font-size:12.5px;">
                <div><strong>Family Alignment:</strong> ${esc(cachedMer.data.familyAlignmentNote || '')}<br><span class="text-muted">${esc(cachedMer.data.advisoryNotice || '')}</span></div>
              </div>
            `}
          </div>

          <!-- 60-Second Life-Design Chemistry Pulse -->
          <div class="card mb-6">
            <div class="flex items-center justify-between flex-wrap gap-2 mb-3">
              <div>
                <div class="eyebrow" style="margin-bottom:2px;">60-Second Chemistry Pulse • Global Edge</div>
                <h3 style="font-size:19px;">Life-Design Alignment Check</h3>
              </div>
              <span class="badge badge-emerald mono">No-Guesswork Preview</span>
            </div>
            <p class="text-secondary mb-4" style="font-size:13.5px;">Quick side-by-side alignment on the practical questions most apps leave until months later. Green = closely aligned; Amber = great topic to explore early.</p>
            <div class="chemistry-grid">
              ${Object.entries(c.alignmentPrefs || {}).map(([topic, matchVal]) => {
                const userVal = (u.alignmentPrefs && u.alignmentPrefs[topic]) || '';
                const uWords = new Set(userVal.toLowerCase().split(/\W+/).filter((w) => w.length > 3));
                const mWords = matchVal.toLowerCase().split(/\W+/).filter((w) => w.length > 3);
                const overlap = mWords.filter((w) => uWords.has(w)).length;
                const aligned = overlap >= 1 || userVal.toLowerCase() === matchVal.toLowerCase();
                return `
                  <div class="chemistry-item ${aligned ? 'aligned' : 'discuss'}">
                    <div class="flex items-center justify-between gap-2">
                      <strong style="font-size:12.5px;">${esc(topic)}</strong>
                      <span class="badge ${aligned ? 'badge-emerald' : 'badge-gold'}" style="font-size:10px;padding:2px 7px;">${aligned ? '✓ Aligned' : '↔ Discuss'}</span>
                    </div>
                    <div class="text-secondary" style="font-size:12px;"><strong>${esc(c.name.split(' ')[0])}:</strong> ${esc(matchVal)}</div>
                    ${userVal ? `<div class="text-muted" style="font-size:11.5px;"><strong>You:</strong> ${esc(userVal)}</div>` : ''}
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          <!-- MRL™ Consented Feedback Loop -->
          <div class="card">
            <div class="eyebrow">MRL™ • Privacy-Preserving Feedback</div>
            <h4 style="font-size:16px;">How helpful was this recommendation?</h4>
            <p class="text-secondary mt-1" style="font-size:13px;">Your feedback updates your future recommendations only when MRL™ consent is enabled in Privacy Settings.</p>
            <div class="flex flex-wrap gap-2 mt-4">
              <button class="btn btn-outline btn-sm" data-action="mrl-feedback" data-id="${c.id}" data-sentiment="positive" data-reason="Strong values & clarity alignment">👍 Accurate &amp; helpful</button>
              <button class="btn btn-outline btn-sm" data-action="mrl-feedback" data-id="${c.id}" data-sentiment="adjust" data-reason="Location / NRI mobility preference">◎ Mobility mismatch</button>
              <button class="btn btn-outline btn-sm" data-action="mrl-feedback" data-id="${c.id}" data-sentiment="adjust" data-reason="Lifestyle pace differs">◎ Lifestyle pace differs</button>
            </div>
          </div>
        </div>
      </div>
    `;

    return wrapShell('dashboard', content);
  }

  /* ---- 4. MAP™ Adaptive AI Interview (Gemini Live) ---- */
  function renderInterview() {
    const state = window.MilaraStore.getState();
    const u = state.currentUser;
    const dims = window.MILARA_CONFIG.mcmDimensions;
    const covered = u.coveredDimensions || [];
    const pct = Math.round((covered.length / dims.length) * 100);
    const lastAi = [...(u.interviewHistory || [])].reverse().find((m) => m.role === 'ai');
    const quickReplies = (lastAi && lastAi.quickReplies) || [
      'Quiet reassurance and space to decompress',
      'Talking through options calmly together',
      'Practical support paired with honest empathy',
    ];
    const aiLive = window.MilaraAI.isLiveEnabled();

    const content = `
      <div class="flex justify-between items-start flex-wrap gap-3 mb-6">
        <div>
          <div class="eyebrow">MAP™ • Milara Adaptive Profiling</div>
          <h1 style="font-size:28px;font-weight:800;">Adaptive Relationship Interview</h1>
          <p class="text-secondary mt-1">Have a calm, natural conversation. Each reply refines your 10-dimension MCM™ compatibility vector and MBI™ behavioral profile.</p>
        </div>
        <span class="badge ${aiLive ? 'badge-emerald' : 'badge-gold'} mono">
          ${aiLive ? `● Gemini Live (${window.MilaraAI.getPreferredModel()})` : '◐ Local Advisory Mode'}
        </span>
      </div>

      <div class="grid-12 items-start">
        <div class="col-8">
          <div class="card">
            <div class="flex items-center justify-between mb-3">
              <div class="flex items-center gap-2">
                <span class="badge badge-violet mono">Progress: ${covered.length}/10 Dimensions</span>
                ${lastAi?.dimension ? `<span class="badge badge-slate">Focus: ${esc(lastAi.dimension)}</span>` : ''}
              </div>
              <button class="btn btn-ghost btn-sm" data-action="open-ai-settings">AI Settings</button>
            </div>
            <div class="progress-track mb-4"><div class="progress-fill" style="width:${pct}%;"></div></div>

            <div class="chat-stream" id="map-chat-stream">
              ${(u.interviewHistory || []).map((m) => `
                <div class="msg-bubble ${m.role === 'user' ? 'msg-user' : 'msg-ai'}">
                  ${m.role === 'ai' && m.dimension ? `<div class="badge badge-violet mono mb-2" style="font-size:10px;">${esc(m.dimension)}</div>` : ''}
                  <div>${esc(m.text)}</div>
                  ${m.whyAsked ? `<div style="font-size:12px;color:var(--text-muted);margin-top:8px;padding-top:6px;border-top:1px solid var(--border);"><strong>Why asked:</strong> ${esc(m.whyAsked)}</div>` : ''}
                  <div class="msg-meta"><span>${m.role === 'ai' ? (m.mode === 'gemini-live' ? 'MAP™ • Gemini Live' : 'MAP™ Interviewer') : 'You'}</span><span>• ${esc(m.timestamp || '')}</span></div>
                </div>
              `).join('')}
            </div>

            <div class="flex flex-wrap gap-2 mt-4">
              ${quickReplies.map((r) => `<button type="button" class="chip" data-action="map-quick-reply" data-text="${esc(r)}">${esc(r)}</button>`).join('')}
            </div>

            <form id="map-interview-form" class="flex gap-2 mt-3">
              <input class="input" id="map-input" name="answer" placeholder="Share your honest thought (or click a starter above)…" required style="flex:1;">
              <button type="submit" class="btn btn-violet" id="map-send-btn">Send Reply →</button>
            </form>
            <div class="form-hint mt-2">Responsible AI: Your answers are used solely for structured preference modeling—never shared verbatim with other members.</div>
          </div>
        </div>

        <div class="col-4">
          <div class="card mb-4">
            <h4 style="font-size:16px;" class="mb-3">10-Dimension Coverage</h4>
            <div class="flex-col gap-2">
              ${dims.map((d) => {
                const done = covered.includes(d.key);
                const val = u.mcmScores[d.key] ?? 75;
                return `
                  <div class="flex items-center justify-between" style="font-size:13px;padding:6px 8px;border-radius:8px;background:${done ? 'var(--emerald-soft)' : 'var(--bg)'};">
                    <span>${done ? '✓' : '○'} <strong>${esc(d.key)}</strong></span>
                    <span class="mono font-bold ${done ? 'text-emerald' : 'text-muted'}">${val}</span>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
          <div class="card">
            <div class="eyebrow">MBI™ Insights</div>
            <h4 style="font-size:16px;">Emerging Behavioural Profile</h4>
            <div class="flex flex-wrap gap-2 mt-3">
              ${(u.mbiTraits || []).map((t) => `<span class="badge badge-violet">${esc(t)}</span>`).join('')}
            </div>
          </div>
        </div>
      </div>
    `;

    return wrapShell('interview', content);
  }

  /* ---- 5. MVT™ Verification Center ---- */
  function renderVerification() {
    const state = window.MilaraStore.getState();
    const u = state.currentUser;
    const layers = [
      { key: 'contact', level: 'L1', title: 'Mobile & Email OTP', desc: 'Verifies unique reachable contact channels and prevents automated spam signups.' },
      { key: 'identity', level: 'L2', title: 'Government ID (Masked)', desc: 'Zero-storage DigiLocker token reference confirming real legal identity and age.' },
      { key: 'video', level: 'L3', title: 'Live Video Selfie Liveness', desc: 'Confirms profile photos match a live member—blocking stolen or AI-generated imagery.' },
      { key: 'education', level: 'L4', title: 'Education & Employment', desc: 'Optional alumni email / LinkedIn domain / degree review for high-trust professional badges.' },
      { key: 'behavioral', level: 'Shield', title: 'Behavioural Trust Signals', desc: 'Continuous duplicate photo hashing, rate limiting, and community safety scoring.' },
    ];

    const badgeFor = (status) =>
      status === 'verified' ? '<span class="badge badge-emerald">✓ Verified</span>'
      : status === 'pending' ? '<span class="badge badge-gold">◐ In Review</span>'
      : '<span class="badge badge-slate">Unverified</span>';

    const content = `
      <div class="flex justify-between items-start flex-wrap gap-4 mb-6">
        <div>
          <div class="eyebrow">MVT™ • Identity Verification Governance</div>
          <h1 style="font-size:28px;font-weight:800;">Verification Trust Center</h1>
          <p class="text-secondary mt-1">Explicit consent is recorded for every verification layer. Verified and unverified attributes are always clearly distinguished.</p>
        </div>
        <div class="card card-compact flex items-center gap-3">
          ${window.MilaraCharts.ring(Math.round((u.mvtLevel / 4) * 100), { size: 52, stroke: 5, color: '#10A98A' })}
          <div><div class="font-bold">MVT™ Level ${u.mvtLevel}</div><div class="form-hint">High-trust member</div></div>
        </div>
      </div>

      <div class="flex-col gap-4">
        ${layers.map((l) => {
          const item = u.verifications[l.key] || { status: 'unverified', consent: false, updatedAt: '—' };
          return `
            <div class="card flex items-center justify-between flex-wrap gap-4">
              <div style="max-width:620px;">
                <div class="flex items-center gap-2 mb-1">
                  <span class="badge badge-midnight mono">${l.level}</span>
                  <h3 style="font-size:17px;">${l.title}</h3>
                  ${badgeFor(item.status)}
                </div>
                <p class="text-secondary" style="font-size:13.5px;">${l.desc}</p>
                <div class="form-hint mt-1">Last updated: <span class="mono">${esc(item.updatedAt)}</span> • Consent logged: <strong>${item.consent ? 'Yes' : 'No'}</strong></div>
              </div>
              <div class="flex items-center gap-3">
                ${item.status === 'pending'
                  ? `<a href="#/admin" class="btn btn-outline btn-sm">Review in Admin Queue →</a>`
                  : item.status === 'unverified'
                    ? `<button class="btn btn-emerald btn-sm" data-action="submit-verification" data-key="${l.key}">Consent &amp; Submit</button>`
                    : `<span class="text-emerald font-semibold" style="font-size:13px;">Active on Profile</span>`}
              </div>
            </div>
          `;
        }).join('')}
      </div>

      <div class="alert alert-emerald mt-6">
        <span>🛡</span>
        <div><strong>Zero Raw Document Retention:</strong> In production, raw government IDs are never exposed to other users or sent to AI models—only cryptographic verification tokens and audit timestamps are retained.</div>
      </div>
    `;

    return wrapShell('verification', content);
  }

  /* ---- 6. Profile Editor & Gemini Bio Generator ---- */
  function renderProfile() {
    const u = window.MilaraStore.getState().currentUser;

    const content = `
      <div class="flex justify-between items-start flex-wrap gap-4 mb-6">
        <div>
          <div class="eyebrow">Profile Management</div>
          <h1 style="font-size:28px;font-weight:800;">My Verified Profile</h1>
          <p class="text-secondary mt-1">Authentic, dignified self-representation—with optional Gemini AI polish that never fabricates credentials.</p>
        </div>
        <span class="badge badge-gold">${esc(u.membership)} Member</span>
      </div>

      <div class="grid-12 items-start">
        <div class="col-8">
          <form id="profile-edit-form" class="card flex-col gap-4">
            <div class="grid-12" style="gap:14px;">
              <div class="col-6 form-group"><label class="form-label">Full Name</label><input class="input" name="name" value="${esc(u.name)}" required></div>
              <div class="col-3 form-group"><label class="form-label">Age</label><input class="input" type="number" name="age" min="21" max="70" value="${u.age}" required></div>
              <div class="col-3 form-group"><label class="form-label">City</label><input class="input" name="city" value="${esc(u.city)}" required></div>
            </div>
            <div class="grid-12" style="gap:14px;">
              <div class="col-6 form-group"><label class="form-label">Profession</label><input class="input" name="profession" value="${esc(u.profession)}" required></div>
              <div class="col-6 form-group"><label class="form-label">Education</label><input class="input" name="education" value="${esc(u.education)}" required></div>
            </div>
            <div class="grid-12" style="gap:14px;">
              <div class="col-6 form-group"><label class="form-label">Intent</label><input class="input" name="intent" value="${esc(u.intent)}"></div>
              <div class="col-6 form-group"><label class="form-label">NRI / Mobility Status</label><input class="input" name="nriStatus" value="${esc(u.nriStatus)}"></div>
            </div>
            <div class="form-group"><label class="form-label">Family Context</label><input class="input" name="familyStructure" value="${esc(u.familyStructure)}"></div>
            <div class="form-group">
              <div class="flex justify-between items-center mb-1">
                <label class="form-label">Profile Summary</label>
                <button type="button" class="btn btn-violet btn-sm" id="btn-ai-summary" data-action="generate-profile-summary">
                  ✦ Polish with Gemini AI
                </button>
              </div>
              <textarea class="textarea" name="summary" id="profile-summary-input" rows="4">${esc(u.summary)}</textarea>
            </div>
            <div class="flex justify-end gap-2">
              <button type="submit" class="btn btn-primary">Save Profile Changes</button>
            </div>
          </form>
        </div>

        <div class="col-4">
          <div class="card mb-4" style="text-align:center;">
            <div class="avatar avatar-xl avatar-verified-ring" style="background:${u.avatarGradient};margin:0 auto;">${esc(u.initials)}</div>
            <h3 class="mt-3">${esc(u.name)}, ${u.age}</h3>
            <div class="text-secondary" style="font-size:13.5px;">${esc(u.profession)}</div>
            <div class="text-muted" style="font-size:12.5px;">${esc(u.city)} • ${esc(u.education)}</div>
            <div class="flex justify-center gap-2 mt-3">
              <span class="badge badge-emerald">MVT™ Level ${u.mvtLevel}</span>
              <span class="badge badge-violet">${u.profileCompletion}% complete</span>
            </div>
          </div>
          <div class="card">
            <div class="eyebrow">MBI™ Behavioural Profile</div>
            <div class="flex flex-wrap gap-2 mt-2">
              ${(u.mbiTraits || []).map((t) => `<span class="chip">${esc(t)}</span>`).join('')}
            </div>
            <div class="mt-4">${window.MilaraCharts.radar(u.mcmScores, null, { size: 240 })}</div>
          </div>
        </div>
      </div>
    `;

    return wrapShell('profile', content);
  }

  /* ---- 7. Secure Messaging (Chat + Gemini Conversation Starters) ---- */
  function renderMessages() {
    const state = window.MilaraStore.getState();
    const convos = state.conversations || [];
    if (!activeConvoCandidateId && convos.length > 0) {
      activeConvoCandidateId = convos[0].candidateId;
    }
    const activeConvo = convos.find((cv) => cv.candidateId === activeConvoCandidateId) || convos[0];
    const activeCand = activeConvo ? window.MilaraStore.getCandidateById(activeConvo.candidateId) : null;
    if (activeConvo) activeConvo.unread = 0;
    const cachedStarters = activeCand ? startersCache[activeCand.id] : null;

    const content = `
      <div class="flex justify-between items-start flex-wrap gap-3 mb-5">
        <div>
          <div class="eyebrow">Safe Communication • BR-005</div>
          <h1 style="font-size:28px;font-weight:800;">Messages</h1>
          <p class="text-secondary mt-1">Mutual-interest conversations with privacy controls, family-view consent, and Gemini conversation starters.</p>
        </div>
      </div>

      ${!activeConvo || !activeCand ? `
        <div class="card" style="text-align:center;padding:48px;">
          <h3>No active conversations yet</h3>
          <p class="text-secondary mt-2">Accept an interest or send one from your Compatibility Dashboard to unlock messaging.</p>
          <a href="#/app/dashboard" class="btn btn-primary mt-4">Browse Matches</a>
        </div>
      ` : `
        <div class="messaging-shell">
          <div class="convo-list">
            <div style="padding:12px 16px;font-family:var(--font-mono);font-size:11px;text-transform:uppercase;color:var(--text-muted);border-bottom:1px solid var(--border);">Conversations (${convos.length})</div>
            ${convos.map((cv) => {
              const cand = window.MilaraStore.getCandidateById(cv.candidateId);
              if (!cand) return '';
              const last = cv.messages[cv.messages.length - 1];
              return `
                <button class="convo-item ${cv.candidateId === activeConvo.candidateId ? 'active' : ''}" data-action="select-convo" data-id="${cand.id}">
                  <div class="avatar avatar-sm" style="background:${cand.avatarGradient};">${esc(cand.initials)}</div>
                  <div style="min-width:0;flex:1;">
                    <div class="flex justify-between items-center"><strong style="font-size:13.5px;">${esc(cand.name)}</strong><span class="badge badge-emerald" style="padding:2px 5px;font-size:9.5px;">✓</span></div>
                    <div class="text-muted" style="font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${esc(last ? last.text : 'Say hello')}</div>
                  </div>
                </button>
              `;
            }).join('')}
          </div>

          <div class="chat-pane">
            <div class="chat-pane-header">
              <div class="flex items-center gap-3">
                <div class="avatar avatar-sm avatar-verified-ring" style="background:${activeCand.avatarGradient};">${esc(activeCand.initials)}</div>
                <div>
                  <a href="#/app/matches/${activeCand.id}" class="font-bold" style="font-size:15px;">${esc(activeCand.name)}</a>
                  <div class="text-muted" style="font-size:12px;">${esc(activeCand.profession)} • ${esc(activeCand.city)}</div>
                </div>
              </div>
              <div class="flex items-center gap-3 flex-wrap">
                <label class="flex items-center gap-2" style="font-size:12px;color:var(--text-secondary);">
                  <span class="toggle" style="transform:scale(0.82);"><input type="checkbox" ${activeConvo.familyViewEnabled ? 'checked' : ''} data-action="toggle-family-view" data-id="${activeCand.id}"><span class="toggle-slider"></span></span>
                  Family View
                </label>
                <button class="btn btn-outline btn-sm" data-action="report-profile" data-id="${activeCand.id}">Safety</button>
              </div>
            </div>

            <div class="chat-pane-body" id="direct-chat-body">
              ${activeConvo.messages.map((m) =>
                m.sender === 'system'
                  ? `<div class="alert alert-emerald" style="font-size:12.5px;align-self:center;max-width:90%;">${esc(m.text)}</div>`
                  : `<div class="msg-bubble ${m.sender === 'me' ? 'msg-user' : 'msg-ai'}"><div>${esc(m.text)}</div><div class="msg-meta">${m.sender === 'me' ? 'You' : esc(activeCand.name.split(' ')[0])} • ${esc(m.time)}</div></div>`
              ).join('')}
            </div>

            <div class="chat-pane-footer">
              ${cachedStarters ? `
                <div class="flex flex-wrap gap-2 mb-2">
                  ${(cachedStarters.data.starters || []).map((s) => `
                    <button type="button" class="chip" data-action="use-starter" data-text="${esc(s.message)}" title="${esc(s.message)}">✦ ${esc(s.label)}</button>
                  `).join('')}
                  <span class="badge ${cachedStarters.mode === 'gemini-live' ? 'badge-emerald' : 'badge-gold'} mono" style="font-size:10px;">${cachedStarters.mode === 'gemini-live' ? 'Gemini Live' : 'Advisory'}</span>
                </div>
              ` : ''}
              <form id="direct-chat-form" class="flex gap-2" data-id="${activeCand.id}">
                <button type="button" class="btn btn-violet btn-sm" id="btn-gen-starters" data-action="generate-starters" data-id="${activeCand.id}" title="Generate personalized conversation starters">✦ Starters</button>
                <input class="input" id="direct-chat-input" name="text" placeholder="Write a thoughtful message…" required style="flex:1;padding:9px 12px;">
                <button type="submit" class="btn btn-primary btn-sm">Send</button>
              </form>
              <div class="form-hint mt-1">Safety tip: Keep early conversations inside Milara before sharing financial or personal contact information.</div>
            </div>
          </div>
        </div>
      `}
    `;

    return wrapShell('messages', content);
  }

  /* ---- 8. Notifications ---- */
  function renderNotifications() {
    const state = window.MilaraStore.getState();
    const list = state.notifications || [];
    const content = `
      <div class="flex justify-between items-center flex-wrap gap-3 mb-6">
        <div>
          <div class="eyebrow">Activity Feed</div>
          <h1 style="font-size:28px;font-weight:800;">Notifications</h1>
        </div>
        <button class="btn btn-outline btn-sm" data-action="mark-all-read">Mark all read</button>
      </div>
      <div class="flex-col gap-3">
        ${list.map((n) => `
          <a href="${n.link}" class="card card-compact flex items-start justify-between gap-4" style="${n.read ? '' : 'border-left:4px solid var(--violet);background:#FCFBFF;'}">
            <div>
              <div class="flex items-center gap-2">
                <span class="badge ${n.type === 'match' ? 'badge-emerald' : n.type === 'verification' ? 'badge-gold' : n.type === 'ai' ? 'badge-violet' : 'badge-slate'} mono">${esc(n.type)}</span>
                <strong style="font-size:14.5px;">${esc(n.title)}</strong>
                ${n.read ? '' : '<span class="status-dot" style="color:var(--violet);"></span>'}
              </div>
              <p class="text-secondary mt-1" style="font-size:13.5px;">${esc(n.body)}</p>
            </div>
            <span class="mono text-muted" style="font-size:11.5px;white-space:nowrap;">${esc(n.time)}</span>
          </a>
        `).join('')}
      </div>
    `;
    return wrapShell('notifications', content);
  }

  /* ---- 9. Settings, Privacy & Gemini AI ---- */
  function renderSettings() {
    const u = window.MilaraStore.getState().currentUser;
    const aiStatus = window.MilaraAI.getStatus();

    const toggleRow = (key, label, desc, group = 'privacy') => {
      const checked = u[group]?.[key];
      return `
        <div class="flex items-center justify-between gap-4 py-2" style="padding:12px 0;border-bottom:1px solid var(--border);">
          <div>
            <div class="font-semibold" style="font-size:14px;">${label}</div>
            <div class="form-hint">${desc}</div>
          </div>
          <label class="toggle"><input type="checkbox" ${checked ? 'checked' : ''} data-action="toggle-setting" data-group="${group}" data-key="${key}"><span class="toggle-slider"></span></label>
        </div>
      `;
    };

    const content = `
      <div class="mb-6">
        <div class="eyebrow">Privacy Controls &amp; AI Settings</div>
        <h1 style="font-size:28px;font-weight:800;">Settings &amp; Data Governance</h1>
        <p class="text-secondary mt-1">You remain in full control of visibility, family participation, AI feedback consent, and your Gemini API connection.</p>
      </div>

      <div class="grid-12 items-start">
        <div class="col-7">
          <div class="card mb-6">
            <h3 style="font-size:18px;" class="mb-2">Privacy by Design Controls</h3>
            ${toggleRow('showFullNameAfterInterest', 'Reveal full name only after mutual interest', 'Keeps your public card limited to first name and verified role.')}
            ${toggleRow('blurPhotosUntilAccepted', 'Blur profile photos until accepted', 'Gives extra discretion during early discovery.')}
            ${toggleRow('allowFamilyView', 'Allow read-only family consultation view', 'Implements Principle 7: Families Matter, Individuals Lead™.')}
            ${toggleRow('hideIncomePublicly', 'Hide exact income band from non-matches', 'Shows broad career alignment instead of raw figures.')}
            ${toggleRow('allowMrlLearning', 'Consent to MRL™ feedback learning', 'Allows your feedback taps to improve future match rankings.')}
            ${toggleRow('readReceipts', 'Share message read receipts', 'Lets mutual matches see when messages were read.')}
          </div>

          <div class="card">
            <h3 style="font-size:18px;" class="mb-2">Notification Preferences</h3>
            ${toggleRow('newMatches', 'New high-alignment match alerts', 'Receive alerts for verified matches above your threshold.', 'notifications')}
            ${toggleRow('messages', 'Direct message notifications', 'Instant notice for replies from mutual matches.', 'notifications')}
            ${toggleRow('verificationUpdates', 'MVT™ verification status updates', 'Updates when a Verification Officer reviews documents.', 'notifications')}
            ${toggleRow('weeklyDigest', 'Weekly MER™ curated digest', 'Calm summary of newly verified compatible members.', 'notifications')}
          </div>
        </div>

        <div class="col-5">
          <div class="card mb-6" style="border-color:rgba(124,92,255,0.35);">
            <div class="flex items-center justify-between">
              <span class="badge badge-violet mono">Gemini API Engine</span>
              <span class="badge ${window.MilaraAI.isLiveEnabled() ? 'badge-emerald' : 'badge-gold'}">${window.MilaraAI.isLiveEnabled() ? 'Live' : 'Advisory'}</span>
            </div>
            <h3 style="font-size:18px;" class="mt-3">AI Connection Status</h3>
            <p class="text-secondary mt-1" style="font-size:13.5px;">
              Model: <code class="mono">${esc(window.MilaraAI.getPreferredModel())}</code><br>
              Key source: <code class="mono">${esc(aiStatus.source)}</code>
            </p>
            <button class="btn btn-violet btn-block mt-4" data-action="open-ai-settings">Configure / Test Gemini API</button>
          </div>

          <div class="card">
            <h3 style="font-size:18px;">Your Data Rights</h3>
            <p class="text-secondary mt-2" style="font-size:13.5px;">Download a portable archive of your profile, preferences, and feedback ledger, or reset this MVP demo back to its initial seed state.</p>
            <div class="flex-col gap-2 mt-4">
              <button class="btn btn-outline btn-block" data-action="export-data">↓ Download My Data (JSON)</button>
              <button class="btn btn-outline btn-block" data-action="open-legal" data-doc="privacy">Read Privacy Policy</button>
              <button class="btn btn-coral btn-block" data-action="reset-demo">Reset Demo Workspace</button>
            </div>
          </div>
        </div>
      </div>
    `;

    return wrapShell('settings', content);
  }

  return {
    renderAuth,
    renderDashboard,
    renderMatchDetail,
    renderInterview,
    renderVerification,
    renderProfile,
    renderMessages,
    renderNotifications,
    renderSettings,
    setFilter(patch) { filters = { ...filters, ...patch }; },
    resetFilters() { filters = { q: '', tab: 'all', city: 'all', minScore: 60 }; },
    toggleSlowMatch() { slowMatchMode = !slowMatchMode; return slowMatchMode; },
    isSlowMatch() { return slowMatchMode; },
    setActiveConvo(id) { activeConvoCandidateId = id; },
    setMerCache(id, val) { merCache[id] = val; },
    setStartersCache(id, val) { startersCache[id] = val; },
    getAuthStep() { return authStep; },
    setAuthStep(step, email) { authStep = step; if (email) pendingAuthEmail = email; },
  };
})();

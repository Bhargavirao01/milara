/* ============================================================================
   Milara Application Controller — Hash Router, Events, Modals & Live Gemini UI
   ============================================================================ */
(() => {
  const esc = (s) => window.MilaraStore.esc(s);
  const $ = (sel) => document.querySelector(sel);

  function showToast(message, type = 'info') {
    const root = $('#toast-root');
    if (!root) return;
    const el = document.createElement('div');
    el.className = `toast ${type}`;
    const icon = type === 'success' ? '✓' : type === 'warning' ? '⚠' : type === 'gold' ? '★' : '✦';
    el.innerHTML = `<span style="font-weight:800;">${icon}</span><div>${esc(message)}</div>`;
    root.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 220ms ease';
      setTimeout(() => el.remove(), 240);
    }, 3600);
  }

  function closeModal() {
    const root = $('#modal-root');
    if (!root) return;
    root.classList.add('hidden');
    root.setAttribute('aria-hidden', 'true');
    root.innerHTML = '';
  }

  function openModal(title, bodyHtml, footerHtml = '') {
    const root = $('#modal-root');
    if (!root) return;
    root.innerHTML = `
      <div class="modal-panel" role="document">
        <div class="modal-header">
          <h3 style="font-size:19px;">${esc(title)}</h3>
          <button class="btn btn-ghost btn-sm" data-action="close-modal" aria-label="Close modal" style="font-size:18px;">✕</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
        ${footerHtml ? `<div class="modal-footer">${footerHtml}</div>` : ''}
      </div>
    `;
    root.classList.remove('hidden');
    root.setAttribute('aria-hidden', 'false');
  }

  function openLegalModal(docKey) {
    const doc = window.MILARA_CONFIG.legalDocs[docKey] || window.MILARA_CONFIG.legalDocs.privacy;
    const body = `
      <div class="mono text-muted mb-4" style="font-size:12px;">${esc(doc.updated)}</div>
      <div class="flex-col gap-4">
        ${doc.sections.map((s) => `
          <div>
            <h4 style="font-size:15px;">${esc(s.h)}</h4>
            <p class="text-secondary mt-1" style="font-size:13.5px;">${esc(s.p)}</p>
          </div>
        `).join('')}
      </div>
    `;
    openModal(doc.title, body, `<button class="btn btn-primary btn-sm" data-action="close-modal">Close</button>`);
  }

  function openAISettingsModal() {
    const st = window.MilaraAI.getStatus();
    const sessionKey = window.MilaraAI.getSessionKey();
    const model = window.MilaraAI.getPreferredModel();
    const forceLocal = window.MilaraAI.isForceLocal();

    const body = `
      <div class="alert ${window.MilaraAI.isLiveEnabled() ? 'alert-emerald' : 'alert-gold'} mb-4">
        <div>
          <strong>Current Mode:</strong> ${window.MilaraAI.isLiveEnabled() ? `Gemini Live (${esc(model)})` : 'Local Advisory Fallback'}<br>
          <span style="font-size:12.5px;">Key source: <code class="mono">${esc(st.source)}</code> (Server <code>.env</code> is automatically preferred).</span>
        </div>
      </div>

      <form id="ai-settings-form" class="flex-col gap-4">
        <div class="form-group">
          <label class="form-label">Gemini Model</label>
          <select class="select mono" name="model">
            ${['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-pro'].map((m) => `
              <option value="${m}" ${model === m ? 'selected' : ''}>${m}</option>
            `).join('')}
          </select>
          <div class="form-hint">Recommended default: <code>gemini-3.8-flash</code> for fast, high-quality adaptive interviews &amp; MER™ briefs.</div>
        </div>

        <div class="form-group">
          <label class="form-label">Session Gemini API Key (optional override)</label>
          <input class="input mono" type="password" name="apiKey" placeholder="${st.source === 'server_env' ? 'Using server .env key (leave blank to keep)' : 'AIza...'}" value="${esc(sessionKey)}" autocomplete="off">
          <div class="form-hint">Stored only in this browser tab’s <code>sessionStorage</code> and forwarded via <code>X-Gemini-Key</code> header to the local Python proxy. For permanent setup, add <code>GEMINI_API_KEY=...</code> to <code>.env</code> and restart <code>server.py</code>.</div>
        </div>

        <label class="checkbox-row">
          <input type="checkbox" name="forceLocal" ${forceLocal ? 'checked' : ''}>
          <span>Use Local Advisory fallback mode even if a Gemini API key is configured.</span>
        </label>

        <div id="ai-test-result" class="hidden"></div>

        <div class="flex justify-between items-center gap-2 pt-2">
          <button type="button" class="btn btn-outline btn-sm" id="btn-test-gemini" data-action="test-gemini">Test Connection</button>
          <div class="flex gap-2">
            <button type="button" class="btn btn-ghost btn-sm" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn btn-violet btn-sm">Save AI Settings</button>
          </div>
        </div>
      </form>
    `;
    openModal('Gemini AI Engine Configuration', body);
  }

  function openReportModal(candidateId) {
    const c = window.MilaraStore.getCandidateById(candidateId);
    if (!c) return;
    openModal(
      `Safety & Report — ${c.name}`,
      `
        <form id="report-form" data-id="${c.id}" class="flex-col gap-4">
          <div class="alert alert-coral"><span>⚑</span><div>Reports are reviewed confidentially by Milara human moderators within 2 hours. You may also pause contact instantly.</div></div>
          <div class="form-group">
            <label class="form-label">Reason</label>
            <select class="select" name="reason">
              <option>Suspicious or duplicate profile photos</option>
              <option>Unsolicited financial / off-platform link</option>
              <option>Inaccurate education or career claim</option>
              <option>Disrespectful communication</option>
            </select>
          </div>
          <div class="form-group">
            <label class="form-label">Optional context</label>
            <textarea class="textarea" name="notes" placeholder="Anything that helps our safety team review fairly…"></textarea>
          </div>
          <div class="flex justify-end gap-2">
            <button type="button" class="btn btn-outline btn-sm" data-action="close-modal">Cancel</button>
            <button type="submit" class="btn btn-coral btn-sm">Submit Confidential Report</button>
          </div>
        </form>
      `
    );
  }

  function getRoute() {
    const raw = (window.location.hash || '#/').replace(/^#\/?/, '');
    const parts = raw.split('/').filter(Boolean);
    return { raw, parts };
  }

  function renderHeader(route) {
    const { parts } = route;
    const isMarketingHome = parts.length === 0;
    const isApp = parts[0] === 'app' || parts[0] === 'admin';
    const live = window.MilaraAI.isLiveEnabled();
    const header = $('#site-header');
    header.classList.toggle('header-dark', isMarketingHome);

    const navItem = (href, label, active) =>
      `<a href="${href}" class="nav-link ${active ? 'active' : ''}">${label}</a>`;

    header.innerHTML = `
      <div class="header-capsule">
        <a href="#/" class="brand" aria-label="Milara home">
          <img class="brand-logo" src="${isMarketingHome ? '/assets/milara-logo-dark.png' : '/assets/milara-logo.png'}" alt="Milara — Verified People, Meaningful Connections">
        </a>

        <nav class="nav-links" id="primary-nav" aria-label="Primary">
          <span class="nav-sliding-pill" id="nav-sliding-pill" aria-hidden="true"></span>
          ${navItem('#/platform', 'Platform', parts[0] === 'platform')}
          ${navItem('#/ai-compatibility', 'AI Match', parts[0] === 'ai-compatibility')}
          ${navItem('#/trust', 'Trust', parts[0] === 'trust')}
          ${navItem('#/pricing', 'Pricing', parts[0] === 'pricing')}
          ${navItem('#/investors', 'Investors', parts[0] === 'investors')}
          ${navItem('#/about', 'About', parts[0] === 'about')}
        </nav>

        <div class="header-actions">
          <button class="ai-status-pill ${live ? 'live' : 'advisory'}" data-action="open-ai-settings" title="Configure Gemini AI Engine">
            <span class="status-dot"></span>
            <span class="pill-text-long">${live ? 'Gemini Live' : 'AI Mode'}</span>
          </button>
          ${isApp
            ? `<a href="#/admin" class="btn btn-outline btn-sm btn-hide-mobile" style="border-radius:999px;">Admin</a>`
            : `<a href="#/auth/login" class="btn btn-ghost btn-sm btn-hide-mobile header-login-btn">Log In</a>`
          }
          <a href="#/app/dashboard" class="btn btn-sm header-cta">${isApp ? 'Matches' : 'Launch App'} <span class="cta-arrow">→</span></a>
          <button class="mobile-menu-btn" data-action="open-drawer" aria-label="Open menu">☰</button>
        </div>

        <div class="header-progress" aria-hidden="true"><div class="header-progress-fill" id="header-progress-fill"></div></div>
      </div>
    `;
    wireSlidingNavPill();
    updateScrollProgress();
  }

  function wireSlidingNavPill() {
    const nav = $('#primary-nav');
    const pill = $('#nav-sliding-pill');
    if (!nav || !pill) return;
    const links = [...nav.querySelectorAll('.nav-link')];
    const moveTo = (el) => {
      if (!el) { pill.style.opacity = '0'; return; }
      const navRect = nav.getBoundingClientRect();
      const elRect = el.getBoundingClientRect();
      if (elRect.width === 0) return;
      pill.style.width = `${elRect.width}px`;
      pill.style.transform = `translateX(${elRect.left - navRect.left - 4}px)`;
      pill.style.opacity = '1';
    };
    const active = nav.querySelector('.nav-link.active');
    requestAnimationFrame(() => moveTo(active));
    links.forEach((lnk) => {
      lnk.addEventListener('mouseenter', () => moveTo(lnk));
      lnk.addEventListener('focus', () => moveTo(lnk));
    });
    nav.addEventListener('mouseleave', () => moveTo(active));
  }

  function updateScrollProgress() {
    const fill = $('#header-progress-fill');
    if (!fill) return;
    const doc = document.documentElement;
    const max = Math.max(1, doc.scrollHeight - window.innerHeight);
    const pct = Math.min(100, Math.max(0, (window.scrollY / max) * 100));
    fill.style.width = `${pct.toFixed(1)}%`;
  }

  function renderFooter(route) {
    const isApp = route.parts[0] === 'app';
    const footer = $('#site-footer');
    if (isApp) {
      footer.classList.add('hidden');
      return;
    }
    footer.classList.remove('hidden');
    footer.innerHTML = `
      <div class="container">
        <div class="grid-12" style="gap:32px;">
          <div class="col-4">
            <div class="mb-3">
              <img class="footer-logo" src="/assets/milara-logo-dark.png" alt="Milara — Verified People, Meaningful Connections">
            </div>
            <p style="font-size:13.5px;color:#94A3B8;max-width:300px;">India’s premium AI-powered Relationship Intelligence Platform—combining verified identities, behavioral science, and explainable compatibility.</p>
          </div>
          <div class="col-2">
            <div class="footer-heading">Platform</div>
            <a href="#/platform" class="footer-link">How It Works</a>
            <a href="#/ai-compatibility" class="footer-link">10D MCM™ Explorer</a>
            <a href="#/app/interview" class="footer-link">MAP™ AI Interview</a>
            <a href="#/app/dashboard" class="footer-link">Member MVP</a>
            <a href="#/admin" class="footer-link">Admin Portal</a>
          </div>
          <div class="col-2">
            <div class="footer-heading">Company</div>
            <a href="#/about" class="footer-link">About Milara</a>
            <a href="#/pricing" class="footer-link">Pricing</a>
            <a href="#/investors" class="footer-link">Investors</a>
            <a href="#/trust" class="footer-link">Trust &amp; Safety</a>
            <a href="#/contact" class="footer-link">Contact</a>
          </div>
          <div class="col-4">
            <div class="footer-heading">Governance &amp; Legal (MEDS™ Vol 31)</div>
            <button class="footer-link" data-action="open-legal" data-doc="privacy">Privacy Policy</button>
            <button class="footer-link" data-action="open-legal" data-doc="terms">Terms of Service</button>
            <button class="footer-link" data-action="open-legal" data-doc="aiNotice">AI Transparency Notice</button>
            <button class="footer-link" data-action="open-legal" data-doc="refund">Refund &amp; Cancellation</button>
            <button class="footer-link" data-action="open-legal" data-doc="guidelines">Community Guidelines</button>
          </div>
        </div>
        <div class="footer-bottom">
          <div>© 2026 Milara Relationship Intelligence • MVP Prototype (MRIS™ / MCM™ / MVT™ / MAP™ / MER™)</div>
          <div class="mono" style="font-size:11.5px;">Milara Signature Iris &amp; Rose Design System</div>
        </div>
      </div>
    `;
  }

  function renderDrawer() {
    const d = $('#mobile-drawer');
    d.innerHTML = `
      <div class="drawer-panel">
        <div class="flex items-center justify-between mb-4">
          <img class="drawer-logo" src="/assets/milara-logo.png" alt="Milara — Verified People, Meaningful Connections">
          <button class="btn btn-ghost btn-sm" data-action="close-drawer">✕</button>
        </div>
        <a href="#/" class="sidebar-link" data-action="close-drawer">Home</a>
        <a href="#/platform" class="sidebar-link" data-action="close-drawer">Platform</a>
        <a href="#/ai-compatibility" class="sidebar-link" data-action="close-drawer">AI Compatibility</a>
        <a href="#/trust" class="sidebar-link" data-action="close-drawer">Trust &amp; Safety</a>
        <a href="#/pricing" class="sidebar-link" data-action="close-drawer">Pricing</a>
        <a href="#/investors" class="sidebar-link" data-action="close-drawer">Investors</a>
        <a href="#/about" class="sidebar-link" data-action="close-drawer">About</a>
        <a href="#/contact" class="sidebar-link" data-action="close-drawer">Contact</a>
        <hr style="border:none;border-top:1px solid var(--border);margin:10px 0;">
        <a href="#/app/dashboard" class="btn btn-emerald btn-block" data-action="close-drawer">Launch MVP Dashboard</a>
        <a href="#/app/interview" class="btn btn-violet btn-block" data-action="close-drawer">MAP™ AI Interview</a>
        <a href="#/admin" class="btn btn-outline btn-block" data-action="close-drawer">Admin Portal</a>
      </div>
    `;
    d.classList.remove('hidden');
    d.setAttribute('aria-hidden', 'false');
  }

  function closeDrawer() {
    const d = $('#mobile-drawer');
    d.classList.add('hidden');
    d.setAttribute('aria-hidden', 'true');
  }

  function openFamilyBriefModal(candidateId) {
    const state = window.MilaraStore.getState();
    const c = window.MilaraStore.getCandidateById(candidateId);
    if (!c) return;
    const comp = window.MilaraStore.computeCompatibility(c);
    const plainText = [
      `Milara Family Brief (Privacy-Safe Summary)`,
      `Match: ${c.name}, ${c.age} — ${c.profession} (${c.city})`,
      `Education: ${c.education}`,
      `MVT™ Trust Score: ${c.trustScore}/100 (${c.mvtBadges.join(', ')})`,
      `Mobility: ${c.mobilityMatch || c.nriStatus}`,
      `Family Context: ${c.familyNote}`,
      `Advisory MCI™ Index: ${comp.overall}%`,
      `Top Strengths: ${comp.topStrengths.map((s) => `${s.key} (${s.alignment}%)`).join(', ')}`,
      `Note: Phone numbers, private emails, and chat messages are intentionally omitted.`,
    ].join('\n');

    const body = `
      <div class="family-brief-card">
        <div class="flex items-center justify-between gap-3 mb-4">
          <img src="/assets/milara-logo.png" alt="Milara" style="height:32px;width:auto;">
          <span class="badge badge-emerald mono">✓ Privacy-Safe Share</span>
        </div>
        <div class="flex items-center gap-4 mb-4">
          <div class="avatar avatar-lg avatar-verified-ring" style="background:${c.avatarGradient};">${esc(c.initials)}</div>
          <div>
            <h4 style="font-size:20px;">${esc(c.name)}, ${c.age}</h4>
            <div class="text-secondary" style="font-size:13.5px;">${esc(c.profession)} • ${esc(c.education)}</div>
            <div class="text-muted" style="font-size:12.5px;">${esc(c.city)} • ${esc(c.mobilityMatch || c.nriStatus)}</div>
          </div>
          <div style="margin-left:auto;">${window.MilaraCharts.ring(comp.overall, { size: 58, stroke: 5 })}</div>
        </div>
        <div class="flex flex-wrap gap-2 mb-3">
          ${c.mvtBadges.map((b) => `<span class="badge badge-emerald" style="font-size:11px;">✓ ${esc(b)}</span>`).join('')}
        </div>
        <div style="font-size:13.5px;color:var(--text-secondary);line-height:1.6;">
          <div><strong>Family Context:</strong> ${esc(c.familyNote)}</div>
          <div class="mt-2"><strong>Strongest Alignment:</strong> ${comp.topStrengths.map((s) => `${esc(s.key)} (${s.alignment}%)`).join(' • ')}</div>
          <div class="mt-2"><strong>Explore Early:</strong> ${esc(comp.exploreAreas[0].key)}</div>
        </div>
        <div class="alert alert-violet mt-4" style="font-size:12px;">
          <span>🔒</span><div><strong>Families Matter, Individuals Lead™:</strong> Private phone numbers, email addresses, income details, and chat messages are automatically hidden from this summary.</div>
        </div>
      </div>
      <textarea id="family-brief-copy-text" class="sr-only" readonly>${esc(plainText)}</textarea>
    `;
    openModal(
      'Shareable Family Brief',
      body,
      `<button class="btn btn-outline btn-sm" data-action="close-modal">Close</button><button class="btn btn-emerald btn-sm" data-action="copy-family-brief">Copy Summary</button>`
    );
  }

  function renderMobileBottomNav(route) {
    let nav = document.getElementById('mobile-bottom-nav');
    if (!nav) {
      nav = document.createElement('nav');
      nav.id = 'mobile-bottom-nav';
      nav.className = 'mobile-bottom-nav';
      nav.setAttribute('aria-label', 'Quick mobile navigation');
      document.body.appendChild(nav);
    }
    const p0 = route.parts[0] || '';
    const p1 = route.parts[1] || '';
    const item = (href, ico, lbl, active) =>
      `<a href="${href}" class="mobile-tab ${active ? 'active' : ''}"><span class="tab-ico">${ico}</span><span>${lbl}</span></a>`;

    nav.innerHTML = [
      item('#/', '⌂', 'Home', p0 === ''),
      item('#/app/dashboard', '◈', 'Matches', p0 === 'app' && (p1 === 'dashboard' || p1 === 'matches')),
      item('#/app/interview', '✦', 'MAP™ AI', p0 === 'app' && p1 === 'interview'),
      item('#/app/messages', '✉', 'Chat', p0 === 'app' && p1 === 'messages'),
      item('#/trust', '✓', 'Trust', p0 === 'trust' || (p0 === 'app' && p1 === 'verification')),
    ].join('');
  }

  let revealObserver = null;
  function initScrollReveals() {
    if (revealObserver) revealObserver.disconnect();
    const els = document.querySelectorAll('[data-reveal]');
    if (!els.length) return;
    if (!('IntersectionObserver' in window)) {
      els.forEach((el) => el.classList.add('revealed'));
      return;
    }
    revealObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            revealObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -24px 0px' }
    );
    els.forEach((el) => revealObserver.observe(el));
  }

  function showOpeningSplash() {
    try {
      if (sessionStorage.getItem('milara_splash_seen') === '1') return;
      sessionStorage.setItem('milara_splash_seen', '1');
    } catch (_) {}
    if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const splash = document.createElement('div');
    splash.className = 'milara-splash';
    splash.setAttribute('aria-label', 'Loading Milara');
    splash.innerHTML = `
      <div class="splash-logo-wrap">
        <span class="splash-spark" aria-hidden="true"></span>
        <img src="/assets/milara-logo.png" alt="Milara">
      </div>
      <div class="splash-subtitle">Verified People • Meaningful Connections</div>
      <div class="splash-bar"><div class="splash-bar-fill"></div></div>
      <div class="splash-skip">Tap anywhere to enter</div>
    `;
    document.body.appendChild(splash);

    const dismiss = () => {
      if (splash.classList.contains('exit')) return;
      splash.classList.add('exit');
      setTimeout(() => splash.remove(), 560);
    };
    splash.addEventListener('click', dismiss);
    setTimeout(dismiss, 1180);
  }

  function render() {
    const route = getRoute();
    const { parts } = route;
    renderHeader(route);
    renderFooter(route);

    const main = $('#main-content');
    const M = window.MilaraMarketingViews;
    const P = window.MilaraPlatformViews;
    const A = window.MilaraAdminView;

    let html = '';
    if (parts.length === 0) html = M.renderHome();
    else if (parts[0] === 'platform' || parts[0] === 'how-it-works') html = M.renderPlatform();
    else if (parts[0] === 'ai-compatibility') html = M.renderAICompatibility();
    else if (parts[0] === 'trust') html = M.renderTrust();
    else if (parts[0] === 'pricing') html = M.renderPricing();
    else if (parts[0] === 'about') html = M.renderAbout();
    else if (parts[0] === 'investors') html = M.renderInvestors();
    else if (parts[0] === 'contact') html = M.renderContact();
    else if (parts[0] === 'auth') html = P.renderAuth(parts[1] === 'login' ? 'login' : 'register');
    else if (parts[0] === 'admin') html = A.render();
    else if (parts[0] === 'app') {
      const sub = parts[1] || 'dashboard';
      if (sub === 'dashboard') html = P.renderDashboard();
      else if (sub === 'matches') html = P.renderMatchDetail(parts[2]);
      else if (sub === 'interview') html = P.renderInterview();
      else if (sub === 'verification') html = P.renderVerification();
      else if (sub === 'profile') html = P.renderProfile();
      else if (sub === 'messages') html = P.renderMessages();
      else if (sub === 'notifications') html = P.renderNotifications();
      else if (sub === 'settings') html = P.renderSettings();
      else html = P.renderDashboard();
    } else {
      html = M.renderHome();
    }

    main.innerHTML = `<div class="route-enter">${html}</div>`;
    renderMobileBottomNav(route);
    initScrollReveals();

    // Auto-scroll active chat panes
    const mapStream = $('#map-chat-stream');
    if (mapStream) mapStream.scrollTop = mapStream.scrollHeight;
    const directChat = $('#direct-chat-body');
    if (directChat) directChat.scrollTop = directChat.scrollHeight;
  }

  /* ---- Global Event Delegation ---- */
  document.addEventListener('click', async (ev) => {
    const target = ev.target.closest('[data-action]');
    if (!target) {
      if (ev.target.id === 'modal-root') closeModal();
      if (ev.target.id === 'mobile-drawer') closeDrawer();
      return;
    }

    const action = target.dataset.action;
    const state = window.MilaraStore.getState();

    if (action === 'close-modal') return closeModal();
    if (action === 'open-drawer') return renderDrawer();
    if (action === 'close-drawer') return closeDrawer();
    if (action === 'open-legal') return openLegalModal(target.dataset.doc);
    if (action === 'open-ai-settings') return openAISettingsModal();
    if (action === 'open-family-brief') return openFamilyBriefModal(target.dataset.id);
    if (action === 'copy-family-brief') {
      const ta = $('#family-brief-copy-text');
      if (ta) {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(ta.value).catch(() => {});
        }
      }
      showToast('Privacy-safe Family Brief copied! Ready to share.', 'success');
      return;
    }
    if (action === 'toggle-slow-match') {
      const on = window.MilaraPlatformViews.toggleSlowMatch();
      showToast(on ? 'Slow Match™ enabled: top 3 active matches only.' : 'Showing all verified matches.', on ? 'gold' : 'info');
      return render();
    }
    if (action === 'cycle-hero-preview') { window.MilaraMarketingViews.cyclePreview(); return render(); }
    if (action === 'set-billing') { window.MilaraMarketingViews.setBilling(target.dataset.cycle); return render(); }

    if (action === 'toggle-faq') {
      const idx = target.dataset.idx;
      const body = document.getElementById(`faq-body-${idx}`);
      const expanded = target.getAttribute('aria-expanded') === 'true';
      target.setAttribute('aria-expanded', String(!expanded));
      target.querySelector('.mono').textContent = expanded ? '+' : '−';
      if (body) body.classList.toggle('hidden', expanded);
      return;
    }

    if (action === 'select-plan') {
      const plan = target.dataset.plan;
      state.currentUser.membership = plan;
      window.MilaraStore.logAudit('PLAN_CHANGED', state.currentUser.name, 'Billing', `Switched active membership tier to ${plan}`);
      window.MilaraStore.persist();
      showToast(`Membership updated to ${plan}! All features unlocked.`, 'gold');
      return render();
    }

    if (action === 'auth-back') { window.MilaraPlatformViews.setAuthStep(1); return render(); }
    if (action === 'dash-tab') { window.MilaraPlatformViews.setFilter({ tab: target.dataset.tab }); return render(); }
    if (action === 'dash-reset-filters') { window.MilaraPlatformViews.resetFilters(); return render(); }

    if (action === 'toggle-shortlist') {
      const on = window.MilaraStore.toggleShortlist(target.dataset.id);
      showToast(on ? 'Added to your shortlist.' : 'Removed from shortlist.', on ? 'gold' : 'info');
      return render();
    }

    if (action === 'send-interest') {
      window.MilaraStore.setInterest(target.dataset.id, 'sent');
      showToast('Verified interest sent respectfully.', 'success');
      return render();
    }

    if (action === 'accept-interest') {
      window.MilaraStore.setInterest(target.dataset.id, 'accepted');
      window.MilaraPlatformViews.setActiveConvo(target.dataset.id);
      showToast('Mutual interest unlocked! Opening conversation.', 'success');
      window.location.hash = '#/app/messages';
      return;
    }

    if (action === 'open-chat-with') {
      window.MilaraPlatformViews.setActiveConvo(target.dataset.id);
      window.location.hash = '#/app/messages';
      return;
    }

    if (action === 'select-convo') {
      window.MilaraPlatformViews.setActiveConvo(target.dataset.id);
      return render();
    }

    if (action === 'use-starter') {
      const inp = $('#direct-chat-input');
      if (inp) { inp.value = target.dataset.text; inp.focus(); }
      return;
    }

    if (action === 'map-quick-reply') {
      const inp = $('#map-input');
      if (inp) { inp.value = target.dataset.text; inp.focus(); }
      return;
    }

    if (action === 'report-profile') return openReportModal(target.dataset.id);

    if (action === 'mrl-feedback') {
      window.MilaraStore.recordMrlFeedback(target.dataset.id, target.dataset.sentiment, target.dataset.reason);
      showToast('Thank you! MRL™ feedback logged with your privacy settings.', 'success');
      return;
    }

    if (action === 'generate-mer') {
      const id = target.dataset.id;
      const cand = window.MilaraStore.getCandidateById(id);
      if (!cand) return;
      const comp = window.MilaraStore.computeCompatibility(cand);
      const btn = $('#btn-generate-mer');
      if (btn) { btn.disabled = true; btn.innerHTML = `<span class="spinner"></span> Analyzing 10D MCM™…`; }
      const scoresMap = {};
      comp.breakdown.forEach((b) => { scoresMap[b.key] = b.alignment; });
      const res = await window.MilaraAI.explainMatch({
        userProfile: state.currentUser,
        candidate: cand,
        dimensionScores: scoresMap,
        overallScore: comp.overall,
        comp,
      });
      window.MilaraPlatformViews.setMerCache(id, res);
      showToast(res.mode === 'gemini-live' ? `Generated live MER™ brief via ${res.model}` : 'Generated Local Advisory MER™ brief (add key for Gemini Live)', res.mode === 'gemini-live' ? 'success' : 'gold');
      return render();
    }

    if (action === 'generate-profile-summary') {
      const btn = $('#btn-ai-summary');
      if (btn) { btn.disabled = true; btn.innerHTML = `<span class="spinner"></span> Writing…`; }
      const res = await window.MilaraAI.generateProfileSummary(state.currentUser);
      const ta = $('#profile-summary-input');
      if (ta && res.data?.summary) {
        ta.value = res.data.summary;
        state.currentUser.summary = res.data.summary;
        window.MilaraStore.persist();
      }
      if (btn) { btn.disabled = false; btn.textContent = '✦ Polish with Gemini AI'; }
      showToast(res.mode === 'gemini-live' ? `Polished bio via ${res.model}` : 'Drafted bio in Local Advisory mode.', res.mode === 'gemini-live' ? 'success' : 'gold');
      return;
    }

    if (action === 'generate-starters') {
      const id = target.dataset.id;
      const cand = window.MilaraStore.getCandidateById(id);
      if (!cand) return;
      const btn = $('#btn-gen-starters');
      if (btn) { btn.disabled = true; btn.innerHTML = `<span class="spinner"></span>`; }
      const res = await window.MilaraAI.generateConversationStarters({ userProfile: state.currentUser, candidate: cand });
      window.MilaraPlatformViews.setStartersCache(id, res);
      showToast(res.mode === 'gemini-live' ? `Generated openers via ${res.model}` : 'Created advisory starters.', res.mode === 'gemini-live' ? 'success' : 'gold');
      return render();
    }

    if (action === 'submit-verification') {
      const key = target.dataset.key;
      const item = state.currentUser.verifications[key];
      if (!item) return;
      item.status = 'pending';
      item.consent = true;
      item.updatedAt = new Date().toISOString().slice(0, 10);
      state.adminData.verificationQueue.unshift({
        id: `VER-${900 + state.adminData.verificationQueue.length + 1}`,
        userId: state.currentUser.id,
        name: state.currentUser.name,
        type: item.label,
        document: 'Member-consented verification token',
        submitted: item.updatedAt,
        riskScore: 5,
        status: 'pending',
      });
      window.MilaraStore.logAudit('VERIFICATION_SUBMITTED', state.currentUser.name, 'Verification', `Submitted ${item.label} with explicit consent.`);
      window.MilaraStore.persist();
      showToast('Verification submitted to Verification Officer queue.', 'success');
      return render();
    }

    if (action === 'mark-all-read') {
      (state.notifications || []).forEach((n) => { n.read = true; });
      window.MilaraStore.persist();
      showToast('All notifications marked read.', 'success');
      return render();
    }

    if (action === 'export-data') {
      window.MilaraStore.exportUserData();
      showToast('Downloaded personal data archive (JSON).', 'success');
      return;
    }

    if (action === 'reset-demo') {
      await window.MilaraStore.resetDemo();
      showToast('Demo workspace reset to initial seed state.', 'info');
      return render();
    }

    if (action === 'admin-tab') {
      window.MilaraAdminView.setTab(target.dataset.tab);
      return render();
    }

    if (action === 'admin-verif') {
      const id = target.dataset.id;
      const decision = target.dataset.decision;
      const rec = state.adminData.verificationQueue.find((v) => v.id === id);
      if (rec) {
        rec.status = decision;
        if (rec.userId === state.currentUser.id && decision === 'approved') {
          state.currentUser.verifications.education.status = 'verified';
          state.currentUser.verifications.education.updatedAt = new Date().toISOString().slice(0, 10);
          state.currentUser.mvtLevel = window.MilaraStore.getMvtLevel(state.currentUser.verifications);
          state.currentUser.profileCompletion = 96;
        }
        window.MilaraStore.logAudit(`VERIFICATION_${decision.toUpperCase()}`, 'Admin Officer', 'Verification', `${decision} ${rec.id} for ${rec.name}`);
        window.MilaraStore.persist();
        showToast(`${rec.name} verification ${decision}.`, decision === 'approved' ? 'success' : 'warning');
      }
      return render();
    }

    if (action === 'admin-mod') {
      const id = target.dataset.id;
      const decision = target.dataset.decision;
      const mod = state.adminData.moderationQueue.find((x) => x.id === id);
      if (mod) {
        mod.status = decision;
        const usr = state.adminData.users.find((u) => u.id === mod.profileId);
        if (usr) usr.status = decision === 'suspended' ? 'Suspended' : 'Active';
        window.MilaraStore.logAudit(`MOD_${decision.toUpperCase()}`, 'Trust Moderator', 'Content Safety', `${decision} ${mod.profileId} (${mod.id})`);
        window.MilaraStore.persist();
        showToast(`Moderation action applied: ${decision}.`, decision === 'suspended' ? 'warning' : 'success');
      }
      return render();
    }

    if (action === 'test-gemini') {
      const form = $('#ai-settings-form');
      const resultEl = $('#ai-test-result');
      const btn = $('#btn-test-gemini');
      if (form) {
        const keyInput = form.querySelector('[name="apiKey"]').value.trim();
        const model = form.querySelector('[name="model"]').value;
        if (keyInput) window.MilaraAI.setSessionKey(keyInput);
        window.MilaraAI.setPreferredModel(model);
      }
      if (btn) { btn.disabled = true; btn.innerHTML = `<span class="spinner"></span> Testing…`; }
      try {
        const res = await window.MilaraAI.testConnection();
        resultEl.className = 'alert alert-emerald';
        resultEl.textContent = `✓ Connected to ${res.model}: ${res.result?.note || 'Gemini API ready!'}`;
      } catch (err) {
        resultEl.className = 'alert alert-coral';
        resultEl.textContent = `✕ ${err.message}`;
      } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Test Connection'; }
      }
      return;
    }
  });

  /* ---- Input & Change Delegation ---- */
  document.addEventListener('input', (ev) => {
    const t = ev.target;
    if (t.dataset.action === 'mcm-slider') {
      const state = window.MilaraStore.getState();
      const dim = t.dataset.dim;
      const short = t.dataset.short;
      const val = Number(t.value);
      state.currentUser.mcmScores[dim] = val;
      const lbl = document.getElementById(`slider-val-${short}`);
      if (lbl) lbl.textContent = String(val);
      const cand = state.candidates[0];
      const comp = window.MilaraStore.computeCompatibility(cand);
      const scoreEl = $('#explorer-overall-score');
      if (scoreEl) scoreEl.textContent = `${comp.overall}%`;
      const radarBox = $('#explorer-radar-box');
      if (radarBox) radarBox.innerHTML = window.MilaraCharts.radar(state.currentUser.mcmScores, cand.mcmScores, { size: 320 });
      window.MilaraStore.persist();
      return;
    }
    if (t.id === 'dash-search') {
      window.MilaraPlatformViews.setFilter({ q: t.value });
      clearTimeout(window.__milaraSearchT);
      window.__milaraSearchT = setTimeout(() => {
        const pos = t.selectionStart;
        render();
        const next = $('#dash-search');
        if (next) { next.focus(); try { next.setSelectionRange(pos, pos); } catch (_) {} }
      }, 120);
      return;
    }
    if (t.id === 'dash-min-score') {
      const lbl = $('#min-score-label');
      if (lbl) lbl.textContent = `${t.value}%`;
      window.MilaraPlatformViews.setFilter({ minScore: Number(t.value) });
      clearTimeout(window.__milaraRangeT);
      window.__milaraRangeT = setTimeout(render, 120);
    }
  });

  document.addEventListener('change', (ev) => {
    const t = ev.target;
    const state = window.MilaraStore.getState();
    if (t.id === 'dash-city') {
      window.MilaraPlatformViews.setFilter({ city: t.value });
      return render();
    }
    if (t.dataset.action === 'toggle-setting') {
      const grp = t.dataset.group;
      const key = t.dataset.key;
      state.currentUser[grp] = state.currentUser[grp] || {};
      state.currentUser[grp][key] = t.checked;
      window.MilaraStore.logAudit('SETTING_UPDATED', state.currentUser.name, 'Privacy', `${grp}.${key} set to ${t.checked}`);
      window.MilaraStore.persist();
      showToast('Privacy preference saved.', 'success');
      return;
    }
    if (t.dataset.action === 'toggle-family-view') {
      const cv = state.conversations.find((c) => c.candidateId === t.dataset.id);
      if (cv) {
        cv.familyViewEnabled = t.checked;
        window.MilaraStore.persist();
        showToast(t.checked ? 'Read-only family view enabled for this chat.' : 'Family view disabled for this chat.', 'info');
      }
    }
  });

  /* ---- Form Submissions ---- */
  document.addEventListener('submit', async (ev) => {
    const form = ev.target;
    const state = window.MilaraStore.getState();

    if (form.id === 'waitlist-form') {
      ev.preventDefault();
      const fd = new FormData(form);
      const payload = {
        name: fd.get('name'),
        city: fd.get('city'),
        email: fd.get('email'),
        intent: fd.get('intent'),
      };
      try {
        const resp = await fetch('/api/waitlist', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await resp.json();
        if (!resp.ok) throw new Error(json.error || 'Could not join waitlist');
        state.waitlist.unshift(json.entry || { ...payload, createdAt: new Date().toISOString() });
        showToast(`You're on the waitlist! Cohort position #${json.position}.`, 'success');
        form.reset();
      } catch (err) {
        showToast(err.message, 'warning');
      }
      return;
    }

    if (form.id === 'contact-form') {
      ev.preventDefault();
      showToast('Thank you! Your inquiry has been logged for the Milara team.', 'success');
      form.reset();
      return;
    }

    if (form.id === 'auth-step1-form') {
      ev.preventDefault();
      const fd = new FormData(form);
      const email = String(fd.get('email') || '');
      const name = String(fd.get('name') || '');
      const city = String(fd.get('city') || '');
      if (name) {
        state.currentUser.name = name;
        state.currentUser.initials = name.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
      }
      if (city) state.currentUser.city = city;
      state.currentUser.email = email;
      window.MilaraStore.persist();
      window.MilaraPlatformViews.setAuthStep(2, email);
      showToast('Demo OTP sent! Use 482910 to verify.', 'info');
      return render();
    }

    if (form.id === 'auth-otp-form') {
      ev.preventDefault();
      state.currentUser.verifications.contact.status = 'verified';
      state.currentUser.verifications.contact.consent = true;
      window.MilaraStore.logAudit('OTP_VERIFIED', state.currentUser.name, 'Identity', 'Verified contact channel via OTP onboarding.');
      window.MilaraStore.persist();
      window.MilaraPlatformViews.setAuthStep(3);
      showToast('OTP verified successfully!', 'success');
      return render();
    }

    if (form.id === 'profile-edit-form') {
      ev.preventDefault();
      const fd = new FormData(form);
      ['name', 'city', 'profession', 'education', 'intent', 'nriStatus', 'familyStructure', 'summary'].forEach((k) => {
        state.currentUser[k] = String(fd.get(k) || '');
      });
      state.currentUser.age = Number(fd.get('age')) || state.currentUser.age;
      state.currentUser.initials = state.currentUser.name.split(/\s+/).map((p) => p[0]).join('').slice(0, 2).toUpperCase();
      window.MilaraStore.persist();
      showToast('Profile saved successfully.', 'success');
      return render();
    }

    if (form.id === 'direct-chat-form') {
      ev.preventDefault();
      const id = form.dataset.id;
      const inp = $('#direct-chat-input');
      const text = inp.value.trim();
      if (!text) return;
      window.MilaraStore.addMessage(id, text, 'me');
      inp.value = '';
      render();
      // Subtle safety reminder for off-platform links
      if (/https?:\/\/|wa\.me|telegram/i.test(text)) {
        showToast('Safety tip: Verify trust before sharing external links.', 'warning');
      }
      return;
    }

    if (form.id === 'map-interview-form') {
      ev.preventDefault();
      const inp = $('#map-input');
      const sendBtn = $('#map-send-btn');
      const answer = inp.value.trim();
      if (!answer) return;

      const u = state.currentUser;
      const lastAi = [...(u.interviewHistory || [])].reverse().find((m) => m.role === 'ai');
      const currentDim = lastAi?.dimension || 'Core Values';
      const nowTime = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });

      u.interviewHistory.push({ role: 'user', dimension: currentDim, text: answer, timestamp: nowTime });
      if (!u.coveredDimensions.includes(currentDim)) u.coveredDimensions.push(currentDim);
      inp.value = '';
      sendBtn.disabled = true;
      sendBtn.innerHTML = `<span class="spinner"></span> Thinking…`;
      render();

      const res = await window.MilaraAI.nextInterviewTurn({
        history: u.interviewHistory,
        profile: { name: u.name, age: u.age, city: u.city, profession: u.profession, intent: u.intent },
        coveredDimensions: u.coveredDimensions,
        latestAnswer: answer,
      });

      const d = res.data || {};
      if (d.scoredDimension && typeof d.dimensionScore === 'number') {
        u.mcmScores[d.scoredDimension] = Math.max(40, Math.min(100, Math.round(d.dimensionScore)));
      }
      if (d.behavioralTrait && !u.mbiTraits.includes(d.behavioralTrait)) {
        u.mbiTraits.unshift(d.behavioralTrait);
        u.mbiTraits = u.mbiTraits.slice(0, 6);
      }

      const aiText = [d.reflection, d.nextQuestion].filter(Boolean).join('\n\n');
      u.interviewHistory.push({
        role: 'ai',
        dimension: d.nextDimension || currentDim,
        text: aiText || 'Thank you for sharing that reflection. What matters most to you next?',
        whyAsked: d.whyAsked || '',
        quickReplies: Array.isArray(d.quickReplies) ? d.quickReplies : [],
        mode: res.mode,
        timestamp: new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }),
      });

      window.MilaraStore.persist();
      showToast(res.mode === 'gemini-live' ? `MAP™ adapted live via ${res.model}` : 'MAP™ updated in Local Advisory mode.', res.mode === 'gemini-live' ? 'success' : 'gold');
      render();
      return;
    }

    if (form.id === 'report-form') {
      ev.preventDefault();
      const id = form.dataset.id;
      const fd = new FormData(form);
      const cand = window.MilaraStore.getCandidateById(id);
      state.adminData.moderationQueue.unshift({
        id: `MOD-${400 + state.adminData.moderationQueue.length + 1}`,
        profileId: id,
        name: cand ? cand.name : id,
        reason: `${fd.get('reason')} — ${fd.get('notes') || 'Member submitted report'}`,
        severity: 'high',
        status: 'open',
        detectedAt: 'Just now',
      });
      window.MilaraStore.logAudit('MEMBER_REPORT_FILED', state.currentUser.name, 'Content Safety', `Reported ${id} for moderator review.`);
      window.MilaraStore.persist();
      closeModal();
      showToast('Report submitted confidentially to human moderators.', 'warning');
      return;
    }

    if (form.id === 'ai-settings-form') {
      ev.preventDefault();
      const fd = new FormData(form);
      const key = String(fd.get('apiKey') || '').trim();
      const model = String(fd.get('model') || 'gemini-3.8-flash');
      const forceLocal = Boolean(fd.get('forceLocal'));
      window.MilaraAI.setSessionKey(key);
      window.MilaraAI.setPreferredModel(model);
      window.MilaraAI.setForceLocal(forceLocal);
      await window.MilaraAI.refreshStatus();
      closeModal();
      showToast(window.MilaraAI.isLiveEnabled() ? `Gemini Live enabled (${model})` : 'Switched to Local Advisory mode.', 'success');
      render();
    }
  });

  window.addEventListener('hashchange', () => {
    window.scrollTo({ top: 0, behavior: 'instant' });
    render();
  });

  window.addEventListener('scroll', () => {
    const h = $('#site-header');
    if (h) h.classList.toggle('scrolled', window.scrollY > 12);
    updateScrollProgress();
  }, { passive: true });
  window.addEventListener('resize', () => wireSlidingNavPill());

  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') { closeModal(); closeDrawer(); }
  });

  /* ---- Bootstrap ---- */
  (async function start() {
    showOpeningSplash();
    await window.MilaraStore.init();
    await window.MilaraAI.refreshStatus();
    render();
  })();
})();

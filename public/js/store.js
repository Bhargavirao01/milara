/* ============================================================================
   Milara State Store — Server-Synced Persistence, MCM™ Engine & MRL™ Loop
   ============================================================================ */
window.MilaraStore = (() => {
  const LS_KEY = 'milara_state_cache_v1';
  let state = null;
  let saveTimer = null;
  let publicDemoMode = false;

  const esc = (str) =>
    String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');

  function getState() {
    return state;
  }

  async function init() {
    try {
      const cfgResp = await fetch('/api/config', { cache: 'no-store' });
      if (cfgResp.ok) {
        const cfg = await cfgResp.json();
        publicDemoMode = Boolean(cfg.publicDemoMode);
      }
    } catch (_) {}

    // In public demo mode, preserve each visitor's own edits in localStorage
    if (publicDemoMode) {
      const cached = localStorage.getItem(LS_KEY);
      if (cached) {
        try {
          state = JSON.parse(cached);
          if (state && state.currentUser) return state;
        } catch (_) {}
      }
    }

    try {
      const resp = await fetch('/api/state', { cache: 'no-store' });
      if (resp.ok) {
        const json = await resp.json();
        if (json && json.state && json.state.currentUser) {
          state = json.state;
          localStorage.setItem(LS_KEY, JSON.stringify(state));
          return state;
        }
      }
    } catch (_) {
      // Offline / static preview fallback
    }
    const cached = localStorage.getItem(LS_KEY);
    if (cached) {
      try {
        state = JSON.parse(cached);
        return state;
      } catch (_) {}
    }
    // Load seed directly if API unavailable
    const seedResp = await fetch('/data/seed.json').catch(() => null);
    if (seedResp && seedResp.ok) {
      state = await seedResp.json();
    }
    return state;
  }

  function persist() {
    if (!state) return;
    try {
      localStorage.setItem(LS_KEY, JSON.stringify(state));
    } catch (_) {}
    if (publicDemoMode) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(async () => {
      try {
        await fetch('/api/state', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ state }),
        });
      } catch (_) {}
    }, 300);
  }

  async function resetDemo() {
    try {
      const resp = await fetch('/api/reset', { method: 'POST' });
      if (resp.ok) {
        const json = await resp.json();
        if (json.state) {
          state = json.state;
          localStorage.setItem(LS_KEY, JSON.stringify(state));
          return state;
        }
      }
    } catch (_) {}
    return state;
  }

  function logAudit(action, actor, category, summary) {
    if (!state) return;
    state.auditLogs = state.auditLogs || [];
    state.auditLogs.unshift({
      id: `AUD-${1001 + state.auditLogs.length}`,
      timestamp: new Date().toISOString().replace(/\.\d+Z$/, 'Z'),
      actor,
      category,
      action,
      summary,
    });
    state.auditLogs = state.auditLogs.slice(0, 120);
    persist();
  }

  /**
   * Computes transparent 10-dimension MCM™ compatibility between current user & candidate.
   * Advisory index is weighted alignment (not a black-box guarantee).
   */
  function computeCompatibility(candidate) {
    const userScores = state?.currentUser?.mcmScores || {};
    const candScores = candidate?.mcmScores || {};
    const dims = window.MILARA_CONFIG.mcmDimensions;

    let weightedSum = 0;
    let totalWeight = 0;
    const breakdown = dims.map((d) => {
      const u = Number(userScores[d.key] ?? 80);
      const c = Number(candScores[d.key] ?? 80);
      const diff = Math.abs(u - c);
      // Balanced affinity: closeness plus mutual clarity
      const avg = (u + c) / 2;
      const alignment = Math.round(Math.max(58, Math.min(98, 100 - diff * 1.15 - Math.max(0, 82 - avg) * 0.45)));
      weightedSum += alignment * d.weight;
      totalWeight += d.weight;
      return {
        key: d.key,
        short: d.short,
        objective: d.objective,
        signals: d.signals,
        userScore: u,
        matchScore: c,
        alignment,
        diff,
      };
    });

    const overall = Math.round(weightedSum / Math.max(totalWeight, 1));
    const sorted = [...breakdown].sort((a, b) => b.alignment - a.alignment);
    return {
      overall,
      breakdown,
      topStrengths: sorted.slice(0, 3),
      exploreAreas: sorted.slice(-2).reverse(),
    };
  }

  function getUnreadMessagesCount() {
    if (!state?.conversations) return 0;
    return state.conversations.reduce((sum, c) => sum + (Number(c.unread) || 0), 0);
  }

  function getUnreadNotificationsCount() {
    if (!state?.notifications) return 0;
    return state.notifications.filter((n) => !n.read).length;
  }

  function getCandidateById(id) {
    return (state?.candidates || []).find((c) => c.id === id) || null;
  }

  function getMvtLevel(verifications) {
    if (!verifications) return 1;
    const verifiedCount = Object.values(verifications).filter((v) => v.status === 'verified').length;
    return Math.min(4, Math.max(1, verifiedCount >= 5 ? 4 : verifiedCount >= 3 ? 3 : verifiedCount >= 2 ? 2 : 1));
  }

  function toggleShortlist(candidateId) {
    const c = getCandidateById(candidateId);
    if (!c) return false;
    c.shortlisted = !c.shortlisted;
    logAudit(c.shortlisted ? 'PROFILE_SHORTLISTED' : 'PROFILE_UNSHORTLISTED', state.currentUser.name, 'Matchmaking', `${c.shortlisted ? 'Shortlisted' : 'Removed'} ${c.name} (${c.id})`);
    persist();
    return c.shortlisted;
  }

  function setInterest(candidateId, status) {
    const c = getCandidateById(candidateId);
    if (!c) return;
    c.interestStatus = status;
    if (status === 'accepted') {
      const existing = state.conversations.find((cv) => cv.candidateId === candidateId);
      if (!existing) {
        state.conversations.unshift({
          id: `CONVO-${Date.now()}`,
          candidateId,
          unread: 0,
          familyViewEnabled: false,
          messages: [
            {
              id: `m-${Date.now()}`,
              sender: 'system',
              text: `Mutual interest accepted! You can now start a respectful conversation with ${c.name}. Use Gemini conversation starters below for inspiration.`,
              time: 'Just now',
            },
          ],
        });
      }
      state.notifications.unshift({
        id: `N-${Date.now()}`,
        type: 'match',
        title: `Mutual interest with ${c.name}`,
        body: 'Conversation unlocked. Remember Milara’s privacy-first etiquette.',
        time: 'Just now',
        read: false,
        link: '#/app/messages',
      });
    }
    logAudit(`INTEREST_${status.toUpperCase()}`, state.currentUser.name, 'Matchmaking', `Updated interest status for ${c.name} (${c.id}) → ${status}`);
    persist();
  }

  function addMessage(candidateId, text, sender = 'me') {
    let convo = state.conversations.find((cv) => cv.candidateId === candidateId);
    if (!convo) {
      convo = {
        id: `CONVO-${Date.now()}`,
        candidateId,
        unread: 0,
        familyViewEnabled: false,
        messages: [],
      };
      state.conversations.unshift(convo);
    }
    const time = new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
    convo.messages.push({ id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, sender, text, time });
    if (sender === 'me') convo.unread = 0;
    persist();
    return convo;
  }

  function recordMrlFeedback(candidateId, sentiment, reason) {
    state.mrlFeedback = state.mrlFeedback || [];
    state.mrlFeedback.unshift({
      id: `MRL-${Date.now()}`,
      candidateId,
      sentiment,
      reason,
      consented: Boolean(state.currentUser?.privacy?.allowMrlLearning),
      timestamp: new Date().toISOString(),
    });
    logAudit('MRL_FEEDBACK_RECORDED', state.currentUser.name, 'AI Governance', `Consented feedback (${sentiment}) logged for ${candidateId}: ${reason}`);
    persist();
  }

  function exportUserData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      notice: 'Milara Privacy-by-Design Personal Data Export (JSON)',
      user: state.currentUser,
      shortlisted: (state.candidates || []).filter((c) => c.shortlisted).map((c) => ({ id: c.id, name: c.name })),
      mrlFeedback: state.mrlFeedback || [],
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `milara-data-export-${state.currentUser.id.toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    logAudit('DATA_EXPORTED', state.currentUser.name, 'Privacy', 'Downloaded personal data archive (JSON).');
  }

  return {
    esc,
    init,
    getState,
    persist,
    resetDemo,
    logAudit,
    computeCompatibility,
    getUnreadMessagesCount,
    getUnreadNotificationsCount,
    getCandidateById,
    getMvtLevel,
    toggleShortlist,
    setInterest,
    addMessage,
    recordMrlFeedback,
    exportUserData,
  };
})();

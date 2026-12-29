/* ============================================================================
   Milara Gemini AI Client — Live /api/ai/* proxy with transparent fallback
   ============================================================================ */
window.MilaraAI = (() => {
  const KEY_STORAGE = 'milara_gemini_session_key';
  const MODEL_STORAGE = 'milara_gemini_model';
  const FORCE_LOCAL_STORAGE = 'milara_ai_force_local';

  let status = {
    configured: false,
    source: 'none',
    model: 'gemini-3.8-flash',
    allowedModels: ['gemini-3.8-flash', 'gemini-3.5-flash-lite', 'gemini-2.5-flash', 'gemini-2.5-pro'],
    forceLocal: false,
  };

  function getSessionKey() {
    try { return sessionStorage.getItem(KEY_STORAGE) || ''; } catch (_) { return ''; }
  }

  function setSessionKey(key) {
    try {
      if (key) sessionStorage.setItem(KEY_STORAGE, key.trim());
      else sessionStorage.removeItem(KEY_STORAGE);
    } catch (_) {}
  }

  function getPreferredModel() {
    try { return localStorage.getItem(MODEL_STORAGE) || status.model || 'gemini-3.8-flash'; } catch (_) { return 'gemini-3.8-flash'; }
  }

  function setPreferredModel(model) {
    try { localStorage.setItem(MODEL_STORAGE, model); } catch (_) {}
    status.model = model;
  }

  function isForceLocal() {
    try { return localStorage.getItem(FORCE_LOCAL_STORAGE) === '1'; } catch (_) { return false; }
  }

  function setForceLocal(val) {
    try { localStorage.setItem(FORCE_LOCAL_STORAGE, val ? '1' : '0'); } catch (_) {}
    status.forceLocal = Boolean(val);
  }

  function buildHeaders() {
    const h = { 'Content-Type': 'application/json' };
    const k = getSessionKey();
    if (k) h['X-Gemini-Key'] = k;
    const m = getPreferredModel();
    if (m) h['X-Gemini-Model'] = m;
    return h;
  }

  async function refreshStatus() {
    status.forceLocal = isForceLocal();
    try {
      const resp = await fetch('/api/ai/status', { headers: buildHeaders(), cache: 'no-store' });
      if (resp.ok) {
        const data = await resp.json();
        status = {
          ...status,
          ...data,
          model: getPreferredModel() || data.model || 'gemini-3.8-flash',
          forceLocal: isForceLocal(),
        };
      }
    } catch (_) {
      status.configured = Boolean(getSessionKey());
      status.source = status.configured ? 'session_header' : 'none';
    }
    return status;
  }

  function getStatus() {
    return status;
  }

  function isLiveEnabled() {
    return status.configured && !status.forceLocal;
  }

  async function postAI(endpoint, payload) {
    if (isForceLocal()) {
      throw new Error('LOCAL_MODE');
    }
    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ ...payload, model: getPreferredModel() }),
    });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok) {
      throw new Error(json.error || `AI request failed (${resp.status})`);
    }
    return json;
  }

  async function testConnection() {
    const resp = await fetch('/api/ai/test', {
      method: 'POST',
      headers: buildHeaders(),
      body: JSON.stringify({ model: getPreferredModel() }),
    });
    const json = await resp.json().catch(() => ({}));
    if (!resp.ok) throw new Error(json.error || 'Connection failed');
    await refreshStatus();
    return json;
  }

  /* ---- Deterministic Advisory Fallbacks (clearly labeled as local fallback) ---- */
  const FALLBACK_BANK = {
    'Emotional Awareness': {
      q: 'Think back to a high-stress season at work or home. What helps you stay steady—and what kind of support feels most reassuring from a partner?',
      why: 'Emotional regulation predicts how warmly couples navigate unexpected life pressure.',
      replies: ['Quiet reassurance and space to decompress', 'Talking through options calmly together', 'Practical help paired with honest empathy'],
      trait: 'Emotionally grounded communicator',
    },
    Lifestyle: {
      q: 'Describe your ideal Sunday from morning to evening. How do you balance fitness, social plans, and quiet recharge time?',
      why: 'Shared daily rhythms reduce subtle week-to-week friction after marriage.',
      replies: ['Early workout, slow brunch, quiet evening', 'Outdoors or travel with close friends', 'Home-cooked meal, reading & family call'],
      trait: 'Intentional weekly rhythm',
    },
    'Family Expectations': {
      q: 'How do you envision balancing your own household autonomy with close ties to both families over the next five years?',
      why: 'Clear expectations around family roles build warmth on both sides.',
      replies: ['Independent home with frequent family visits', 'Close proximity, clear healthy boundaries', 'Flexible depending on career & caregiving'],
      trait: 'Balanced family perspective',
    },
    'Financial Outlook': {
      q: 'When you think about money—investing, lifestyle spending, and major purchases—what feels like a healthy middle ground with a partner?',
      why: 'Financial transparency is one of the strongest predictors of household peace.',
      replies: ['Joint goals with personal fun budgets', 'High-savings mindset & index investing', 'Balanced comfort with full transparency'],
      trait: 'Pragmatic financial planner',
    },
    'Career Alignment': {
      q: 'How flexible are you on relocation or hybrid living if your partner receives a meaningful career milestone in another city or country?',
      why: 'Modern dual-career couples thrive when mobility expectations are aligned early.',
      replies: ['Open to top Indian metros or abroad', 'Prefer Bengaluru/Mumbai/Pune long-term', 'Case-by-case mutual career discussion'],
      trait: 'Dual-career collaborator',
    },
    'Parenting Philosophy': {
      q: 'What feels most important to you when thinking about starting a family—timeline, values to pass on, or how responsibilities are shared?',
      why: 'Early alignment on parenting vision prevents high-stakes surprises later.',
      replies: ['Equal co-parenting after 2–3 years together', 'Open timeline focused on readiness first', 'Raising curious, empathetic, rooted kids'],
      trait: 'Thoughtful family builder',
    },
    'Personal Growth': {
      q: 'What habit, belief, or curiosity has shaped you the most over the past three years—and how do you hope to keep growing with a partner?',
      why: 'Shared curiosity helps partnerships stay vibrant as both individuals evolve.',
      replies: ['Lifelong learning & honest feedback', 'Travel, health & deeper emotional maturity', 'Building purposeful work beyond titles'],
      trait: 'Growth-oriented mindset',
    },
    'Long-term Vision': {
      q: 'Picture life ten years from now on an ordinary Tuesday. What kind of home, pace, and community makes you feel genuinely fulfilled?',
      why: 'Matching long-term horizons ensures short-term compromises feel worthwhile.',
      replies: ['Calm, warm home near nature & friends', 'Globally connected life with Indian roots', 'Entrepreneurial & purpose-led partnership'],
      trait: 'Clear long-term horizon',
    },
  };

  async function nextInterviewTurn({ history, profile, coveredDimensions, latestAnswer }) {
    try {
      const res = await postAI('/api/ai/interview', { history, profile, coveredDimensions });
      return { mode: 'gemini-live', model: res.model, data: res.data };
    } catch (err) {
      const dims = window.MILARA_CONFIG.mcmDimensions.map((d) => d.key);
      const remaining = dims.filter((d) => !coveredDimensions.includes(d));
      const lastDim = coveredDimensions[coveredDimensions.length - 1] || remaining[0] || 'Core Values';
      const nextDim = remaining[0] || 'Long-term Vision';
      const item = FALLBACK_BANK[nextDim] || FALLBACK_BANK['Long-term Vision'];
      const words = (latestAnswer || '').trim().split(/\s+/).filter(Boolean).length;
      const inferredScore = Math.min(96, Math.max(76, 78 + Math.min(16, Math.round(words * 0.7))));
      return {
        mode: 'local-advisory',
        fallbackReason: err.message === 'LOCAL_MODE' ? 'Local mode selected' : 'Add GEMINI_API_KEY in AI Settings for live adaptive Gemini reasoning',
        data: {
          reflection: `That gives a clear signal on your ${lastDim.toLowerCase()}. Articulating preferences calmly makes mutual expectations far easier to discuss early.`,
          scoredDimension: lastDim,
          dimensionScore: inferredScore,
          behavioralTrait: item.trait,
          nextDimension: nextDim,
          nextQuestion: item.q,
          quickReplies: item.replies,
          whyAsked: item.why,
          isComplete: remaining.length === 0,
        },
      };
    }
  }

  async function explainMatch({ userProfile, candidate, dimensionScores, overallScore, comp }) {
    try {
      const res = await postAI('/api/ai/explain-match', { userProfile, candidate, dimensionScores, overallScore });
      return { mode: 'gemini-live', model: res.model, data: res.data };
    } catch (err) {
      const top = comp.topStrengths;
      const explore = comp.exploreAreas;
      return {
        mode: 'local-advisory',
        fallbackReason: err.message === 'LOCAL_MODE' ? 'Local mode selected' : 'Set GEMINI_API_KEY for live Gemini MER™ narrative',
        data: {
          headline: `Strong ${top[0].key} & ${top[1].key} alignment with complementary pace`,
          executiveSummary: `${candidate.name} (${candidate.profession}, ${candidate.city}) shows ${overallScore}% weighted advisory alignment with your declared preferences. The highest overlap sits across ${top.map((t) => t.key).join(', ')}, creating a promising foundation for substantive conversation.`,
          strengths: top.map((t) => ({
            title: `${t.key} (${t.alignment}%)`,
            detail: `Both profiles emphasize aligned priorities in ${t.objective.toLowerCase()}—including signals around ${t.signals.toLowerCase()}.`,
          })),
          differencesToExplore: explore.map((e) => ({
            title: `${e.key} (${e.alignment}%)`,
            detail: `Worth exploring how each of you approaches ${e.objective.toLowerCase()} day to day (${e.signals.toLowerCase()}). Differences here are often healthy when discussed openly.`,
          })),
          discussionTopics: [
            `How do you like to recharge after a high-intensity week in ${candidate.profession.toLowerCase()}?`,
            `What does an ideal balance between personal home autonomy and extended family time look like over 5 years?`,
            `Are you open to discussing city mobility between ${userProfile.city} and ${candidate.city} if either career shifts?`,
            `What is one value from your upbringing that you definitely want to carry into your own home?`,
          ],
          familyAlignmentNote: candidate.familyNote || 'Both profiles favor individual agency paired with warm, respectful family involvement.',
          advisoryNotice: 'Responsible AI Notice: This MER™ brief is advisory decision support, never a prediction or guarantee of relationship success.',
        },
      };
    }
  }

  async function generateProfileSummary(profile) {
    try {
      const res = await postAI('/api/ai/profile-summary', { profile });
      return { mode: 'gemini-live', model: res.model, data: res.data };
    } catch (err) {
      return {
        mode: 'local-advisory',
        fallbackReason: err.message === 'LOCAL_MODE' ? 'Local mode selected' : 'Set GEMINI_API_KEY for live Gemini writing',
        data: {
          summary: `${profile.profession} based in ${profile.city}, shaped by ${profile.education} and a grounded upbringing. I value intellectual honesty, calm conflict resolution, and shared curiosity over surface checklists. Outside work, I invest in long-term growth, meaningful conversations, and building a warm partnership rooted in mutual respect and family harmony.`,
          highlights: [profile.city, profile.nriStatus || 'Verified Member', 'Serious Intent'],
          toneNote: 'Generated in Local Advisory mode — connect Gemini API for personalized phrasing.',
        },
      };
    }
  }

  async function generateConversationStarters({ userProfile, candidate }) {
    try {
      const res = await postAI('/api/ai/conversation-starters', { userProfile, candidate });
      return { mode: 'gemini-live', model: res.model, data: res.data };
    } catch (err) {
      const interest = (candidate.interests && candidate.interests[0]) || 'weekend routines';
      return {
        mode: 'local-advisory',
        fallbackReason: err.message === 'LOCAL_MODE' ? 'Local mode selected' : 'Set GEMINI_API_KEY for bespoke Gemini openers',
        data: {
          starters: [
            {
              label: 'Shared Values',
              message: `Hi ${candidate.name.split(' ')[0]}, I appreciated the honesty in your Milara profile. What is one principle that guides your biggest life decisions today?`,
            },
            {
              label: 'Lifestyle Hook',
              message: `Hello ${candidate.name.split(' ')[0]} — noticed ${interest.toLowerCase()} on your profile! What sparked that interest for you recently?`,
            },
            {
              label: 'City & Rhythm',
              message: `Hi ${candidate.name.split(' ')[0]}, how are you finding the pace of life in ${candidate.city} lately? Would love to hear what a peaceful Sunday looks like for you.`,
            },
          ],
        },
      };
    }
  }

  return {
    refreshStatus,
    getStatus,
    isLiveEnabled,
    getSessionKey,
    setSessionKey,
    getPreferredModel,
    setPreferredModel,
    isForceLocal,
    setForceLocal,
    testConnection,
    nextInterviewTurn,
    explainMatch,
    generateProfileSummary,
    generateConversationStarters,
  };
})();

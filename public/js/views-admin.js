/* ============================================================================
   Milara Admin Portal — Verification Queue, Moderation, Fraud Detection,
   User Management, Revenue Reporting & Governance Audit Logs
   ============================================================================ */
window.MilaraAdminView = (() => {
  const esc = (s) => window.MilaraStore.esc(s);
  let activeTab = 'overview';

  function render() {
    const state = window.MilaraStore.getState();
    const adm = state.adminData;
    const m = adm.metrics;
    const pendingVerif = adm.verificationQueue.filter((v) => v.status === 'pending').length;
    const openMod = adm.moderationQueue.filter((v) => v.status === 'open').length;

    return `
      <section class="section-dark section-sm">
        <div class="container flex items-center justify-between flex-wrap gap-4">
          <div>
            <div class="eyebrow">RBAC Portal • Admin / Verification Officer / Moderator</div>
            <h1 class="section-title" style="font-size:32px;">Milara Enterprise Operations</h1>
            <p class="text-on-dark-muted mt-1" style="font-size:14px;">Live human oversight for MVT™ verification, fraud mitigation, subscriptions, and MEDS™ Vol 31 audit logs.</p>
          </div>
          <a href="#/app/dashboard" class="btn btn-outline-dark btn-sm">← Back to Member App</a>
        </div>
      </section>

      <section class="section-sm">
        <div class="container">
          <!-- KPIs -->
          <div class="grid-12 mb-6" style="gap:16px;">
            <div class="col-2" style="grid-column:span 2;"><div class="card card-compact kpi-card"><div class="kpi-label">Registered</div><div class="kpi-value" style="font-size:24px;">${m.totalRegistered.toLocaleString('en-IN')}</div></div></div>
            <div class="col-2" style="grid-column:span 2;"><div class="card card-compact kpi-card"><div class="kpi-label">MVT™ Verified</div><div class="kpi-value text-emerald" style="font-size:24px;">${m.verifiedShare}%</div></div></div>
            <div class="col-2" style="grid-column:span 2;"><div class="card card-compact kpi-card"><div class="kpi-label">Paid Members</div><div class="kpi-value text-violet" style="font-size:24px;">${m.paidMembers}</div></div></div>
            <div class="col-2" style="grid-column:span 2;"><div class="card card-compact kpi-card"><div class="kpi-label">Est. ARR</div><div class="kpi-value text-gold" style="font-size:24px;">₹${m.arrLakhs}L</div></div></div>
            <div class="col-2" style="grid-column:span 2;"><div class="card card-compact kpi-card"><div class="kpi-label">Pending Verif.</div><div class="kpi-value" style="font-size:24px;">${pendingVerif}</div></div></div>
            <div class="col-2" style="grid-column:span 2;"><div class="card card-compact kpi-card"><div class="kpi-label">Open Safety Flags</div><div class="kpi-value text-coral" style="font-size:24px;">${openMod}</div></div></div>
          </div>

          <div class="tabs mb-6">
            ${[
              ['overview', 'Analytics & Revenue'],
              ['verification', `Verification Queue (${pendingVerif})`],
              ['moderation', `Fraud & Safety (${openMod})`],
              ['users', 'User Management'],
              ['audit', `Audit Log (${(state.auditLogs || []).length})`],
            ].map(([id, lbl]) => `<button class="tab-btn ${activeTab === id ? 'active' : ''}" data-action="admin-tab" data-tab="${id}">${lbl}</button>`).join('')}
          </div>

          ${activeTab === 'overview' ? `
            <div class="grid-12">
              <div class="col-7">
                <div class="card">
                  <h3 style="font-size:18px;" class="mb-2">Phase 1 User Growth Trajectory</h3>
                  ${window.MilaraCharts.barChart(m.monthlyGrowth.map((g) => ({
                    label: g.month,
                    value: g.users,
                    display: (g.users / 1000).toFixed(1) + 'k',
                  })), { height: 220 })}
                </div>
              </div>
              <div class="col-5">
                <div class="card mb-4">
                  <h3 style="font-size:18px;" class="mb-3">Subscription Tier Breakdown</h3>
                  ${window.MilaraCharts.tierBar(m.tierBreakdown)}
                  <div class="flex-col gap-2 mt-4">
                    ${m.tierBreakdown.map((t) => `
                      <div class="flex items-center justify-between" style="font-size:13.5px;">
                        <span class="flex items-center gap-2"><span style="width:10px;height:10px;border-radius:3px;background:${t.color};display:inline-block;"></span>${esc(t.tier)}</span>
                        <span class="mono font-bold">${t.count.toLocaleString('en-IN')} (${t.pct}%)</span>
                      </div>
                    `).join('')}
                  </div>
                </div>
                <div class="card">
                  <div class="eyebrow">Waitlist Signups</div>
                  <div class="kpi-value">${(state.waitlist || []).length}</div>
                  <div class="form-hint">Latest: ${esc(state.waitlist?.[0]?.name || '—')} (${esc(state.waitlist?.[0]?.city || '')})</div>
                </div>
              </div>
            </div>
          ` : ''}

          ${activeTab === 'verification' ? `
            <div class="card">
              <div class="flex items-center justify-between mb-4">
                <h3 style="font-size:18px;">MVT™ Verification Officer Queue</h3>
                <span class="badge badge-violet">Approving USR-1001 updates Aarav’s live badge!</span>
              </div>
              <div class="table-wrap">
                <table class="milara-table">
                  <thead><tr><th>ID</th><th>Member</th><th>Layer</th><th>Evidence Token</th><th>Risk</th><th>Status</th><th>Decision</th></tr></thead>
                  <tbody>
                    ${adm.verificationQueue.map((v) => `
                      <tr>
                        <td class="mono">${esc(v.id)}</td>
                        <td><strong>${esc(v.name)}</strong><div class="form-hint mono">${esc(v.userId)}</div></td>
                        <td>${esc(v.type)}</td>
                        <td class="text-secondary">${esc(v.document)}</td>
                        <td><span class="badge ${v.riskScore < 15 ? 'badge-emerald' : 'badge-coral'} mono">${v.riskScore}/100</span></td>
                        <td><span class="badge ${v.status === 'approved' ? 'badge-emerald' : v.status === 'rejected' ? 'badge-coral' : 'badge-gold'}">${esc(v.status)}</span></td>
                        <td>
                          ${v.status === 'pending' ? `
                            <div class="flex gap-2">
                              <button class="btn btn-emerald btn-sm" data-action="admin-verif" data-id="${v.id}" data-decision="approved">Approve</button>
                              <button class="btn btn-coral btn-sm" data-action="admin-verif" data-id="${v.id}" data-decision="rejected">Reject</button>
                            </div>
                          ` : '<span class="text-muted">Completed</span>'}
                        </td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}

          ${activeTab === 'moderation' ? `
            <div class="card">
              <h3 style="font-size:18px;" class="mb-4">Behavioral Fraud &amp; Content Moderation</h3>
              <div class="flex-col gap-3">
                ${adm.moderationQueue.map((mod) => `
                  <div class="card card-compact flex items-center justify-between flex-wrap gap-4" style="border-left:4px solid ${mod.severity === 'high' ? 'var(--coral)' : 'var(--gold)'};">
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="badge ${mod.severity === 'high' ? 'badge-coral' : 'badge-gold'} mono">${esc(mod.severity)}</span>
                        <strong>${esc(mod.name)}</strong>
                        <span class="mono text-muted" style="font-size:12px;">${esc(mod.profileId)} • ${esc(mod.detectedAt)}</span>
                      </div>
                      <p class="text-secondary mt-1" style="font-size:13.5px;">${esc(mod.reason)}</p>
                    </div>
                    <div class="flex gap-2">
                      ${mod.status === 'open' ? `
                        <button class="btn btn-coral btn-sm" data-action="admin-mod" data-id="${mod.id}" data-decision="suspended">Suspend Profile</button>
                        <button class="btn btn-outline btn-sm" data-action="admin-mod" data-id="${mod.id}" data-decision="dismissed">Clear Flag</button>
                      ` : `<span class="badge badge-slate">${esc(mod.status)}</span>`}
                    </div>
                  </div>
                `).join('')}
              </div>
            </div>
          ` : ''}

          ${activeTab === 'users' ? `
            <div class="card">
              <h3 style="font-size:18px;" class="mb-4">User Directory</h3>
              <div class="table-wrap">
                <table class="milara-table">
                  <thead><tr><th>User ID</th><th>Name</th><th>City</th><th>Membership</th><th>MVT™</th><th>Risk Score</th><th>Status</th></tr></thead>
                  <tbody>
                    ${adm.users.map((usr) => `
                      <tr>
                        <td class="mono">${esc(usr.id)}</td>
                        <td class="font-semibold">${esc(usr.name)}</td>
                        <td class="text-secondary">${esc(usr.city)}</td>
                        <td><span class="badge badge-violet">${esc(usr.tier)}</span></td>
                        <td><span class="badge badge-emerald">${esc(usr.mvt)}</span></td>
                        <td class="mono ${usr.risk > 50 ? 'text-coral font-bold' : 'text-emerald'}">${usr.risk}</td>
                        <td><span class="badge ${usr.status === 'Active' ? 'badge-emerald' : 'badge-coral'}">${esc(usr.status)}</span></td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}

          ${activeTab === 'audit' ? `
            <div class="card">
              <div class="flex items-center justify-between mb-4">
                <h3 style="font-size:18px;">Immutable Governance &amp; AI Audit Trail</h3>
                <span class="badge badge-slate mono">MEDS™ Vol 31</span>
              </div>
              <div class="table-wrap">
                <table class="milara-table">
                  <thead><tr><th>Timestamp</th><th>Actor</th><th>Category</th><th>Action</th><th>Summary</th></tr></thead>
                  <tbody>
                    ${(state.auditLogs || []).map((l) => `
                      <tr>
                        <td class="mono text-muted" style="font-size:12px;white-space:nowrap;">${esc(l.timestamp)}</td>
                        <td class="font-semibold">${esc(l.actor)}</td>
                        <td><span class="badge badge-slate">${esc(l.category)}</span></td>
                        <td class="mono" style="font-size:11.5px;">${esc(l.action)}</td>
                        <td class="text-secondary">${esc(l.summary)}</td>
                      </tr>
                    `).join('')}
                  </tbody>
                </table>
              </div>
            </div>
          ` : ''}
        </div>
      </section>
    `;
  }

  return {
    render,
    setTab(tab) { activeTab = tab; },
  };
})();

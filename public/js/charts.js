/* ============================================================================
   Pure SVG Visualizations — Radar (MCM™), Rings, Bar & Line Charts
   Zero external chart libraries required.
   ============================================================================ */
window.MilaraCharts = {
  /**
   * 10-Dimension MCM™ Compatibility Radar Chart
   */
  radar(userScores, matchScores, opts = {}) {
    const dims = window.MILARA_CONFIG.mcmDimensions;
    const size = opts.size || 340;
    const cx = size / 2;
    const cy = size / 2;
    const radius = size * 0.34;
    const n = dims.length;
    const levels = [25, 50, 75, 100];

    const point = (index, value, rScale = radius) => {
      const angle = (Math.PI * 2 * index) / n - Math.PI / 2;
      const r = (Math.max(0, Math.min(100, value)) / 100) * rScale;
      return [cx + Math.cos(angle) * r, cy + Math.sin(angle) * r];
    };

    const ringPaths = levels
      .map((lvl) => {
        const pts = dims.map((_, i) => point(i, lvl).map((v) => v.toFixed(1)).join(',')).join(' ');
        return `<polygon points="${pts}" fill="none" stroke="${opts.dark ? 'rgba(255,255,255,0.12)' : '#E2E8F0'}" stroke-width="1"/>`;
      })
      .join('');

    const spokes = dims
      .map((d, i) => {
        const [x2, y2] = point(i, 100);
        const [lx, ly] = point(i, 123);
        const anchor = Math.abs(lx - cx) < 12 ? 'middle' : lx > cx ? 'start' : 'end';
        return `
          <line x1="${cx}" y1="${cy}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="${opts.dark ? 'rgba(255,255,255,0.1)' : '#E2E8F0'}" stroke-width="1"/>
          <text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" text-anchor="${anchor}" font-size="10.5" font-weight="600" font-family="Inter, sans-serif" fill="${opts.dark ? '#CBD5E1' : '#475569'}">${d.short}</text>
        `;
      })
      .join('');

    const userPts = dims.map((d, i) => point(i, userScores[d.key] ?? 75).map((v) => v.toFixed(1)).join(',')).join(' ');
    const matchPts = matchScores
      ? dims.map((d, i) => point(i, matchScores[d.key] ?? 75).map((v) => v.toFixed(1)).join(',')).join(' ')
      : null;

    const dots = (scores, color) =>
      dims
        .map((d, i) => {
          const [x, y] = point(i, scores[d.key] ?? 75);
          return `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="3.2" fill="${color}" stroke="#fff" stroke-width="1.2"/>`;
        })
        .join('');

    return `
      <svg viewBox="0 0 ${size} ${size}" width="100%" style="max-width:${size}px;margin:0 auto;" role="img" aria-label="10-dimension MCM compatibility radar chart">
        ${ringPaths}
        ${spokes}
        ${matchPts ? `<polygon points="${matchPts}" fill="rgba(255, 86, 127, 0.22)" stroke="#FF567F" stroke-width="2.2"/>` : ''}
        <polygon points="${userPts}" fill="rgba(109, 64, 236, 0.20)" stroke="#6D40EC" stroke-width="2.2"/>
        ${matchScores ? dots(matchScores, '#FF567F') : ''}
        ${dots(userScores, '#6D40EC')}
      </svg>
    `;
  },

  /**
   * Circular Progress / Compatibility Ring
   */
  ring(value, opts = {}) {
    const size = opts.size || 64;
    const stroke = opts.stroke || 6;
    const r = (size - stroke) / 2;
    const c = 2 * Math.PI * r;
    const pct = Math.max(0, Math.min(100, Number(value) || 0));
    const dash = (pct / 100) * c;
    const color = opts.color || (pct >= 88 ? '#FF567F' : pct >= 78 ? '#6D40EC' : '#E8A923');
    const track = opts.dark ? 'rgba(255,255,255,0.16)' : '#EDE5F5';
    const textColor = opts.dark ? '#FFFFFF' : '#162238';

    return `
      <div style="position:relative;width:${size}px;height:${size}px;display:inline-flex;align-items:center;justify-content:center;flex-shrink:0;">
        <svg viewBox="0 0 ${size} ${size}" width="${size}" height="${size}">
          <circle cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${track}" stroke-width="${stroke}"/>
          <circle class="ring-animated" cx="${size / 2}" cy="${size / 2}" r="${r}" fill="none" stroke="${color}" stroke-width="${stroke}"
                  stroke-dasharray="${dash.toFixed(2)} ${c.toFixed(2)}" stroke-linecap="round"
                  transform="rotate(-90 ${size / 2} ${size / 2})"/>
        </svg>
        <span style="position:absolute;font-family:var(--font-mono);font-size:${Math.round(size * 0.24)}px;font-weight:700;color:${textColor};">${pct}%</span>
      </div>
    `;
  },

  /**
   * Clean Growth Bar Chart (Investors & Admin Dashboard)
   */
  barChart(items, opts = {}) {
    const height = opts.height || 180;
    const width = 480;
    const padL = 40;
    const padR = 16;
    const padT = 18;
    const padB = 30;
    const maxVal = Math.max(...items.map((x) => x.value), 1);
    const innerW = width - padL - padR;
    const innerH = height - padT - padB;
    const barW = Math.min(48, (innerW / items.length) * 0.62);
    const step = innerW / items.length;

    const bars = items
      .map((item, i) => {
        const bh = (item.value / maxVal) * innerH;
        const x = padL + step * i + (step - barW) / 2;
        const y = padT + innerH - bh;
        const fill = item.color || (i === items.length - 1 ? '#FF567F' : '#6D40EC');
        return `
          <rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${barW.toFixed(1)}" height="${bh.toFixed(1)}" rx="8" fill="${fill}" opacity="0.92"/>
          <text x="${(x + barW / 2).toFixed(1)}" y="${(y - 6).toFixed(1)}" text-anchor="middle" font-size="10.5" font-weight="700" font-family="JetBrains Mono, monospace" fill="${opts.dark ? '#FDFBFF' : '#162238'}">${item.display || item.value}</text>
          <text x="${(x + barW / 2).toFixed(1)}" y="${height - 10}" text-anchor="middle" font-size="11" font-family="Inter, sans-serif" fill="${opts.dark ? '#DDD7EE' : '#767C94'}">${item.label}</text>
        `;
      })
      .join('');

    return `
      <svg viewBox="0 0 ${width} ${height}" width="100%" role="img" aria-label="Bar chart">
        <line x1="${padL}" y1="${padT + innerH}" x2="${width - padR}" y2="${padT + innerH}" stroke="${opts.dark ? 'rgba(255,255,255,0.16)' : '#CBD5E1'}" stroke-width="1"/>
        ${bars}
      </svg>
    `;
  },

  /**
   * Stacked Horizontal Tier Breakdown
   */
  tierBar(tiers) {
    const segs = tiers
      .map((t) => `<div title="${t.tier}: ${t.count} (${t.pct}%)" style="width:${Math.max(t.pct, 1.8)}%;background:${t.color};height:12px;"></div>`)
      .join('');
    return `<div style="display:flex;border-radius:999px;overflow:hidden;gap:2px;background:#E2E8F0;">${segs}</div>`;
  },
};

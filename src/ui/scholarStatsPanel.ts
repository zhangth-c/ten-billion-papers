import { RARITY_META } from '../data/eras.ts';
import type { Lang, PaperCard } from '../data/types.ts';
import {
  computeChoiceQualityMultiplier,
  resolveBasePackWeights,
  resolvePackWeights,
  type PackKindDef,
  type RarityChoiceContext,
} from '../engine/packs.ts';
import {
  computeScholarHIndex,
  formatCitationsCompact,
  paperCitationsAtTick,
} from '../state/citations.ts';
import {
  getAllCollectedPapers,
  getPaperLiveCitations,
  type GameState,
} from '../state/store.ts';
import { sfx } from '../visuals/audioSynth.ts';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function formatTierProbPct(prob01: number): string {
  if (prob01 <= 0) return '0%';
  const pct = prob01 * 100;
  if (pct >= 10) return `${pct.toFixed(2)}%`;
  if (pct >= 1) return `${pct.toFixed(2)}%`;
  if (pct >= 0.01) return `${pct.toFixed(3)}%`;
  return `${pct.toFixed(4)}%`;
}

export function renderLiveTierOddsHtml(params: {
  kind: PackKindDef;
  scholarLv: number;
  choiceCtx: RarityChoiceContext;
  lang: Lang;
}): string {
  const { kind, scholarLv, choiceCtx, lang } = params;
  const zh = lang === 'zh';

  const lv1Shares = resolveBasePackWeights(kind, 1);
  const lvBaseShares = resolveBasePackWeights(kind, scholarLv);
  const liveShares = resolvePackWeights(kind, scholarLv, choiceCtx);
  const qMult = computeChoiceQualityMultiplier(choiceCtx);
  const qPct = Math.round((qMult - 1) * 100);

  let multChip = `<span class="odds-mod-pill neutral tabular-nums">1.00× ${zh ? '基准' : 'Base'}</span>`;
  if (qPct > 0) {
    multChip = `<span class="odds-mod-pill up tabular-nums">▲ +${qPct}% ${zh ? '高阶加成' : 'Quality'}</span>`;
  } else if (qPct < 0) {
    multChip = `<span class="odds-mod-pill down tabular-nums">▼ ${qPct}% ${zh ? '状态折损' : 'Penalty'}</span>`;
  }

  // Visual bar segments: give non-zero rare tiers a tiny minimum visual slice so all 5 active tiers are visible
  const visualWeights = liveShares.map(p => (p <= 0 ? 0 : Math.max(0.022, Math.pow(p, 0.52))));
  const vSum = visualWeights.reduce((a, b) => a + b, 0) || 1;

  const segsHtml = RARITY_META.map((rm, idx) => {
    const p = liveShares[idx];
    if (p <= 0) return '';
    const wPct = ((visualWeights[idx] / vSum) * 100).toFixed(2);
    return `<div class="odds-seg tier-bg-solid-${rm.tier}" style="width:${wPct}%" title="${rm.key}: ${formatTierProbPct(
      p
    )}"></div>`;
  }).join('');

  const cellsHtml = RARITY_META.map((rm, idx) => {
    const pLive = liveShares[idx];
    const pLvBase = lvBaseShares[idx];
    const pLv1 = lv1Shares[idx];
    const isZero = pLive <= 0;

    const relDiff = pLvBase > 0 ? (pLive - pLvBase) / pLvBase : 0;
    const arrow =
      !isZero && relDiff > 0.004
        ? `<span class="odds-arrow up">▲</span>`
        : !isZero && relDiff < -0.004
        ? `<span class="odds-arrow down">▼</span>`
        : '';

    const tip = zh
      ? `${rm.key} (${rm.nameZh}) · 当前 ${formatTierProbPct(pLive)} | Lv.1 初始: ${formatTierProbPct(
          pLv1
        )} → Lv.${scholarLv} 等级基准: ${formatTierProbPct(pLvBase)}`
      : `${rm.key} (${rm.nameEn}) · Live ${formatTierProbPct(pLive)} | Lv.1: ${formatTierProbPct(
          pLv1
        )} → Lv.${scholarLv} Base: ${formatTierProbPct(pLvBase)}`;

    return `
      <div class="odds-tier-cell ${isZero ? 'is-zero' : ''}" title="${escapeHtml(tip)}">
        <span class="tier-badge tier-${rm.tier}">${rm.key}</span>
        <span class="odds-pct tabular-nums">${formatTierProbPct(pLive)}${arrow}</span>
      </div>
    `;
  }).join('');

  return `
    <div class="odds-panel">
      <div class="odds-head">
        <span class="odds-title">${zh ? '实时五阶产出率' : 'LIVE 5-TIER ODDS'} · <span class="brass-text">LV.${scholarLv}</span></span>
        ${multChip}
      </div>
      <div class="odds-spectrum-bar">${segsHtml}</div>
      <div class="odds-cells-grid">${cellsHtml}</div>
    </div>
  `;
}

// ================= AWARDS: SCHOLAR CITATION PROFILE & OVER-TIME CHART =================

export type ChartMetricMode = 'citations' | 'hIndex' | 'velocity';

interface TimePointSample {
  tick: number;
  citations: number;
  hIndex: number;
  velocity: number;
}

let activeChartMode: ChartMetricMode = 'citations';

function buildScholarTimeSeries(state: GameState, cards: PaperCard[]): TimePointSample[] {
  const maxT = Math.max(0, state.globalTick);
  if (maxT === 0 || cards.length === 0) {
    return [
      { tick: 0, citations: 0, hIndex: 0, velocity: 0 },
      { tick: Math.max(1, maxT), citations: state.totalCitations, hIndex: 0, velocity: state.totalImpactRate },
    ];
  }

  const meta = cards.map(c => ({
    rate: c.impactRate,
    pubTick: state.publishedTickByKey[c.key] ?? 0,
  }));

  const steps = Math.min(44, Math.max(8, maxT));
  const ticks: number[] = [];
  for (let i = 0; i <= steps; i++) {
    const t = Math.round((i / steps) * maxT);
    if (ticks.length === 0 || ticks[ticks.length - 1] !== t) {
      ticks.push(t);
    }
  }
  if (ticks[ticks.length - 1] !== maxT) ticks.push(maxT);

  return ticks.map(t => {
    let citSum = 0;
    let velSum = 0;
    const activeCits: number[] = [];
    for (const m of meta) {
      if (t >= m.pubTick) {
        velSum += m.rate;
        const c = paperCitationsAtTick(m.rate, m.pubTick, t);
        citSum += c;
        activeCits.push(c);
      }
    }
    if (t === maxT) {
      citSum = Math.max(citSum, Math.floor(state.totalCitations));
      velSum = state.totalImpactRate;
    }
    return {
      tick: t,
      citations: citSum,
      hIndex: computeScholarHIndex(activeCits),
      velocity: Number(velSum.toFixed(1)),
    };
  });
}

function buildChartSvg(series: TimePointSample[], mode: ChartMetricMode, lang: Lang): string {
  const W = 640;
  const H = 186;
  const padL = 54;
  const padR = 16;
  const padT = 16;
  const padB = 28;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  const valOf = (pt: TimePointSample): number =>
    mode === 'citations' ? pt.citations : mode === 'hIndex' ? pt.hIndex : pt.velocity;

  const rawMax = Math.max(...series.map(valOf), 0);
  const yMax = rawMax <= 0 ? 10 : rawMax * 1.08;
  const maxTick = Math.max(1, series[series.length - 1]?.tick ?? 1);

  const xFor = (tick: number) => padL + (tick / maxTick) * plotW;
  const yFor = (val: number) => padT + plotH - Math.min(1, Math.max(0, val / yMax)) * plotH;

  const strokeColor =
    mode === 'citations' ? '#34d399' : mode === 'hIndex' ? '#f59e0b' : '#38bdf8';

  const fmtAxisVal = (v: number): string => {
    if (mode === 'velocity') return `+${formatCitationsCompact(Math.round(v), lang)}`;
    if (mode === 'hIndex') return String(Math.round(v));
    return formatCitationsCompact(Math.round(v), lang);
  };

  let gridLines = '';
  for (const frac of [0, 0.5, 1]) {
    const y = padT + plotH * (1 - frac);
    const lbl = fmtAxisVal(rawMax <= 0 ? 0 : yMax * frac);
    gridLines += `
      <line x1="${padL}" y1="${y.toFixed(1)}" x2="${W - padR}" y2="${y.toFixed(
      1
    )}" stroke="currentColor" stroke-opacity="0.16" stroke-dasharray="${frac === 0 ? 'none' : '3,3'}" />
      <text x="${padL - 7}" y="${(y + 4).toFixed(
      1
    )}" text-anchor="end" font-size="10.5" font-family="var(--font-mono)" fill="currentColor" opacity="0.72">${escapeHtml(
      lbl
    )}</text>
    `;
  }

  const midTick = Math.round(maxTick / 2);
  const xLabels = `
    <text x="${padL}" y="${H - 7}" text-anchor="start" font-size="10.5" font-family="var(--font-mono)" fill="currentColor" opacity="0.72">T=0</text>
    <text x="${xFor(midTick).toFixed(1)}" y="${H - 7}" text-anchor="middle" font-size="10.5" font-family="var(--font-mono)" fill="currentColor" opacity="0.72">T=${midTick}</text>
    <text x="${W - padR}" y="${H - 7}" text-anchor="end" font-size="10.5" font-family="var(--font-mono)" fill="currentColor" opacity="0.72">T=${
    series[series.length - 1]?.tick ?? 0
  }</text>
  `;

  const polyPts = series
    .map(pt => `${xFor(pt.tick).toFixed(1)},${yFor(valOf(pt)).toFixed(1)}`)
    .join(' ');
  const firstX = xFor(series[0].tick).toFixed(1);
  const lastPt = series[series.length - 1];
  const lastX = xFor(lastPt.tick).toFixed(1);
  const lastY = yFor(valOf(lastPt)).toFixed(1);
  const baseY = (padT + plotH).toFixed(1);
  const areaPts = `${firstX},${baseY} ${polyPts} ${lastX},${baseY}`;

  // Invisible hover columns so moving pointer across the chart inspects exact historical point
  const colW = plotW / Math.max(1, series.length);
  const hoverRects = series
    .map((pt, idx) => {
      const cx = xFor(pt.tick);
      const cy = yFor(valOf(pt));
      const rx = Math.max(padL, cx - colW * 0.5);
      return `
        <g class="chart-hover-slice" data-pt-idx="${idx}">
          <line class="chart-guide-line" x1="${cx.toFixed(1)}" y1="${padT}" x2="${cx.toFixed(
        1
      )}" y2="${baseY}" stroke="${strokeColor}" stroke-width="1" stroke-dasharray="2,2" />
          <circle class="chart-guide-dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(
        1
      )}" r="4" fill="${strokeColor}" />
          <rect x="${rx.toFixed(1)}" y="${padT}" width="${Math.max(6, colW).toFixed(
        1
      )}" height="${plotH}" fill="transparent" />
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" class="scholar-chart-svg" role="img" aria-label="Citation growth chart">
      ${gridLines}
      ${xLabels}
      <polygon points="${areaPts}" fill="${strokeColor}" fill-opacity="0.18" />
      <polyline points="${polyPts}" fill="none" stroke="${strokeColor}" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round" />
      <circle cx="${lastX}" cy="${lastY}" r="3.6" fill="${strokeColor}" />
      ${hoverRects}
    </svg>
  `;
}

export function mountScholarStatsInto(
  host: HTMLElement,
  state: GameState,
  onInspectPaper?: (card: PaperCard) => void
): void {
  const zh = state.lang === 'zh';
  const cards = getAllCollectedPapers(state);
  const liveCits = cards.map(c => ({
    card: c,
    cit: getPaperLiveCitations(c.key, state),
  }));

  const hIdx = computeScholarHIndex(liveCits.map(x => x.cit));
  const i10 = liveCits.filter(x => x.cit >= 10).length;
  const i100 = liveCits.filter(x => x.cit >= 100).length;
  const topEntry =
    liveCits.length > 0
      ? liveCits.reduce((best, cur) => (cur.cit > best.cit ? cur : best), liveCits[0])
      : null;

  const series = buildScholarTimeSeries(state, cards);
  const latestPt = series[series.length - 1];

  const formatReadout = (pt: TimePointSample) =>
    zh
      ? `T = ${pt.tick} · 引用 ${formatCitationsCompact(pt.citations, 'zh')} · h = ${pt.hIndex} · +${pt.velocity}/刻`
      : `T = ${pt.tick} · ${formatCitationsCompact(pt.citations, 'en')} cit. · h = ${pt.hIndex} · +${pt.velocity}/t`;

  host.innerHTML = `
    <div class="px-box scholar-profile-card">
      <div class="section-head" style="margin-bottom:10px; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          <span class="section-title">📈 ${zh ? '学术引证与 h 指数档案' : 'Scholar Citations & h-Index'}</span>
          <span class="px-chip tabular-nums" data-role="chart-readout">${escapeHtml(
            formatReadout(latestPt)
          )}</span>
        </div>
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          <button type="button" class="px-btn ${
            activeChartMode === 'citations' ? 'brass' : ''
          }" style="padding:3px 9px; font-size:11.5px;" data-chart-mode="citations">${
    zh ? '累计引用' : 'Citations'
  }</button>
          <button type="button" class="px-btn ${
            activeChartMode === 'hIndex' ? 'brass' : ''
          }" style="padding:3px 9px; font-size:11.5px;" data-chart-mode="hIndex">h-index</button>
          <button type="button" class="px-btn ${
            activeChartMode === 'velocity' ? 'brass' : ''
          }" style="padding:3px 9px; font-size:11.5px;" data-chart-mode="velocity">${
    zh ? '引证增速' : 'Velocity'
  }</button>
        </div>
      </div>

      <div class="scholar-kpi-grid">
        <div class="scholar-kpi-box">
          <div class="scholar-kpi-label">${zh ? '总引用量' : 'TOTAL CITATIONS'}</div>
          <div class="scholar-kpi-val tabular-nums" style="color:var(--ok);">📚 ${formatCitationsCompact(
            state.totalCitations,
            state.lang
          )}</div>
          <div class="scholar-kpi-sub tabular-nums">+${state.totalImpactRate.toFixed(1)} / ${
    zh ? '时间刻' : 'tick'
  }</div>
        </div>

        <div class="scholar-kpi-box">
          <div class="scholar-kpi-label">h-INDEX</div>
          <div class="scholar-kpi-val tabular-nums" style="color:var(--brass-hi);">${hIdx}</div>
          <div class="scholar-kpi-sub">${
            zh ? `${hIdx} 部作品被引 ≥ ${hIdx}` : `${hIdx} works with ≥ ${hIdx} cit.`
          }</div>
        </div>

        <div class="scholar-kpi-box">
          <div class="scholar-kpi-label">i10-INDEX</div>
          <div class="scholar-kpi-val tabular-nums">${i10}</div>
          <div class="scholar-kpi-sub tabular-nums">i100 = ${i100}</div>
        </div>

        <div class="scholar-kpi-box">
          <div class="scholar-kpi-label">${zh ? '馆藏与时间刻' : 'ARCHIVE & TIME'}</div>
          <div class="scholar-kpi-val tabular-nums">${cards.length.toLocaleString()} ${
    zh ? '部' : 'works'
  }</div>
          <div class="scholar-kpi-sub tabular-nums">T = ${state.globalTick.toLocaleString()}</div>
        </div>
      </div>

      <div class="scholar-chart-frame">
        ${buildChartSvg(series, activeChartMode, state.lang)}
      </div>

      ${
        topEntry
          ? `
        <div class="scholar-top-paper-row">
          <span style="font-size:11.5px; color:var(--ink-2); flex-shrink:0;">${
            zh ? '最高单篇引用:' : 'Most Cited Work:'
          }</span>
          <button type="button" class="mini-paper-pill tier-border-${
            topEntry.card.tier
          }" data-inspect-top="1" style="max-width:100%;">
            <span class="tier-badge tier-${topEntry.card.tier}">${topEntry.card.tierKey}·${
              topEntry.card.score
            }</span>
            <span class="pill-title">${escapeHtml(
              zh ? topEntry.card.titleZh : topEntry.card.titleEn
            )}</span>
            <span class="pill-cit tabular-nums">📚 ${formatCitationsCompact(
              topEntry.cit,
              state.lang
            )}</span>
          </button>
        </div>
      `
          : ''
      }
    </div>
  `;

  host.querySelectorAll<HTMLButtonElement>('[data-chart-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      activeChartMode = btn.dataset.chartMode as ChartMetricMode;
      mountScholarStatsInto(host, state, onInspectPaper);
    });
  });

  const readoutEl = host.querySelector<HTMLElement>('[data-role="chart-readout"]');
  host.querySelectorAll<SVGGElement>('[data-pt-idx]').forEach(slice => {
    slice.addEventListener('mouseenter', () => {
      const pt = series[Number(slice.dataset.ptIdx)];
      if (pt && readoutEl) readoutEl.textContent = formatReadout(pt);
    });
    slice.addEventListener('click', () => {
      const pt = series[Number(slice.dataset.ptIdx)];
      if (pt && readoutEl) readoutEl.textContent = formatReadout(pt);
    });
  });
  host.querySelector('.scholar-chart-svg')?.addEventListener('mouseleave', () => {
    if (readoutEl) readoutEl.textContent = formatReadout(latestPt);
  });

  if (topEntry && onInspectPaper) {
    host.querySelector('[data-inspect-top]')?.addEventListener('click', () => {
      sfx.nav();
      onInspectPaper(topEntry.card);
    });
  }
}

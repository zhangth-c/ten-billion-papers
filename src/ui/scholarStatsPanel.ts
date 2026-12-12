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

function formatRateCompact(rate: number, lang: Lang): string {
  const clean = Math.max(0, rate);
  const unit = lang === 'zh' ? '刻' : 't';
  if ((lang === 'zh' && clean >= 10_000) || (lang !== 'zh' && clean >= 1_000)) {
    return `+${formatCitationsCompact(Math.round(clean), lang)}/${unit}`;
  }
  return `+${clean.toFixed(1)}/${unit}`;
}

function buildChartSvg(series: TimePointSample[], mode: ChartMetricMode, lang: Lang): string {
  const W = 320;
  const H = 134;
  const padL = 44;
  const padR = 10;
  const padT = 10;
  const padB = 20;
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
    )}" stroke="currentColor" stroke-opacity="0.15" stroke-dasharray="${frac === 0 ? 'none' : '3,3'}" />
      <text x="${padL - 5}" y="${(y + 3.5).toFixed(
      1
    )}" text-anchor="end" font-size="10" font-family="var(--font-mono)" fill="currentColor" opacity="0.7">${escapeHtml(
      lbl
    )}</text>
    `;
  }

  const endTick = series[series.length - 1]?.tick ?? 0;
  const midTick = Math.round(maxTick / 2);
  const xLabels = `
    <text x="${padL}" y="${H - 5}" text-anchor="start" font-size="10" font-family="var(--font-mono)" fill="currentColor" opacity="0.68">0</text>
    <text x="${xFor(midTick).toFixed(1)}" y="${H - 5}" text-anchor="middle" font-size="10" font-family="var(--font-mono)" fill="currentColor" opacity="0.68">${midTick}</text>
    <text x="${W - padR}" y="${H - 5}" text-anchor="end" font-size="10" font-family="var(--font-mono)" fill="currentColor" opacity="0.68">T=${endTick}</text>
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

  const colW = plotW / Math.max(1, series.length);
  const hoverRects = series
    .map((pt, idx) => {
      const cx = xFor(pt.tick);
      const cy = yFor(valOf(pt));
      const rx = Math.max(padL, cx - colW * 0.5);
      return `
        <g class="chart-hover-slice" data-pt-idx="${idx}" data-pt-mode="${mode}">
          <line class="chart-guide-line" x1="${cx.toFixed(1)}" y1="${padT}" x2="${cx.toFixed(
        1
      )}" y2="${baseY}" stroke="${strokeColor}" stroke-width="1" stroke-dasharray="2,2" />
          <circle class="chart-guide-dot" cx="${cx.toFixed(1)}" cy="${cy.toFixed(
        1
      )}" r="3.4" fill="${strokeColor}" />
          <rect x="${rx.toFixed(1)}" y="${padT}" width="${Math.max(5, colW).toFixed(
        1
      )}" height="${plotH}" fill="transparent" />
        </g>
      `;
    })
    .join('');

  return `
    <svg viewBox="0 0 ${W} ${H}" class="scholar-chart-svg" data-svg-mode="${mode}" role="img" aria-label="${mode} chart">
      ${gridLines}
      ${xLabels}
      <polygon points="${areaPts}" fill="${strokeColor}" fill-opacity="0.17" />
      <polyline points="${polyPts}" fill="none" stroke="${strokeColor}" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round" />
      <circle cx="${lastX}" cy="${lastY}" r="3.1" fill="${strokeColor}" />
      ${hoverRects}
    </svg>
  `;
}

export function mountScholarStatsInto(
  host: HTMLElement,
  state: GameState,
  _onInspectPaper?: (card: PaperCard) => void
): void {
  const zh = state.lang === 'zh';
  const cards = getAllCollectedPapers(state);
  const liveCits = cards.map(c => getPaperLiveCitations(c.key, state));

  const hIdx = computeScholarHIndex(liveCits);
  const i10 = liveCits.filter(cit => cit >= 10).length;
  const series = buildScholarTimeSeries(state, cards);

  const chartSpecs: Array<{
    mode: ChartMetricMode;
    label: string;
    dotColor: string;
    fmtPoint: (pt: TimePointSample) => string;
  }> = [
    {
      mode: 'citations',
      label: zh ? '引用' : 'Citations',
      dotColor: '#34d399',
      fmtPoint: pt => `T=${pt.tick} · ${formatCitationsCompact(pt.citations, state.lang)}`,
    },
    {
      mode: 'hIndex',
      label: 'h-index',
      dotColor: '#f59e0b',
      fmtPoint: pt => `T=${pt.tick} · h=${pt.hIndex}`,
    },
    {
      mode: 'velocity',
      label: zh ? '增速' : 'Velocity',
      dotColor: '#38bdf8',
      fmtPoint: pt => `T=${pt.tick} · ${formatRateCompact(pt.velocity, state.lang)}`,
    },
  ];

  host.innerHTML = `
    <div class="px-box scholar-profile-card">
      <div class="scholar-kpi-grid">
        <div class="scholar-kpi-box">
          <span class="scholar-kpi-label">${zh ? '总引用' : 'Citations'}</span>
          <strong class="scholar-kpi-val tabular-nums" style="color:#34d399;">${formatCitationsCompact(
            state.totalCitations,
            state.lang
          )}</strong>
        </div>

        <div class="scholar-kpi-box">
          <span class="scholar-kpi-label">h-index</span>
          <strong class="scholar-kpi-val tabular-nums" style="color:var(--brass-hi);">${hIdx}</strong>
        </div>

        <div class="scholar-kpi-box">
          <span class="scholar-kpi-label">i10-index</span>
          <strong class="scholar-kpi-val tabular-nums">${i10}</strong>
        </div>

        <div class="scholar-kpi-box">
          <span class="scholar-kpi-label">${zh ? '增速' : 'Velocity'}</span>
          <strong class="scholar-kpi-val tabular-nums" style="color:#38bdf8;">${formatRateCompact(
            state.totalImpactRate,
            state.lang
          )}</strong>
        </div>
      </div>

      <div class="scholar-mobile-tabs" role="tablist">
        ${chartSpecs
          .map(
            sp => `
          <button type="button" class="px-btn ${
            activeChartMode === sp.mode ? 'brass' : ''
          }" data-chart-mode="${sp.mode}">${escapeHtml(sp.label)}</button>
        `
          )
          .join('')}
      </div>

      <div class="scholar-charts-grid">
        ${chartSpecs
          .map(
            sp => `
          <div class="scholar-chart-frame ${
            activeChartMode === sp.mode ? 'is-active' : ''
          }" data-chart-panel="${sp.mode}">
            <div class="scholar-chart-head">
              <span class="scholar-chart-title">
                <span class="scholar-chart-dot" style="background:${sp.dotColor};"></span>
                ${escapeHtml(sp.label)}
              </span>
              <span class="scholar-chart-hover tabular-nums" data-chart-hover="${sp.mode}"></span>
            </div>
            ${buildChartSvg(series, sp.mode, state.lang)}
          </div>
        `
          )
          .join('')}
      </div>
    </div>
  `;

  host.querySelectorAll<HTMLButtonElement>('[data-chart-mode]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      activeChartMode = btn.dataset.chartMode as ChartMetricMode;
      host.querySelectorAll<HTMLButtonElement>('[data-chart-mode]').forEach(b => {
        b.classList.toggle('brass', b.dataset.chartMode === activeChartMode);
      });
      host.querySelectorAll<HTMLElement>('[data-chart-panel]').forEach(panel => {
        panel.classList.toggle('is-active', panel.dataset.chartPanel === activeChartMode);
      });
    });
  });

  const specByMode = new Map(chartSpecs.map(s => [s.mode, s]));
  host.querySelectorAll<SVGGElement>('[data-pt-idx]').forEach(slice => {
    const showPoint = () => {
      const mode = slice.dataset.ptMode as ChartMetricMode;
      const pt = series[Number(slice.dataset.ptIdx)];
      const spec = specByMode.get(mode);
      const readout = host.querySelector<HTMLElement>(`[data-chart-hover="${mode}"]`);
      if (pt && spec && readout) readout.textContent = spec.fmtPoint(pt);
    };
    slice.addEventListener('mouseenter', showPoint);
    slice.addEventListener('click', showPoint);
  });

  host.querySelectorAll<SVGSVGElement>('[data-svg-mode]').forEach(svg => {
    svg.addEventListener('mouseleave', () => {
      const mode = svg.dataset.svgMode as ChartMetricMode;
      const readout = host.querySelector<HTMLElement>(`[data-chart-hover="${mode}"]`);
      if (readout) readout.textContent = '';
    });
  });
}

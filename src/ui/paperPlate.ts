import { AXIS_META, RARITY_META, TOTAL_PAPERS } from '../data/eras.ts';
import { getAgentModel, getEffortDef } from '../data/models.ts';
import type { Lang, PaperCard } from '../data/types.ts';
import { formatCitationsCompact } from '../state/citations.ts';
import { sfx } from '../visuals/audioSynth.ts';
import { paintPixelPaper, renderSharePaperPng } from '../visuals/pixelPaperFigure.ts';

export interface PaperPlateOptions {
  card: PaperCard;
  liveCitations: number;
  lang: Lang;
  isNew?: boolean;
  isGifted?: boolean;
  isFavorite: boolean;
  onToggleFavorite: () => boolean;
  onOpenShareModal: (card: PaperCard) => void;
  primaryAction?: { label: string; hotkeyHint?: string; onClick: () => void };
  secondaryAction?: { label: string; hotkeyHint?: string; onClick: () => void };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatTopPercent(rank: number, lang: Lang): string {
  const pct = (Math.max(1, Math.min(TOTAL_PAPERS, rank)) / TOTAL_PAPERS) * 100;
  let numStr: string;
  if (pct >= 10) {
    numStr = String(Math.round(pct));
  } else if (pct >= 1) {
    numStr = pct.toFixed(1).replace(/\.0$/, '');
  } else {
    const decimals = Math.min(8, Math.max(2, Math.ceil(-Math.log10(pct)) + 1));
    numStr = pct
      .toFixed(decimals)
      .replace(/(\.\d*?[1-9])0+$/, '$1')
      .replace(/\.0+$/, '');
  }
  return lang === 'zh' ? `前 ${numStr}%` : `Top ${numStr}%`;
}

function buildRadarSvg(card: PaperCard, lang: Lang): string {
  const cx = 105;
  const cy = 98;
  const rMax = 64;
  const n = card.axes.length;

  const pt = (i: number, norm: number): [number, number] => {
    const ang = -Math.PI / 2 + (i * Math.PI * 2) / n;
    return [cx + Math.cos(ang) * rMax * norm, cy + Math.sin(ang) * rMax * norm];
  };

  let rings = '';
  for (const frac of [0.33, 0.66, 1.0]) {
    const poly = card.axes
      .map((_, i) =>
        pt(i, frac)
          .map(v => v.toFixed(1))
          .join(',')
      )
      .join(' ');
    rings += `<polygon points="${poly}" fill="none" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />`;
  }

  let spokes = '';
  let labels = '';
  card.axes.forEach((ax, i) => {
    const [xEnd, yEnd] = pt(i, 1);
    spokes += `<line x1="${cx}" y1="${cy}" x2="${xEnd.toFixed(1)}" y2="${yEnd.toFixed(1)}" stroke="currentColor" stroke-opacity="0.22" stroke-width="1" />`;
    const [lx, ly] = pt(i, 1.28);
    const lbl = lang === 'zh' ? ax.shortZh : ax.shortEn;
    labels += `<text x="${lx.toFixed(1)}" y="${(ly + 4).toFixed(1)}" data-radar-axis="${i}" style="cursor:pointer;" text-anchor="middle" font-size="${
      lang === 'zh' ? '12' : '11'
    }" font-weight="800" fill="currentColor" opacity="0.94">${escapeHtml(lbl)}</text>`;
  });

  const dataPoly = card.axes
    .map((ax, i) => {
      const norm = Math.max(0.12, Math.min(1, ax.score / 172));
      return pt(i, norm)
        .map(v => v.toFixed(1))
        .join(',');
    })
    .join(' ');

  const cHex = RARITY_META[card.tier].colorHex;

  return `
    <svg viewBox="0 0 210 196" width="196" height="182" style="color: var(--ink-1); max-width: 100%; height: auto;">
      ${rings}
      ${spokes}
      <polygon points="${dataPoly}" fill="${cHex}" fill-opacity="0.28" stroke="${cHex}" stroke-width="2" />
      ${labels}
    </svg>
  `;
}

export function mountPaperPlate(container: HTMLElement, opts: PaperPlateOptions): () => void {
  const { card, lang } = opts;
  const zh = lang === 'zh';

  const el = document.createElement('article');
  el.className = `paper-plate tier-border-${card.tier} px-box`;

  const modelDef = card.authoredByModel ? getAgentModel(card.authoredByModel) : null;
  const effDef = card.authoredEffort ? getEffortDef(card.authoredEffort) : null;

  el.innerHTML = `
    <div class="plate-topbar">
      <div class="plate-topbar-left">
        ${
          opts.primaryAction
            ? `<button type="button" class="px-btn primary" data-role="pri-btn"><span>${escapeHtml(
                opts.primaryAction.label
              )}</span>${
                opts.primaryAction.hotkeyHint
                  ? `<span class="hotkey-pill">${escapeHtml(opts.primaryAction.hotkeyHint)}</span>`
                  : ''
              }</button>`
            : ''
        }
        ${
          opts.secondaryAction
            ? `<button type="button" class="px-btn" data-role="sec-btn"><span>${escapeHtml(
                opts.secondaryAction.label
              )}</span>${
                opts.secondaryAction.hotkeyHint
                  ? `<span class="hotkey-pill">${escapeHtml(opts.secondaryAction.hotkeyHint)}</span>`
                  : ''
              }</button>`
            : ''
        }
      </div>
      <div class="plate-topbar-right">
        <button type="button" class="px-btn" data-role="fav-btn">${
          opts.isFavorite ? '★' : '☆'
        }</button>
        <button type="button" class="px-btn brass" data-role="share-btn">📜 ${
          zh ? '分享 PNG' : 'Share PNG'
        }</button>
      </div>
    </div>

    <div class="plate-badges-row">
      <span class="tier-badge tier-${card.tier}">${escapeHtml(card.tierKey)} · ${card.score}</span>
      <span class="px-chip">${escapeHtml(card.disciplineCode)} · ${escapeHtml(
    zh ? card.disciplineNameZh : card.disciplineNameEn
  )}</span>
      <span class="px-chip">#${card.paperId.toLocaleString()}</span>
      ${card.workKind === 'book' ? `<span class="px-chip">📖 ${zh ? '典籍' : 'BOOK'}</span>` : ''}
      ${card.workKind === 'patent' ? `<span class="px-chip">⚙ ${zh ? '专利' : 'PATENT'}</span>` : ''}
      ${card.isFamous ? `<span class="famous-ribbon">🏛 ${zh ? '历史名篇' : 'CANON'}</span>` : ''}
      ${card.isEponymous ? `<span class="famous-ribbon">✒ ${zh ? '一作冠名' : '1ST AUTHOR'}</span>` : ''}
      ${opts.isNew ? `<span class="new-pill">NEW</span>` : ''}
    </div>

    <h2 class="plate-title">${escapeHtml(zh ? card.titleZh : card.titleEn)}</h2>

    <div class="plate-authors-bar" style="flex-direction:row; align-items:center; gap:10px;">
      ${
        modelDef
          ? `<img src="./assets/${escapeHtml(modelDef.id)}_portrait.png" alt="${escapeHtml(
              modelDef.nameEn
            )}" class="pixel-img mini-portrait" />`
          : ''
      }
      <div style="min-width:0;">
        <div><strong>${zh ? '作者' : 'Author'}:</strong> <span style="color:${
    modelDef ? `var(--agent-${escapeHtml(modelDef.id)})` : 'var(--ink-0)'
  }; font-weight:700;">${escapeHtml(card.authors)}</span>${
    effDef ? ` <span class="px-chip" style="margin-left:4px;">${escapeHtml(zh ? effDef.labelZh : effDef.labelEn)}</span>` : ''
  }</div>
        <div style="color:var(--ink-2); font-size:12.5px;"><strong>${
          zh ? '发表' : 'Venue'
        }:</strong> ${escapeHtml(card.venue)} · <span class="brass-text">${escapeHtml(
    zh ? card.gradeLabelZh : card.gradeLabelEn
  )}</span></div>
      </div>
    </div>

    <div class="plate-main-grid">
      <div class="plate-figure-col">
        <div class="plate-canvas-frame">
          <canvas class="pixel-canvas plate-paper-canvas" data-role="fig-canvas"></canvas>
        </div>

        <div class="citation-live-banner">
          <div>
            <div class="cit-kicker">${zh ? '引用' : 'CITATIONS'}</div>
            <div class="cit-num tabular-nums">📚 ${formatCitationsCompact(opts.liveCitations, lang)}</div>
          </div>
          <div style="text-align:right;">
            <div class="cit-kicker">${zh ? '增速' : 'IMPACT'}</div>
            <div class="cit-rate tabular-nums">+${card.impactRate}/${zh ? '刻' : 't'}</div>
          </div>
        </div>
      </div>

      <div class="plate-stats-col">
        <div class="radar-and-axes">
          <div class="radar-wrap">
            ${buildRadarSvg(card, lang)}
            <div class="radar-tip" data-role="axis-tip"></div>
          </div>
          <div class="axes-list">
            ${card.axes
              .map(
                (ax, idx) => `
              <div class="axis-row" data-axis-row="${idx}">
                <div class="axis-row-top">
                  <span class="axis-name">${escapeHtml(zh ? ax.nameZh : ax.nameEn)}</span>
                  <span class="axis-score tabular-nums tier-text-${ax.tier}">${ax.score} <small>(${escapeHtml(
                  formatTopPercent(ax.rank, lang)
                )})</small></span>
                </div>
                <div class="axis-bar-track">
                  <div class="axis-bar-fill tier-bg-solid-${ax.tier}" style="width:${Math.min(
                  100,
                  Math.round((ax.score / 180) * 100)
                )}%"></div>
                </div>
              </div>
            `
              )
              .join('')}
          </div>
        </div>

        <div class="tags-row">
          ${card.tags
            .map(
              t =>
                `<span class="method-tag">✦ ${escapeHtml(zh ? t.nameZh : t.nameEn)}</span>`
            )
            .join('')}
        </div>

        <div class="abstract-box">
          <div class="box-kicker">ABSTRACT</div>
          <p>${escapeHtml(zh ? card.abstractZh : card.abstractEn)}</p>
        </div>

        <div class="reviewer2-box">
          <div class="box-kicker">${zh ? '审稿意见 · PEER REVIEW' : 'PEER REVIEW'}</div>
          <p>${escapeHtml(zh ? card.reviewer2Zh : card.reviewer2En)}</p>
        </div>

        <div class="abstract-box" style="border-left: 4px solid ${escapeHtml(card.eraColor)};">
          <div class="box-kicker">${zh ? '历史注记 · ANNOTATION' : 'ANNOTATION'}</div>
          <p>${escapeHtml(zh ? card.annotationZh : card.annotationEn)}</p>
        </div>
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(el);

  const figCanvas = el.querySelector<HTMLCanvasElement>('[data-role="fig-canvas"]')!;
  let tick = 0;
  paintPixelPaper(figCanvas, card, 0);
  const animTimer =
    card.tier >= 3
      ? window.setInterval(() => {
          tick++;
          paintPixelPaper(figCanvas, card, tick);
        }, 420)
      : 0;

  const favBtn = el.querySelector<HTMLButtonElement>('[data-role="fav-btn"]')!;
  favBtn.addEventListener('click', () => {
    sfx.nav();
    const nowFav = opts.onToggleFavorite();
    favBtn.textContent = nowFav ? '★' : '☆';
  });

  el.querySelector('[data-role="share-btn"]')!.addEventListener('click', () => {
    sfx.nav();
    opts.onOpenShareModal(card);
  });

  if (opts.primaryAction) {
    el.querySelector('[data-role="pri-btn"]')?.addEventListener('click', () => {
      sfx.nav();
      opts.primaryAction!.onClick();
    });
  }
  if (opts.secondaryAction) {
    el.querySelector('[data-role="sec-btn"]')?.addEventListener('click', () => {
      sfx.nav();
      opts.secondaryAction!.onClick();
    });
  }

  const tipEl = el.querySelector<HTMLElement>('[data-role="axis-tip"]')!;
  const showAxisExplain = (idx: number) => {
    const am = AXIS_META[idx];
    if (!am) return;
    sfx.nav();
    tipEl.textContent = `${zh ? am.nameZh : am.nameEn}: ${zh ? am.descZh : am.descEn}`;
  };
  el.querySelectorAll<HTMLElement>('[data-radar-axis]').forEach(node => {
    node.addEventListener('click', () => showAxisExplain(Number(node.dataset.radarAxis)));
  });
  el.querySelectorAll<HTMLElement>('[data-axis-row]').forEach(node => {
    node.addEventListener('click', () => showAxisExplain(Number(node.dataset.axisRow)));
  });

  return () => {
    if (animTimer) window.clearInterval(animTimer);
  };
}

export function openSharePaperModal(
  card: PaperCard,
  liveCitations: number,
  lang: Lang,
  onExported?: () => void
): void {
  const zh = lang === 'zh';
  const { dataUrl, sealCode } = renderSharePaperPng(card, liveCitations, lang);
  onExported?.();

  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-dialog share-modal px-box">
      <div class="section-head">
        <span class="section-title">📜 ${zh ? 'DOI 印章扉页' : 'Paper PNG & DOI Seal'}</span>
        <button type="button" class="px-btn" data-close="1">✕</button>
      </div>
      <div class="share-preview-wrap">
        <img src="${dataUrl}" alt="Paper PNG" class="share-preview-img" />
      </div>
      <div class="seal-code-bar">
        <code class="seal-code-txt">${escapeHtml(sealCode)}</code>
        <button type="button" class="px-btn" data-copy="1">${zh ? '复制' : 'Copy'}</button>
        <a href="${dataUrl}" download="10B-paper-${card.paperId}.png" class="px-btn primary" style="text-decoration:none;">
          ⬇ PNG
        </a>
      </div>
    </div>
  `;

  const closeShare = () => {
    window.removeEventListener('keydown', onShareKey, true);
    backdrop.remove();
  };
  const onShareKey = (ev: KeyboardEvent) => {
    if (!ev.repeat && ev.code === 'Escape') {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      closeShare();
    }
  };
  window.addEventListener('keydown', onShareKey, true);
  backdrop.querySelector('[data-close]')!.addEventListener('click', closeShare);
  backdrop.addEventListener('click', ev => {
    if (ev.target === backdrop) closeShare();
  });
  const copyBtn = backdrop.querySelector<HTMLButtonElement>('[data-copy]')!;
  copyBtn.addEventListener('click', () => {
    navigator.clipboard?.writeText(sealCode);
    copyBtn.textContent = '✓';
  });

  document.body.appendChild(backdrop);
}

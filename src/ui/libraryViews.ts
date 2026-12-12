import { DISCIPLINES } from '../data/disciplines.ts';
import { ERAS, VENUE_GRADES } from '../data/eras.ts';
import { AGENT_MODELS } from '../data/models.ts';
import type { DisciplineCategory, Lang, PaperCard } from '../data/types.ts';
import { formatCitationsCompact } from '../state/citations.ts';
import { paintPixelPaper } from '../visuals/pixelPaperFigure.ts';

export type LibrarySortKey =
  | 'acquired'
  | 'liveCitations'
  | 'impactRate'
  | 'score'
  | 'year'
  | 'novelty'
  | 'rigor'
  | 'empirical'
  | 'clarity'
  | 'citation'
  | 'meme';

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function sortLibraryPapers(
  cards: PaperCard[],
  sortKey: LibrarySortKey,
  asc: boolean,
  getLiveCit: (key: string) => number
): PaperCard[] {
  const arr = [...cards];
  if (sortKey === 'acquired') {
    return asc ? arr : arr.reverse();
  }
  const axisMap: Record<string, number> = {
    novelty: 0,
    rigor: 1,
    empirical: 2,
    clarity: 3,
    citation: 4,
    meme: 5,
  };
  arr.sort((a, b) => {
    let va = 0;
    let vb = 0;
    if (sortKey === 'liveCitations') {
      va = getLiveCit(a.key);
      vb = getLiveCit(b.key);
    } else if (sortKey === 'impactRate') {
      va = a.impactRate;
      vb = b.impactRate;
    } else if (sortKey === 'score') {
      va = a.score;
      vb = b.score;
    } else if (sortKey === 'year') {
      va = a.year;
      vb = b.year;
    } else if (sortKey in axisMap) {
      const idx = axisMap[sortKey];
      va = a.axes[idx]?.score ?? 0;
      vb = b.axes[idx]?.score ?? 0;
    }
    const diff = vb - va || b.score - a.score;
    return asc ? -diff : diff;
  });
  return arr;
}

export function mountShelvesView(
  container: HTMLElement,
  cards: PaperCard[],
  shelfDim: 'grade' | 'model',
  lang: Lang,
  getLiveCit: (key: string) => number,
  onInspect: (card: PaperCard) => void
): void {
  const zh = lang === 'zh';
  const wrap = document.createElement('div');
  wrap.className = 'library-special-wrap';

  if (shelfDim === 'grade') {
    wrap.innerHTML = [...VENUE_GRADES]
      .reverse()
      .map(vg => {
        const subset = cards.filter(c => c.grade === vg.grade);
        return `
          <section class="shelf-group px-box">
            <div class="shelf-head">
              <div>
                <strong>${escapeHtml(zh ? vg.shortZh : vg.shortEn)}</strong> · ${escapeHtml(
          zh ? vg.labelZh : vg.labelEn
        )}
              </div>
              <span class="px-chip">${subset.length} ${zh ? '篇' : 'papers'} (${vg.impactMult}× Impact)</span>
            </div>
            <div class="mini-paper-chips">
              ${
                subset.length === 0
                  ? `<span class="muted-hint">${zh ? '暂无收录' : 'No papers in this shelf yet'}</span>`
                  : subset
                      .slice(0, 32)
                      .map(
                        c => `
                    <button type="button" class="mini-paper-pill tier-border-${c.tier}" data-inspect="${escapeHtml(
                          c.key
                        )}">
                      <span class="tier-badge tier-${c.tier}">${c.tierKey}</span>
                      <span class="pill-title">${escapeHtml(zh ? c.titleZh : c.titleEn)}</span>
                      <span class="pill-cit tabular-nums">📚 ${formatCitationsCompact(
                        getLiveCit(c.key),
                        lang
                      )}</span>
                    </button>
                  `
                      )
                      .join('')
              }
            </div>
          </section>
        `;
      })
      .join('');
  } else {
    wrap.innerHTML = AGENT_MODELS.map(m => {
      const subset = cards.filter(c => (c.authoredByModel ?? 'gpt-astra') === m.id);
      return `
        <section class="shelf-group px-box">
          <div class="shelf-head">
            <div style="display:flex; align-items:center; gap:10px;">
              <img src="./assets/${escapeHtml(m.id)}_portrait.png" alt="${escapeHtml(
        m.nameEn
      )}" class="pixel-img" style="width:34px; height:34px; border:1px solid ${escapeHtml(
        m.accentHex
      )};" />
              <div>
                <strong style="color:var(--agent-${escapeHtml(m.id)})">${escapeHtml(
        zh ? m.nameZh : m.nameEn
      )}</strong>
              </div>
            </div>
            <span class="px-chip">${subset.length}</span>
          </div>
          <div class="mini-paper-chips">
            ${
              subset.length === 0
                ? `<span class="muted-hint">—</span>`
                : subset
                    .slice(0, 32)
                    .map(
                      c => `
                  <button type="button" class="mini-paper-pill tier-border-${c.tier}" data-inspect="${escapeHtml(
                        c.key
                      )}">
                    <span class="tier-badge tier-${c.tier}">${c.tierKey}</span>
                    <span class="pill-title">${escapeHtml(zh ? c.titleZh : c.titleEn)}</span>
                    <span class="pill-cit tabular-nums">📚 ${formatCitationsCompact(
                      getLiveCit(c.key),
                      lang
                    )}</span>
                  </button>
                `
                    )
                    .join('')
            }
          </div>
        </section>
      `;
    }).join('');
  }

  container.innerHTML = '';
  container.appendChild(wrap);
  const byKey = new Map(cards.map(c => [c.key, c]));
  wrap.querySelectorAll<HTMLButtonElement>('[data-inspect]').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = byKey.get(btn.dataset.inspect!);
      if (c) onInspect(c);
    });
  });
}

export function mountKnowledgeTreeView(
  container: HTMLElement,
  cards: PaperCard[],
  lang: Lang,
  onInspect: (card: PaperCard) => void
): void {
  const zh = lang === 'zh';
  const categories: DisciplineCategory[] = [
    'AI & Computing',
    'Math & Physics',
    'Engineering, Architecture & Design',
    'Life & Medicine',
    'Earth & Chemistry',
    'Economics, Finance & Management',
    'Society, Law & Governance',
    'Humanities, History & Arts',
  ];
  const catZh: Record<DisciplineCategory, string> = {
    'AI & Computing': '人工智能与计算科学',
    'Math & Physics': '数理逻辑与基础物理',
    'Engineering, Architecture & Design': '工程制造、建筑与造物设计',
    'Life & Medicine': '生命科学、农学与临床医学',
    'Earth & Chemistry': '地球海洋、生态与物质化学',
    'Economics, Finance & Management': '经济金融、博弈与组织管理',
    'Society, Law & Governance': '社会思潮、法政与传播心理',
    'Humanities, History & Arts': '历史考古、哲学语言与艺术美学',
  };

  const wrap = document.createElement('div');
  wrap.className = 'library-special-wrap';
  const renderedCats = categories
    .map(cat => {
      const allCatDiscs = DISCIPLINES.filter(d => d.category === cat);
      const discoveredDiscs = allCatDiscs
        .map(d => ({
          disc: d,
          sub: cards.filter(c => c.disciplineId === d.id),
        }))
        .filter(entry => entry.sub.length > 0);

      if (discoveredDiscs.length === 0) return '';

      const catCount = discoveredDiscs.reduce((sum, e) => sum + e.sub.length, 0);
      return `
        <details class="tree-cat px-box" open>
          <summary class="tree-cat-summary">
            <span>🌳 <strong>${escapeHtml(zh ? catZh[cat] : cat)}</strong></span>
            <span class="px-chip">${catCount} ${zh ? '篇' : 'papers'}</span>
          </summary>
          <div class="tree-disc-grid">
            ${discoveredDiscs
              .map(({ disc: d, sub }) => {
                const best = sub.reduce<PaperCard>(
                  (b, cur) => (cur.score > b.score ? cur : b),
                  sub[0]
                );
                return `
                  <div class="tree-disc-card discovered">
                    <div style="display:flex; justify-content:space-between; gap:6px; align-items:center;">
                      <span class="px-chip">${escapeHtml(d.code)}</span>
                      <span class="tabular-nums" style="font-size:12px; color:var(--ink-2);">${
                        sub.length
                      } ${zh ? '篇' : 'pub'}</span>
                    </div>
                    <div style="font-weight:700; margin:6px 0 4px;">${escapeHtml(
                      zh ? d.nameZh : d.nameEn
                    )}</div>
                    <button type="button" class="mini-paper-pill tier-border-${best.tier}" data-inspect="${escapeHtml(
                  best.key
                )}" style="width:100%;">
                      <span class="tier-badge tier-${best.tier}">${best.tierKey}·${best.score}</span>
                      <span class="pill-title">${escapeHtml(zh ? best.titleZh : best.titleEn)}</span>
                    </button>
                  </div>
                `;
              })
              .join('')}
          </div>
        </details>
      `;
    })
    .filter(Boolean);

  wrap.innerHTML =
    renderedCats.length > 0
      ? renderedCats.join('')
      : `<div class="px-box" style="padding:24px; text-align:center; color:var(--ink-2);">${
          zh ? '暂无已解锁学科文献' : 'No discovered fields match current filter'
        }</div>`;

  container.innerHTML = '';
  container.appendChild(wrap);
  const byKey = new Map(cards.map(c => [c.key, c]));
  wrap.querySelectorAll<HTMLButtonElement>('[data-inspect]').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = byKey.get(btn.dataset.inspect!);
      if (c) onInspect(c);
    });
  });
}

export function mountTimelineView(
  container: HTMLElement,
  cards: PaperCard[],
  lang: Lang,
  getLiveCit: (key: string) => number,
  onInspect: (card: PaperCard) => void
): void {
  const zh = lang === 'zh';
  const wrap = document.createElement('div');
  wrap.className = 'timeline-strata-wrap';

  wrap.innerHTML = [...ERAS]
    .reverse()
    .map(era => {
      const sub = cards
        .filter(c => c.eraId === era.id)
        .sort((a, b) => b.year - a.year || b.score - a.score);
      const spanLbl =
        era.startYear < 0
          ? `${Math.abs(era.startYear)} BCE – ${era.endYear} CE`
          : `${era.startYear} – ${era.endYear}`;
      return `
        <div class="timeline-era-row px-box" style="border-left: 6px solid ${escapeHtml(era.color)};">
          <div class="shelf-head">
            <div>
              <strong>${escapeHtml(zh ? era.nameZh : era.nameEn)}</strong>
              <span style="font-size:12px; color:var(--ink-2); font-family:var(--font-mono); margin-left:8px;">(${escapeHtml(
                spanLbl
              )} · ${era.sharePct}% of 10B)</span>
            </div>
            <span class="px-chip">${sub.length} ${zh ? '篇' : 'papers'}</span>
          </div>
          <div class="mini-paper-chips">
            ${
              sub.length === 0
                ? `<span class="muted-hint">${
                    zh ? '该历史纪元尚无已发表文献' : 'No papers published in this historical era yet'
                  }</span>`
                : sub
                    .slice(0, 28)
                    .map(
                      c => `
                  <button type="button" class="mini-paper-pill tier-border-${c.tier}" data-inspect="${escapeHtml(
                        c.key
                      )}">
                    <span class="tier-badge tier-${c.tier}">${c.tierKey}</span>
                    <span style="font-family:var(--font-mono); font-size:11.5px; color:var(--brass);">${escapeHtml(
                      zh ? c.yearLabelZh : c.yearLabelEn
                    )}</span>
                    <span class="pill-title">${escapeHtml(zh ? c.titleZh : c.titleEn)}</span>
                    <span class="pill-cit tabular-nums">📚 ${formatCitationsCompact(
                      getLiveCit(c.key),
                      lang
                    )}</span>
                  </button>
                `
                    )
                    .join('')
            }
          </div>
        </div>
      `;
    })
    .join('');

  container.innerHTML = '';
  container.appendChild(wrap);
  const byKey = new Map(cards.map(c => [c.key, c]));
  wrap.querySelectorAll<HTMLButtonElement>('[data-inspect]').forEach(btn => {
    btn.addEventListener('click', () => {
      const c = byKey.get(btn.dataset.inspect!);
      if (c) onInspect(c);
    });
  });
}

export function renderGridCardsInto(
  container: HTMLElement,
  pageCards: PaperCard[],
  gridSize: 'large' | 'medium' | 'small',
  lang: Lang,
  getLiveCit: (key: string) => number,
  isFav: (key: string) => boolean,
  onInspect: (card: PaperCard) => void
): void {
  const zh = lang === 'zh';
  const grid = document.createElement('div');
  grid.className = `paper-card-grid size-${gridSize}`;

  pageCards.forEach(card => {
    const item = document.createElement('button');
    item.type = 'button';
    item.className = `paper-grid-card tier-border-${card.tier} px-box`;
    const cit = getLiveCit(card.key);
    const kindIcon = card.workKind === 'book' ? '📖 ' : card.workKind === 'patent' ? '⚙ ' : '';
    item.innerHTML = `
      <div class="pgc-top">
        <span class="tier-badge tier-${card.tier}">${escapeHtml(card.tierKey)} · ${card.score}</span>
        <span class="pgc-year tabular-nums">${kindIcon}${escapeHtml(card.disciplineCode)}</span>
      </div>
      <div class="pgc-canvas-wrap">
        <canvas class="pixel-canvas pgc-canvas"></canvas>
        ${card.isFamous ? `<span class="pgc-famous-tag">🏛 CANON</span>` : ''}
        ${isFav(card.key) ? `<span class="pgc-star">★</span>` : ''}
      </div>
      <div class="pgc-title">${escapeHtml(zh ? card.titleZh : card.titleEn)}</div>
      <div class="pgc-meta">${escapeHtml(card.authors)} · ${escapeHtml(card.venue)}</div>
      <div class="pgc-footer">
        <span class="pgc-cit tabular-nums">📚 ${formatCitationsCompact(cit, lang)}</span>
        <span class="pgc-vel tabular-nums">+${card.impactRate}/${zh ? '刻' : 't'}</span>
      </div>
    `;
    const cv = item.querySelector<HTMLCanvasElement>('.pgc-canvas')!;
    paintPixelPaper(cv, card, 0);
    item.addEventListener('click', () => onInspect(card));
    grid.appendChild(item);
  });

  container.innerHTML = '';
  container.appendChild(grid);
}

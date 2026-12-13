import { DISCIPLINES } from '../data/disciplines.ts';
import { ERAS, VENUE_GRADES } from '../data/eras.ts';
import { AGENT_MODELS } from '../data/models.ts';
import type { DisciplineCategory, Lang, PaperCard } from '../data/types.ts';
import { formatCitationsCompact } from '../state/citations.ts';
import { sfx } from '../visuals/audioSynth.ts';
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

export type ShelfDimension = 'grade' | 'format' | 'model';

function renderShelfPill(card: PaperCard, lang: Lang, getLiveCit: (key: string) => number, showYear = false): string {
  const zh = lang === 'zh';
  const kindIcon = card.workKind === 'book' ? '📖 ' : card.workKind === 'patent' ? '⚙ ' : '';
  return `
    <button type="button" class="mini-paper-pill tier-border-${card.tier}" data-inspect="${escapeHtml(card.key)}">
      <span class="tier-badge tier-${card.tier}">${card.tierKey}</span>
      ${
        showYear
          ? `<span style="font-family:var(--font-mono); font-size:11.5px; color:var(--brass);">${escapeHtml(
              zh ? card.yearLabelZh : card.yearLabelEn
            )}</span>`
          : ''
      }
      <span style="font-family:var(--font-mono); font-size:11px; color:var(--ink-2);">${kindIcon}${escapeHtml(
    card.disciplineCode
  )}</span>
      <span class="pill-title">${escapeHtml(zh ? card.titleZh : card.titleEn)}</span>
      <span class="pill-cit tabular-nums">📚 ${formatCitationsCompact(getLiveCit(card.key), lang)}</span>
    </button>
  `;
}

export function mountShelvesView(
  container: HTMLElement,
  cards: PaperCard[],
  shelfDim: ShelfDimension,
  lang: Lang,
  getLiveCit: (key: string) => number,
  onInspect: (card: PaperCard) => void
): void {
  const zh = lang === 'zh';
  const wrap = document.createElement('div');
  wrap.className = 'library-special-wrap';

  if (shelfDim === 'grade') {
    const sections = [...VENUE_GRADES]
      .reverse()
      .map(vg => {
        const subset = cards.filter(c => c.grade === vg.grade);
        if (subset.length === 0) return '';
        return `
          <section class="shelf-group px-box">
            <div class="shelf-head">
              <div>
                <strong>${escapeHtml(zh ? vg.shortZh : vg.shortEn)}</strong> · ${escapeHtml(
          zh ? vg.labelZh : vg.labelEn
        )}
              </div>
              <span class="px-chip">${subset.length} ${zh ? '部' : 'works'}</span>
            </div>
            <div class="mini-paper-chips">
              ${subset
                .slice(0, 36)
                .map(c => renderShelfPill(c, lang, getLiveCit))
                .join('')}
            </div>
          </section>
        `;
      })
      .filter(Boolean);

    wrap.innerHTML =
      sections.length > 0
        ? sections.join('')
        : `<div class="px-box" style="padding:24px; text-align:center; color:var(--ink-2);">${
            zh ? '暂无匹配馆藏' : 'No matching works in archive'
          }</div>`;
  } else if (shelfDim === 'format') {
    const formats: readonly {
      kind: 'paper' | 'book' | 'patent';
      icon: string;
      titleEn: string;
      titleZh: string;
      subEn: string;
      subZh: string;
    }[] = [
      {
        kind: 'paper',
        icon: '📄',
        titleEn: 'Articles, Treatises & Working Papers',
        titleZh: '学术论文、专题考辨与工作手稿',
        subEn: 'Empirical studies, theoretical proofs, clinical trials & field reports',
        subZh: '实证研究、公理证明、临床试验与田野报告',
      },
      {
        kind: 'book',
        icon: '📖',
        titleEn: 'Books, Monographs & Classical Codices',
        titleZh: '专著、传世典籍与思想论著',
        subEn: 'Foundational volumes, historical chronicles, legal & philosophical treatises',
        subZh: '学科奠基巨著、史学编年、法政与哲学经典',
      },
      {
        kind: 'patent',
        icon: '⚙',
        titleEn: 'Patents, Instruments & Invention Charters',
        titleZh: '技术专利、器物蓝图与发明特许',
        subEn: 'Mechanisms, circuits, therapeutics, materials & industrial apparatus',
        subZh: '机械装置、电路架构、药物工艺与工程发明',
      },
    ];

    const sections = formats
      .map(fmt => {
        const subset = cards.filter(c => c.workKind === fmt.kind);
        if (subset.length === 0) return '';
        return `
          <section class="shelf-group px-box">
            <div class="shelf-head">
              <div>
                <strong>${fmt.icon} ${escapeHtml(zh ? fmt.titleZh : fmt.titleEn)}</strong>
                <span class="mobile-hide" style="font-size:12px; color:var(--ink-2); margin-left:6px;">· ${escapeHtml(
                  zh ? fmt.subZh : fmt.subEn
                )}</span>
              </div>
              <span class="px-chip">${subset.length} ${zh ? '部' : 'works'}</span>
            </div>
            <div class="mini-paper-chips">
              ${subset
                .slice(0, 36)
                .map(c => renderShelfPill(c, lang, getLiveCit))
                .join('')}
            </div>
          </section>
        `;
      })
      .filter(Boolean);

    wrap.innerHTML =
      sections.length > 0
        ? sections.join('')
        : `<div class="px-box" style="padding:24px; text-align:center; color:var(--ink-2);">${
            zh ? '暂无匹配馆藏' : 'No matching works in archive'
          }</div>`;
  } else {
    const sections = AGENT_MODELS.map(m => {
      const subset = cards.filter(c => (c.authoredByModel ?? 'gpt-astra') === m.id);
      if (subset.length === 0) return '';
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
            <span class="px-chip">${subset.length} ${zh ? '部' : 'works'}</span>
          </div>
          <div class="mini-paper-chips">
            ${subset
              .slice(0, 36)
              .map(c => renderShelfPill(c, lang, getLiveCit))
              .join('')}
          </div>
        </section>
      `;
    }).filter(Boolean);

    wrap.innerHTML =
      sections.length > 0
        ? sections.join('')
        : `<div class="px-box" style="padding:24px; text-align:center; color:var(--ink-2);">${
            zh ? '暂无匹配馆藏' : 'No matching works in archive'
          }</div>`;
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

const expandedFieldIds = new Set<string>();
const collapsedBranchIds = new Set<DisciplineCategory>();

function renderFieldExpandedPill(
  card: PaperCard,
  lang: Lang,
  getLiveCit: (key: string) => number
): string {
  const zh = lang === 'zh';
  const kindIcon = card.workKind === 'book' ? '📖 ' : card.workKind === 'patent' ? '⚙ ' : '';
  return `
    <button type="button" class="mini-paper-pill tier-border-${card.tier}" data-inspect="${escapeHtml(
    card.key
  )}" style="width:100%;">
      <span class="tier-badge tier-${card.tier}">${card.tierKey}·${card.score}</span>
      <span style="font-family:var(--font-mono); font-size:11px; color:var(--brass);">${kindIcon}${escapeHtml(
    zh ? card.yearLabelZh : card.yearLabelEn
  )}</span>
      <span class="pill-title">${escapeHtml(zh ? card.titleZh : card.titleEn)}</span>
      <span class="pill-cit tabular-nums">📚 ${formatCitationsCompact(getLiveCit(card.key), lang)}</span>
    </button>
  `;
}

export function mountKnowledgeTreeView(
  container: HTMLElement,
  cards: PaperCard[],
  lang: Lang,
  getLiveCit: (key: string) => number,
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
      const isOpen = !collapsedBranchIds.has(cat);
      return `
        <details class="tree-cat px-box" data-branch="${escapeHtml(cat)}" ${isOpen ? 'open' : ''}>
          <summary class="tree-cat-summary">
            <span>🌳 <strong>${escapeHtml(zh ? catZh[cat] : cat)}</strong></span>
            <span class="px-chip">${catCount} ${zh ? '部' : 'works'}</span>
          </summary>
          <div class="tree-disc-grid">
            ${discoveredDiscs
              .map(({ disc: d, sub }) => {
                const hasMultiple = sub.length > 1;
                const isExpanded = hasMultiple && expandedFieldIds.has(d.id);
                const best = sub.reduce<PaperCard>(
                  (b, cur) => (cur.score > b.score ? cur : b),
                  sub[0]
                );
                const bestKindIcon =
                  best.workKind === 'book' ? '📖 ' : best.workKind === 'patent' ? '⚙ ' : '';

                if (isExpanded) {
                  return `
                    <div class="tree-disc-card discovered expandable expanded" data-toggle-disc="${escapeHtml(
                      d.id
                    )}">
                      <div class="tree-disc-head">
                        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap; min-width:0;">
                          <span class="px-chip">${escapeHtml(d.code)}</span>
                          <strong style="font-size:13.5px;">${escapeHtml(
                            zh ? d.nameZh : d.nameEn
                          )}</strong>
                        </div>
                        <button type="button" class="px-btn active-toggle tree-expand-btn">
                          ${sub.length} ${zh ? '部 · 收起 ▴' : 'works · Hide ▴'}
                        </button>
                      </div>
                      <div class="tree-disc-all-list">
                        ${sub.map(c => renderFieldExpandedPill(c, lang, getLiveCit)).join('')}
                      </div>
                    </div>
                  `;
                }

                return `
                  <div class="tree-disc-card discovered ${
                    hasMultiple ? 'expandable' : ''
                  }" ${hasMultiple ? `data-toggle-disc="${escapeHtml(d.id)}"` : ''}>
                    <div class="tree-disc-head">
                      <span class="px-chip">${escapeHtml(d.code)}</span>
                      ${
                        hasMultiple
                          ? `<button type="button" class="px-chip tree-count-toggle tabular-nums">${
                              sub.length
                            } ${zh ? '部 ▾' : 'works ▾'}</button>`
                          : `<span class="tabular-nums" style="font-size:12px; color:var(--ink-2);">1 ${
                              zh ? '部' : 'work'
                            }</span>`
                      }
                    </div>
                    <div class="tree-disc-title">${escapeHtml(zh ? d.nameZh : d.nameEn)}</div>
                    <button type="button" class="mini-paper-pill tier-border-${best.tier}" data-inspect="${escapeHtml(
                  best.key
                )}" style="width:100%;">
                      <span class="tier-badge tier-${best.tier}">${best.tierKey}·${best.score}</span>
                      <span class="pill-title">${bestKindIcon}${escapeHtml(
                  zh ? best.titleZh : best.titleEn
                )}</span>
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

  wrap.querySelectorAll<HTMLDetailsElement>('details[data-branch]').forEach(det => {
    det.addEventListener('toggle', () => {
      const cat = det.dataset.branch as DisciplineCategory;
      if (det.open) collapsedBranchIds.delete(cat);
      else collapsedBranchIds.add(cat);
    });
  });

  const toggleField = (discId: string) => {
    sfx.nav();
    if (expandedFieldIds.has(discId)) expandedFieldIds.delete(discId);
    else expandedFieldIds.add(discId);
    mountKnowledgeTreeView(container, cards, lang, getLiveCit, onInspect);
  };

  wrap.querySelectorAll<HTMLElement>('[data-toggle-disc]').forEach(el => {
    el.addEventListener('click', ev => {
      ev.stopPropagation();
      const discId = el.dataset.toggleDisc!;
      toggleField(discId);
    });
  });

  const byKey = new Map(cards.map(c => [c.key, c]));
  wrap.querySelectorAll<HTMLButtonElement>('[data-inspect]').forEach(btn => {
    btn.addEventListener('click', ev => {
      ev.stopPropagation();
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

  const renderedEras = [...ERAS]
    .reverse()
    .map(era => {
      const sub = cards
        .filter(c => c.eraId === era.id)
        .sort((a, b) => b.year - a.year || b.score - a.score);
      if (sub.length === 0) return '';
      const spanLbl =
        era.startYear < 0
          ? zh
            ? `公元前 ${Math.abs(era.startYear)} – 公元 ${era.endYear}`
            : `${Math.abs(era.startYear)} BCE – ${era.endYear} CE`
          : `${era.startYear} – ${era.endYear}`;
      return `
        <div class="timeline-era-row px-box" style="border-left: 6px solid ${escapeHtml(era.color)};">
          <div class="shelf-head">
            <div>
              <strong>${escapeHtml(zh ? era.nameZh : era.nameEn)}</strong>
              <span style="font-size:12px; color:var(--ink-2); font-family:var(--font-mono); margin-left:6px;">(<span class="mobile-hide">${
                zh ? '平行纪元 ' : 'Archival Horizon '
              }</span>${escapeHtml(spanLbl)})</span>
            </div>
            <span class="px-chip">${sub.length} ${zh ? '部' : 'works'}</span>
          </div>
          <div class="mini-paper-chips">
            ${sub
              .slice(0, 32)
              .map(c => renderShelfPill(c, lang, getLiveCit, true))
              .join('')}
          </div>
        </div>
      `;
    })
    .filter(Boolean);

  wrap.innerHTML =
    renderedEras.length > 0
      ? renderedEras.join('')
      : `<div class="px-box" style="padding:24px; text-align:center; color:var(--ink-2);">${
          zh ? '暂无已勘明的平行历史纪元文献' : 'No archival epochs uncovered for current filter'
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

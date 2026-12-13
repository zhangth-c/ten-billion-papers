import type { AgentModelId, Lang, PaperCard } from '../data/types.ts';
import { sfx } from '../visuals/audioSynth.ts';
import { paintPixelPaper } from '../visuals/pixelPaperFigure.ts';

export interface RarePublishOpts {
  card: PaperCard; // SSR (tier 3) or UR (tier 4)
  modelId: AgentModelId;
  lang: Lang;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function playRarePublishSequence(opts: RarePublishOpts): Promise<void> {
  const { card, modelId, lang } = opts;
  const isUR = card.tier >= 4;
  const tier = (isUR ? 4 : 3) as 3 | 4;
  const zh = lang === 'zh';

  return new Promise(resolve => {
    const backdrop = document.createElement('div');
    backdrop.className = `rare-overlay-backdrop ${isUR ? 'is-ur' : 'is-ssr'}`;

    const kicker = isUR
      ? zh
        ? '✦ 人类文明奇点级论文诞生 · PARADIGM SINGULARITY ✦'
        : '✦ CIVILIZATION PARADIGM SINGULARITY PUBLISHED ✦'
      : zh
      ? '⚡ 顶会满分最佳论文录用 · BEST PAPER ORAL ⚡'
      : '⚡ SPOTLIGHT BEST PAPER ORAL ACCEPTED ⚡';

    backdrop.innerHTML = `
      <div class="rare-flash" data-role="flash"></div>
      <div class="rare-stage">
        <div class="rare-kicker">${escapeHtml(kicker)}</div>
        <div class="rare-hero-row">
          <img src="./assets/${escapeHtml(modelId)}_eureka.gif" alt="Eureka Agent" class="pixel-img rare-agent-gif" />
          <div class="rare-card-frame ${isUR ? 'ur-frame' : 'ssr-frame'}">
            <canvas class="pixel-canvas rare-fig-canvas" data-role="fig"></canvas>
          </div>
        </div>
        <div class="rare-caption">
          <div style="display:flex; justify-content:center; gap:8px; flex-wrap:wrap; margin-bottom:8px;">
            <span class="tier-badge tier-${tier}">${escapeHtml(card.tierKey)} · ${card.score}</span>
            <span class="px-chip" style="border-color:${escapeHtml(card.eraColor)}">${escapeHtml(
      zh ? card.disciplineNameZh : card.disciplineNameEn
    )} · ${escapeHtml(card.venue)}</span>
            <span class="px-chip" style="color:var(--ok);">+${card.impactRate}/${
      zh ? '刻' : 't'
    }</span>
          </div>
          <div class="rare-paper-title">${escapeHtml(zh ? card.titleZh : card.titleEn)}</div>
          <div class="rare-paper-authors">${escapeHtml(card.authors)}</div>
        </div>
        <div class="rare-skip">${
          zh ? '点击任意处或按空格展开扉页详情' : 'Click anywhere or press Space to inspect manuscript'
        }</div>
      </div>
    `;

    document.body.appendChild(backdrop);
    const figCanvas = backdrop.querySelector<HTMLCanvasElement>('[data-role="fig"]')!;
    paintPixelPaper(figCanvas, card, 1);

    sfx.rareBuildup(tier);
    const flashTimer = window.setTimeout(() => {
      sfx.rareShatter(tier);
      backdrop.classList.add('revealed');
    }, 340);

    let done = false;
    const finish = () => {
      if (done) return;
      done = true;
      window.clearTimeout(flashTimer);
      window.clearTimeout(autoTimer);
      window.removeEventListener('keydown', onKey, true);
      backdrop.remove();
      resolve();
    };
    const onKey = (ev: KeyboardEvent) => {
      if (ev.repeat) return;
      if (ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'Escape') {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        finish();
      }
    };
    window.addEventListener('keydown', onKey, true);
    backdrop.addEventListener('click', finish);
    const autoTimer = window.setTimeout(finish, isUR ? 3600 : 2800);
  });
}

import { RARITY_META } from '../data/eras.ts';
import type { AgentModelId, Lang } from '../data/types.ts';
import { getLevelWeights } from '../engine/packs.ts';
import { getUnlocksBetweenLevels } from '../state/citations.ts';
import type { CrackedClusterReward } from '../state/store.ts';
import { sfx } from '../visuals/audioSynth.ts';
import { formatTierProbPct } from './scholarStatsPanel.ts';

export interface LevelUpModalOpts {
  fromLv: number;
  toLv: number;
  lang: Lang;
  getClustersAvailable: () => number;
  onCrackClusters: (qty: number) => CrackedClusterReward[];
  onActivateModel: (modelId: AgentModelId) => void;
  onJumpToPack: (packKey: string) => void;
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function showLevelUpModal(opts: LevelUpModalOpts): void {
  const { fromLv, toLv, lang } = opts;
  const zh = lang === 'zh';
  sfx.levelUp();

  const unlocks = getUnlocksBetweenLevels(fromLv, toLv);
  const prevShares = getLevelWeights(fromLv);
  const nextShares = getLevelWeights(toLv);
  const visualWeights = nextShares.map(p => (p <= 0 ? 0 : Math.max(0.022, Math.pow(p, 0.52))));
  const vSum = visualWeights.reduce((a, b) => a + b, 0) || 1;
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  let closed = false;
  const closeModal = () => {
    if (closed) return;
    closed = true;
    window.removeEventListener('keydown', onModalKey, true);
    backdrop.remove();
  };

  const renderModalInner = (lastRewards: CrackedClusterReward[] = []) => {
    const clusters = opts.getClustersAvailable();
    const segsHtml = RARITY_META.map((rm, idx) => {
      const p = nextShares[idx];
      if (p <= 0) return '';
      const wPct = ((visualWeights[idx] / vSum) * 100).toFixed(2);
      return `<div class="odds-seg tier-bg-solid-${rm.tier}" style="width:${wPct}%"></div>`;
    }).join('');

    const freqCellsHtml = RARITY_META.map((rm, idx) => {
      const pPrev = prevShares[idx];
      const pNext = nextShares[idx];
      const diff = pNext - pPrev;
      const isUp = diff > 1e-8;
      const isDown = diff < -1e-8;
      const arrow = isUp
        ? `<span class="odds-arrow up">▲</span>`
        : isDown
        ? `<span class="odds-arrow down" style="color:var(--ink-2);">▼</span>`
        : '';

      return `
        <div class="odds-tier-cell levelup-freq-cell">
          <span class="tier-badge tier-${rm.tier}">${rm.key}</span>
          <span class="odds-pct tabular-nums">${formatTierProbPct(pNext)}${arrow}</span>
          <span class="levelup-prev-pct tabular-nums">${formatTierProbPct(pPrev)}</span>
        </div>
      `;
    }).join('');

    backdrop.innerHTML = `
      <div class="modal-dialog levelup-dialog px-box">
        <div class="section-head" style="margin-bottom:10px;">
          <span class="section-title">🎓 Lv.${fromLv} → Lv.${toLv}</span>
          <button type="button" class="px-btn" data-close="1">✕ <span class="hotkey-pill">Esc</span></button>
        </div>

        <div class="odds-panel" style="margin-bottom:12px;">
          <div class="odds-head">
            <span class="odds-title">${zh ? '基础五阶产出率提升' : 'TIER FREQUENCY'} · <span class="brass-text">LV.${fromLv} → LV.${toLv}</span></span>
            <span class="odds-mod-pill up tabular-nums">▲ R / SR / SSR / UR</span>
          </div>
          <div class="odds-spectrum-bar">${segsHtml}</div>
          <div class="odds-cells-grid">${freqCellsHtml}</div>
        </div>

        ${
          unlocks.length > 0
            ? `
          <div class="unlocks-showcase">
            ${unlocks
              .map(
                u => `
              <div class="unlock-card">
                ${
                  u.kind === 'model'
                    ? `<img src="./assets/${escapeHtml(u.id)}_portrait.png" alt="${escapeHtml(
                        u.id
                      )}" class="pixel-img mini-portrait" />`
                    : `<span class="unlock-badge-icon">${u.kind === 'effort' ? '🔥' : '⚡'}</span>`
                }
                <div style="flex:1; min-width:0;">
                  <div style="font-weight:700; color:var(--brass);">Lv.${u.lv} · ${escapeHtml(
                  zh ? u.labelZh : u.labelEn
                )}</div>
                  <div style="font-size:12px; color:var(--ink-1);">${escapeHtml(
                    zh ? u.detailZh : u.detailEn
                  )}</div>
                </div>
                ${
                  u.kind === 'model'
                    ? `<button type="button" class="px-btn primary" data-switch-model="${escapeHtml(
                        u.id
                      )}">${zh ? '切换' : 'Switch'}</button>`
                    : ''
                }
              </div>
            `
              )
              .join('')}
          </div>
        `
            : ''
        }

        <div class="cluster-reward-box">
          <div style="display:flex; align-items:center; justify-content:space-between; gap:10px; flex-wrap:wrap;">
            <div style="display:flex; align-items:center; gap:10px;">
              <img src="./assets/emblem_compute.png" alt="Grant" class="pixel-img" style="width:40px; height:40px;" />
              <strong>${zh ? `算力批文 ×${clusters}` : `Compute Grants ×${clusters}`}</strong>
            </div>
            ${
              clusters > 0
                ? `<div style="display:flex; gap:6px;">
                    <button type="button" class="px-btn brass" data-crack="1">${zh ? '开启 ×1' : 'Open 1'}${
                    clusters === 1 ? ' <span class="hotkey-pill">C</span>' : ''
                  }</button>
                    ${
                      clusters > 1
                        ? `<button type="button" class="px-btn primary" data-crack="${clusters}">${
                            zh ? `全开 (${clusters})` : `All (${clusters})`
                          } <span class="hotkey-pill">C</span></button>`
                        : ''
                    }
                  </div>`
                : ''
            }
          </div>
          ${
            lastRewards.length > 0
              ? `
            <div class="cracked-rewards-list">
              ${lastRewards
                .map(
                  r => `
                <button type="button" class="px-chip reward-jump-chip" data-jump-pack="${escapeHtml(
                  r.packKey
                )}">
                  +${escapeHtml(zh ? r.kind.nameZh : r.kind.nameEn)}
                </button>
              `
                )
                .join('')}
            </div>
          `
              : ''
          }
        </div>
      </div>
    `;

    backdrop.querySelectorAll('[data-close]').forEach(b =>
      b.addEventListener('click', () => closeModal())
    );
    backdrop.querySelectorAll<HTMLButtonElement>('[data-switch-model]').forEach(b =>
      b.addEventListener('click', () => {
        sfx.nav();
        opts.onActivateModel(b.dataset.switchModel as AgentModelId);
        closeModal();
      })
    );
    backdrop.querySelectorAll<HTMLButtonElement>('[data-crack]').forEach(b =>
      b.addEventListener('click', () => {
        sfx.grillCrit();
        const qty = Number(b.dataset.crack) || 1;
        const rewards = opts.onCrackClusters(qty);
        renderModalInner(rewards);
      })
    );
    backdrop.querySelectorAll<HTMLButtonElement>('[data-jump-pack]').forEach(b =>
      b.addEventListener('click', () => {
        sfx.nav();
        opts.onJumpToPack(b.dataset.jumpPack!);
        closeModal();
      })
    );
  };

  const onModalKey = (ev: KeyboardEvent) => {
    if (ev.repeat || ev.metaKey || ev.ctrlKey || ev.altKey) return;
    if (ev.code === 'Escape' || ev.code === 'Space' || ev.code === 'Enter') {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      sfx.nav();
      closeModal();
      return;
    }
    if (ev.code === 'KeyC') {
      const clusters = opts.getClustersAvailable();
      if (clusters > 0) {
        ev.preventDefault();
        ev.stopImmediatePropagation();
        sfx.grillCrit();
        const rewards = opts.onCrackClusters(clusters);
        renderModalInner(rewards);
      }
    }
  };

  renderModalInner();
  window.addEventListener('keydown', onModalKey, true);
  backdrop.addEventListener('click', ev => {
    if (ev.target === backdrop) closeModal();
  });
  document.body.appendChild(backdrop);
}

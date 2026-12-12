import type { AgentModelId, Lang } from '../data/types.ts';
import { getUnlocksBetweenLevels } from '../state/citations.ts';
import type { CrackedClusterReward } from '../state/store.ts';
import { sfx } from '../visuals/audioSynth.ts';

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
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';

  const renderModalInner = (lastRewards: CrackedClusterReward[] = []) => {
    const clusters = opts.getClustersAvailable();
    backdrop.innerHTML = `
      <div class="modal-dialog levelup-dialog px-box">
        <div class="section-head" style="margin-bottom:10px;">
          <span class="section-title">🎓 Lv.${fromLv} → Lv.${toLv}</span>
          <button type="button" class="px-btn" data-close="1">✕</button>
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
                    <button type="button" class="px-btn brass" data-crack="1">${zh ? '开启 ×1' : 'Open 1'}</button>
                    ${
                      clusters > 1
                        ? `<button type="button" class="px-btn primary" data-crack="${clusters}">${
                            zh ? `全开 (${clusters})` : `All (${clusters})`
                          }</button>`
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
      b.addEventListener('click', () => backdrop.remove())
    );
    backdrop.querySelectorAll<HTMLButtonElement>('[data-switch-model]').forEach(b =>
      b.addEventListener('click', () => {
        sfx.nav();
        opts.onActivateModel(b.dataset.switchModel as AgentModelId);
        backdrop.remove();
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
        backdrop.remove();
      })
    );
  };

  renderModalInner();
  backdrop.addEventListener('click', ev => {
    if (ev.target === backdrop) backdrop.remove();
  });
  document.body.appendChild(backdrop);
}

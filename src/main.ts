import { ERAS } from './data/eras.ts';
import {
  AGENT_MODELS,
  AGENT_SKILLS,
  EFFORT_LEVELS,
  getAgentModel,
  getEffortDef,
  PATHOLOGY_META,
} from './data/models.ts';
import type {
  AgentModelId,
  AgentSkillId,
  EffortLevel,
  PaperCard,
  RarityTier,
} from './data/types.ts';
import {
  createDeskSession,
  evaluateDeskAction,
  syncDeskSessionContext,
  type DeskSession,
} from './engine/deskInteraction.ts';
import { decodeDoiSeal, readDoiSealFromImage } from './engine/doiSealCodec.ts';
import {
  drawFromPackKind,
  PACK_KINDS,
  parsePackKey,
  type RarityChoiceContext,
} from './engine/packs.ts';
import { generatePaperCard } from './engine/paperGenerator.ts';
import {
  computeLevelFromCitations,
  formatCitationsCompact,
  getNextRoadmapUnlock,
  TICKS_PER_DESK_ACTION,
  TICKS_PER_PACK_OPEN,
  UNLOCK_ROADMAP,
} from './state/citations.ts';
import {
  addPackToQueue,
  advanceAcademicTime,
  canClaimDailyGift,
  claimGiftedPaper,
  consumePackFromQueue,
  crackComputeCluster,
  createInitialState,
  decodeSaveString,
  encodeSaveCode,
  ensureValidSelectedPack,
  FREE_SPARK_COOLDOWN_MS,
  getAllCollectedPapers,
  getOwnedSet,
  getPaperLiveCitations,
  hasMarketReadyClaim,
  isEffortUnlocked,
  isFavoriteKey,
  isModelUnlocked,
  isSkillUnlocked,
  loadGameState,
  MARKET_REFRESH_MS,
  rebuildRuntimeSets,
  refreshMarketIfNeeded,
  registerPublishedPapers,
  saveGameState,
  toggleFavoritePaper,
  totalQueuedPacks,
  type GameState,
} from './state/store.ts';
import {
  buildTrophyContext,
  CUP_GRADE_NAMES_EN,
  CUP_GRADE_NAMES_ZH,
  evaluateAndAwardTrophies,
  TROPHY_TRACKS,
} from './state/trophies.ts';
import { showLevelUpModal } from './ui/levelUpOverlay.ts';
import {
  mountKnowledgeTreeView,
  mountShelvesView,
  mountTimelineView,
  renderGridCardsInto,
  sortLibraryPapers,
  type LibrarySortKey,
  type ShelfDimension,
} from './ui/libraryViews.ts';
import { mountPaperPlate, openSharePaperModal } from './ui/paperPlate.ts';
import { playRarePublishSequence } from './ui/rarePublishOverlay.ts';
import { mountScholarStatsInto, renderLiveTierOddsHtml } from './ui/scholarStatsPanel.ts';
import { sfx } from './visuals/audioSynth.ts';
import { paintPixelPackIcon } from './visuals/pixelPaperFigure.ts';

type ActiveTab = 'desk' | 'grants' | 'library' | 'awards' | 'seal';
type LibraryViewMode = 'grid' | 'shelves' | 'tree' | 'timeline';

interface RevealSession {
  cards: PaperCard[];
  newKeys: Set<string>;
  index: number;
  sourceTitleEn: string;
  sourceTitleZh: string;
  citationsEarnedOnOpen: number;
}

const state: GameState = loadGameState();
evaluateAndAwardTrophies(state);
sfx.muted = state.muted;
document.documentElement.dataset.theme = state.theme;

function isZh(): boolean {
  return state.lang === 'zh';
}

function syncDocumentMeta(): void {
  const zh = isZh();
  document.documentElement.lang = zh ? 'zh-CN' : 'en';
  document.title = zh ? '百亿论文馆 · 10 BILLION PAPERS' : '10 BILLION PAPERS';
}
syncDocumentMeta();

function activePackKind() {
  ensureValidSelectedPack(state);
  return parsePackKey(state.selectedPackKey).kind;
}

let activeTab: ActiveTab = 'desk';
let deskSession: DeskSession = createDeskSession(state.activeModel, activePackKind());
let revealSession: RevealSession | null = null;
let inspectLibraryCard: PaperCard | null = null;
let unmountPlateCleanup: (() => void) | null = null;
let lastCelebratedLv = state.scholarLv;
let isPublishing = false;

let libraryView: LibraryViewMode = 'grid';
let shelfDim: ShelfDimension = 'grade';
let gridSize: 'large' | 'medium' | 'small' = 'large';
let libQuery = '';
let libTierFilter = 'all';
let libSort: LibrarySortKey = 'acquired';
let libSortAsc = false;
let libPage = 0;
let awardsFilter: 'all' | 'prize' | 'career' | 'unlocks' = 'all';

const appRoot = document.getElementById('app')!;
const toastStack = document.createElement('div');
toastStack.className = 'toast-stack';
document.body.appendChild(toastStack);

function showToast(msg: string): void {
  const el = document.createElement('div');
  el.className = 'toast-msg';
  el.textContent = msg;
  toastStack.appendChild(el);
  window.setTimeout(() => el.remove(), 2800);
}

function buildCurrentChoiceContext(): RarityChoiceContext {
  return {
    modelId: state.activeModel,
    effort: state.activeEffort,
    agentsMdOn: state.agentsMdEnabled,
    mcpOn: state.mcpEnabled,
    subagentsOn: state.subagentsEnabled,
    deskPolishBonus: deskSession.polishBonus + (state.mcpEnabled ? 0.08 : 0),
    pathology: deskSession.pathology,
    contextPressure01: deskSession.contextTokensK / Math.max(1, deskSession.maxContextK),
  };
}

function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function formatClock(ms: number): string {
  const sec = Math.max(0, Math.ceil(ms / 1000));
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function checkTrophiesAndNotify(): void {
  const zh = isZh();
  const cups = evaluateAndAwardTrophies(state);
  for (const cup of cups) {
    const tr = TROPHY_TRACKS.find(t => t.id === cup.trackId);
    const trName = tr ? (zh ? tr.nameZh : tr.nameEn) : cup.trackId;
    const trIcon = tr ? tr.icon : '🏆';
    const gradeName = zh ? CUP_GRADE_NAMES_ZH[cup.grade] : CUP_GRADE_NAMES_EN[cup.grade];
    showToast(`${trIcon} ${trName} · ${gradeName}`);
  }
}

function maybeTriggerLevelUpModal(): void {
  if (state.scholarLv > lastCelebratedLv) {
    const fromLv = lastCelebratedLv;
    const toLv = state.scholarLv;
    lastCelebratedLv = toLv;
    showLevelUpModal({
      fromLv,
      toLv,
      lang: state.lang,
      getClustersAvailable: () => state.computeClusters,
      onCrackClusters: qty => {
        const out = [];
        for (let i = 0; i < qty; i++) {
          const r = crackComputeCluster(state);
          if (!r) break;
          out.push(r);
        }
        checkTrophiesAndNotify();
        saveGameState(state);
        renderApp();
        return out;
      },
      onActivateModel: modelId => {
        if (isModelUnlocked(state, modelId)) {
          state.activeModel = modelId;
          deskSession = createDeskSession(modelId, activePackKind());
          saveGameState(state);
          renderApp();
        }
      },
      onJumpToPack: packKey => {
        state.selectedPackKey = packKey;
        syncDeskSessionContext(deskSession, state.activeModel, activePackKind());
        activeTab = 'desk';
        revealSession = null;
        saveGameState(state);
        renderApp();
      },
    });
  } else if (state.scholarLv < lastCelebratedLv) {
    lastCelebratedLv = state.scholarLv;
  }
}

function promptFirstAuthorName(defaultName = 'T. Zhang'): Promise<string | null> {
  const zh = isZh();
  return new Promise(resolve => {
    const backdrop = document.createElement('div');
    backdrop.className = 'modal-backdrop';
    backdrop.innerHTML = `
      <div class="modal-dialog px-box">
        <div class="section-head" style="margin-bottom:10px;">
          <span class="section-title">✒ ${zh ? '第一作者署名' : 'First Author'}</span>
          <button type="button" class="px-btn" data-cancel="1">✕</button>
        </div>
        <input type="text" class="px-input" data-role="epo-in" maxlength="24" value="${escapeHtml(
          defaultName
        )}" style="width:100%; margin-bottom:12px;" />
        <div style="display:flex; justify-content:flex-end; gap:8px;">
          <button type="button" class="px-btn" data-cancel="1">${zh ? '取消' : 'Cancel'}</button>
          <button type="button" class="px-btn primary" data-ok="1">${zh ? '发表' : 'Publish'}</button>
        </div>
      </div>
    `;
    const inp = backdrop.querySelector<HTMLInputElement>('[data-role="epo-in"]')!;
    const finish = (v: string | null) => {
      backdrop.remove();
      resolve(v);
    };
    backdrop.querySelectorAll('[data-cancel]').forEach(b => b.addEventListener('click', () => finish(null)));
    backdrop.querySelector('[data-ok]')!.addEventListener('click', () => finish(inp.value.trim() || defaultName));
    inp.addEventListener('keydown', ev => {
      if (ev.key === 'Enter') finish(inp.value.trim() || defaultName);
      else if (ev.key === 'Escape') {
        ev.preventDefault();
        ev.stopPropagation();
        finish(null);
      }
    });
    document.body.appendChild(backdrop);
    inp.focus();
    inp.select();
  });
}

async function executePublishPack(packKey: string, batchQty = 1, isRalphAll = false): Promise<void> {
  if (isPublishing) return;
  isPublishing = true;

  try {
    if (isRalphAll) {
      const entries = Object.entries(state.packs).filter(([, q]) => q > 0);
      if (entries.length === 0) {
        isPublishing = false;
        return;
      }
      let epoName: string | undefined;
      if (entries.some(([pk]) => parsePackKey(pk).kind.eponymous)) {
        epoName = (await promptFirstAuthorName('T. Zhang')) ?? 'T. Zhang';
      }

      const tempOwned = new Set(getOwnedSet());
      const allCards: PaperCard[] = [];
      const allNew = new Set<string>();
      let totalCitEarned = 0;
      let maxTier: RarityTier = 0;
      let packsOpened = 0;

      for (const [pk, avail] of entries) {
        if (packsOpened >= 40 || allCards.length >= 80) break;
        const { kind, count } = parsePackKey(pk);
        const take = Math.min(avail, 40 - packsOpened, Math.max(1, Math.floor((80 - allCards.length) / count)));
        if (take <= 0 || !consumePackFromQueue(state, pk, take)) continue;

        const batchCards: PaperCard[] = [];
        for (let i = 0; i < take * count; i++) {
          const c = drawFromPackKind(kind, state.scholarLv, tempOwned, {
            ...buildCurrentChoiceContext(),
            eponymName: kind.eponymous ? epoName : undefined,
          });
          batchCards.push(c);
          allCards.push(c);
          tempOwned.add(c.key);
          if (c.tier > maxTier) maxTier = c.tier;
        }
        const reg = registerPublishedPapers(
          state,
          batchCards,
          kind,
          take,
          TICKS_PER_PACK_OPEN,
          kind.eponymous ? epoName : undefined
        );
        reg.newKeys.forEach(k => allNew.add(k));
        totalCitEarned += reg.citationsGained;
        packsOpened += take;
      }

      state.stats.ralphLoopsRun++;
      deskSession = createDeskSession(state.activeModel, activePackKind());
      checkTrophiesAndNotify();
      saveGameState(state);

      if (allCards.length > 0) {
        const sorted = [...allCards].sort((a, b) => b.score - a.score);
        if (maxTier >= 3) {
          await playRarePublishSequence({
            card: sorted[0],
            modelId: state.activeModel,
            lang: state.lang,
          });
        } else {
          sfx.publishPaper(maxTier);
        }
        revealSession = {
          cards: sorted,
          newKeys: allNew,
          index: 0,
          sourceTitleEn: `Batch (${packsOpened} Packs)`,
          sourceTitleZh: `批量全开 (${packsOpened} 包)`,
          citationsEarnedOnOpen: totalCitEarned,
        };
      }
      isPublishing = false;
      renderApp();
      maybeTriggerLevelUpModal();
      return;
    }

    const avail = state.packs[packKey] ?? 0;
    if (avail <= 0) {
      isPublishing = false;
      renderApp();
      return;
    }
    const qty = Math.min(avail, Math.max(1, batchQty));
    const { kind, count } = parsePackKey(packKey);

    let epoName: string | undefined;
    if (kind.eponymous) {
      const res = await promptFirstAuthorName('T. Zhang');
      if (!res) {
        isPublishing = false;
        return;
      }
      epoName = res;
    }

    if (!consumePackFromQueue(state, packKey, qty)) {
      isPublishing = false;
      return;
    }

    const tempOwned = new Set(getOwnedSet());
    const drawn: PaperCard[] = [];
    let maxTier: RarityTier = 0;

    for (let i = 0; i < qty * count; i++) {
      const c = drawFromPackKind(kind, state.scholarLv, tempOwned, {
        ...buildCurrentChoiceContext(),
        eponymName: epoName,
      });
      drawn.push(c);
      tempOwned.add(c.key);
      if (c.tier > maxTier) maxTier = c.tier;
    }

    if (qty > 1) state.stats.worktreeBlitzes++;
    const reg = registerPublishedPapers(state, drawn, kind, qty, TICKS_PER_PACK_OPEN, epoName);
    deskSession = createDeskSession(state.activeModel, activePackKind());
    checkTrophiesAndNotify();
    saveGameState(state);

    const bestCard = drawn.reduce((b, cur) => (cur.score > b.score ? cur : b), drawn[0]);
    if (maxTier >= 3) {
      await playRarePublishSequence({
        card: bestCard,
        modelId: state.activeModel,
        lang: state.lang,
      });
    } else {
      sfx.publishPaper(maxTier);
    }

    const sorted = drawn.length >= 4 ? [...drawn].sort((a, b) => b.score - a.score) : drawn;
    const startIdx = maxTier >= 3 ? Math.max(0, sorted.findIndex(c => c.key === bestCard.key)) : 0;

    revealSession = {
      cards: sorted,
      newKeys: reg.newKeys,
      index: startIdx,
      sourceTitleEn: qty > 1 ? `${qty}× ${kind.nameEn}` : kind.nameEn,
      sourceTitleZh: qty > 1 ? `${qty}× ${kind.nameZh}` : kind.nameZh,
      citationsEarnedOnOpen: reg.citationsGained,
    };
  } finally {
    isPublishing = false;
  }

  window.scrollTo({ top: 0, behavior: 'smooth' });
  renderApp();
  maybeTriggerLevelUpModal();
}

function handleDeskSkillAction(actionSkill: 'desk_tap' | AgentSkillId): void {
  if (isPublishing || activeTab !== 'desk' || revealSession) return;
  if (totalQueuedPacks(state) <= 0) return;
  const zh = isZh();

  if (actionSkill !== 'desk_tap' && !isSkillUnlocked(state, actionSkill)) {
    const sk = AGENT_SKILLS.find(s => s.id === actionSkill);
    if (sk) {
      showToast(`🔒 Lv.${sk.unlockLv} · ${zh ? sk.shortZh : sk.shortEn}`);
    }
    return;
  }

  if (actionSkill === 'agents_md') {
    sfx.nav();
    state.agentsMdEnabled = !state.agentsMdEnabled;
    saveGameState(state);
    renderApp();
    return;
  }
  if (actionSkill === 'mcp_tools') {
    sfx.nav();
    state.mcpEnabled = !state.mcpEnabled;
    saveGameState(state);
    renderApp();
    return;
  }
  if (actionSkill === 'subagents') {
    sfx.nav();
    state.subagentsEnabled = !state.subagentsEnabled;
    saveGameState(state);
    renderApp();
    return;
  }

  if (actionSkill === 'worktree_swarm') {
    void executePublishPack(state.selectedPackKey, 5, false);
    return;
  }
  if (actionSkill === 'ralph_loop') {
    void executePublishPack(state.selectedPackKey, 1, true);
    return;
  }

  const outcome = evaluateDeskAction(deskSession, {
    actionSkill,
    modelId: state.activeModel,
    effort: state.activeEffort,
    playerLv: state.scholarLv,
    agentsMdOn: state.agentsMdEnabled,
    mcpOn: state.mcpEnabled,
    subagentsOn: state.subagentsEnabled,
    packKind: activePackKind(),
  });

  state.stats.deskClicks++;
  if (actionSkill === 'grill_me' && outcome.curedPathology) state.stats.grillCrits++;
  if (actionSkill === 'compact') state.stats.compactsUsed++;

  const timeRes = advanceAcademicTime(state, TICKS_PER_DESK_ACTION);
  sfx[outcome.sfxKind]();

  checkTrophiesAndNotify();
  saveGameState(state);

  if (outcome.readyToPublish) {
    void executePublishPack(state.selectedPackKey, 1, false);
    return;
  }

  renderApp();
  spawnFloatingCallout(zh ? outcome.calloutZh : outcome.calloutEn, timeRes.citationsGained);
  maybeTriggerLevelUpModal();
}

function spawnFloatingCallout(mainText: string, citGained: number): void {
  const stage = document.querySelector<HTMLElement>('[data-role="desk-stage"]');
  if (!stage) return;
  const el = document.createElement('div');
  el.className = 'floating-callout';
  const citSuffix =
    citGained >= 0.05
      ? ` · +${citGained >= 10 ? Math.round(citGained).toLocaleString() : citGained.toFixed(1)} 📚`
      : '';
  el.textContent = `${mainText}${citSuffix}`;
  stage.appendChild(el);
  window.setTimeout(() => el.remove(), 820);
}

function resolveStageBackdrop(): string {
  const { kind } = parsePackKey(state.selectedPackKey);
  if (kind.eraFilter) {
    const firstEra = ERAS.find(e => e.id === kind.eraFilter![0]);
    if (firstEra) return `./assets/${firstEra.backdropId}.png`;
  }
  if (kind.mediumStyle === 'papyrus' || kind.mediumStyle === 'clayTablet' || kind.mediumStyle === 'royalFolio') {
    return './assets/bg_scriptorium.png';
  }
  if (kind.id === 'arxivSpark' || kind.id === 'sigbovikFever' || kind.id === 'bellLabsMemo') {
    return './assets/bg_arxiv_midnight.png';
  }
  return './assets/bg_modern_lab.png';
}

function resolveAgentGifSrc(): string {
  const mid = state.activeModel;
  if (deskSession.pathology !== 'none') return `./assets/${mid}_panic.gif`;
  if (state.activeEffort === 'ultrathink') return `./assets/${mid}_ultrathink.gif`;
  return `./assets/${mid}_typing.gif`;
}

function openSaveBackupModal(): void {
  const zh = isZh();
  const code = encodeSaveCode(state);
  const backdrop = document.createElement('div');
  backdrop.className = 'modal-backdrop';
  backdrop.innerHTML = `
    <div class="modal-dialog px-box">
      <div class="section-head" style="margin-bottom:10px;">
        <span class="section-title">💾 ${zh ? '存档' : 'Save'}</span>
        <button type="button" class="px-btn" data-close="1">✕</button>
      </div>
      <textarea class="px-input" data-role="save-txt" rows="4" style="width:100%; font-family:var(--font-mono); font-size:11.5px;">${escapeHtml(
        code
      )}</textarea>
      <div style="display:flex; justify-content:space-between; gap:8px; margin-top:12px; flex-wrap:wrap;">
        <button type="button" class="px-btn" style="color:var(--danger);" data-reset="1">🗑 ${
          zh ? '重置' : 'Reset'
        }</button>
        <div style="display:flex; gap:8px;">
          <button type="button" class="px-btn" data-copy="1">${zh ? '复制' : 'Copy'}</button>
          <button type="button" class="px-btn primary" data-import="1">${
            zh ? '导入' : 'Import'
          }</button>
        </div>
      </div>
    </div>
  `;
  const txt = backdrop.querySelector<HTMLTextAreaElement>('[data-role="save-txt"]')!;
  const closeBackup = () => {
    window.removeEventListener('keydown', onBackupKey, true);
    backdrop.remove();
  };
  const onBackupKey = (ev: KeyboardEvent) => {
    if (!ev.repeat && ev.code === 'Escape') {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      closeBackup();
    }
  };
  window.addEventListener('keydown', onBackupKey, true);
  backdrop.addEventListener('click', ev => {
    if (ev.target === backdrop) closeBackup();
  });
  backdrop.querySelector('[data-close]')!.addEventListener('click', closeBackup);
  backdrop.querySelector('[data-copy]')!.addEventListener('click', () => {
    navigator.clipboard?.writeText(txt.value);
    showToast('✓');
  });
  backdrop.querySelector('[data-import]')!.addEventListener('click', () => {
    const decoded = decodeSaveString(txt.value);
    if (!decoded) {
      showToast(zh ? '❌ 无效存档' : '❌ Invalid code');
      return;
    }
    Object.assign(state, decoded);
    rebuildRuntimeSets(state);
    lastCelebratedLv = state.scholarLv;
    deskSession = createDeskSession(state.activeModel, activePackKind());
    saveGameState(state);
    closeBackup();
    renderApp();
  });
  backdrop.querySelector('[data-reset]')!.addEventListener('click', () => {
    if (!window.confirm(zh ? '确定清空存档并回到 Lv.1 吗？' : 'Reset all progress to Lv.1?')) return;
    const fresh = createInitialState();
    fresh.lang = state.lang;
    fresh.theme = state.theme;
    fresh.muted = state.muted;
    for (const k of Object.keys(state.packs)) delete state.packs[k];
    for (const k of Object.keys(state.claimedTrophies)) delete state.claimedTrophies[k];
    for (const k of Object.keys(state.eponyms)) delete state.eponyms[k];
    Object.assign(state, fresh);
    rebuildRuntimeSets(state);
    lastCelebratedLv = 1;
    revealSession = null;
    deskSession = createDeskSession(state.activeModel, activePackKind());
    saveGameState(state);
    closeBackup();
    renderApp();
  });
  document.body.appendChild(backdrop);
}

// ================= COMPACT HEADER & TABS =================

function renderHeaderHtml(): string {
  const zh = isZh();
  const lvInfo = computeLevelFromCitations(state.totalCitations);
  const nextUnlock = getNextRoadmapUnlock(state.scholarLv);
  const nextTip = nextUnlock
    ? `Next Lv.${nextUnlock.lv}: ${zh ? nextUnlock.labelZh : nextUnlock.labelEn}`
    : '';

  return `
    <header class="top-header px-box">
      <div class="header-left-group">
        <div class="brand-title-wrap">
          <img src="./favicon.svg" alt="10B" class="pixel-img brand-icon" />
          <h1 class="brand-title">${zh ? '百亿论文馆' : '10 BILLION PAPERS'}</h1>
        </div>

        <div class="header-status-strip" title="${escapeHtml(nextTip)}">
          <span class="lv-pill">LV.${state.scholarLv}</span>
          <div class="lv-mini-bar" title="${Math.round(lvInfo.progress01 * 100)}%">
            <div class="lv-progress-fill" style="width:${Math.round(lvInfo.progress01 * 100)}%"></div>
          </div>
        </div>
      </div>

      <div class="header-controls">
        ${
          state.computeClusters > 0
            ? `<button type="button" class="px-btn brass" data-action="open-clusters">
                <img src="./assets/emblem_compute.png" alt="" class="pixel-img" style="width:15px; height:15px;" />
                ×${state.computeClusters}
              </button>`
            : ''
        }
        ${
          state.computeClusters > 1
            ? `<button type="button" class="px-btn mobile-hide" data-action="open-all-clusters">${
                zh ? '全开' : 'All'
              }</button>`
            : ''
        }
        <button type="button" class="px-btn" data-action="toggle-lang">${zh ? 'EN' : '中'}</button>
        <button type="button" class="px-btn" data-action="toggle-theme">${
          state.theme === 'dark' ? '☀' : '🌙'
        }</button>
        <button type="button" class="px-btn" data-action="toggle-mute">${
          state.muted ? '🔇' : '🔊'
        }</button>
        <button type="button" class="px-btn" data-action="open-backup">💾</button>
      </div>
    </header>
  `;
}

function renderTabsHtml(): string {
  const zh = isZh();
  const marketReady = hasMarketReadyClaim(state);
  const queued = totalQueuedPacks(state);

  const tabs: { id: ActiveTab; label: string; shortLabel: string; dot?: boolean }[] = [
    {
      id: 'desk',
      label: zh ? `写作台 (${queued})` : `Desk (${queued})`,
      shortLabel: zh ? `写作·${queued}` : `Desk·${queued}`,
    },
    { id: 'grants', label: zh ? '课题' : 'Grants', shortLabel: zh ? '课题' : 'Grants', dot: marketReady },
    {
      id: 'library',
      label: zh ? `论文库 (${state.collected.length})` : `Library (${state.collected.length})`,
      shortLabel: zh ? `馆藏·${state.collected.length}` : `Lib·${state.collected.length}`,
    },
    {
      id: 'awards',
      label: zh ? '荣誉' : 'Awards',
      shortLabel: zh ? '荣誉' : 'Awards',
      dot: state.computeClusters > 0,
    },
    { id: 'seal', label: 'DOI', shortLabel: 'DOI' },
  ];

  return `
    <nav class="tab-bar">
      ${tabs
        .map(
          t => `
        <button type="button" class="px-btn tab-btn ${activeTab === t.id ? 'active' : ''}" data-tab="${
            t.id
          }">
          <span class="tab-lbl-full">${escapeHtml(t.label)}</span>
          <span class="tab-lbl-short">${escapeHtml(t.shortLabel)}</span>
          ${t.dot ? `<span class="dot-alert"></span>` : ''}
        </button>
      `
        )
        .join('')}
    </nav>
  `;
}

// ================= TAB VIEWS =================

function mountDeskView(container: HTMLElement): void {
  const zh = isZh();

  if (revealSession && revealSession.cards.length > 0) {
    const curCard = revealSession.cards[revealSession.index] ?? revealSession.cards[0];
    const total = revealSession.cards.length;
    const idx = revealSession.index;

    const headerBanner = document.createElement('div');
    headerBanner.className = 'px-box';
    headerBanner.style.padding = '8px 12px';
    headerBanner.style.marginBottom = '10px';
    headerBanner.style.display = 'flex';
    headerBanner.style.justifyContent = 'space-between';
    headerBanner.style.alignItems = 'center';
    headerBanner.style.flexWrap = 'wrap';
    headerBanner.style.gap = '8px';

    headerBanner.innerHTML = `
      <div>
        <strong>${escapeHtml(zh ? revealSession.sourceTitleZh : revealSession.sourceTitleEn)}</strong>
        <span class="px-chip" style="margin-left:6px;">${idx + 1}/${total}</span>
        ${
          revealSession.citationsEarnedOnOpen >= 1
            ? `<span class="px-chip" style="color:var(--ok); margin-left:6px;">+${formatCitationsCompact(
                Math.round(revealSession.citationsEarnedOnOpen),
                state.lang
              )} 📚</span>`
            : ''
        }
      </div>
      <div style="display:flex; gap:5px; flex-wrap:wrap;">
        ${
          total > 1
            ? revealSession.cards
                .slice(0, 12)
                .map(
                  (c, ci) => `
              <button type="button" class="px-btn ${ci === idx ? 'brass' : ''}" style="padding:3px 7px; font-size:11.5px;" data-rev-jump="${ci}">
                ${c.tierKey}·${c.score}
              </button>
            `
                )
                .join('')
            : ''
        }
      </div>
    `;

    const plateHost = document.createElement('div');
    container.innerHTML = '';
    container.appendChild(headerBanner);
    container.appendChild(plateHost);

    headerBanner.querySelectorAll<HTMLButtonElement>('[data-rev-jump]').forEach(b => {
      b.addEventListener('click', () => {
        sfx.nav();
        revealSession!.index = Number(b.dataset.revJump);
        renderApp();
      });
    });

    unmountPlateCleanup = mountPaperPlate(plateHost, {
      card: curCard,
      liveCitations: getPaperLiveCitations(curCard.key, state),
      lang: state.lang,
      isNew: revealSession.newKeys.has(curCard.key),
      isFavorite: isFavoriteKey(curCard.key),
      onToggleFavorite: () => {
        const res = toggleFavoritePaper(state, curCard.key);
        saveGameState(state);
        return res;
      },
      onOpenShareModal: c => {
        openSharePaperModal(c, getPaperLiveCitations(c.key, state), state.lang, () => {
          state.stats.sharesExported++;
          saveGameState(state);
        });
      },
      primaryAction:
        idx + 1 < total
          ? {
              label: `${zh ? '下一篇' : 'Next'} (${idx + 2}/${total}) →`,
              hotkeyHint: 'Space',
              onClick: () => {
                revealSession!.index++;
                renderApp();
              },
            }
          : {
              label: zh ? '← 返回写作台' : '← Desk',
              hotkeyHint: 'Space / Esc',
              onClick: () => {
                revealSession = null;
                renderApp();
              },
            },
      secondaryAction:
        idx + 1 < total
          ? {
              label: zh ? '← 写作台' : '← Desk',
              hotkeyHint: 'Esc',
              onClick: () => {
                revealSession = null;
                renderApp();
              },
            }
          : undefined,
    });
    return;
  }

  ensureValidSelectedPack(state);
  const queuedTotal = totalQueuedPacks(state);

  // Empty Bench State (1:1 parity with Strata's "Outcrop Bench Cleared")
  if (queuedTotal <= 0) {
    const emptyBox = document.createElement('div');
    emptyBox.className = 'px-box';
    emptyBox.style.padding = '24px';
    emptyBox.innerHTML = `
      <div class="section-title" style="margin-bottom:10px;">${
        zh ? '待写课题已全部发表' : 'Queue Cleared'
      }</div>
      <div style="display:flex; gap:10px; flex-wrap:wrap;">
        <button type="button" class="px-btn primary" data-prospect="1">+3 ${
          zh ? 'arXiv 草稿' : 'arXiv Prompts'
        } <span class="hotkey-pill">Space</span></button>
        <button type="button" class="px-btn" data-goto-grants="1">${
          zh ? '前往课题榜 →' : 'Grants →'
        } <span class="hotkey-pill">G</span></button>
      </div>
    `;
    emptyBox.querySelector('[data-prospect]')!.addEventListener('click', () => {
      sfx.typeTap();
      addPackToQueue(state, 'arxivSpark:1', 3);
      saveGameState(state);
      renderApp();
    });
    emptyBox.querySelector('[data-goto-grants]')!.addEventListener('click', () => {
      sfx.nav();
      activeTab = 'grants';
      renderApp();
    });
    container.innerHTML = '';
    container.appendChild(emptyBox);
    return;
  }

  const activeModelDef = getAgentModel(state.activeModel);
  const activeEffortDef = getEffortDef(state.activeEffort);
  const pathMeta = PATHOLOGY_META[deskSession.pathology];
  const { kind: selKind, count: selCount } = parsePackKey(state.selectedPackKey);
  const selQty = state.packs[state.selectedPackKey] ?? 0;
  const ctxRatio = deskSession.contextTokensK / deskSession.maxContextK;
  const polishPct = Math.round(
    (activeModelDef.gradePolishBonus +
      activeEffortDef.gradeBonus +
      deskSession.polishBonus +
      (state.mcpEnabled ? 0.08 : 0)) *
      100
  );

  const wrapper = document.createElement('div');
  wrapper.className = 'lab-layout';
  wrapper.innerHTML = `
    <section class="desk-panel px-box">
      <div class="section-head desk-pack-head">
        <div class="desk-pack-title-row">
          <span class="section-title desk-pack-title">${escapeHtml(zh ? selKind.nameZh : selKind.nameEn)}</span>
          <span class="brass-text tabular-nums" style="margin-left:5px;">×${selQty}</span>
          <span class="px-chip" style="margin-left:5px;">${selCount}p</span>
        </div>
        <span class="px-chip mobile-hide" style="color:var(--brass-hi);">+${polishPct}% ${
    zh ? '档次' : 'Grade'
  }</span>
      </div>

      <div class="desk-stage-arena" data-role="desk-stage" style="background-image:url('${resolveStageBackdrop()}');">
        <div class="stage-top-hud">
          <div class="pathology-pill ${
            deskSession.pathology !== 'none' ? 'is-alert' : ''
          }" style="border-color:${escapeHtml(pathMeta.accentHex)}">
            ${escapeHtml(zh ? pathMeta.badgeZh : pathMeta.badgeEn)}
          </div>
          <div style="display:flex; gap:6px; flex-wrap:wrap;">
            ${
              state.agentsMdEnabled
                ? `<span class="px-chip stage-hud-chip" style="border-color:#34d399; color:#6ee7b7;">AGENTS.md</span>`
                : ''
            }
            ${
              state.mcpEnabled
                ? `<span class="px-chip stage-hud-chip" style="border-color:#38bdf8; color:#7dd3fc;">MCP</span>`
                : ''
            }
            <span class="px-chip stage-hud-chip mobile-hide">${escapeHtml(
              activeEffortDef.tokenRateLabel
            )}</span>
          </div>
        </div>

        <div class="stage-center-character">
          ${
            state.subagentsEnabled
              ? `<img src="./assets/drone_lit.gif" alt="Lit" class="pixel-img subagent-drone" />`
              : ''
          }
          <img src="${resolveAgentGifSrc()}" alt="${escapeHtml(
    activeModelDef.nameEn
  )}" class="pixel-img q-agent-sprite" />
          ${
            state.subagentsEnabled
              ? `<img src="./assets/drone_reviewer2.gif" alt="Critic" class="pixel-img subagent-drone" />`
              : ''
          }
        </div>

        <div class="agent-speech-bubble">
          <strong style="color:${escapeHtml(activeModelDef.accentHex)}">${escapeHtml(
    zh ? activeModelDef.nameZh : activeModelDef.nameEn
  )}:</strong>
          “${escapeHtml(zh ? deskSession.speechZh : deskSession.speechEn)}”
        </div>
      </div>

      <div class="meters-grid">
        <div class="meter-card">
          <div class="meter-head">
            <span>${zh ? '进度' : 'DRAFT'}</span>
            <span class="tabular-nums">${Math.round(deskSession.progress)}%</span>
          </div>
          <div class="meter-track">
            <div class="meter-fill-draft" style="width:${Math.round(deskSession.progress)}%"></div>
          </div>
        </div>

        <div class="meter-card">
          <div class="meter-head">
            <span>${zh ? '上下文' : 'CONTEXT'}</span>
            <span class="tabular-nums" style="color:${
              ctxRatio >= 0.78 ? 'var(--danger)' : 'var(--ink-1)'
            }">${Math.round(deskSession.contextTokensK)}k / ${deskSession.maxContextK}k</span>
          </div>
          <div class="meter-track">
            <div class="meter-fill-ctx ${ctxRatio >= 0.78 ? 'danger' : ''}" style="width:${Math.min(
    100,
    Math.round(ctxRatio * 100)
  )}%"></div>
          </div>
        </div>
      </div>

      ${renderLiveTierOddsHtml({
        kind: selKind,
        scholarLv: state.scholarLv,
        choiceCtx: buildCurrentChoiceContext(),
        lang: state.lang,
      })}

      <div class="skills-grid">
        ${AGENT_SKILLS.map(sk => {
          const unlocked = isSkillUnlocked(state, sk.id);
          const isRecommended =
            unlocked && deskSession.pathology !== 'none' && pathMeta.bestSkill === sk.id;
          const isToggledOn =
            (sk.id === 'agents_md' && state.agentsMdEnabled) ||
            (sk.id === 'mcp_tools' && state.mcpEnabled) ||
            (sk.id === 'subagents' && state.subagentsEnabled);

          return `
            <button
              type="button"
              class="px-btn skill-pill-btn ${isRecommended ? 'recommended' : ''} ${
            isToggledOn ? 'active-toggle' : ''
          }"
              data-skill="${sk.id}"
              ${!unlocked ? 'disabled' : ''}
              title="${escapeHtml(
                unlocked
                  ? zh
                    ? sk.descZh
                    : sk.descEn
                  : `Lv.${sk.unlockLv} · ${zh ? sk.descZh : sk.descEn}`
              )}"
            >
              <span class="skill-pill-label">${
                !unlocked
                  ? `🔒 <span class="mobile-hide">${escapeHtml(zh ? sk.shortZh : sk.shortEn)} · </span>Lv.${sk.unlockLv}`
                  : isToggledOn
                  ? `✓ ${escapeHtml(zh ? sk.shortZh : sk.shortEn)}`
                  : escapeHtml(zh ? sk.shortZh : sk.shortEn)
              }</span>
              ${unlocked ? `<span class="hotkey-pill">${sk.hotkey}</span>` : ''}
            </button>
          `;
        }).join('')}
      </div>

      <div class="terminal-box">
        ${deskSession.terminalLog
          .map(
            ln =>
              `<div class="term-line ${ln.tone}">${escapeHtml(
                zh ? ln.textZh : ln.textEn
              )}</div>`
          )
          .join('')}
      </div>
    </section>

    <aside class="side-panel px-box">
      <div>
        <div class="section-head" style="margin-bottom:8px;">
          <span class="section-title">${zh ? '智能体' : 'Agents'}</span>
          <span class="px-chip">${
            AGENT_MODELS.filter(m => isModelUnlocked(state, m.id)).length
          }/${AGENT_MODELS.length}</span>
        </div>
        <div class="model-roster-grid">
          ${AGENT_MODELS.map(m => {
            const unlocked = isModelUnlocked(state, m.id);
            const selected = state.activeModel === m.id;
            return `
              <button
                type="button"
                class="model-card-btn ${selected ? 'selected' : ''} ${!unlocked ? 'locked' : ''}"
                data-model="${m.id}"
                title="${escapeHtml(zh ? m.specialtyZh : m.specialtyEn)}"
              >
                <img src="./assets/${m.id}_portrait.png" alt="${escapeHtml(
              m.nameEn
            )}" class="pixel-img mini-portrait" />
                <div style="min-width:0;">
                  <div style="font-weight:800; font-size:13px; color:${
                    unlocked ? `var(--agent-${m.id})` : 'var(--ink-2)'
                  };">
                    ${escapeHtml(zh ? m.nameZh : m.nameEn)}
                  </div>
                  <div style="font-size:11px; color:var(--ink-2); font-family:var(--font-mono);">
                    ${unlocked ? `${m.speedMult}×` : `🔒 Lv.${m.unlockLv}`}
                  </div>
                </div>
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div>
        <div class="section-head" style="margin-bottom:7px;">
          <span class="section-title">${zh ? '推理档位' : 'Effort'}</span>
        </div>
        <div class="effort-bar">
          ${EFFORT_LEVELS.map(ef => {
            const unlocked = isEffortUnlocked(state, ef.id);
            const selected = state.activeEffort === ef.id;
            return `
              <button
                type="button"
                class="px-btn effort-btn ${selected ? 'selected' : ''}"
                data-effort="${ef.id}"
                ${!unlocked ? 'disabled' : ''}
                title="${escapeHtml(zh ? ef.descZh : ef.descEn)}"
              >
                ${unlocked ? escapeHtml(zh ? ef.labelZh : ef.labelEn) : `🔒 Lv.${ef.unlockLv}`}
              </button>
            `;
          }).join('')}
        </div>
      </div>

      <div>
        <div class="section-head" style="margin-bottom:8px;">
          <span class="section-title">${zh ? '课题队列' : 'Queue'} (${queuedTotal})</span>
          <button type="button" class="px-btn" style="padding:3px 8px; font-size:11.5px;" data-goto-grants="1">
            + ${zh ? '课题' : 'Grants'}
          </button>
        </div>
        <div class="pack-tray-list">
          ${Object.entries(state.packs)
            .filter(([, q]) => q > 0)
            .map(([pk, qty]) => {
              const { kind, count } = parsePackKey(pk);
              const sel = pk === state.selectedPackKey;
              return `
                <button type="button" class="pack-tray-item ${sel ? 'selected' : ''}" data-select-pack="${escapeHtml(
                pk
              )}" title="${escapeHtml(zh ? kind.subtitleZh : kind.subtitleEn)}">
                  <canvas class="pixel-canvas" data-pack-icon="${escapeHtml(
                    kind.id
                  )}" style="width:32px; height:38px; flex-shrink:0;"></canvas>
                  <div style="flex:1; min-width:0; font-weight:700; font-size:13px; color:var(--ink-0); white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">
                    ${escapeHtml(zh ? kind.nameZh : kind.nameEn)}
                  </div>
                  <div style="text-align:right; font-family:var(--font-mono);">
                    <span style="font-weight:800; color:var(--brass-hi);">×${qty}</span>
                    <span style="font-size:11px; color:var(--ink-2);"> · ${count}p</span>
                  </div>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    </aside>
  `;

  container.innerHTML = '';
  container.appendChild(wrapper);

  wrapper.querySelectorAll<HTMLCanvasElement>('[data-pack-icon]').forEach(cv => {
    const k = PACK_KINDS[cv.dataset.packIcon!] ?? PACK_KINDS.arxivSpark;
    paintPixelPackIcon(cv, k.mediumStyle, k.shelf);
  });

  wrapper.querySelector('[data-role="desk-stage"]')!.addEventListener('click', () => {
    handleDeskSkillAction('desk_tap');
  });

  wrapper.querySelectorAll<HTMLButtonElement>('[data-skill]').forEach(btn => {
    btn.addEventListener('click', () => {
      handleDeskSkillAction(btn.dataset.skill as AgentSkillId);
    });
  });

  wrapper.querySelectorAll<HTMLButtonElement>('[data-model]').forEach(btn => {
    btn.addEventListener('click', () => {
      const mid = btn.dataset.model as AgentModelId;
      if (!isModelUnlocked(state, mid)) {
        const def = getAgentModel(mid);
        showToast(`🔒 Lv.${def.unlockLv} · ${def.nameEn}`);
        return;
      }
      sfx.nav();
      state.activeModel = mid;
      deskSession = createDeskSession(mid, activePackKind());
      saveGameState(state);
      renderApp();
    });
  });

  wrapper.querySelectorAll<HTMLButtonElement>('[data-effort]').forEach(btn => {
    btn.addEventListener('click', () => {
      const ef = btn.dataset.effort as EffortLevel;
      if (!isEffortUnlocked(state, ef)) return;
      sfx.nav();
      state.activeEffort = ef;
      saveGameState(state);
      renderApp();
    });
  });

  wrapper.querySelectorAll<HTMLButtonElement>('[data-select-pack]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      state.selectedPackKey = btn.dataset.selectPack!;
      syncDeskSessionContext(deskSession, state.activeModel, activePackKind());
      saveGameState(state);
      renderApp();
    });
  });

  wrapper.querySelector('[data-goto-grants]')?.addEventListener('click', () => {
    sfx.nav();
    activeTab = 'grants';
    renderApp();
  });
}

function mountGrantsView(container: HTMLElement): void {
  const zh = isZh();
  const now = Date.now();
  refreshMarketIfNeeded(state, now);

  const sparkRemMs = Math.max(0, FREE_SPARK_COOLDOWN_MS - (now - state.market.lastSparkClaimMs));
  const nextRefreshMs = MARKET_REFRESH_MS - (now % MARKET_REFRESH_MS);
  const availMilestone = Math.floor(state.scholarLv / 10) * 10;
  const canClaimCanon = availMilestone >= 10 && availMilestone > state.canonClaimedMilestone;

  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.gap = '12px';

  wrap.innerHTML = `
    <div class="px-box" style="padding:12px 14px; display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
      <span class="section-title">⚡ ${zh ? 'arXiv 免费草稿 (+5)' : 'Free arXiv Prompts (+5)'}</span>
      <button type="button" class="px-btn primary" data-claim-spark="1" ${
        sparkRemMs > 0 || state.scholarLv < 2 ? 'disabled' : ''
      }>
        ${
          state.scholarLv < 2
            ? '🔒 Lv.2'
            : sparkRemMs > 0
            ? `⏳ ${formatClock(sparkRemMs)}`
            : zh
            ? '领取 ×5'
            : 'Claim ×5'
        }
      </button>
    </div>

    ${
      canClaimCanon
        ? `
      <div class="px-box" style="padding:12px 14px; border-color:var(--brass-hi); display:flex; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">
        <div style="display:flex; align-items:center; gap:10px;">
          <img src="./assets/emblem_nobel.png" alt="Canon" class="pixel-img" style="width:38px; height:38px;" />
          <span class="section-title" style="color:var(--brass-hi);">🏛 Lv.${availMilestone} ${
            availMilestone % 50 === 0
              ? zh
                ? '传世名篇金库'
                : 'Historic Canon Vault'
              : zh
              ? '历史名篇复刻集'
              : 'Great Works Reprint Folio'
          }</span>
        </div>
        <button type="button" class="px-btn brass" data-claim-canon="1">${
          zh ? '领取' : 'Claim'
        }</button>
      </div>
    `
        : ''
    }

    <div class="px-box" style="padding:14px;">
      <div class="section-head" style="margin-bottom:12px;">
        <span class="section-title">📋 ${zh ? '征稿课题榜' : 'Call for Papers'}</span>
        <div style="display:flex; gap:8px; align-items:center;">
          <span class="px-chip tabular-nums">🔄 ${formatClock(nextRefreshMs)}</span>
          <button type="button" class="px-btn primary" data-claim-all="1" ${
            state.scholarLv < 2 ? 'disabled' : ''
          }>${state.scholarLv < 2 ? '🔒 Lv.2' : zh ? '全领' : 'Claim All'}</button>
        </div>
      </div>

      <div class="market-grid">
        ${state.market.slots
          .map((slot, idx) => {
            const { kind, count } = parsePackKey(slot.packKey);
            const shelfBorder =
              kind.shelf === 'gold'
                ? 'tier-border-3'
                : kind.shelf === 'purple'
                ? 'tier-border-2'
                : kind.shelf === 'blue'
                ? 'tier-border-1'
                : '';
            return `
              <div class="market-slot-card px-box ${shelfBorder}" title="${escapeHtml(
              zh ? kind.subtitleZh : kind.subtitleEn
            )}">
                <canvas class="pixel-canvas" data-slot-icon="${escapeHtml(
                  kind.id
                )}" style="width:40px; height:48px; flex-shrink:0;"></canvas>
                <div style="flex:1; min-width:0;">
                  <div style="font-weight:800; font-size:13px; margin-bottom:6px;">${escapeHtml(
                    zh ? kind.nameZh : kind.nameEn
                  )}</div>
                  <button type="button" class="px-btn ${
                    slot.claimed ? '' : 'primary'
                  }" style="padding:4px 10px; font-size:12px;" data-claim-slot="${idx}" ${
              slot.claimed || state.scholarLv < 2 ? 'disabled' : ''
            }>
                    ${
                      state.scholarLv < 2
                        ? '🔒 Lv.2'
                        : slot.claimed
                        ? '✓'
                        : `${zh ? '申领' : 'Claim'} (${count}p)`
                    }
                  </button>
                </div>
              </div>
            `;
          })
          .join('')}
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(wrap);

  wrap.querySelectorAll<HTMLCanvasElement>('[data-slot-icon]').forEach(cv => {
    const k = PACK_KINDS[cv.dataset.slotIcon!] ?? PACK_KINDS.arxivSpark;
    paintPixelPackIcon(cv, k.mediumStyle, k.shelf);
  });

  wrap.querySelector('[data-claim-spark]')?.addEventListener('click', () => {
    if (state.scholarLv < 2 || Date.now() - state.market.lastSparkClaimMs < FREE_SPARK_COOLDOWN_MS) return;
    sfx.grillCrit();
    state.market.lastSparkClaimMs = Date.now();
    addPackToQueue(state, 'arxivSpark:1', 5);
    saveGameState(state);
    renderApp();
  });

  wrap.querySelector('[data-claim-canon]')?.addEventListener('click', () => {
    sfx.levelUp();
    const milestonePack = availMilestone % 50 === 0 ? 'canonVault:1' : 'famousReprint:1';
    state.canonClaimedMilestone = availMilestone;
    addPackToQueue(state, milestonePack, 1);
    state.selectedPackKey = milestonePack;
    syncDeskSessionContext(deskSession, state.activeModel, activePackKind());
    saveGameState(state);
    renderApp();
  });

  wrap.querySelectorAll<HTMLButtonElement>('[data-claim-slot]').forEach(btn => {
    btn.addEventListener('click', () => {
      if (state.scholarLv < 2) return;
      const idx = Number(btn.dataset.claimSlot);
      const slot = state.market.slots[idx];
      if (!slot || slot.claimed) return;
      sfx.nav();
      slot.claimed = true;
      state.stats.marketClaims++;
      addPackToQueue(state, slot.packKey, 1);
      state.selectedPackKey = slot.packKey;
      syncDeskSessionContext(deskSession, state.activeModel, activePackKind());
      saveGameState(state);
      renderApp();
    });
  });

  wrap.querySelector('[data-claim-all]')?.addEventListener('click', () => {
    if (state.scholarLv < 2) return;
    let count = 0;
    for (const slot of state.market.slots) {
      if (!slot.claimed) {
        slot.claimed = true;
        state.stats.marketClaims++;
        addPackToQueue(state, slot.packKey, 1);
        state.selectedPackKey = slot.packKey;
        count++;
      }
    }
    if (count > 0) {
      sfx.grillCrit();
      syncDeskSessionContext(deskSession, state.activeModel, activePackKind());
      saveGameState(state);
      renderApp();
    }
  });
}

function mountLibraryView(container: HTMLElement): void {
  const zh = isZh();

  if (inspectLibraryCard) {
    const c = inspectLibraryCard;
    const plateHost = document.createElement('div');
    container.innerHTML = '';
    container.appendChild(plateHost);
    unmountPlateCleanup = mountPaperPlate(plateHost, {
      card: c,
      liveCitations: getPaperLiveCitations(c.key, state),
      lang: state.lang,
      isGifted: state.giftedKeys.includes(c.key),
      isFavorite: isFavoriteKey(c.key),
      onToggleFavorite: () => {
        const r = toggleFavoritePaper(state, c.key);
        saveGameState(state);
        return r;
      },
      onOpenShareModal: card => {
        openSharePaperModal(card, getPaperLiveCitations(card.key, state), state.lang, () => {
          state.stats.sharesExported++;
          saveGameState(state);
        });
      },
      primaryAction: {
        label: zh ? '← 返回' : '← Back',
        hotkeyHint: 'Esc',
        onClick: () => {
          inspectLibraryCard = null;
          renderApp();
        },
      },
      secondaryAction: {
        label: zh ? '← 写作台' : '← Desk',
        hotkeyHint: 'D',
        onClick: () => {
          inspectLibraryCard = null;
          activeTab = 'desk';
          renderApp();
        },
      },
    });
    return;
  }

  const allCards = getAllCollectedPapers(state);
  const qLower = libQuery.trim().toLowerCase();
  const filtered = allCards.filter(c => {
    if (libTierFilter === 'famous' && !c.isFamous) return false;
    if (libTierFilter === 'book' && c.workKind !== 'book') return false;
    if (libTierFilter === 'patent' && c.workKind !== 'patent') return false;
    if (libTierFilter === 'paper' && c.workKind !== 'paper') return false;
    if (libTierFilter === 'fav' && !isFavoriteKey(c.key)) return false;
    if (['0', '1', '2', '3', '4'].includes(libTierFilter) && c.tier !== Number(libTierFilter)) {
      return false;
    }
    if (qLower) {
      const hay = `${c.titleEn} ${c.titleZh} ${c.authors} ${c.venue} ${c.disciplineCode} ${c.annotationEn} ${c.annotationZh}`.toLowerCase();
      if (!hay.includes(qLower)) return false;
    }
    return true;
  });

  const sorted = sortLibraryPapers(filtered, libSort, libSortAsc, key =>
    getPaperLiveCitations(key, state)
  );

  const pageSize = gridSize === 'large' ? 24 : gridSize === 'medium' ? 36 : 60;
  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  libPage = Math.max(0, Math.min(libPage, totalPages - 1));

  const shell = document.createElement('div');
  shell.style.display = 'flex';
  shell.style.flexDirection = 'column';
  shell.style.gap = '12px';

  shell.innerHTML = `
    <div class="px-box" style="padding:10px 12px; display:flex; flex-direction:column; gap:8px;">
      <div style="display:flex; justify-content:space-between; gap:8px; flex-wrap:wrap;">
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <button type="button" class="px-btn ${libraryView === 'grid' ? 'brass' : ''}" data-lib-view="grid">${
    zh ? '网格' : 'Grid'
  }</button>
          <button type="button" class="px-btn ${libraryView === 'shelves' ? 'brass' : ''}" data-lib-view="shelves">${
    zh ? '分类' : 'Shelves'
  }</button>
          <button type="button" class="px-btn ${libraryView === 'tree' ? 'brass' : ''}" data-lib-view="tree">${
    zh ? '学科树' : 'Fields'
  }</button>
          <button type="button" class="px-btn ${libraryView === 'timeline' ? 'brass' : ''}" data-lib-view="timeline">${
    zh ? '编年' : 'Timeline'
  }</button>
        </div>

        ${
          libraryView === 'grid'
            ? `<div style="display:flex; gap:5px;">
                ${(['large', 'medium', 'small'] as const)
                  .map(
                    sz =>
                      `<button type="button" class="px-btn ${
                        gridSize === sz ? 'active-toggle' : ''
                      }" style="padding:4px 8px; font-size:11.5px;" data-grid-sz="${sz}">${sz[0].toUpperCase()}</button>`
                  )
                  .join('')}
              </div>`
            : libraryView === 'shelves'
            ? `<div style="display:flex; gap:6px;">
                <button type="button" class="px-btn ${
                  shelfDim === 'grade' ? 'active-toggle' : ''
                }" data-shelf-dim="grade">${zh ? '品级' : 'Edition'}</button>
                <button type="button" class="px-btn ${
                  shelfDim === 'format' ? 'active-toggle' : ''
                }" data-shelf-dim="format">${zh ? '体裁' : 'Format'}</button>
                <button type="button" class="px-btn ${
                  shelfDim === 'model' ? 'active-toggle' : ''
                }" data-shelf-dim="model">${zh ? '智能体' : 'Agents'}</button>
              </div>`
            : ''
        }
      </div>

      <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
        <input type="search" class="px-input" data-role="lib-q" placeholder="${
          zh ? '搜索...' : 'Search...'
        }" value="${escapeHtml(libQuery)}" style="flex:1; min-width:180px;" />

        <select class="px-select" data-role="lib-tier">
          <option value="all" ${libTierFilter === 'all' ? 'selected' : ''}>${
    zh ? '全部' : 'All'
  } (${allCards.length})</option>
          <option value="famous" ${libTierFilter === 'famous' ? 'selected' : ''}>🏛 ${
    zh ? '名篇' : 'Canon'
  }</option>
          <option value="paper" ${libTierFilter === 'paper' ? 'selected' : ''}>📄 ${
    zh ? '论文' : 'Papers'
  }</option>
          <option value="book" ${libTierFilter === 'book' ? 'selected' : ''}>📖 ${
    zh ? '典籍' : 'Books'
  }</option>
          <option value="patent" ${libTierFilter === 'patent' ? 'selected' : ''}>⚙ ${
    zh ? '专利' : 'Patents'
  }</option>
          <option value="fav" ${libTierFilter === 'fav' ? 'selected' : ''}>★</option>
          <option value="4" ${libTierFilter === '4' ? 'selected' : ''}>UR</option>
          <option value="3" ${libTierFilter === '3' ? 'selected' : ''}>SSR</option>
          <option value="2" ${libTierFilter === '2' ? 'selected' : ''}>SR</option>
          <option value="1" ${libTierFilter === '1' ? 'selected' : ''}>R</option>
          <option value="0" ${libTierFilter === '0' ? 'selected' : ''}>N</option>
        </select>

        <select class="px-select" data-role="lib-sort">
          <option value="acquired" ${libSort === 'acquired' ? 'selected' : ''}>${
    zh ? '最新' : 'Recent'
  }</option>
          <option value="liveCitations" ${libSort === 'liveCitations' ? 'selected' : ''}>${
    zh ? '引用量' : 'Citations'
  }</option>
          <option value="impactRate" ${libSort === 'impactRate' ? 'selected' : ''}>${
    zh ? '增速' : 'Impact'
  }</option>
          <option value="score" ${libSort === 'score' ? 'selected' : ''}>${
    zh ? '评分' : 'Score'
  }</option>
          <option value="year" ${libSort === 'year' ? 'selected' : ''}>${
    zh ? '年份' : 'Year'
  }</option>
          <option value="novelty" ${libSort === 'novelty' ? 'selected' : ''}>NOV</option>
          <option value="rigor" ${libSort === 'rigor' ? 'selected' : ''}>RIG</option>
          <option value="empirical" ${libSort === 'empirical' ? 'selected' : ''}>EMP</option>
          <option value="clarity" ${libSort === 'clarity' ? 'selected' : ''}>CLA</option>
          <option value="citation" ${libSort === 'citation' ? 'selected' : ''}>CIT</option>
          <option value="meme" ${libSort === 'meme' ? 'selected' : ''}>MEM</option>
        </select>

        <button type="button" class="px-btn" data-role="lib-dir">${
          libSortAsc ? '↑' : '↓'
        }</button>
      </div>
    </div>

    <div data-role="lib-body"></div>

    ${
      libraryView === 'grid' && totalPages > 1
        ? `
      <div style="display:flex; justify-content:center; align-items:center; gap:10px;">
        <button type="button" class="px-btn" data-page="-1" ${libPage <= 0 ? 'disabled' : ''}>←</button>
        <span class="px-chip tabular-nums">${libPage + 1} / ${totalPages}</span>
        <button type="button" class="px-btn" data-page="1" ${
          libPage + 1 >= totalPages ? 'disabled' : ''
        }>→</button>
      </div>
    `
        : ''
    }
  `;

  container.innerHTML = '';
  container.appendChild(shell);

  const bodyEl = shell.querySelector<HTMLElement>('[data-role="lib-body"]')!;
  if (allCards.length === 0) {
    bodyEl.innerHTML = `<div class="px-box" style="padding:24px; text-align:center; color:var(--ink-2);">${
      zh ? '暂无馆藏' : 'No papers published yet'
    }</div>`;
  } else if (libraryView === 'grid') {
    const pageSlice = sorted.slice(libPage * pageSize, (libPage + 1) * pageSize);
    renderGridCardsInto(
      bodyEl,
      pageSlice,
      gridSize,
      state.lang,
      k => getPaperLiveCitations(k, state),
      k => isFavoriteKey(k),
      c => {
        sfx.nav();
        inspectLibraryCard = c;
        renderApp();
      }
    );
  } else if (libraryView === 'shelves') {
    mountShelvesView(
      bodyEl,
      sorted,
      shelfDim,
      state.lang,
      k => getPaperLiveCitations(k, state),
      c => {
        sfx.nav();
        inspectLibraryCard = c;
        renderApp();
      }
    );
  } else if (libraryView === 'tree') {
    mountKnowledgeTreeView(
      bodyEl,
      sorted,
      state.lang,
      k => getPaperLiveCitations(k, state),
      c => {
        sfx.nav();
        inspectLibraryCard = c;
        renderApp();
      }
    );
  } else {
    mountTimelineView(
      bodyEl,
      sorted,
      state.lang,
      k => getPaperLiveCitations(k, state),
      c => {
        sfx.nav();
        inspectLibraryCard = c;
        renderApp();
      }
    );
  }

  shell.querySelectorAll<HTMLButtonElement>('[data-lib-view]').forEach(b => {
    b.addEventListener('click', () => {
      sfx.nav();
      libraryView = b.dataset.libView as LibraryViewMode;
      renderApp();
    });
  });
  shell.querySelectorAll<HTMLButtonElement>('[data-grid-sz]').forEach(b => {
    b.addEventListener('click', () => {
      sfx.nav();
      gridSize = b.dataset.gridSz as 'large' | 'medium' | 'small';
      libPage = 0;
      renderApp();
    });
  });
  shell.querySelectorAll<HTMLButtonElement>('[data-shelf-dim]').forEach(b => {
    b.addEventListener('click', () => {
      sfx.nav();
      shelfDim = b.dataset.shelfDim as ShelfDimension;
      renderApp();
    });
  });
  const qInput = shell.querySelector<HTMLInputElement>('[data-role="lib-q"]')!;
  qInput.addEventListener('change', () => {
    libQuery = qInput.value;
    libPage = 0;
    renderApp();
  });
  qInput.addEventListener('keydown', ev => {
    if (ev.key === 'Enter') {
      libQuery = qInput.value;
      libPage = 0;
      renderApp();
    }
  });
  shell.querySelector<HTMLSelectElement>('[data-role="lib-tier"]')!.addEventListener('change', ev => {
    libTierFilter = (ev.target as HTMLSelectElement).value;
    libPage = 0;
    renderApp();
  });
  shell.querySelector<HTMLSelectElement>('[data-role="lib-sort"]')!.addEventListener('change', ev => {
    libSort = (ev.target as HTMLSelectElement).value as LibrarySortKey;
    libPage = 0;
    renderApp();
  });
  shell.querySelector('[data-role="lib-dir"]')!.addEventListener('click', () => {
    sfx.nav();
    libSortAsc = !libSortAsc;
    renderApp();
  });
  shell.querySelectorAll<HTMLButtonElement>('[data-page]').forEach(b => {
    b.addEventListener('click', () => {
      sfx.nav();
      libPage += Number(b.dataset.page);
      renderApp();
    });
  });
}

function mountAwardsView(container: HTMLElement): void {
  const zh = isZh();
  if (evaluateAndAwardTrophies(state).length > 0) {
    saveGameState(state);
  }
  const ctx = buildTrophyContext(state);

  let earnedMedals = 0;
  let totalMedals = 0;
  for (const tr of TROPHY_TRACKS) {
    earnedMedals += state.claimedTrophies[tr.id] ?? 0;
    totalMedals += tr.tiers.length;
  }

  const visibleTracks =
    awardsFilter === 'unlocks'
      ? []
      : TROPHY_TRACKS.filter(tr => (awardsFilter === 'all' ? true : tr.category === awardsFilter));
  const tierHexVar = ['var(--tier-0)', 'var(--tier-1)', 'var(--tier-2)', 'var(--tier-3)', 'var(--tier-4)'];

  const wrap = document.createElement('div');
  wrap.style.display = 'flex';
  wrap.style.flexDirection = 'column';
  wrap.style.gap = '10px';

  const cardsHtml =
    awardsFilter === 'unlocks'
      ? UNLOCK_ROADMAP.map(u => {
          const unlocked = state.scholarLv >= u.lv;
          return `
            <div class="px-box" style="padding:8px 10px; background:var(--bg-2); border-color:${
              unlocked ? 'var(--ok)' : 'var(--line)'
            }; opacity:${unlocked ? '1' : '0.62'};">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px;">
                <strong style="font-size:13px; color:${unlocked ? 'var(--brass-hi)' : 'var(--ink-0)'}">${escapeHtml(
                  zh ? u.labelZh : u.labelEn
                )}</strong>
                <span class="px-chip tabular-nums" style="font-size:11px; padding:1px 6px;">${
                  unlocked ? '✓' : '🔒'
                } Lv.${u.lv}</span>
              </div>
              <div style="font-size:11.5px; color:var(--ink-2); margin-top:3px;">${escapeHtml(
                zh ? u.detailZh : u.detailEn
              )}</div>
            </div>
          `;
        }).join('')
      : visibleTracks
          .map(tr => {
            const curVal = tr.measure(ctx);
            const tierDone = state.claimedTrophies[tr.id] ?? 0;
            const isMastered = tierDone >= tr.tiers.length;
            const nextTier = tr.tiers[Math.min(tr.tiers.length - 1, tierDone)];
            const activeGrade = isMastered
              ? tr.tiers[tr.tiers.length - 1].grade
              : nextTier.grade;
            const accent = tierHexVar[activeGrade] ?? 'var(--brass)';
            const pct = isMastered
              ? 100
              : Math.min(100, Math.round((curVal / Math.max(1, nextTier.goal)) * 100));

            const dotsHtml = tr.tiers
              .map((ti, idx) => {
                const earned = idx < tierDone;
                const cHex = tierHexVar[ti.grade];
                const gName = zh ? CUP_GRADE_NAMES_ZH[ti.grade] : CUP_GRADE_NAMES_EN[ti.grade];
                return `<span class="award-tier-dot" style="${
                  earned ? `background:${cHex}; border-color:${cHex};` : ''
                }" title="${escapeHtml(gName)} · ${ti.goal.toLocaleString()}"></span>`;
              })
              .join('');

            return `
            <div class="px-box" style="padding:9px 11px; background:var(--bg-2); border-color:${
              tierDone > 0 ? accent : 'var(--line)'
            };">
              <div style="display:flex; justify-content:space-between; align-items:center; gap:8px; margin-bottom:4px;">
                <div style="display:flex; align-items:center; gap:6px; min-width:0;">
                  <span style="font-size:15px; line-height:1;">${tr.icon}</span>
                  <strong style="font-size:13px; white-space:nowrap; overflow:hidden; text-overflow:ellipsis;">${escapeHtml(
                    zh ? tr.nameZh : tr.nameEn
                  )}</strong>
                </div>
                <div style="display:flex; align-items:center; gap:6px; flex-shrink:0;">
                  <span class="award-tier-dots">${dotsHtml}</span>
                  <span class="tabular-nums" style="font-family:var(--font-mono); font-size:11px; color:${
                    isMastered ? accent : 'var(--ink-2)'
                  };">${
                    isMastered
                      ? `★ ${formatCitationsCompact(curVal, state.lang)}`
                      : `${formatCitationsCompact(curVal, state.lang)}/${formatCitationsCompact(
                          nextTier.goal,
                          state.lang
                        )}`
                  }</span>
                </div>
              </div>

              <div style="font-size:11.5px; color:var(--ink-2); margin-bottom:6px;">
                ${escapeHtml(zh ? tr.descZh : tr.descEn)}
              </div>

              <div class="meter-track" style="height:5px;">
                <div class="meter-fill-draft" style="width:${pct}%; background:${accent};"></div>
              </div>
            </div>
          `;
          })
          .join('');

  wrap.innerHTML = `
    <div data-role="scholar-stats-host"></div>

    <div class="px-box" style="padding:12px;">
      <div class="section-head" style="margin-bottom:10px; flex-wrap:wrap; gap:8px;">
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="section-title">🏆 ${zh ? '荣誉' : 'Awards'}</span>
          <span class="px-chip tabular-nums" style="color:var(--brass-hi);">${earnedMedals}/${totalMedals}</span>
        </div>
        <div style="display:flex; gap:5px; flex-wrap:wrap;">
          <button type="button" class="px-btn ${awardsFilter === 'all' ? 'brass' : ''}" style="padding:3px 9px; font-size:12px;" data-awards-filter="all">${
            zh ? '全部' : 'All'
          }</button>
          <button type="button" class="px-btn ${awardsFilter === 'prize' ? 'brass' : ''}" style="padding:3px 9px; font-size:12px;" data-awards-filter="prize">${
            zh ? '大奖' : 'Prizes'
          }</button>
          <button type="button" class="px-btn ${awardsFilter === 'career' ? 'brass' : ''}" style="padding:3px 9px; font-size:12px;" data-awards-filter="career">${
            zh ? '生涯' : 'Career'
          }</button>
          <button type="button" class="px-btn ${awardsFilter === 'unlocks' ? 'brass' : ''}" style="padding:3px 9px; font-size:12px;" data-awards-filter="unlocks">${
            zh ? '解锁' : 'Unlocks'
          }</button>
        </div>
      </div>

      <div class="market-grid">
        ${cardsHtml}
      </div>
    </div>
  `;

  container.innerHTML = '';
  container.appendChild(wrap);

  const statsHost = wrap.querySelector<HTMLElement>('[data-role="scholar-stats-host"]')!;
  mountScholarStatsInto(statsHost, state);

  wrap.querySelectorAll<HTMLButtonElement>('[data-awards-filter]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      awardsFilter = btn.dataset.awardsFilter as 'all' | 'prize' | 'career' | 'unlocks';
      renderApp();
    });
  });
}

function mountSealView(container: HTMLElement): void {
  const zh = isZh();
  const giftStatus = canClaimDailyGift(state);

  const wrap = document.createElement('div');
  wrap.className = 'px-box';
  wrap.style.padding = '16px';
  wrap.innerHTML = `
    <div class="section-head" style="margin-bottom:12px;">
      <span class="section-title">🔖 DOI (${giftStatus.remaining}/3)</span>
    </div>

    <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:12px;">
      <input type="text" class="px-input" data-role="doi-in" placeholder="XXXXX-XXXXX-XXXXX-XXXXX-XXXXX" style="flex:1; min-width:240px; font-family:var(--font-mono);" />
      <button type="button" class="px-btn primary" data-role="doi-claim-btn">${
        zh ? '兑换' : 'Claim'
      }</button>
    </div>

    <label class="px-box" style="display:block; padding:20px; text-align:center; background:var(--bg-2); border-style:dashed; cursor:pointer;">
      <input type="file" accept="image/png,image/jpeg,image/webp" data-role="doi-file" style="display:none;" />
      <strong>📷 ${zh ? '上传论文 PNG 扫码' : 'Upload Paper PNG'}</strong>
    </label>

    <div data-role="seal-result" style="margin-top:10px;"></div>
  `;

  container.innerHTML = '';
  container.appendChild(wrap);

  const inp = wrap.querySelector<HTMLInputElement>('[data-role="doi-in"]')!;
  const resBox = wrap.querySelector<HTMLElement>('[data-role="seal-result"]')!;

  const processCode = (rawCode: string) => {
    const decoded = decodeDoiSeal(rawCode);
    if (!decoded) {
      sfx.typeTap();
      resBox.innerHTML = `<div style="color:var(--danger); font-weight:700;">${
        zh ? '❌ 无效 DOI 码' : '❌ Invalid DOI code'
      }</div>`;
      return;
    }
    const card = generatePaperCard(decoded.paperId, decoded.grade, {
      authoredByModel: state.activeModel,
      authoredEffort: state.activeEffort,
    });
    const claim = claimGiftedPaper(state, card);
    if (claim.status === 'duplicate') {
      showToast(zh ? '已在论文库中' : 'Already owned');
    } else if (claim.status === 'limit') {
      showToast(zh ? '今日额度已满 (3/3)' : 'Daily limit reached (3/3)');
    } else {
      sfx.levelUp();
      checkTrophiesAndNotify();
      saveGameState(state);
      showToast(`🎁 ${zh ? card.titleZh : card.titleEn}`);
      inspectLibraryCard = card;
      activeTab = 'library';
      renderApp();
    }
  };

  wrap.querySelector('[data-role="doi-claim-btn"]')!.addEventListener('click', () => {
    processCode(inp.value);
  });

  const fileIn = wrap.querySelector<HTMLInputElement>('[data-role="doi-file"]')!;
  fileIn.addEventListener('change', () => {
    const file = fileIn.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      const found = readDoiSealFromImage(img);
      URL.revokeObjectURL(url);
      if (!found) {
        resBox.innerHTML = `<div style="color:var(--danger); font-weight:700;">${
          zh ? '❌ 未识别到印章' : '❌ No DOI seal found'
        }</div>`;
        return;
      }
      inp.value = found;
      processCode(found);
    };
    img.src = url;
  });
}

// ================= MASTER RENDER & HOTKEYS =================

function renderApp(): void {
  if (unmountPlateCleanup) {
    unmountPlateCleanup();
    unmountPlateCleanup = null;
  }
  if (document.documentElement.scrollLeft !== 0) document.documentElement.scrollLeft = 0;
  if (document.body.scrollLeft !== 0) document.body.scrollLeft = 0;

  appRoot.innerHTML = `
    <div class="app-shell">
      ${renderHeaderHtml()}
      ${renderTabsHtml()}
      <main data-role="tab-host"></main>
      <footer class="app-footer">
        <span>© 2026</span>
        <span>·</span>
        <a href="https://github.com/zhangth-c/ten-billion-papers" target="_blank" rel="noopener noreferrer">GitHub</a>
        <span>·</span>
        <a href="https://github.com/zhangth-c/ten-billion-papers/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT</a>
      </footer>
    </div>
  `;

  appRoot.querySelector('[data-action="toggle-lang"]')?.addEventListener('click', () => {
    sfx.nav();
    state.lang = state.lang === 'en' ? 'zh' : 'en';
    syncDocumentMeta();
    saveGameState(state);
    renderApp();
  });

  appRoot.querySelector('[data-action="toggle-theme"]')?.addEventListener('click', () => {
    sfx.nav();
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = state.theme;
    saveGameState(state);
    renderApp();
  });

  appRoot.querySelector('[data-action="toggle-mute"]')?.addEventListener('click', () => {
    state.muted = !state.muted;
    sfx.muted = state.muted;
    if (!state.muted) sfx.nav();
    saveGameState(state);
    renderApp();
  });

  appRoot.querySelector('[data-action="open-backup"]')?.addEventListener('click', () => {
    sfx.nav();
    openSaveBackupModal();
  });

  appRoot.querySelector('[data-action="open-clusters"]')?.addEventListener('click', () => {
    const r = crackComputeCluster(state);
    if (r) {
      sfx.grillCrit();
      state.selectedPackKey = r.packKey;
      syncDeskSessionContext(deskSession, state.activeModel, activePackKind());
      checkTrophiesAndNotify();
      saveGameState(state);
      showToast(`+${isZh() ? r.kind.nameZh : r.kind.nameEn}`);
      renderApp();
    }
  });

  appRoot.querySelector('[data-action="open-all-clusters"]')?.addEventListener('click', () => {
    let n = 0;
    while (state.computeClusters > 0) {
      const r = crackComputeCluster(state);
      if (!r) break;
      state.selectedPackKey = r.packKey;
      n++;
    }
    if (n > 0) {
      sfx.levelUp();
      syncDeskSessionContext(deskSession, state.activeModel, activePackKind());
      checkTrophiesAndNotify();
      saveGameState(state);
      showToast(`⚡ ×${n}`);
      renderApp();
    }
  });

  appRoot.querySelectorAll<HTMLButtonElement>('[data-tab]').forEach(btn => {
    btn.addEventListener('click', () => {
      sfx.nav();
      activeTab = btn.dataset.tab as ActiveTab;
      revealSession = null;
      inspectLibraryCard = null;
      renderApp();
    });
  });

  const host = appRoot.querySelector<HTMLElement>('[data-role="tab-host"]')!;
  switch (activeTab) {
    case 'desk':
      mountDeskView(host);
      break;
    case 'grants':
      mountGrantsView(host);
      break;
    case 'library':
      mountLibraryView(host);
      break;
    case 'awards':
      mountAwardsView(host);
      break;
    case 'seal':
      mountSealView(host);
      break;
  }
}

window.addEventListener('keydown', ev => {
  if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
  const tag = (ev.target as HTMLElement | null)?.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
  if (document.querySelector('.modal-backdrop') || document.querySelector('.rare-overlay-backdrop')) {
    return;
  }

  // 1. Published Paper Reveal Page: Space/Enter/-> advances (or returns to Desk on last), Esc/Backspace/D jumps straight to Desk
  if (activeTab === 'desk' && revealSession) {
    if (ev.repeat) return;
    if (ev.code === 'Escape' || ev.code === 'Backspace' || ev.code === 'KeyD') {
      ev.preventDefault();
      sfx.nav();
      revealSession = null;
      renderApp();
      return;
    }
    if (ev.code === 'Space' || ev.code === 'Enter' || ev.code === 'ArrowRight') {
      ev.preventDefault();
      sfx.nav();
      if (revealSession.index + 1 < revealSession.cards.length) {
        revealSession.index++;
      } else {
        revealSession = null;
      }
      renderApp();
      return;
    }
    if (ev.code === 'ArrowLeft' && revealSession.index > 0) {
      ev.preventDefault();
      sfx.nav();
      revealSession.index--;
      renderApp();
      return;
    }
    if (ev.code === 'KeyF') {
      ev.preventDefault();
      sfx.nav();
      const curCard = revealSession.cards[revealSession.index] ?? revealSession.cards[0];
      if (curCard) {
        toggleFavoritePaper(state, curCard.key);
        saveGameState(state);
        renderApp();
      }
      return;
    }
    return;
  }

  // 2. Library / DOI-Imported Paper Page: D or Space jumps straight to Desk, Esc/Backspace returns to Library
  if (activeTab === 'library' && inspectLibraryCard) {
    if (ev.repeat) return;
    if (ev.code === 'KeyD' || ev.code === 'Space') {
      ev.preventDefault();
      sfx.nav();
      inspectLibraryCard = null;
      activeTab = 'desk';
      renderApp();
      return;
    }
    if (ev.code === 'Escape' || ev.code === 'Backspace') {
      ev.preventDefault();
      sfx.nav();
      inspectLibraryCard = null;
      renderApp();
      return;
    }
    if (ev.code === 'KeyF') {
      ev.preventDefault();
      sfx.nav();
      toggleFavoritePaper(state, inspectLibraryCard.key);
      saveGameState(state);
      renderApp();
      return;
    }
    return;
  }

  // 3. Non-Desk Tabs: D or Esc jumps back to Desk; on Grants, Space/C claims available grants
  if (activeTab !== 'desk') {
    if (ev.repeat) return;
    if (ev.code === 'KeyD' || ev.code === 'Escape') {
      ev.preventDefault();
      sfx.nav();
      activeTab = 'desk';
      renderApp();
      return;
    }
    if (activeTab === 'grants' && (ev.code === 'Space' || ev.code === 'KeyC')) {
      ev.preventDefault();
      const claimSpark = document.querySelector<HTMLButtonElement>('[data-claim-spark]:not(:disabled)');
      const claimCanon = document.querySelector<HTMLButtonElement>('[data-claim-canon]:not(:disabled)');
      const claimAll = document.querySelector<HTMLButtonElement>('[data-claim-all]:not(:disabled)');
      if (claimCanon) claimCanon.click();
      else if (claimSpark) claimSpark.click();
      else if (claimAll) claimAll.click();
      return;
    }
    return;
  }

  // 4. Desk Page: Empty Queue shortcuts
  if (totalQueuedPacks(state) <= 0) {
    if (ev.repeat) return;
    if (ev.code === 'Space' || ev.code === 'Enter') {
      ev.preventDefault();
      sfx.typeTap();
      addPackToQueue(state, 'arxivSpark:1', 3);
      saveGameState(state);
      renderApp();
      return;
    }
    if (ev.code === 'KeyG') {
      ev.preventDefault();
      sfx.nav();
      activeTab = 'grants';
      renderApp();
    }
    return;
  }

  // 5. Active Desk Gameplay
  if (ev.code === 'Space') {
    ev.preventDefault();
    handleDeskSkillAction('desk_tap');
    return;
  }
  const idx = Number(ev.key) - 1;
  if (idx >= 0 && idx < AGENT_SKILLS.length) {
    ev.preventDefault();
    handleDeskSkillAction(AGENT_SKILLS[idx].id);
    return;
  }
  if (ev.repeat) return;

  if (ev.code === 'KeyC' && state.computeClusters > 0) {
    ev.preventDefault();
    appRoot.querySelector<HTMLButtonElement>('[data-action="open-all-clusters"], [data-action="open-clusters"]')?.click();
    return;
  }
  if (ev.code === 'KeyG') {
    ev.preventDefault();
    sfx.nav();
    activeTab = 'grants';
    renderApp();
    return;
  }
  if (ev.code === 'KeyM') {
    ev.preventDefault();
    const unlockedModels = AGENT_MODELS.filter(m => isModelUnlocked(state, m.id));
    if (unlockedModels.length > 1) {
      const curIdx = unlockedModels.findIndex(m => m.id === state.activeModel);
      const next = unlockedModels[(curIdx + 1) % unlockedModels.length];
      sfx.nav();
      state.activeModel = next.id;
      deskSession = createDeskSession(next.id, activePackKind());
      saveGameState(state);
      renderApp();
    }
    return;
  }
  if (ev.code === 'KeyE') {
    ev.preventDefault();
    const unlockedEfforts = EFFORT_LEVELS.filter(e => isEffortUnlocked(state, e.id));
    if (unlockedEfforts.length > 1) {
      const curIdx = unlockedEfforts.findIndex(e => e.id === state.activeEffort);
      const next = unlockedEfforts[(curIdx + 1) % unlockedEfforts.length];
      sfx.nav();
      state.activeEffort = next.id;
      saveGameState(state);
      renderApp();
    }
    return;
  }
  if (ev.code === 'BracketLeft' || ev.code === 'BracketRight') {
    const packKeys = Object.entries(state.packs)
      .filter(([, q]) => q > 0)
      .map(([pk]) => pk);
    if (packKeys.length > 1) {
      ev.preventDefault();
      const curIdx = Math.max(0, packKeys.indexOf(state.selectedPackKey));
      const delta = ev.code === 'BracketRight' ? 1 : -1;
      const nextKey = packKeys[(curIdx + delta + packKeys.length) % packKeys.length];
      sfx.nav();
      state.selectedPackKey = nextKey;
      syncDeskSessionContext(deskSession, state.activeModel, activePackKind());
      saveGameState(state);
      renderApp();
    }
  }
});

window.setInterval(() => {
  if (activeTab === 'grants' && !document.querySelector('.modal-backdrop')) {
    renderApp();
  }
}, 1000);

renderApp();

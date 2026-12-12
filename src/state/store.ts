import { AGENT_MODELS, AGENT_SKILLS, EFFORT_LEVELS } from '../data/models.ts';
import type {
  AgentModelId,
  EffortLevel,
  Lang,
  PaperCard,
} from '../data/types.ts';
import { cryptoUniform, weightedPick } from '../engine/bigintRNG.ts';
import {
  PACK_KINDS,
  parsePackKey,
  type PackKindDef,
  type ShelfTier,
} from '../engine/packs.ts';
import { loadPaperByKey } from '../engine/paperGenerator.ts';
import {
  computeLevelFromCitations,
  computeScholarHIndex,
  paperCitationsAtTick,
} from './citations.ts';

export const SAVE_STORAGE_KEY = 'ten_billion_papers_save_v2';
export const MARKET_REFRESH_MS = 5 * 60 * 1000; // 5 minutes (1:1 with Strata)
export const FREE_SPARK_COOLDOWN_MS = 2 * 60 * 1000; // 2 minutes (1:1 with Strata)
export const DAILY_GIFT_LIMIT = 3;

export interface MarketSlot {
  packKey: string;
  claimed: boolean;
}

export interface PlayerStats {
  packsPublished: number;
  papersPublished: number;
  deskClicks: number;
  grillCrits: number;
  compactsUsed: number;
  worktreeBlitzes: number;
  ralphLoopsRun: number;
  goldPacksOpened: number;
  computeClustersCracked: number;
  famousPapersFound: number;
  hotStreak: number;
  hotMax: number;
  marketClaims: number;
  sharesExported: number;
  giftsClaimed: number;
  dailyGiftDate: string;
  dailyGiftCount: number;
}

export interface GameState {
  version: 2;
  lang: Lang;
  theme: 'dark' | 'light';
  muted: boolean;

  activeModel: AgentModelId;
  activeEffort: EffortLevel;
  agentsMdEnabled: boolean;
  mcpEnabled: boolean;
  subagentsEnabled: boolean;

  globalTick: number;
  totalCitations: number;
  totalImpactRate: number;
  scholarLv: number;
  computeClusters: number;
  canonClaimedMilestone: number;

  packs: Record<string, number>;
  selectedPackKey: string;
  collected: string[];
  publishedTickByKey: Record<string, number>;
  authorMetaByKey: Record<string, { model: AgentModelId; effort: EffortLevel }>;
  eponyms: Record<string, string>;
  favorites: string[];
  giftedKeys: string[];

  claimedTrophies: Record<string, number>;
  stats: PlayerStats;
  market: {
    slotEpoch: number;
    slots: MarketSlot[];
    lastSparkClaimMs: number;
  };
}

// Exact 1:1 shelf weight parity with STRATA: 1 in 5 Billion (72% normal, 20% blue, 7% purple, 1% gold)
const SHELF_WEIGHTS: [number, ShelfTier][] = [
  [72, 'normal'],
  [20, 'blue'],
  [7, 'purple'],
  [1, 'gold'],
];

const PACKS_BY_SHELF: Record<ShelfTier, PackKindDef[]> = {
  normal: [],
  blue: [],
  purple: [],
  gold: [],
};

for (const pk of Object.values(PACK_KINDS)) {
  PACKS_BY_SHELF[pk.shelf].push(pk);
}

export function todayStamp(now = new Date()): string {
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export const MARKET_SLOT_COUNT = 8;

export function rollMarketSlots(): MarketSlot[] {
  const slots: MarketSlot[] = [];
  const usedIds = new Set<string>();
  for (let i = 0; i < MARKET_SLOT_COUNT; i++) {
    const shelf = weightedPick(SHELF_WEIGHTS, cryptoUniform);
    const pool = PACKS_BY_SHELF[shelf].filter(k => k.id !== 'arxivSpark' && !usedIds.has(k.id));
    const chosen =
      pool.length > 0
        ? pool[Math.floor(cryptoUniform() * pool.length)]
        : PACKS_BY_SHELF[shelf][Math.floor(cryptoUniform() * PACKS_BY_SHELF[shelf].length)];
    usedIds.add(chosen.id);
    slots.push({
      packKey: `${chosen.id}:${chosen.defaultCards}`,
      claimed: false,
    });
  }
  return slots;
}

export function createInitialState(): GameState {
  const epoch = Math.floor(Date.now() / MARKET_REFRESH_MS);
  // 1:1 starter inventory parity with Strata (8x base:1, 3x normal:3, 1x blue:2 — zero free purple/gold!)
  return {
    version: 2,
    lang: 'en',
    theme: 'dark',
    muted: false,
    activeModel: 'gpt-astra',
    activeEffort: 'medium',
    agentsMdEnabled: false,
    mcpEnabled: false,
    subagentsEnabled: false,
    globalTick: 0,
    totalCitations: 0,
    totalImpactRate: 0,
    scholarLv: 1,
    computeClusters: 0,
    canonClaimedMilestone: 0,
    packs: {
      'arxivSpark:1': 8,
      'civicSociety:3': 1,
      'sanitaryCohort:3': 1,
      'darwinGalapagos:3': 1,
      'visionDiffusion:2': 1,
    },
    selectedPackKey: 'arxivSpark:1',
    collected: [],
    publishedTickByKey: {},
    authorMetaByKey: {},
    eponyms: {},
    favorites: [],
    giftedKeys: [],
    claimedTrophies: {},
    stats: {
      packsPublished: 0,
      papersPublished: 0,
      deskClicks: 0,
      grillCrits: 0,
      compactsUsed: 0,
      worktreeBlitzes: 0,
      ralphLoopsRun: 0,
      goldPacksOpened: 0,
      computeClustersCracked: 0,
      famousPapersFound: 0,
      hotStreak: 0,
      hotMax: 0,
      marketClaims: 0,
      sharesExported: 0,
      giftsClaimed: 0,
      dailyGiftDate: todayStamp(),
      dailyGiftCount: 0,
    },
    market: {
      slotEpoch: epoch,
      slots: rollMarketSlots(),
      lastSparkClaimMs: 0,
    },
  };
}

const cardCache = new Map<string, PaperCard>();
let ownedKeySet = new Set<string>();
let favoriteKeySet = new Set<string>();

export function rebuildRuntimeSets(state: GameState): void {
  ownedKeySet = new Set(state.collected);
  favoriteKeySet = new Set(state.favorites);

  let rateSum = 0;
  let citSum = 0;
  for (const key of state.collected) {
    const c = getCachedPaper(key, state);
    if (!c) continue;
    rateSum += c.impactRate;
    const pubTick = state.publishedTickByKey[key] ?? state.globalTick;
    citSum += c.impactRate * Math.max(0, state.globalTick - pubTick);
  }
  state.totalImpactRate = Number(rateSum.toFixed(3));
  state.totalCitations = Math.max(state.totalCitations, citSum);

  const lvInfo = computeLevelFromCitations(state.totalCitations);
  if (lvInfo.lv > state.scholarLv) {
    const gained = lvInfo.lv - state.scholarLv;
    state.scholarLv = lvInfo.lv;
    state.computeClusters += gained;
  }
}

export function getOwnedSet(): Set<string> {
  return ownedKeySet;
}

export function isFavoriteKey(key: string): boolean {
  return favoriteKeySet.has(key);
}

export function getCachedPaper(key: string, state: GameState): PaperCard | null {
  const epo = state.eponyms[key];
  const meta = state.authorMetaByKey[key];
  const cached = cardCache.get(key);
  if (
    cached &&
    (!epo || cached.authors.includes(epo)) &&
    cached.authoredByModel === meta?.model &&
    cached.authoredEffort === meta?.effort
  ) {
    return cached;
  }
  const loaded = loadPaperByKey(key, state.eponyms, state.authorMetaByKey);
  if (loaded) cardCache.set(key, loaded);
  return loaded;
}

export function getAllCollectedPapers(state: GameState): PaperCard[] {
  const out: PaperCard[] = [];
  for (const key of state.collected) {
    const c = getCachedPaper(key, state);
    if (c) out.push(c);
  }
  return out;
}

export function getPaperLiveCitations(key: string, state: GameState): number {
  const c = getCachedPaper(key, state);
  if (!c) return 0;
  const pubTick = state.publishedTickByKey[key] ?? state.globalTick;
  return paperCitationsAtTick(c.impactRate, pubTick, state.globalTick);
}

export function getLiveScholarHIndex(state: GameState): number {
  const counts: number[] = [];
  for (const key of state.collected) {
    counts.push(getPaperLiveCitations(key, state));
  }
  return computeScholarHIndex(counts);
}

export function advanceAcademicTime(
  state: GameState,
  deltaTicks: number
): { citationsGained: number; levelsGained: number; newLv: number } {
  const dt = Math.max(0, deltaTicks);
  if (dt === 0) {
    return { citationsGained: 0, levelsGained: 0, newLv: state.scholarLv };
  }
  state.globalTick += dt;
  const gainedCit = state.totalImpactRate * dt;
  state.totalCitations += gainedCit;

  const lvInfo = computeLevelFromCitations(state.totalCitations);
  let levelsGained = 0;
  if (lvInfo.lv > state.scholarLv) {
    levelsGained = lvInfo.lv - state.scholarLv;
    state.scholarLv = lvInfo.lv;
    state.computeClusters += levelsGained;
  }
  return {
    citationsGained: gainedCit,
    levelsGained,
    newLv: state.scholarLv,
  };
}

export function isModelUnlocked(state: GameState, modelId: AgentModelId): boolean {
  const def = AGENT_MODELS.find(m => m.id === modelId);
  return Boolean(def && state.scholarLv >= def.unlockLv);
}

export function isEffortUnlocked(state: GameState, effort: EffortLevel): boolean {
  const def = EFFORT_LEVELS.find(e => e.id === effort);
  return Boolean(def && state.scholarLv >= def.unlockLv);
}

export function isSkillUnlocked(state: GameState, skillId: string): boolean {
  const def = AGENT_SKILLS.find(s => s.id === skillId);
  return Boolean(def && state.scholarLv >= def.unlockLv);
}

export function ensureValidSelectedPack(state: GameState): void {
  if ((state.packs[state.selectedPackKey] ?? 0) > 0) return;
  const firstAvail = Object.entries(state.packs).find(([, q]) => q > 0);
  if (firstAvail) {
    state.selectedPackKey = firstAvail[0];
  } else {
    state.selectedPackKey = 'arxivSpark:1';
  }
}

export function totalQueuedPacks(state: GameState): number {
  return Object.values(state.packs).reduce((s, q) => s + Math.max(0, q), 0);
}

export function addPackToQueue(state: GameState, packKey: string, qty = 1): void {
  if (qty <= 0) return;
  state.packs[packKey] = (state.packs[packKey] ?? 0) + qty;
  if ((state.packs[state.selectedPackKey] ?? 0) <= 0) {
    state.selectedPackKey = packKey;
  }
}

export function consumePackFromQueue(state: GameState, packKey: string, qty = 1): boolean {
  const cur = state.packs[packKey] ?? 0;
  if (cur < qty) return false;
  state.packs[packKey] = cur - qty;
  if (state.packs[packKey] <= 0) delete state.packs[packKey];
  ensureValidSelectedPack(state);
  return true;
}

export function registerPublishedPapers(
  state: GameState,
  cards: PaperCard[],
  packKind: PackKindDef,
  packQty: number,
  ticksPerPack: number,
  eponymAuthor?: string
): { newKeys: Set<string>; citationsGained: number; levelsGained: number } {
  const timeRes = advanceAcademicTime(state, packQty * ticksPerPack);

  const newKeys = new Set<string>();
  for (const c of cards) {
    if (!ownedKeySet.has(c.key)) {
      ownedKeySet.add(c.key);
      state.collected.push(c.key);
      state.publishedTickByKey[c.key] = state.globalTick;
      state.authorMetaByKey[c.key] = {
        model: c.authoredByModel ?? state.activeModel,
        effort: c.authoredEffort ?? state.activeEffort,
      };
      if (eponymAuthor) {
        state.eponyms[c.key] = eponymAuthor;
      }
      cardCache.set(c.key, c);
      state.totalImpactRate = Number((state.totalImpactRate + c.impactRate).toFixed(3));
      newKeys.add(c.key);
      if (c.isFamous) state.stats.famousPapersFound++;
    }
    if (c.tier >= 1) {
      state.stats.hotStreak++;
      if (state.stats.hotStreak > state.stats.hotMax) state.stats.hotMax = state.stats.hotStreak;
    } else {
      state.stats.hotStreak = 0;
    }
  }

  state.stats.packsPublished += packQty;
  state.stats.papersPublished += cards.length;
  if (packKind.shelf === 'gold') state.stats.goldPacksOpened += packQty;

  return {
    newKeys,
    citationsGained: timeRes.citationsGained,
    levelsGained: timeRes.levelsGained,
  };
}

export interface CrackedClusterReward {
  packKey: string;
  kind: PackKindDef;
  count: number;
}

// Exact 1:1 drop table parity with Strata's `crackLevelGeode`!
// (62% base 3-pack, 20% normal thematic, 11.5% blue, 5% purple, 1.5% gold)
export function crackComputeCluster(state: GameState): CrackedClusterReward | null {
  if (state.computeClusters <= 0) return null;
  state.computeClusters--;
  state.stats.computeClustersCracked++;

  const u = cryptoUniform();
  let packKey = 'arxivSpark:3';
  if (u < 0.62) {
    packKey = 'arxivSpark:3';
  } else if (u < 0.82) {
    const pool = PACKS_BY_SHELF.normal.filter(p => p.id !== 'arxivSpark');
    const pk = pool[Math.floor(cryptoUniform() * pool.length)];
    packKey = `${pk.id}:${pk.defaultCards}`;
  } else if (u < 0.935) {
    const pk = PACKS_BY_SHELF.blue[Math.floor(cryptoUniform() * PACKS_BY_SHELF.blue.length)];
    packKey = `${pk.id}:${pk.defaultCards}`;
  } else if (u < 0.985) {
    const pk = PACKS_BY_SHELF.purple[Math.floor(cryptoUniform() * PACKS_BY_SHELF.purple.length)];
    packKey = `${pk.id}:${pk.defaultCards}`;
  } else {
    const pk = PACKS_BY_SHELF.gold[Math.floor(cryptoUniform() * PACKS_BY_SHELF.gold.length)];
    packKey = `${pk.id}:${pk.defaultCards}`;
  }

  addPackToQueue(state, packKey, 1);
  const { kind, count } = parsePackKey(packKey);
  return { packKey, kind, count };
}

export function refreshMarketIfNeeded(state: GameState, nowMs = Date.now()): boolean {
  const epoch = Math.floor(nowMs / MARKET_REFRESH_MS);
  if (epoch !== state.market.slotEpoch || !Array.isArray(state.market.slots) || state.market.slots.length === 0) {
    state.market.slotEpoch = epoch;
    state.market.slots = rollMarketSlots();
    return true;
  }
  return false;
}

export function hasMarketReadyClaim(state: GameState, nowMs = Date.now()): boolean {
  if (state.scholarLv < 2) return false;
  refreshMarketIfNeeded(state, nowMs);
  if (nowMs - state.market.lastSparkClaimMs >= FREE_SPARK_COOLDOWN_MS) return true;
  if (Math.floor(state.scholarLv / 10) * 10 > state.canonClaimedMilestone && state.scholarLv >= 10) {
    return true;
  }
  return state.market.slots.some(s => !s.claimed);
}

export function toggleFavoritePaper(state: GameState, key: string): boolean {
  if (favoriteKeySet.has(key)) {
    favoriteKeySet.delete(key);
    state.favorites = state.favorites.filter(k => k !== key);
    return false;
  }
  favoriteKeySet.add(key);
  state.favorites.push(key);
  return true;
}

export function canClaimDailyGift(state: GameState): { ok: boolean; remaining: number } {
  const today = todayStamp();
  if (state.stats.dailyGiftDate !== today) {
    state.stats.dailyGiftDate = today;
    state.stats.dailyGiftCount = 0;
  }
  const rem = Math.max(0, DAILY_GIFT_LIMIT - state.stats.dailyGiftCount);
  return { ok: rem > 0, remaining: rem };
}

export function claimGiftedPaper(
  state: GameState,
  card: PaperCard
): { status: 'ok' | 'duplicate' | 'limit'; card: PaperCard } {
  if (ownedKeySet.has(card.key)) {
    return { status: 'duplicate', card };
  }
  const check = canClaimDailyGift(state);
  if (!check.ok) {
    return { status: 'limit', card };
  }
  state.stats.dailyGiftCount++;
  state.stats.giftsClaimed++;
  ownedKeySet.add(card.key);
  state.collected.push(card.key);
  state.giftedKeys.push(card.key);
  state.publishedTickByKey[card.key] = state.globalTick;
  cardCache.set(card.key, card);
  state.totalImpactRate = Number((state.totalImpactRate + card.impactRate).toFixed(3));
  return { status: 'ok', card };
}

export function loadGameState(): GameState {
  const fallback = createInitialState();
  if (typeof localStorage === 'undefined') {
    rebuildRuntimeSets(fallback);
    return fallback;
  }
  try {
    const raw = localStorage.getItem(SAVE_STORAGE_KEY);
    if (!raw) {
      rebuildRuntimeSets(fallback);
      return fallback;
    }
    const parsed = JSON.parse(raw) as Partial<GameState>;
    const merged: GameState = {
      ...fallback,
      ...parsed,
      version: 2,
      lang: parsed.lang === 'zh' ? 'zh' : 'en',
      packs: { ...(parsed.packs ?? fallback.packs) },
      stats: { ...fallback.stats, ...(parsed.stats ?? {}) },
      market: { ...fallback.market, ...(parsed.market ?? {}) },
      publishedTickByKey: { ...(parsed.publishedTickByKey ?? {}) },
      authorMetaByKey: { ...(parsed.authorMetaByKey ?? {}) },
      eponyms: { ...(parsed.eponyms ?? {}) },
      claimedTrophies: { ...(parsed.claimedTrophies ?? {}) },
      collected: Array.isArray(parsed.collected) ? parsed.collected : [],
      favorites: Array.isArray(parsed.favorites) ? parsed.favorites : [],
      giftedKeys: Array.isArray(parsed.giftedKeys) ? parsed.giftedKeys : [],
    };
    ensureValidSelectedPack(merged);
    rebuildRuntimeSets(merged);
    return merged;
  } catch {
    rebuildRuntimeSets(fallback);
    return fallback;
  }
}

export function saveGameState(state: GameState): void {
  if (typeof localStorage === 'undefined') return;
  try {
    localStorage.setItem(SAVE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore quota errors
  }
}

export function encodeSaveCode(state: GameState): string {
  const json = JSON.stringify(state);
  const bytes = new TextEncoder().encode(json);
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return `10BP2:${btoa(bin)}`;
}

export function decodeSaveString(code: string): GameState | null {
  try {
    const trimmed = code.trim();
    if (!trimmed.startsWith('10BP2:') && !trimmed.startsWith('10BP1:')) return null;
    const bin = atob(trimmed.slice(6));
    const bytes = new Uint8Array(bin.length);
    for (const ch of bin) void ch;
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    const parsed = JSON.parse(new TextDecoder().decode(bytes)) as GameState;
    if (!parsed || !Array.isArray(parsed.collected)) return null;
    parsed.version = 2;
    return parsed;
  } catch {
    return null;
  }
}

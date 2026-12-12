import { AGENT_MODELS, AGENT_SKILLS, EFFORT_LEVELS } from '../data/models.ts';
import type { Lang } from '../data/types.ts';

export const TICKS_PER_DESK_ACTION = 1;
export const TICKS_PER_PACK_OPEN = 5;

// Calibrated 1:1 via Monte-Carlo smoke test against STRATA: 1 in 5 Billion:
// Lv.2 ~ 6 cards, Lv.10 ~ 58 cards, Lv.50 ~ 310 cards, Lv.100 ~ 600 cards, Lv.200 ~ 1,150 cards!
export function citationsRequiredForLevel(lv: number): number {
  if (lv <= 1) return 0;
  const d = lv - 1;
  return Math.round(280 * Math.pow(d, 2.025));
}

export function computeLevelFromCitations(totalCitations: number): {
  lv: number;
  currentFloor: number;
  nextCeil: number;
  progress01: number;
} {
  const c = Math.max(0, totalCitations);
  let lv = 1;
  while (lv < 300 && c >= citationsRequiredForLevel(lv + 1)) {
    lv++;
  }
  const currentFloor = citationsRequiredForLevel(lv);
  const nextCeil = citationsRequiredForLevel(lv + 1);
  const span = Math.max(1, nextCeil - currentFloor);
  const progress01 = Math.max(0, Math.min(1, (c - currentFloor) / span));
  return { lv, currentFloor, nextCeil, progress01 };
}

export function paperCitationsAtTick(
  impactRate: number,
  publishedAtTick: number,
  currentTick: number
): number {
  const dt = Math.max(0, currentTick - publishedAtTick);
  return Math.floor(Math.max(0, impactRate) * dt);
}

export function computeScholarHIndex(paperCitationCounts: readonly number[]): number {
  if (paperCitationCounts.length === 0) return 0;
  const sorted = [...paperCitationCounts].sort((a, b) => b - a);
  let h = 0;
  for (let i = 0; i < sorted.length; i++) {
    if (sorted[i] >= i + 1) h = i + 1;
    else break;
  }
  return h;
}

export interface RoadmapUnlockItem {
  lv: number;
  kind: 'model' | 'skill' | 'effort';
  id: string;
  labelEn: string;
  labelZh: string;
  detailEn: string;
  detailZh: string;
}

export const UNLOCK_ROADMAP: readonly RoadmapUnlockItem[] = (() => {
  const items: RoadmapUnlockItem[] = [];
  for (const m of AGENT_MODELS) {
    if (m.unlockLv > 1) {
      items.push({
        lv: m.unlockLv,
        kind: 'model',
        id: m.id,
        labelEn: m.nameEn,
        labelZh: m.nameZh,
        detailEn: m.specialtyEn,
        detailZh: m.specialtyZh,
      });
    }
  }
  for (const e of EFFORT_LEVELS) {
    if (e.unlockLv > 1) {
      items.push({
        lv: e.unlockLv,
        kind: 'effort',
        id: e.id,
        labelEn: `Effort: ${e.labelEn}`,
        labelZh: `档位: ${e.labelZh}`,
        detailEn: e.descEn,
        detailZh: e.descZh,
      });
    }
  }
  for (const s of AGENT_SKILLS) {
    if (s.unlockLv > 1) {
      items.push({
        lv: s.unlockLv,
        kind: 'skill',
        id: s.id,
        labelEn: s.shortEn,
        labelZh: s.shortZh,
        detailEn: s.descEn,
        detailZh: s.descZh,
      });
    }
  }
  return items.sort((a, b) => a.lv - b.lv);
})();

export function getUnlocksBetweenLevels(fromLv: number, toLv: number): RoadmapUnlockItem[] {
  return UNLOCK_ROADMAP.filter(u => u.lv > fromLv && u.lv <= toLv);
}

export function getNextRoadmapUnlock(currentLv: number): RoadmapUnlockItem | null {
  return UNLOCK_ROADMAP.find(u => u.lv > currentLv) ?? null;
}

export function formatCitationsCompact(n: number, lang: Lang = 'en'): string {
  const v = Math.floor(Math.max(0, n));
  if (lang === 'zh') {
    if (v >= 100_000_000) return `${(v / 100_000_000).toFixed(2)}亿`;
    if (v >= 10_000) return `${(v / 10_000).toFixed(1)}万`;
    return v.toLocaleString();
  }
  if (v >= 1_000_000_000) return `${(v / 1_000_000_000).toFixed(2)}B`;
  if (v >= 1_000_000) return `${(v / 1_000_000).toFixed(2)}M`;
  if (v >= 10_000) return `${(v / 1_000).toFixed(1)}K`;
  return v.toLocaleString();
}

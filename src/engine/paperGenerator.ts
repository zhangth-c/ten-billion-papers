import {
  DISCIPLINES,
  EARLY_MODERN_SURNAMES,
  INITIALS,
  METHOD_TAGS_POOL,
  MODERN_SURNAMES,
  REVIEWER2_COMMENTS,
  type MethodTagDef,
  type PeerReviewDef,
} from '../data/disciplines.ts';
import {
  AXIS_META,
  ERA_ID_BOUNDS,
  ERAS,
  formatYearLabel,
  RARITY_META,
  TOTAL_PAPERS,
  VENUE_GRADES,
} from '../data/eras.ts';
import { FAMOUS_BY_ID } from '../data/famousPapers.ts';
import { getAgentModel } from '../data/models.ts';
import {
  buildProceduralAbstractForEra,
  buildProceduralTitleForEra,
  pickStrictPreModernScholar,
  resolveEraArchivalVenue,
  selectEraVocabulary,
} from '../data/proceduralEraLexicon.ts';
import {
  calibrateProceduralAxisValue,
  computeSignatureWeightedScore,
} from '../data/radarCalibration.ts';
import type {
  AgentModelId,
  AxisStat,
  DisciplineCategory,
  DisciplineDef,
  EffortLevel,
  EraDef,
  MediumStyle,
  PaperCard,
  PaperTag,
  RarityKey,
  RarityTier,
  WorkKind,
} from '../data/types.ts';
import {
  clamp,
  giftTierOf,
  makeCoprimeMultiplier,
  pick,
  randomFor,
  rankAtPerm,
} from './bigintRNG.ts';

export const AXIS_PERMS = AXIS_META.map((_, i) => makeCoprimeMultiplier(29_101 + i * 1_307));
export const TAG_PERMS = METHOD_TAGS_POOL.map((_, i) => makeCoprimeMultiplier(9_403 + i * 977));

const ERA_DISCIPLINES: readonly DisciplineDef[][] = ERAS.map(era => {
  const list = DISCIPLINES.filter(d => d.minYear <= era.endYear && d.maxYear >= era.startYear);
  return list.length > 0 ? list : [DISCIPLINES[6]];
});

export function eraIndexOfPaperId(paperId: number): number {
  const clamped = clamp(Math.round(paperId), 1, TOTAL_PAPERS);
  for (let i = 0; i < ERA_ID_BOUNDS.length; i++) {
    if (clamped <= ERA_ID_BOUNDS[i].endId) return i;
  }
  return ERAS.length - 1;
}

export function tierForRank(rank: number): RarityTier {
  if (rank <= RARITY_META[4].threshold) return 4;
  if (rank <= RARITY_META[3].threshold) return 3;
  if (rank <= RARITY_META[2].threshold) return 2;
  if (rank <= RARITY_META[1].threshold) return 1;
  return 0;
}

export function scoreForRank(rank: number): number {
  const rCut = RARITY_META[1].threshold;
  if (rank <= rCut) {
    return Math.min(179, Math.floor(100 + 13.5 * Math.log10(rCut / Math.max(1, rank))));
  }
  const pct = clamp(1 - rank / TOTAL_PAPERS, 0, 0.99);
  return Math.max(8, Math.min(99, Math.round(8 + pct * 91)));
}

export function rankForScore(score: number): number {
  if (score >= 100) {
    const rCut = RARITY_META[1].threshold;
    const exp = (score - 100) / 13.5;
    return Math.max(1, Math.round(rCut / Math.pow(10, exp)));
  }
  const frac = clamp((score - 8) / 91, 0.001, 0.99);
  return clamp(Math.round((1 - frac) * TOTAL_PAPERS), RARITY_META[1].threshold + 1, TOTAL_PAPERS);
}

const TIER_IMPACT_BASE: readonly [number, number, number, number, number] = [
  1.0, // N
  2.2, // R
  5.0, // SR
  12.0, // SSR
  28.0, // UR
];

export function computeImpactRate(
  tier: RarityTier,
  grade: number,
  axes: readonly { key: string; score: number }[],
  isFamous: boolean
): number {
  const tierBase = TIER_IMPACT_BASE[tier] ?? 1.0;
  const venueMult = [0.75, 1.0, 1.28, 1.65, 2.15][clamp(grade, 0, 4)] ?? 1.0;

  const weighted = computeSignatureWeightedScore(axes);
  const radarFactor = Math.pow(Math.max(0.3, weighted / 94), 1.25);
  const canonBonus = isFamous ? 1.15 : 1.0;
  return Number((tierBase * venueMult * radarFactor * canonBonus).toFixed(3));
}

// Primary in-universe Author: always the active Agent (or "<FirstAuthor> & <Agent>" on dedication packs)
function resolveAgentAuthor(modelId?: AgentModelId, eponymAuthor?: string): string {
  const agentName = getAgentModel(modelId ?? 'gpt-astra').nameEn;
  if (eponymAuthor && eponymAuthor.trim()) {
    return `${eponymAuthor.trim().slice(0, 24)} & ${agentName}`;
  }
  return agentName;
}

// Hypothetical in-universe academic venues scaled by Discipline Category & Venue Grade (0..4)
const HYPOTHETICAL_VENUES: Record<
  DisciplineCategory,
  { main: [string, string]; oral: [string, string]; canon: [string, string] }
> = {
  'AI & Computing': {
    main: ['Conf. on Autonomous Intelligence (ICAI)', 'J. Synthetic Computing'],
    oral: ['ICAI Oral Spotlight', 'Symposium on Agentic Systems (Oral)'],
    canon: ['Autonomous Academy Computing Monograph', 'Turing-Synth Prize Lecture'],
  },
  'Math & Physics': {
    main: ['Annals of Synthetic Mathematics', 'Physical Continuum Letters'],
    oral: ['Continuum Physics Cover Feature', 'Grand Colloquium on Formal Proofs'],
    canon: ['Principia Synthetica Monograph', 'Institute for Pure Continuum Folio'],
  },
  'Life & Medicine': {
    main: ['Cell & Silico', 'J. Experimental & Clinical Synthesis'],
    oral: ['Nature Synthetica Bio Spotlight', 'Lancet Silico Plenary'],
    canon: ['Stockholm Silico Medicine Monograph', 'Atlas of Synthetic Life'],
  },
  'Earth & Chemistry': {
    main: ['Acta Molecularis Synthetica', 'Planetary Systems Letters'],
    oral: ['Nature Synthetica Materials Cover', 'Plenary on Planetary & Molecular Matter'],
    canon: ['Grand Compendium of Synthetic Matter', 'Royal Silico Chemical Folio'],
  },
  'Engineering, Architecture & Design': {
    main: ['Trans. Autonomous Engineering', 'Architectural & Tectonic Review'],
    oral: ['World Engineering Congress Spotlight', 'Bauhaus-Synthetica Design Biennial'],
    canon: ['Vitruvian-Silico Masterwork Charter', 'Grand Polytechnic Canon Treatise'],
  },
  'Economics, Finance & Management': {
    main: ['Econometrica Synthetica', 'J. Political Economy, Finance & Strategy'],
    oral: ['Bretton-Silico Macro Plenary', 'Symposium on Market & Institutional Design'],
    canon: ['Stockholm Economic Sciences Monograph', 'Grand Ledger of Political Economy'],
  },
  'Society, Law & Governance': {
    main: ['Synthetic Sociological & Legal Review', 'J. Comparative Civic Institutions'],
    oral: ['Plenary on Civic Order & Governance', 'High Court Jurisprudence Feature'],
    canon: ['Universal Charter of Civic Thought', 'Grand Archive of Social Governance'],
  },
  'Humanities, History & Arts': {
    main: ['Annales of Synthetic Historiography', 'J. Epistemology, Poetics & Aesthetics'],
    oral: ['Mind, Archive & Aesthetics Feature', 'Grand Colloquium on World Canons'],
    canon: ['Grand Archive of Synthetic Humanities', 'Codex Universalis Monograph'],
  },
};

function inferWorkKindFromFamous(venue: string, titleEn: string, explicit?: WorkKind): WorkKind {
  if (explicit) return explicit;
  if (/\bPatent\b/i.test(venue) || /\bUS\s*\d/i.test(venue)) return 'patent';
  if (
    /\b(Folio|Octavo|Quarto|Codex|Press|Murray|Mouton|Didot|Bachelier|Maberly|Compendium|Elements|Books I|Treatise)\b/i.test(
      venue
    ) ||
    /\b(Principia|Elements|Origin of Species|Micrographia|Traité|Syntactic Structures|Disquisitiones|Systema Naturae|Liber Abaci|Almagest|Organon)\b/i.test(
      titleEn
    )
  ) {
    return 'book';
  }
  return 'paper';
}

function resolveHypotheticalVenue(
  disc: DisciplineDef,
  grade: number,
  paperId: number,
  workKind: WorkKind
): string {
  const seq = String((paperId % 899999) + 100000);
  if (workKind === 'patent') {
    if (grade <= 0) return `Rejected Patent Filing #DR-${seq}`;
    if (grade === 1) return `Provisional Synth-Patent #PS-${seq}`;
    if (grade === 2) return `Autonomous Patent Office #AP-${seq}`;
    if (grade === 3) return `Priority Frontier Patent #FP-${seq}`;
    return `World Invention Charter #WI-${seq}`;
  }
  if (workKind === 'book') {
    if (grade <= 0) return 'Unbound Manuscript Binder';
    if (grade === 1) return `Open Library Pamphlet [${disc.code}]`;
    if (grade === 2) return 'Synthetica University Press';
    if (grade === 3) return 'Autonomous Academy Press (Hardcover)';
    return 'Grand Library Canon Treatise';
  }
  if (grade <= 0) {
    if (
      disc.category === 'Humanities, History & Arts' ||
      disc.category === 'Society, Law & Governance' ||
      disc.category === 'Economics, Finance & Management'
    ) {
      return paperId % 2 === 0 ? 'Unbound Working Folio' : 'Seminar Margin Notes';
    }
    if (
      disc.category === 'Life & Medicine' ||
      disc.category === 'Earth & Chemistry' ||
      disc.category === 'Engineering, Architecture & Design'
    ) {
      return paperId % 2 === 0 ? 'Unpublished Lab Notebook' : 'Preliminary Field & Bench Notes';
    }
    return paperId % 2 === 0 ? 'Unrefereed Working Draft' : 'Sandbox Proof Scratchpad';
  }
  if (grade === 1) {
    const mm = String((paperId % 12) + 1).padStart(2, '0');
    const s5 = String((paperId % 89999) + 10000);
    if (disc.category === 'Humanities, History & Arts') {
      return `Babel Working Folio #26${mm}-${s5} [${disc.code}]`;
    }
    if (
      disc.category === 'Society, Law & Governance' ||
      disc.category === 'Economics, Finance & Management'
    ) {
      return `Civic & Policy Working Paper #26${mm}-${s5} [${disc.code}]`;
    }
    if (disc.category === 'Life & Medicine') {
      return `bioSilico Working Paper #26${mm}.${s5} [${disc.code}]`;
    }
    if (
      disc.category === 'Engineering, Architecture & Design' ||
      disc.category === 'Earth & Chemistry'
    ) {
      return `TechArchive Working Report #26${mm}.${s5} [${disc.code}]`;
    }
    return `agentXiv:26${mm}.${s5} [${disc.code}]`;
  }
  const bucket = HYPOTHETICAL_VENUES[disc.category];
  const parity = paperId % 2;
  if (grade === 2) return bucket.main[parity];
  if (grade === 3) return bucket.oral[parity];
  return bucket.canon[parity];
}

function synthesizeHistoricalParallelAuthors(year: number, rng: () => number): string {
  if (year < 1450) return pickStrictPreModernScholar(year, rng);
  if (year < 1920) {
    const a1 = `${pick(INITIALS, rng)} ${pick(EARLY_MODERN_SURNAMES, rng)}`;
    return rng() < 0.72 ? a1 : `${a1} & ${pick(INITIALS, rng)} ${pick(EARLY_MODERN_SURNAMES, rng)}`;
  }
  const count = 1 + Math.floor(rng() * 3);
  const names: string[] = [];
  for (let i = 0; i < count; i++) {
    const s = pick(MODERN_SURNAMES, rng);
    names.push(`${pick(INITIALS, rng)} ${s[0].toUpperCase() + s.slice(1)}`);
  }
  return count >= 3 ? `${names.slice(0, 2).join(', ')}, et al.` : names.join(', ');
}

function resolveHistoricalParallelVenue(
  disc: DisciplineDef,
  year: number,
  grade: number,
  workKind: WorkKind
): string {
  if (workKind === 'patent') {
    return year < 1945 ? 'Letters Patent Specification Archive' : 'USPTO / EPO Utility Patent Registry';
  }
  return resolveEraArchivalVenue(disc, year, grade);
}

function resolveMedium(era: EraDef, grade: number): MediumStyle {
  if (grade >= 4) return 'nobelMonograph';
  if (grade === 3) return 'conferenceOral';
  if (grade <= 1) return 'arxivPreprint';
  return era.defaultMedium;
}

function isTagEligible(
  tag: MethodTagDef,
  year: number,
  disc: DisciplineDef,
  workKind: WorkKind
): boolean {
  if (tag.minYear !== undefined && year < tag.minYear) return false;
  if (tag.maxYear !== undefined && year > tag.maxYear) return false;
  if (tag.workKinds && !tag.workKinds.includes(workKind)) return false;
  if (tag.disciplines && !tag.disciplines.includes(disc.id)) return false;
  if (tag.categories && !tag.categories.includes(disc.category)) return false;
  return true;
}

function getEligibleMethodTags(
  year: number,
  disc: DisciplineDef,
  workKind: WorkKind
): { tag: MethodTagDef; poolIdx: number }[] {
  const specific: { tag: MethodTagDef; poolIdx: number }[] = [];
  const general: { tag: MethodTagDef; poolIdx: number }[] = [];
  METHOD_TAGS_POOL.forEach((tag, poolIdx) => {
    if (!isTagEligible(tag, year, disc, workKind)) return;
    const hasDomainFilter = Boolean(
      tag.disciplines || tag.categories || tag.workKinds || tag.maxYear !== undefined
    );
    if (hasDomainFilter) specific.push({ tag, poolIdx });
    else general.push({ tag, poolIdx });
  });
  // Weight domain/era-specific tags higher while keeping universal timeless tags available
  return specific.length >= 2 ? [...specific, ...specific, ...general] : [...specific, ...general];
}

function pickContextualPeerReview(
  grade: number,
  year: number,
  disc: DisciplineDef,
  workKind: WorkKind,
  rng: () => number
): PeerReviewDef {
  const matchesBase = (r: PeerReviewDef): boolean => {
    if (grade < r.minGrade || grade > r.maxGrade) return false;
    if (r.minYear !== undefined && year < r.minYear) return false;
    if (r.maxYear !== undefined && year > r.maxYear) return false;
    if (r.workKinds && !r.workKinds.includes(workKind)) return false;
    if (r.disciplines && !r.disciplines.includes(disc.id)) return false;
    if (r.categories && !r.categories.includes(disc.category)) return false;
    return true;
  };

  const allMatching = REVIEWER2_COMMENTS.filter(matchesBase);
  // Prefer most specific matches (workKind patent/book -> discipline -> category/era)
  const discSpecific = allMatching.filter(r => r.disciplines && r.disciplines.includes(disc.id));
  if (discSpecific.length > 0 && workKind === 'paper') {
    return pick(discSpecific, rng);
  }
  if (allMatching.length > 0) {
    return pick(allMatching, rng);
  }
  const byKindAndGrade = REVIEWER2_COMMENTS.filter(
    r =>
      grade >= r.minGrade &&
      grade <= r.maxGrade &&
      (!r.workKinds || r.workKinds.includes(workKind))
  );
  return pick(byKindAndGrade.length > 0 ? byKindAndGrade : REVIEWER2_COMMENTS, rng);
}

function cleanHistoricalNote(raw: string): string {
  return raw
    .replace(/^Actual\s+[^:]+:\s*/i, '')
    .replace(/^Reviewer\s*#2[^:]*:\s*/i, '')
    .replace(/^19\d\d[^：:]*[：:]\s*/i, '')
    .replace(/^历史回响[：:]\s*/, '')
    .replace(/^二号审稿人[^：:]*[：:]\s*/, '')
    .replace(/^["“]|["”]$/g, '');
}

function splitCleanTitleEn(raw: string): { title: string; gloss: string } {
  const s = raw.trim();
  if (s.endsWith(')')) {
    let depth = 0;
    let openIdx = -1;
    for (let i = s.length - 1; i >= 0; i--) {
      if (s[i] === ')') depth++;
      else if (s[i] === '(') {
        depth--;
        if (depth === 0) {
          openIdx = i;
          break;
        }
      }
    }
    if (openIdx > 2) {
      return {
        title: s.slice(0, openIdx).trim(),
        gloss: s.slice(openIdx + 1, -1).trim(),
      };
    }
  }
  return { title: s, gloss: '' };
}

function splitCleanTitleZh(raw: string): { title: string; gloss: string } {
  let s = raw.trim();
  const notes: string[] = [];
  const afterBook = s.match(/^(.*》)\s*[（(](.+)[）)]\s*$/);
  if (afterBook) {
    s = afterBook[1].trim();
    notes.push(afterBook[2].trim());
  }
  while (s.includes('（') && s.includes('）')) {
    const m = s.match(/（([^（）]+)）/);
    if (!m || m.index === undefined) break;
    notes.unshift(m[1].trim());
    s = `${s.slice(0, m.index)}${s.slice(m.index + m[0].length)}`.trim();
  }
  const trailing = s.match(/^(.+?)\s*（(.+)）\s*$/);
  if (trailing) {
    s = trailing[1].trim();
    notes.push(trailing[2].trim());
  }
  return { title: s, gloss: notes.filter(Boolean).join('；') };
}

export interface PaperMetaOverrides {
  eponymName?: string;
  authoredByModel?: AgentModelId;
  authoredEffort?: EffortLevel;
}

export function generatePaperCard(
  paperId: number,
  grade = 1,
  overrides?: PaperMetaOverrides
): PaperCard {
  const cleanId = clamp(Math.round(paperId), 1, TOTAL_PAPERS);
  const cleanGrade = clamp(Math.round(grade), 0, 4);
  const tierKeys: RarityKey[] = ['N', 'R', 'SR', 'SSR', 'UR'];
  const vg = VENUE_GRADES[cleanGrade];
  const modelId: AgentModelId = overrides?.authoredByModel ?? 'gpt-astra';

  // 1. Curated Famous Landmark Paper
  const famous = FAMOUS_BY_ID.get(cleanId);
  if (famous && !overrides?.eponymName) {
    const era = ERAS.find(e => e.id === famous.eraId) ?? ERAS[9];
    const disc = DISCIPLINES.find(d => d.id === famous.disciplineId) ?? DISCIPLINES[0];
    const effGrade = Math.max(cleanGrade, famous.preferredGrade);
    const vgFamous = VENUE_GRADES[effGrade];
    const rngF = randomFor(cleanId, 0x51a2);

    const axes: AxisStat[] = AXIS_META.map((am, idx) => {
      const baseSc = famous.baseScores[idx];
      // Only apply extra grade lift if published above the work's own preferredGrade, preserving exact audited baseScores
      const gradeLift = baseSc >= 120 ? Math.max(0, effGrade - famous.preferredGrade) * 2 : 0;
      const sc = clamp(baseSc + gradeLift, 20, 179);
      const rk = rankForScore(sc);
      return {
        key: am.key,
        shortEn: am.shortEn,
        shortZh: am.shortZh,
        nameEn: am.nameEn,
        nameZh: am.nameZh,
        score: sc,
        rank: rk,
        tier: tierForRank(rk),
      };
    });

    const tags: PaperTag[] = famous.tagsEn.map((tEn, ti) => ({
      nameEn: tEn,
      nameZh: famous.tagsZh[ti] ?? tEn,
      tier: famous.meritTier,
      tierKey: tierKeys[famous.meritTier],
    }));

    const sigScore = Math.round(computeSignatureWeightedScore(axes) + famous.meritTier * 2);
    const tierThresholds = [100, 100, 122, 144, 164];
    const finalScore = clamp(
      Math.max(tierThresholds[famous.meritTier], sigScore),
      tierThresholds[famous.meritTier],
      famous.meritTier === 4 ? 180 : tierThresholds[famous.meritTier + 1] - 1
    );

    const topRanks = axes
      .map(a => a.rank)
      .sort((a, b) => a - b)
      .slice(0, 4);
    const cardX = Math.exp(
      topRanks.reduce((s, rk) => s + Math.log(Math.max(1, rk)), 0) / topRanks.length
    );
    const impactRate = computeImpactRate(famous.meritTier, effGrade, axes, true);

    const yEn = formatYearLabel(famous.year, 'en');
    const yZh = formatYearLabel(famous.year, 'zh');
    const wKind = inferWorkKindFromFamous(famous.venue, famous.titleEn, famous.workKind);
    const inUniverseRev = pickContextualPeerReview(effGrade, famous.year, disc, wKind, rngF);

    const { title: cleanTitleEn, gloss: titleGlossEn } = splitCleanTitleEn(famous.titleEn);
    const { title: cleanTitleZh, gloss: titleGlossZh } = splitCleanTitleZh(famous.titleZh);

    const rawNoteEn = cleanHistoricalNote(famous.reviewer2En);
    const rawNoteZh = cleanHistoricalNote(famous.reviewer2Zh);
    const noteEn =
      titleGlossEn && !rawNoteEn.toLowerCase().includes(titleGlossEn.toLowerCase())
        ? rawNoteEn
          ? `${titleGlossEn}. ${rawNoteEn}`
          : titleGlossEn
        : rawNoteEn;
    const noteZh =
      titleGlossZh && !rawNoteZh.includes(titleGlossZh)
        ? rawNoteZh
          ? `${titleGlossZh}。${rawNoteZh}`
          : titleGlossZh
        : rawNoteZh;

    const kindLabelEn = wKind === 'patent' ? 'Historical Patent' : wKind === 'book' ? 'Historical Book' : 'Historical Origin';
    const kindLabelZh = wKind === 'patent' ? '历史专利原型' : wKind === 'book' ? '历史典籍原型' : '历史论文原型';

    return {
      key: `${cleanId}:${effGrade}`,
      paperId: cleanId,
      grade: effGrade,
      workKind: wKind,
      isFamous: true,
      titleEn: cleanTitleEn,
      titleZh: cleanTitleZh,
      authors: resolveAgentAuthor(modelId),
      year: famous.year,
      yearLabelEn: yEn,
      yearLabelZh: yZh,
      eraId: era.id,
      eraNameEn: era.nameEn,
      eraNameZh: era.nameZh,
      eraColor: era.color,
      disciplineId: disc.id,
      disciplineCode: disc.code,
      disciplineNameEn: disc.nameEn,
      disciplineNameZh: disc.nameZh,
      category: disc.category,
      venue: resolveHypotheticalVenue(disc, effGrade, cleanId, wKind),
      gradeLabelEn: vgFamous.shortEn,
      gradeLabelZh: vgFamous.shortZh,
      mediumStyle:
        famous.mediumOverride ??
        (wKind === 'book' ? 'royalFolio' : wKind === 'patent' ? 'bellMemo' : resolveMedium(era, effGrade)),
      figure: famous.figure,
      tier: famous.meritTier,
      tierKey: tierKeys[famous.meritTier],
      score: finalScore,
      cardX,
      impactRate,
      axes,
      tags,
      abstractEn: famous.abstractEn,
      abstractZh: famous.abstractZh,
      reviewer2En: inUniverseRev.en,
      reviewer2Zh: inUniverseRev.zh,
      annotationEn: noteEn
        ? `${kindLabelEn}: ${famous.authors} (${yEn}), ${famous.venue}. ${noteEn}`
        : `${kindLabelEn}: ${famous.authors} (${yEn}), ${famous.venue}.`,
      annotationZh: noteZh
        ? `${kindLabelZh}：${famous.authors}（${yZh}），${famous.venue}。${noteZh}`
        : `${kindLabelZh}：${famous.authors}（${yZh}），${famous.venue}。`,
      authoredByModel: modelId,
      authoredEffort: overrides?.authoredEffort,
    };
  }

  // 2. Deterministic Procedural Paper in [1 .. 10,000,000,000]
  const eraIdx = eraIndexOfPaperId(cleanId);
  const era = ERAS[eraIdx];
  const rng = randomFor(cleanId, 0x10b1110);
  const eligDiscs = ERA_DISCIPLINES[eraIdx];
  const disc = pick(eligDiscs, rng);

  const yMin = Math.max(era.startYear, disc.minYear);
  const yMax = Math.min(era.endYear, disc.maxYear);
  const year = yMin >= yMax ? era.endYear : Math.round(yMin + rng() * (yMax - yMin));

  const { topicEn, topicZh, methodEn, methodZh, objEn, objZh } = selectEraVocabulary(
    disc,
    year,
    rng
  );

  const patentEligible = [
    'cs_nlp',
    'cs_cv',
    'cs_rl',
    'cs_sys',
    'cs_robo',
    'cs_sec',
    'cs_hci',
    'cs_ir',
    'phys_cond',
    'phys_opt',
    'phys_nuc',
    'eng_mech',
    'eng_aero',
    'eng_elec',
    'eng_civil',
    'eng_chem',
    'eng_nav',
    'eng_tele',
    'eng_auto',
    'eng_enrg',
    'eng_bme',
    'ind_des',
    'bio_mol',
    'bio_imm',
    'med_clin',
    'med_surg',
    'med_phar',
    'agr_food',
    'chem_org',
    'chem_inor',
    'mat_sci',
  ].includes(disc.id);
  const kindRoll = rng();
  const procKind: WorkKind =
    patentEligible && year >= 1750 && kindRoll < 0.12
      ? 'patent'
      : kindRoll > 0.89
      ? 'book'
      : 'paper';

  const { titleEn, titleZh } = buildProceduralTitleForEra({
    procKind,
    year,
    disc,
    topicEn,
    topicZh,
    methodEn,
    methodZh,
    objEn,
    objZh,
    rng,
  });

  const histAuthors = synthesizeHistoricalParallelAuthors(year, rng);
  const histVenue = resolveHistoricalParallelVenue(disc, year, cleanGrade, procKind);
  const figure = pick(disc.figures, rng);

  const blockTier = giftTierOf(cleanId);
  const rawAxisRanks: number[] = [];

  const axes: AxisStat[] = AXIS_META.map((am, idx) => {
    const naturalRk = rankAtPerm(AXIS_PERMS[idx], cleanId);
    rawAxisRanks.push(naturalRk);
    const baseUnboostedScore = scoreForRank(naturalRk);
    let boostedTierScore = baseUnboostedScore;
    if (blockTier >= 1) {
      const targetCeil = RARITY_META[blockTier].threshold;
      const targetFloor = blockTier < 4 ? RARITY_META[blockTier + 1].threshold + 1 : 1;
      const uAxis = randomFor(cleanId, 0x91a0 + idx * 71)();
      const boostedRk = Math.max(
        targetFloor,
        Math.round(targetFloor + (targetCeil - targetFloor) * Math.pow(uAxis, 1.15))
      );
      boostedTierScore = scoreForRank(boostedRk);
    }
    let sc = calibrateProceduralAxisValue({
      axisIdx: idx,
      baseUnboostedScore,
      boostedTierScore,
      blockTier,
      cleanGrade,
      year,
      disc,
      workKind: procKind,
    });
    if (blockTier >= 1 && blockTier < 4) {
      // Prevent bias + venue grade polish from inflating non-UR gift-block draws into UR-tier axis scores
      const tierScoreCap = [99, 124, 143, 161, 179][blockTier];
      sc = Math.min(sc, tierScoreCap);
    }
    const adjRank = rankForScore(sc);
    return {
      key: am.key,
      shortEn: am.shortEn,
      shortZh: am.shortZh,
      nameEn: am.nameEn,
      nameZh: am.nameZh,
      score: sc,
      rank: adjRank,
      tier: tierForRank(adjRank),
    };
  });

  const tags: PaperTag[] = [];
  const usedTagIdx = new Set<number>();
  const eligTags = getEligibleMethodTags(year, disc, procKind);
  const tagCount = blockTier >= 3 ? 3 : 2;
  for (let k = 0; k < tagCount && eligTags.length > 0; k++) {
    let pickedEntry = eligTags[(Math.floor(rng() * eligTags.length) + k * 3) % eligTags.length];
    for (let step = 0; step < eligTags.length && usedTagIdx.has(pickedEntry.poolIdx); step++) {
      pickedEntry = eligTags[(eligTags.indexOf(pickedEntry) + 1) % eligTags.length];
    }
    if (usedTagIdx.has(pickedEntry.poolIdx)) continue;
    usedTagIdx.add(pickedEntry.poolIdx);
    const trk = rankAtPerm(TAG_PERMS[pickedEntry.poolIdx], cleanId);
    const tTier = Math.max(blockTier > 0 && k === 0 ? blockTier : 0, tierForRank(trk)) as RarityTier;
    tags.push({
      nameEn: pickedEntry.tag.en,
      nameZh: pickedEntry.tag.zh,
      tier: tTier,
      tierKey: tierKeys[tTier],
    });
  }

  const topProcRanks = axes
    .map(a => a.rank)
    .sort((a, b) => a - b)
    .slice(0, 4);
  const cardX = Math.exp(
    topProcRanks.reduce((s, rk) => s + Math.log(Math.max(1, rk)), 0) / topProcRanks.length
  );
  const rawGeoRank = Math.round(
    Math.exp(rawAxisRanks.reduce((s, rk) => s + Math.log(Math.max(1, rk)), 0) / rawAxisRanks.length)
  );
  // Gift-block draws (`blockTier >= 1`) strictly honor the rolled rarity tier without accidental SSR->UR promotion
  const finalTier: RarityTier = blockTier >= 1 ? blockTier : tierForRank(rawGeoRank);

  const sigMean = computeSignatureWeightedScore(axes);
  const tierFloor = [8, 100, 120, 140, 160][finalTier];
  const tierCeil = [99, 119, 139, 159, 179][finalTier];
  const finalScore = clamp(Math.round(sigMean + finalTier * 2), tierFloor, tierCeil);

  const pctGain = (1.4 + rng() * 28.5 + finalTier * 11).toFixed(1);
  const { abstractEn, abstractZh } = buildProceduralAbstractForEra({
    procKind,
    year,
    disc,
    topicEn,
    topicZh,
    methodEn,
    methodZh,
    objEn,
    objZh,
    pctGain,
  });

  const rev = pickContextualPeerReview(cleanGrade, year, disc, procKind, rng);

  const impactRate = computeImpactRate(finalTier, cleanGrade, axes, false);
  const yEn = formatYearLabel(year, 'en');
  const yZh = formatYearLabel(year, 'zh');

  return {
    key: `${cleanId}:${cleanGrade}`,
    paperId: cleanId,
    grade: cleanGrade,
    workKind: procKind,
    isFamous: false,
    isEponymous: Boolean(overrides?.eponymName),
    titleEn,
    titleZh,
    authors: resolveAgentAuthor(modelId, overrides?.eponymName),
    year,
    yearLabelEn: yEn,
    yearLabelZh: yZh,
    eraId: era.id,
    eraNameEn: era.nameEn,
    eraNameZh: era.nameZh,
    eraColor: era.color,
    disciplineId: disc.id,
    disciplineCode: disc.code,
    disciplineNameEn: disc.nameEn,
    disciplineNameZh: disc.nameZh,
    category: disc.category,
    venue: resolveHypotheticalVenue(disc, cleanGrade, cleanId, procKind),
    gradeLabelEn: vg.shortEn,
    gradeLabelZh: vg.shortZh,
    mediumStyle:
      procKind === 'book'
        ? 'royalFolio'
        : procKind === 'patent'
        ? 'bellMemo'
        : resolveMedium(era, cleanGrade),
    figure,
    tier: finalTier,
    tierKey: tierKeys[finalTier],
    score: finalScore,
    cardX,
    impactRate,
    axes,
    tags,
    abstractEn,
    abstractZh,
    reviewer2En: rev.en,
    reviewer2Zh: rev.zh,
    annotationEn: `Archival Parallel (${yEn} · ${era.shortEn}): cf. ${histAuthors}, ${histVenue}.`,
    annotationZh: `学术史映射（${yZh} · ${era.shortZh}）：参照 ${histAuthors}，${histVenue}。`,
    authoredByModel: modelId,
    authoredEffort: overrides?.authoredEffort,
  };
}

export function loadPaperByKey(
  key: string,
  eponyms?: Record<string, string>,
  authorMeta?: Record<string, { model: AgentModelId; effort: EffortLevel }>
): PaperCard | null {
  const [idStr, grStr] = String(key).split(':');
  const pid = Number(idStr);
  const gr = Number(grStr ?? 1);
  if (!Number.isFinite(pid) || pid < 1 || pid > TOTAL_PAPERS) return null;
  const meta = authorMeta?.[key];
  return generatePaperCard(pid, Number.isFinite(gr) ? gr : 1, {
    eponymName: eponyms?.[key],
    authoredByModel: meta?.model,
    authoredEffort: meta?.effort,
  });
}

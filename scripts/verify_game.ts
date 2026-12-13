import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { TOTAL_MEME_DIALOGUE_LINES } from '../src/data/agentMemeDialogue.ts';
import { DISCIPLINES } from '../src/data/disciplines.ts';
import { AXIS_META, ERA_ID_BOUNDS, ERAS, TOTAL_PAPERS, VENUE_GRADES } from '../src/data/eras.ts';
import { FAMOUS_BY_ID, FAMOUS_PAPERS } from '../src/data/famousPapers.ts';
import { AGENT_MODELS, AGENT_SKILLS, EFFORT_LEVELS, PATHOLOGY_META } from '../src/data/models.ts';
import {
  cryptoUniform,
  giftTierOf,
  makeCoprimeMultiplier,
  paperIdForRank,
  paperIdInGiftBlock,
  rankAtPerm,
  weightedPick,
} from '../src/engine/bigintRNG.ts';
import {
  createDeskSession,
  evaluateDeskAction,
  resolvePackDialogueScope,
  syncDeskSessionContext,
} from '../src/engine/deskInteraction.ts';
import { bitsToSeal, decodeDoiSeal, encodeDoiSeal, sealToBits } from '../src/engine/doiSealCodec.ts';
import {
  drawFromPackKind,
  getLevelWeights,
  PACK_KINDS,
  parsePackKey,
  resolvePackWeights,
} from '../src/engine/packs.ts';
import { generatePaperCard } from '../src/engine/paperGenerator.ts';
import {
  citationsRequiredForLevel,
  computeLevelFromCitations,
  computeScholarHIndex,
  paperCitationsAtTick,
  TICKS_PER_DESK_ACTION,
  TICKS_PER_PACK_OPEN,
} from '../src/state/citations.ts';
import {
  addPackToQueue,
  advanceAcademicTime,
  consumePackFromQueue,
  crackComputeCluster,
  createInitialState,
  getOwnedSet,
  getPaperLiveCitations,
  isEffortUnlocked,
  isModelUnlocked,
  isSkillUnlocked,
  rebuildRuntimeSets,
  registerPublishedPapers,
  rollMarketSlots,
  totalQueuedPacks,
} from '../src/state/store.ts';
import {
  fitCanvasSingleLine,
  PUB_PLATE_IDS,
  resolvePublicationPlateId,
  wrapCanvasLines,
} from '../src/visuals/pixelPaperFigure.ts';
import { evaluateAndAwardTrophies, TROPHY_TRACKS } from '../src/state/trophies.ts';

console.log('=== 10 BILLION PAPERS · Verification & Strata-Difficulty Smoke Suite ===');

// 1. Era Partitioning & 10^10 Bijection
assert.equal(TOTAL_PAPERS, 10_000_000_000);
assert.equal(ERA_ID_BOUNDS[0].startId, 1);
assert.equal(ERA_ID_BOUNDS[ERA_ID_BOUNDS.length - 1].endId, TOTAL_PAPERS);
for (let i = 1; i < ERA_ID_BOUNDS.length; i++) {
  assert.equal(ERA_ID_BOUNDS[i].startId, ERA_ID_BOUNDS[i - 1].endId + 1);
}
const perm = makeCoprimeMultiplier(424242);
for (const sampleId of [1, 2, 1337, 99_999_999, 5_432_109_876, 10_000_000_000]) {
  assert.equal(paperIdForRank(perm, rankAtPerm(perm, sampleId)), sampleId);
}
for (const tier of [1, 2, 3, 4] as const) {
  for (let k = 0; k < 20; k++) {
    assert.equal(giftTierOf(paperIdInGiftBlock(tier, (k + 0.37) / 20)), tier);
  }
}
for (const era of ERAS) {
  assert(
    !/Deep Learning|Transformer|Foundation Models|Statistical ML|Microchips|早期计算机|大模型|深度学习/i.test(
      `${era.nameEn} ${era.nameZh}`
    ),
    `Era title must be multi-disciplinary rather than CS/AI-only: ${era.nameEn} / ${era.nameZh}`
  );
}
for (const vg of VENUE_GRADES) {
  assert(
    !/arXiv|\bOral\b|Desk-Reject|Napkin|Nobel & Turing|顶会|秒拒/i.test(
      `${vg.shortEn} ${vg.shortZh} ${vg.labelEn} ${vg.labelZh}`
    ),
    `Shelf grade label must be multi-field rather than CS conference jargon: ${vg.shortEn} · ${vg.labelEn}`
  );
}
assert.equal(DISCIPLINES.length, 90, `Expected 90 disciplines, got ${DISCIPLINES.length}`);
assert.equal(
  new Set(DISCIPLINES.map(d => d.category)).size,
  8,
  'Expected 8 academic branches across 90 disciplines'
);
assert.equal(
  Object.keys(PACK_KINDS).length,
  100,
  `Expected 100 Grants/Packs, got ${Object.keys(PACK_KINDS).length}`
);
const validDiscIds = new Set(DISCIPLINES.map(d => d.id));
for (const pk of Object.values(PACK_KINDS)) {
  for (const df of pk.disciplineFilter ?? []) {
    assert(validDiscIds.has(df), `Grant ${pk.id} references unknown discipline ${df}`);
  }
}
console.log(
  `[PASS 1] 10^10 bijection across ${ERAS.length} eras, ${DISCIPLINES.length} disciplines (8 branches) & ${Object.keys(PACK_KINDS).length} grants verified.`
);

// 2. Agent Names & Level Gating Check
assert.deepEqual(
  AGENT_MODELS.map(m => m.nameEn),
  ['GPT', 'DeepSeek', 'Grok', 'Muse', 'Claude', 'Gemini'],
  'Expected clean Agent display names: GPT, DeepSeek, Grok, Muse, Claude, Gemini'
);
assert.deepEqual(
  AGENT_MODELS.map(m => m.unlockLv),
  [1, 6, 18, 35, 60, 100],
  'Expected Strata-calibrated Agent unlock ladder'
);
const initSt = createInitialState();
rebuildRuntimeSets(initSt);
assert.equal(isModelUnlocked(initSt, 'gpt-astra'), true);
assert.equal(isModelUnlocked(initSt, 'deepseek'), false);
assert.equal(isModelUnlocked(initSt, 'gemini-carbon'), false);
assert.equal(isSkillUnlocked(initSt, 'repeat_prompt'), true);
assert.equal(isSkillUnlocked(initSt, 'grill_me'), false);
assert.equal(isSkillUnlocked(initSt, 'worktree_swarm'), false);
assert.equal(isSkillUnlocked(initSt, 'ralph_loop'), false);
assert.equal(isEffortUnlocked(initSt, 'medium'), true);
assert.equal(isEffortUnlocked(initSt, 'high'), false);
assert.equal(isEffortUnlocked(initSt, 'ultrathink'), false);
console.log('[PASS 2] Agent names (GPT, DeepSeek, Grok, Muse, Claude, Gemini) & Lv.1->200 gating verified.');

// 3. Famous Historical Canon (2,500+ Real Papers, Books & Patents across all 90 Fields) & Real-World Prizes
assert(
  FAMOUS_PAPERS.length >= 2500,
  `Expected >= 2500 real famous papers/books/patents, got ${FAMOUS_PAPERS.length}`
);
assert.equal(FAMOUS_BY_ID.size, FAMOUS_PAPERS.length, 'Every famous work must map to a unique paperId');
const kindCounts = { paper: 0, book: 0, patent: 0 };
const tierCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0, 4: 0 };
const discCounts = new Map<string, number>();
let socialAndHealthCanonCount = 0;
for (const fp of FAMOUS_PAPERS) {
  const c = generatePaperCard(fp.paperId, fp.preferredGrade, { authoredByModel: 'gpt-astra' });
  kindCounts[c.workKind]++;
  tierCounts[fp.meritTier] = (tierCounts[fp.meritTier] ?? 0) + 1;
  discCounts.set(c.disciplineId, (discCounts.get(c.disciplineId) ?? 0) + 1);
  if (
    c.category === 'Economics, Finance & Management' ||
    c.category === 'Society, Law & Governance' ||
    c.category === 'Humanities, History & Arts' ||
    c.disciplineId === 'pub_health'
  ) {
    socialAndHealthCanonCount++;
  }
  assert.equal(c.authors, 'GPT', 'Zero OOC: primary author must be the drafting Agent');
  assert(
    !c.titleZh.includes('（') && !c.titleEn.endsWith(')'),
    `Editorial commentary must be in annotation, not title: ${c.titleZh} / ${c.titleEn}`
  );
}
assert(kindCounts.paper >= 1700, `Expected >= 1700 real papers, got ${kindCounts.paper}`);
assert(kindCounts.book >= 650, `Expected >= 650 real books, got ${kindCounts.book}`);
assert(kindCounts.patent >= 220, `Expected >= 220 real patents, got ${kindCounts.patent}`);
assert(tierCounts[1] >= 150, `Expected >= 150 R-tier historical works, got ${tierCounts[1]}`);
assert(tierCounts[2] >= 400, `Expected >= 400 SR-tier historical works, got ${tierCounts[2]}`);
assert(tierCounts[3] >= 600, `Expected >= 600 SSR-tier historical works, got ${tierCounts[3]}`);
assert(tierCounts[4] >= 350, `Expected >= 350 UR-tier historical works, got ${tierCounts[4]}`);
assert(
  socialAndHealthCanonCount >= 750,
  `Expected >= 750 econ/social/law/humanities/public-health canon works, got ${socialAndHealthCanonCount}`
);
assert.equal(discCounts.size, 90, `All 90 disciplines must have real historical works, got ${discCounts.size}`);
const seenDiscEn = new Set<string>();
const seenDiscZh = new Set<string>();
for (const d of DISCIPLINES) {
  const cnt = discCounts.get(d.id) ?? 0;
  assert(cnt >= 10, `Discipline ${d.id} (${d.nameEn}) has only ${cnt} canon works (expected >= 10)`);
  assert(
    d.nameEn.length <= 26 && !d.nameEn.includes(','),
    `Field nameEn "${d.nameEn}" (${d.id}) must be concise without comma-list bloat`
  );
  assert(
    d.nameZh.length <= 7 && !d.nameZh.includes('、'),
    `Field nameZh "${d.nameZh}" (${d.id}) must be concise without list bloat`
  );
  assert(!seenDiscEn.has(d.nameEn), `Duplicate field nameEn: ${d.nameEn}`);
  assert(!seenDiscZh.has(d.nameZh), `Duplicate field nameZh: ${d.nameZh}`);
  seenDiscEn.add(d.nameEn);
  seenDiscZh.add(d.nameZh);
}
assert(TROPHY_TRACKS.length >= 80, `Expected >= 80 trophy tracks, got ${TROPHY_TRACKS.length}`);
const prizeTracks = TROPHY_TRACKS.filter(t => t.category === 'prize');
assert(prizeTracks.length >= 64, 'Expected >= 64 real-world field prizes');
for (const tr of prizeTracks) {
  assert(
    /\b(Prize|Award|Medal)\b/.test(tr.nameEn) && !/\bEng\./.test(tr.nameEn),
    `Prize "${tr.nameEn}" (${tr.id}) must carry its full unabbreviated award title`
  );
}
const stylesCssText = fs.readFileSync(path.resolve('src/styles.css'), 'utf8');
const awardTitleBlock = stylesCssText.match(/\.award-card-title\s*\{[^}]*\}/);
assert(
  awardTitleBlock && !awardTitleBlock[0].includes('ellipsis') && !awardTitleBlock[0].includes('nowrap'),
  '.award-card-title must not truncate award names with nowrap/ellipsis'
);
const attentionDef = FAMOUS_PAPERS.find(p => p.titleEn === 'Attention Is All You Need')!;
assert(attentionDef);
const attentionCard = generatePaperCard(attentionDef.paperId, 4, { authoredByModel: 'claude-fable' });
assert.equal(attentionCard.isFamous, true);
assert.equal(attentionCard.tier, 4);
assert.equal(attentionCard.authors, 'Claude', 'Primary author must be the drafting Agent');
assert(!attentionCard.venue.includes('NeurIPS'), 'Primary venue must be hypothetical in-universe venue');
assert(
  attentionCard.annotationEn.includes('Ashish Vaswani') &&
    attentionCard.annotationEn.includes('NeurIPS 2017'),
  'Historical author and journal must appear in annotation'
);
const patentDef = FAMOUS_PAPERS.find(p => p.workKind === 'patent')!;
const patentCard = generatePaperCard(patentDef.paperId, 4, { authoredByModel: 'gemini-carbon' });
assert.equal(patentCard.workKind, 'patent');
assert.equal(patentCard.authors, 'Gemini');
assert(patentCard.annotationEn.startsWith('Historical Patent:'));
const bookDef = FAMOUS_PAPERS.find(p => p.workKind === 'book')!;
const bookCard = generatePaperCard(bookDef.paperId, 4, { authoredByModel: 'muse' });
assert.equal(bookCard.workKind, 'book');
assert.equal(bookCard.authors, 'Muse');
assert(bookCard.annotationEn.startsWith('Historical Book:'));
const procSample = generatePaperCard(12_345, 1, { authoredByModel: 'deepseek' });
assert.equal(procSample.authors, 'DeepSeek');
assert(procSample.annotationEn.includes('Archival Parallel'));

// 3b. Cross-Era & Cross-Field Zero-Anachronism Audit (1,200 sampled works across all 12 eras + DOI spot check)
const userSpotSeal = decodeDoiSeal('86S24-RNUWF-D5WDJ-VMSN8-H284C')!;
assert.deepEqual(userSpotSeal, { paperId: 91_909_005, grade: 2 });
const userSpotCard = generatePaperCard(userSpotSeal.paperId, userSpotSeal.grade);
assert.equal(userSpotCard.year, -296);
assert(
  !/Quantum|ARPES|Laser|消融基准|Kitab al-Manazir/i.test(
    `${userSpotCard.titleEn} ${userSpotCard.titleZh} ${userSpotCard.abstractZh} ${userSpotCard.annotationEn}`
  ),
  `296 BCE DOI seal card must contain zero modern/medieval anachronisms: ${userSpotCard.titleEn}`
);

const modernOnlyTerms = /Lean4|开源权重|Open-Weights|虚实迁移|Sim-to-Real|23:59:58|预注册|消融对照/;
const pre1900Banned =
  /\bQuantum\b|\bLaser\b|Transformer|Self-Attention|Chatbot|Transistor|Graphene|Kaplan-Meier|Phase III RCT|Optogenetic|Neuropixels|Synchrotron|Micro-CT|Electronic Cash|Digital Marketplace|Surveillance Capitalism|Social Feeds|Superintelligent|Lean4|消融基准|benchmark fidelity|激光|量子|基因编辑|脂质纳米|大模型|注意力机制|算法平台|社交媒体|核磁共振|光纤|半导体|石墨烯/i;
const pre1900BannedAcronyms =
  /\b(?:ARPES|CRISPR|mRNA|Lipid-Nanoparticle|CAR-T|PD-1|LLMs?|GPU|LEDs?|DFT|fMRI|PM2\.5|GCMs?|DSGE|EXAFS|FACS)\b/;
const pre500MedievalBanned =
  /Kitab al-Manazir|Al-Khwarizmi|Ibn al-Haytham|Shen Kuo|Avicenna|Muqaddimah|House of Wisdom|Tang-Code|唐律|Justinian Digest|学说汇纂|Magna Carta|Quarantine|Lazaretto|北宋|南宋|唐代|宋代|明代|郭熙|毕昇|沈括|阿维森纳|Gothic|Zhaozhou|赵州|Double-Entry|Pacioli|Venetian|Alberti|Brunelleschi/;

for (const bound of ERA_ID_BOUNDS) {
  for (let s = 0; s < 160; s++) {
    const pid = bound.startId + s * 19_997;
    const card = generatePaperCard(pid, s % 5);
    const tagBlob = card.tags.map(t => `${t.nameEn} ${t.nameZh}`).join(' ');
    const fullText = `${card.titleEn} ${card.titleZh} ${card.abstractEn} ${card.abstractZh} ${card.annotationEn} ${card.annotationZh}`;
    if (card.year < 2010) {
      assert(
        !modernOnlyTerms.test(tagBlob),
        `Anachronistic modern tag on ${card.year} work (#${pid}): ${tagBlob}`
      );
    }
    if (!card.isFamous && card.year < 1900) {
      assert(
        !pre1900Banned.test(fullText) && !pre1900BannedAcronyms.test(fullText),
        `Anachronistic modern term on ${card.year} procedural work (#${pid}): ${card.titleEn} / ${card.abstractZh}`
      );
    }
    if (!card.isFamous && card.year < 500) {
      assert(
        !pre500MedievalBanned.test(fullText),
        `Medieval term leaked onto ${card.year} ancient work (#${pid}): ${card.titleEn} / ${card.annotationEn}`
      );
    }
    if (card.category !== 'AI & Computing' && !card.isFamous) {
      assert(
        !/Is All You Need|Zero-Shot|零样本|即是所需/.test(`${card.titleEn} ${card.titleZh}`),
        `AI meme title leaked onto ${card.disciplineId}: ${card.titleEn}`
      );
    }
    if (card.workKind === 'patent') {
      assert(
        /Patent|Office Action|Invention Charter|专利/.test(`${card.reviewer2En} ${card.reviewer2Zh}`),
        `Patent should receive patent examiner review, got: ${card.reviewer2En}`
      );
    } else if (card.workKind === 'book') {
      assert(
        /Editorial|Press|Monograph|Library Imprimatur|审读|编委|出版社|书评|典籍/.test(
          `${card.reviewer2En} ${card.reviewer2Zh}`
        ),
        `Book should receive editorial/press review, got: ${card.reviewer2En}`
      );
    } else if (card.year < 1900) {
      assert(
        !/test set|测试集|random seeds|随机种子|WHO/.test(`${card.reviewer2En} ${card.reviewer2Zh}`),
        `Pre-1900 paper received modern peer review: ${card.reviewer2En}`
      );
    }
  }
}
// 3c. Cross-Field Axis Labels & Authentic Historical / Social Radar Profiles
const empMeta = AXIS_META.find(a => a.key === 'empirical')!;
const rigMeta = AXIS_META.find(a => a.key === 'rigor')!;
assert.equal(empMeta.nameZh, '实证规模', 'Empirical axis Zh must be cross-field accurate (no 算力)');
assert.equal(rigMeta.nameZh, '方法严谨度', 'Rigor axis Zh must be cross-field accurate');

for (const fp of FAMOUS_PAPERS) {
  if (fp.year < 500) {
    const c = generatePaperCard(fp.paperId, fp.preferredGrade);
    const emp = c.axes[2].score;
    assert(
      emp <= 98,
      `Ancient work (${fp.year} ${fp.titleEn}) should have modest Empirical Scale (<=98), got ${emp}`
    );
  }
}
const euclidDef = FAMOUS_PAPERS.find(p => p.titleEn.includes('Stoicheia'))!;
const euclidCard = generatePaperCard(euclidDef.paperId, 4);
assert(euclidCard.axes[1].score >= 170, 'Euclid should have peak Rigor');
assert(euclidCard.axes[2].score <= 55, 'Euclid should have low Empirical Scale');
assert(euclidCard.score >= 172, 'Euclid should retain top UR overall score despite low EMP');

const jacobsDef = FAMOUS_PAPERS.find(p => p.titleEn.includes('Death and Life of Great American Cities'))!;
const jacobsCard = generatePaperCard(jacobsDef.paperId, 4);
assert(jacobsCard.axes[1].score <= 105, 'Jane Jacobs urban critique should have modest formal Rigor');
assert(jacobsCard.axes[2].score <= 105, 'Jane Jacobs urban critique should have modest Empirical Scale');
assert(
  jacobsCard.axes[0].score >= 152 && jacobsCard.axes[3].score >= 165 && jacobsCard.axes[5].score >= 145,
  'Jane Jacobs should shine on Novelty, Clarity & Public Discourse Zeitgeist'
);
assert(jacobsCard.score >= 164, 'Jane Jacobs should retain UR score from signature strengths');

const nosekDef = FAMOUS_PAPERS.find(p => p.titleEn.includes('Estimating the Reproducibility of Psychological Science'))!;
const nosekCard = generatePaperCard(nosekDef.paperId, 4);
assert(nosekCard.axes[1].score >= 160 && nosekCard.axes[2].score >= 160, '100-study replication should have high Rigor & Empirical Scale');
assert(nosekCard.axes[0].score <= 130, 'Replication consortium should have honest moderate Novelty');

// 3d. Full 6-Axis Canon Score Audit (No Uniform Hexagons, Honest NOV / MEM / EMP / RIG / CLA / CIT)
const smallpoxDef = FAMOUS_PAPERS.find(p => p.titleEn === 'Smallpox and Its Eradication')!;
const smallpoxCard = generatePaperCard(smallpoxDef.paperId, smallpoxDef.preferredGrade);
assert(
  smallpoxCard.axes[2].score >= 172 && smallpoxCard.axes[1].score >= 165,
  `Smallpox eradication monograph should peak on EMP & RIG, got EMP=${smallpoxCard.axes[2].score}, RIG=${smallpoxCard.axes[1].score}`
);
assert(
  smallpoxCard.axes[0].score <= 125 && smallpoxCard.axes[5].score <= 95 && smallpoxCard.axes[3].score <= 125,
  `Smallpox eradication monograph must NOT inflate NOV/MEM/CLA, got NOV=${smallpoxCard.axes[0].score}, MEM=${smallpoxCard.axes[5].score}, CLA=${smallpoxCard.axes[3].score}`
);
assert.equal(smallpoxCard.tierKey, 'UR', 'Smallpox and Its Eradication retains UR merit via planetary EMP + RIG');

const attnAuditCard = generatePaperCard(attentionDef.paperId, attentionDef.preferredGrade);
assert(
  attnAuditCard.axes[0].score >= 172 && attnAuditCard.axes[4].score >= 175 && attnAuditCard.axes[5].score >= 175,
  'Attention Is All You Need should peak on Novelty, Citation & Memeability'
);

const kmDef = FAMOUS_PAPERS.find(p => p.titleEn.includes('Nonparametric Estimation from Incomplete Observations'))!;
const kmCard = generatePaperCard(kmDef.paperId, kmDef.preferredGrade);
assert(
  kmCard.axes[4].score >= 174 && kmCard.axes[1].score >= 170 && kmCard.axes[2].score <= 75 && kmCard.axes[5].score <= 80,
  `Kaplan-Meier estimator must peak on CIT & RIG with low EMP & MEM, got ${kmCard.axes.map(a => a.score).join('/')}`
);

const gotoDef = FAMOUS_PAPERS.find(p => p.titleEn.includes('Go To Statement Considered Harmful'))!;
const gotoCard = generatePaperCard(gotoDef.paperId, gotoDef.preferredGrade);
assert(
  gotoCard.axes[3].score >= 168 && gotoCard.axes[5].score >= 168 && gotoCard.axes[2].score <= 60 && gotoCard.axes[1].score <= 120,
  `Dijkstra Go To letter must peak on CLA & MEM with low EMP & moderate RIG, got ${gotoCard.axes.map(a => a.score).join('/')}`
);

const hgpDef = FAMOUS_PAPERS.find(p => p.titleEn.includes('Initial Sequencing and Analysis of the Human Genome'))!;
const hgpCard = generatePaperCard(hgpDef.paperId, hgpDef.preferredGrade);
assert(
  hgpCard.axes[2].score >= 172 && hgpCard.axes[0].score <= 135 && hgpCard.axes[3].score <= 125,
  `Human Genome consortium draft must peak on EMP with honest moderate NOV & CLA, got ${hgpCard.axes.map(a => a.score).join('/')}`
);

const krDef = FAMOUS_PAPERS.find(p => p.titleEn === 'The C Programming Language')!;
const krCard = generatePaperCard(krDef.paperId, krDef.preferredGrade);
assert(
  krCard.axes[2].score <= 90 && krCard.axes[0].score <= 138 && krCard.axes[3].score >= 165,
  `K&R C textbook must shine on Clarity without inflated Empirical Scale or 0-to-1 Novelty, got ${krCard.axes.map(a => a.score).join('/')}`
);

const canonMemScores: number[] = [];
for (const fp of FAMOUS_PAPERS) {
  const c = generatePaperCard(fp.paperId, fp.preferredGrade);
  assert(
    !c.axes.every(a => a.score >= 164),
    `Canon work "${fp.titleEn}" (${fp.year}) should not have a flat >=164 6-axis hexagon: ${c.axes.map(a => a.score).join('/')}`
  );
  canonMemScores.push(c.axes[5].score);
}
canonMemScores.sort((a, b) => a - b);
const medianCanonMem = canonMemScores[Math.floor(canonMemScores.length / 2)];
assert(
  medianCanonMem <= 75,
  `Specialist technical canon works must not be meme-inflated (expected median MEM <= 75, got ${medianCanonMem})`
);

console.log(
  `[PASS 3] ${FAMOUS_PAPERS.length} real works verified (papers=${kindCounts.paper}, books=${kindCounts.book}, patents=${kindCounts.patent} across all ${discCounts.size} fields) + ${TROPHY_TRACKS.length} trophy tracks (${TROPHY_TRACKS.filter(t => t.category === 'prize').length} real-world prizes) + authentic historical/social radar shapes.`
);

// 4. Citation = Publication x Impact x Time + Anti-Skip Lucky UR Check
const luckySt = createInitialState();
rebuildRuntimeSets(luckySt);
assert.equal(advanceAcademicTime(luckySt, 10).citationsGained, 0, '0 papers -> 0 citations');
registerPublishedPapers(luckySt, [attentionCard], PACK_KINDS.canonVault, 1, 5);
assert.equal(getPaperLiveCitations(attentionCard.key, luckySt), 0, 'Starts at 0 citations on publish');
// Even after 8 clicks (+8 ticks) with a UR paper on turn 1, player must NOT jump straight to Lv.20+!
advanceAcademicTime(luckySt, 8);
assert(
  luckySt.scholarLv >= 2 && luckySt.scholarLv <= 6,
  `A lucky early UR should feel strong (Lv.2-6) without breaking progression, got Lv.${luckySt.scholarLv}`
);
assert.equal(computeScholarHIndex([100, 50, 4, 2, 1]), 3);
console.log(`[PASS 4] Citation × Impact × Time verified; lucky turn-1 UR reaches Lv.${luckySt.scholarLv} (zero progression skip!).`);

// 5. Pathologies, DOI Seal & Assets Check
const sess = createDeskSession('claude-fable');
sess.pathology = 'reward_hacking';
const gRes = evaluateDeskAction(sess, {
  actionSkill: 'grill_me',
  modelId: 'claude-fable',
  effort: 'high',
  playerLv: 65,
  agentsMdOn: true,
  mcpOn: true,
  subagentsOn: true,
});
assert.equal(gRes.curedPathology, true);
assert(
  TOTAL_MEME_DIALOGUE_LINES >= 360,
  `Expected >= 360 bilingual Dec. 2026 meme lines (720+ localized sentences), got ${TOTAL_MEME_DIALOGUE_LINES}`
);
const csOnlyDeskTerms =
  /\b(?:Jacobian|TikZ|GPU|FP8|CUDA|PyTorch|ImageNet|assert\s+True|unit\s+tests?|ablation|BibTeX|epoch\s+\d+)\b|消融|单元测试|删测试|显存|反向传播|测试集/i;
const nonCsTestGrants = [
  PACK_KINDS.alexandriaScroll,
  PACK_KINDS.royalSocietyWax,
  PACK_KINDS.socialIdeologyPress,
  PACK_KINDS.publicHealthCohort,
  PACK_KINDS.patentBlueprint,
  PACK_KINDS.greatTreatises,
  PACK_KINDS.arxivSpark,
];
assert.equal(resolvePackDialogueScope(PACK_KINDS.alexandriaScroll).eraScope, 'premodern');
assert.equal(resolvePackDialogueScope(PACK_KINDS.patentBlueprint).formatScope, 'patent');
assert.equal(resolvePackDialogueScope(PACK_KINDS.greatTreatises).formatScope, 'book');
for (const m of AGENT_MODELS) {
  for (const pk of nonCsTestGrants) {
    const ds = createDeskSession(m.id, pk);
    syncDeskSessionContext(ds, m.id, pk);
    for (let step = 0; step < 15; step++) {
      const sk = step % 5 === 3 ? 'grill_me' : step % 5 === 4 ? 'compact' : 'desk_tap';
      evaluateDeskAction(ds, {
        actionSkill: sk,
        modelId: m.id,
        effort: 'ultrathink',
        playerLv: 80,
        agentsMdOn: false,
        mcpOn: false,
        subagentsOn: true,
        packKind: pk,
      });
      const deskBlob = `${ds.speechEn} ${ds.speechZh} ${ds.terminalLog
        .map(l => `${l.textEn} ${l.textZh}`)
        .join(' ')}`;
      assert(
        !csOnlyDeskTerms.test(deskBlob),
        `CS-only term leaked onto ${pk.id} with ${m.id}: ${deskBlob}`
      );
    }
  }
}
for (const testId of [1, attentionDef.paperId, 10_000_000_000]) {
  const code = encodeDoiSeal(testId, 4);
  assert.equal(bitsToSeal(sealToBits(code)), code);
  assert.deepEqual(decodeDoiSeal(code), { paperId: testId, grade: 4 });
}
const assetDir = path.resolve('public/assets');
for (const m of AGENT_MODELS) {
  for (const sfxName of ['portrait.png', 'typing.gif', 'ultrathink.gif', 'panic.gif', 'eureka.gif']) {
    assert(fs.existsSync(path.join(assetDir, `${m.id}_${sfxName}`)));
  }
}
assert.equal(PUB_PLATE_IDS.length, 35, `Expected 35 publication pixel plates, got ${PUB_PLATE_IDS.length}`);
for (const pubId of PUB_PLATE_IDS) {
  const pubPath = path.join(assetDir, `${pubId}.png`);
  assert(fs.existsSync(pubPath), `Missing generated publication plate asset: ${pubPath}`);
}
const seenPlates = new Set<string>();
for (const fp of FAMOUS_PAPERS) {
  const c = generatePaperCard(fp.paperId, fp.preferredGrade);
  const pid = resolvePublicationPlateId(c);
  assert(PUB_PLATE_IDS.includes(pid));
  seenPlates.add(pid);
}
assert(
  seenPlates.size >= 33,
  `Expected famous works to span >= 33 distinct publication plates, got ${seenPlates.size}`
);

// Verify PNG Export Canvas Text Wrapping (zero CJK/Latin overflow into QR/DOI Seal across all 2,787 canon + procedural works)
function makeMockMeasureCtx(fontPx: number): Pick<CanvasRenderingContext2D, 'measureText'> {
  return {
    measureText(str: string): TextMetrics {
      let w = 0;
      for (const ch of Array.from(str)) {
        const cp = ch.codePointAt(0) ?? 0;
        // Full-width CJK / punctuation vs half-width Latin/digits
        w += cp > 0x2e7f ? fontPx * 1.04 : fontPx * 0.6;
      }
      return { width: w } as TextMetrics;
    },
  };
}
const mockTitleCtx = makeMockMeasureCtx(21);
const mockBodyCtx = makeMockMeasureCtx(13.5);
const mockAnnCtx = makeMockMeasureCtx(12.5);
const QR_LEFT_TEXT_MAX_W = 366; // padX=38 -> max x=404, 26px gutter before QR quiet zone at x=430
const FULL_TEXT_MAX_W = 524;

for (let i = 0; i < FAMOUS_PAPERS.length; i++) {
  const fp = FAMOUS_PAPERS[i];
  const card = generatePaperCard(fp.paperId, fp.preferredGrade);
  for (const t of [card.titleZh, card.titleEn]) {
    const lines = wrapCanvasLines(mockTitleCtx, t, FULL_TEXT_MAX_W, 3);
    assert(lines.length <= 3, `Title exceeded 3 lines: ${t}`);
    for (const ln of lines) {
      assert(
        mockTitleCtx.measureText(ln).width <= FULL_TEXT_MAX_W + 0.01,
        `Title line overflowed frame (${mockTitleCtx.measureText(ln).width} > ${FULL_TEXT_MAX_W}): ${ln}`
      );
    }
  }
  for (const abs of [card.abstractZh, card.abstractEn]) {
    const lines = wrapCanvasLines(mockBodyCtx, abs, QR_LEFT_TEXT_MAX_W, 3);
    assert(lines.length <= 3, `Abstract exceeded 3 lines`);
    for (const ln of lines) {
      assert(
        mockBodyCtx.measureText(ln).width <= QR_LEFT_TEXT_MAX_W + 0.01,
        `Abstract line overflowed into QR seal (${mockBodyCtx.measureText(ln).width.toFixed(1)} > ${QR_LEFT_TEXT_MAX_W}): ${ln}`
      );
    }
  }
  for (const ann of [card.annotationZh, card.annotationEn]) {
    const lines = wrapCanvasLines(mockAnnCtx, ann, QR_LEFT_TEXT_MAX_W, 3);
    assert(lines.length <= 3, `Annotation exceeded 3 lines`);
    for (const ln of lines) {
      assert(
        mockAnnCtx.measureText(ln).width <= QR_LEFT_TEXT_MAX_W + 0.01,
        `Annotation line overflowed into QR seal (${mockAnnCtx.measureText(ln).width.toFixed(1)} > ${QR_LEFT_TEXT_MAX_W}): ${ln}`
      );
    }
  }
  const venueClamped = fitCanvasSingleLine(
    mockBodyCtx,
    `${card.venue} · ${card.gradeLabelZh}`,
    FULL_TEXT_MAX_W
  );
  assert(
    mockBodyCtx.measureText(venueClamped).width <= FULL_TEXT_MAX_W + 0.01,
    `Single-line venue clamp overflowed: ${venueClamped}`
  );
}
for (let p = 0; p < 240; p++) {
  const pid = 1 + Math.floor((p / 240) * (TOTAL_PAPERS - 1));
  const pCard = generatePaperCard(pid, p % 5);
  for (const txt of [pCard.abstractZh, pCard.annotationZh]) {
    for (const ln of wrapCanvasLines(mockBodyCtx, txt, QR_LEFT_TEXT_MAX_W, 3)) {
      assert(
        mockBodyCtx.measureText(ln).width <= QR_LEFT_TEXT_MAX_W + 0.01,
        `Procedural CJK text overflowed into QR seal: ${ln}`
      );
    }
  }
}
for (let lv = 2; lv <= 220; lv++) {
  assert(citationsRequiredForLevel(lv) > citationsRequiredForLevel(lv - 1));
  assert.equal(computeLevelFromCitations(citationsRequiredForLevel(lv)).lv, lv);
}
console.log('[PASS 5] Pathologies, 125-bit DOI Seal, and 85 pixel assets (including 35 publication plates) verified.');

// 6. MONTE-CARLO HEAD-TO-HEAD SMOKE TEST: STRATA vs. 10 BILLION PAPERS (Lv.1 -> Lv.200)
function simulateStrataCardsToLevels(targets: number[]): Record<number, number> {
  // Exact Strata leveling mechanics: 10 cells/level, charge=[1,2,4,8,16], same pack/geode/market mix
  const LEVEL_CHARGE = [1, 2, 4, 8, 16] as const;
  let lv = 1;
  let charge = 0;
  let geodes = 0;
  let cardsDrawn = 0;
  const hitAt: Record<number, number> = {};
  const queue: string[] = [
    ...Array(8).fill('arxivSpark:1'),
    'darwinGalapagos:3',
    'materialsQuantum:3',
    'rosettaPhilology:3',
    'visionDiffusion:2',
  ];
  let packsOpened = 0;

  while (lv < Math.max(...targets) && cardsDrawn < 6000) {
    while (geodes > 0) {
      geodes--;
      const u = cryptoUniform();
      queue.push(u < 0.82 ? 'arxivSpark:3' : u < 0.935 ? 'visionDiffusion:2' : u < 0.985 ? 'transformersPack:2' : 'stockholmGold:1');
    }
    if (packsOpened > 0 && packsOpened % 14 === 0) {
      // Periodic market refresh + free talus
      for (const s of rollMarketSlots()) queue.push(s.packKey);
      queue.push(...Array(5).fill('arxivSpark:1'));
    }
    if (queue.length === 0) queue.push(...Array(5).fill('arxivSpark:1'));

    const pk = queue.shift()!;
    const { kind, count } = parsePackKey(pk);
    packsOpened++;

    for (let c = 0; c < count; c++) {
      const w = getLevelWeights(lv);
      const pairs = w.map((x, i) => [x, i] as [number, number]);
      let tier = weightedPick(pairs, cryptoUniform);
      if (kind.shelf === 'gold') tier = cryptoUniform() < 0.04 ? 4 : 3;
      else if (kind.shelf === 'purple' && tier < 1) tier = 1;
      cardsDrawn++;
      charge += LEVEL_CHARGE[tier];
      while (charge >= 10) {
        charge -= 10;
        lv++;
        geodes++;
        for (const t of targets) {
          if (lv >= t && hitAt[t] === undefined) hitAt[t] = cardsDrawn;
        }
      }
    }
  }
  return hitAt;
}

function simulateTenBillionPapersToLevels(targets: number[]): {
  cardsAtLv: Record<number, number>;
  clicksAtLv: Record<number, number>;
  ursAtLv: Record<number, number>;
} {
  const sim = createInitialState();
  rebuildRuntimeSets(sim);
  let desk = createDeskSession(sim.activeModel);
  const cardsAtLv: Record<number, number> = {};
  const clicksAtLv: Record<number, number> = {};
  const ursAtLv: Record<number, number> = {};
  let urCount = 0;

  while (sim.scholarLv < Math.max(...targets) && sim.collected.length < 6000) {
    // Auto-equip highest unlocked Agent, Effort, and Toggles like an active player!
    for (const m of AGENT_MODELS) {
      if (isModelUnlocked(sim, m.id)) sim.activeModel = m.id;
    }
    if (isEffortUnlocked(sim, 'ultrathink')) sim.activeEffort = 'ultrathink';
    else if (isEffortUnlocked(sim, 'high')) sim.activeEffort = 'high';
    sim.agentsMdEnabled = isSkillUnlocked(sim, 'agents_md');
    sim.mcpEnabled = isSkillUnlocked(sim, 'mcp_tools');
    sim.subagentsEnabled = isSkillUnlocked(sim, 'subagents');

    while (sim.computeClusters > 0) crackComputeCluster(sim);
    evaluateAndAwardTrophies(sim);

    const availMilestone = Math.floor(sim.scholarLv / 10) * 10;
    if (availMilestone >= 10 && availMilestone > sim.canonClaimedMilestone) {
      sim.canonClaimedMilestone = availMilestone;
      addPackToQueue(sim, availMilestone % 50 === 0 ? 'canonVault:1' : 'famousReprint:1', 1);
    }

    if (sim.stats.packsPublished > 0 && sim.stats.packsPublished % 14 === 0 && sim.scholarLv >= 2) {
      for (const s of rollMarketSlots()) addPackToQueue(sim, s.packKey, 1);
      addPackToQueue(sim, 'arxivSpark:1', 5);
    }
    if (totalQueuedPacks(sim) <= 0) {
      addPackToQueue(sim, 'arxivSpark:1', 3);
    }

    // Play the desk interactively until manuscript hits 100% (prioritizing batch once Lv.100/200 unlocked!)
    if (isSkillUnlocked(sim, 'worktree_swarm') && (sim.packs[sim.selectedPackKey] ?? 0) >= 2) {
      const pk = sim.selectedPackKey;
      const qty = Math.min(5, sim.packs[pk] ?? 1);
      const { kind, count } = parsePackKey(pk);
      consumePackFromQueue(sim, pk, qty);
      const tempOwned = new Set(getOwnedSet());
      const drawn = [];
      for (let i = 0; i < qty * count; i++) {
        const card = drawFromPackKind(kind, sim.scholarLv, tempOwned, {
          modelId: sim.activeModel,
          effort: sim.activeEffort,
          agentsMdOn: sim.agentsMdEnabled,
          mcpOn: sim.mcpEnabled,
          subagentsOn: sim.subagentsEnabled,
        });
        drawn.push(card);
        tempOwned.add(card.key);
        if (card.tier === 4) urCount++;
      }
      registerPublishedPapers(sim, drawn, kind, qty, TICKS_PER_PACK_OPEN);
    } else {
      let guard = 0;
      while (desk.progress < 99.9 && guard < 30) {
        guard++;
        let chosenSkill: 'desk_tap' | 'grill_me' | 'compact' = 'desk_tap';
        const best = PATHOLOGY_META[desk.pathology].bestSkill;
        if (desk.pathology !== 'none' && best === 'grill_me' && isSkillUnlocked(sim, 'grill_me')) {
          chosenSkill = 'grill_me';
        } else if (
          (desk.pathology !== 'none' && best === 'compact' && isSkillUnlocked(sim, 'compact')) ||
          (desk.contextTokensK / desk.maxContextK > 0.82 && isSkillUnlocked(sim, 'compact'))
        ) {
          chosenSkill = 'compact';
        }
        evaluateDeskAction(desk, {
          actionSkill: chosenSkill,
          modelId: sim.activeModel,
          effort: sim.activeEffort,
          playerLv: sim.scholarLv,
          agentsMdOn: sim.agentsMdEnabled,
          mcpOn: sim.mcpEnabled,
          subagentsOn: sim.subagentsEnabled,
        });
        sim.stats.deskClicks++;
        advanceAcademicTime(sim, TICKS_PER_DESK_ACTION);
      }
      const pk = sim.selectedPackKey;
      const { kind, count } = parsePackKey(pk);
      if (consumePackFromQueue(sim, pk, 1)) {
        const tempOwned = new Set(getOwnedSet());
        const drawn = [];
        for (let i = 0; i < count; i++) {
          const card = drawFromPackKind(kind, sim.scholarLv, tempOwned, {
            modelId: sim.activeModel,
            effort: sim.activeEffort,
            agentsMdOn: sim.agentsMdEnabled,
            mcpOn: sim.mcpEnabled,
            subagentsOn: sim.subagentsEnabled,
            deskPolishBonus: desk.polishBonus + (sim.mcpEnabled ? 0.08 : 0),
            pathology: desk.pathology,
          });
          drawn.push(card);
          tempOwned.add(card.key);
          if (card.tier === 4) urCount++;
        }
        registerPublishedPapers(sim, drawn, kind, 1, TICKS_PER_PACK_OPEN);
      }
      desk = createDeskSession(sim.activeModel);
    }

    for (const t of targets) {
      if (sim.scholarLv >= t && cardsAtLv[t] === undefined) {
        cardsAtLv[t] = sim.collected.length;
        clicksAtLv[t] = sim.stats.deskClicks;
        ursAtLv[t] = urCount;
      }
    }
  }
  return { cardsAtLv, clicksAtLv, ursAtLv };
}

// Direct 5-tier live probability feedback check (Level-up, Agent/Effort/Skills boost, Pathology penalty)
const oddsLv1Base = resolvePackWeights(PACK_KINDS.arxivSpark, 1);
const oddsLv20Base = resolvePackWeights(PACK_KINDS.arxivSpark, 20);
const oddsLv20Boosted = resolvePackWeights(PACK_KINDS.arxivSpark, 20, {
  modelId: 'claude-fable',
  effort: 'ultrathink',
  agentsMdOn: true,
  mcpOn: true,
  subagentsOn: true,
  deskPolishBonus: 0.2,
  pathology: 'none',
});
const oddsLv20Stalled = resolvePackWeights(PACK_KINDS.arxivSpark, 20, {
  modelId: 'gpt-astra',
  effort: 'medium',
  pathology: 'reward_hacking',
});
assert(
  Math.abs(oddsLv20Boosted.reduce((a, b) => a + b, 0) - 1) < 1e-9,
  '5-tier probabilities must sum strictly to 1.0'
);
assert(
  oddsLv20Base[2] > oddsLv1Base[2] && oddsLv20Base[4] > oddsLv1Base[4],
  'Leveling up must visibly increase SR/SSR/UR probabilities'
);
assert(
  oddsLv20Boosted[2] > oddsLv20Base[2] && oddsLv20Boosted[4] > oddsLv20Base[4],
  'Upgrading Agent, Effort, Toggles & Polish must visibly increase higher-tier probabilities'
);
assert(
  oddsLv20Stalled[2] < oddsLv20Base[2] && oddsLv20Stalled[4] < oddsLv20Base[4],
  'Uncured Agent pathologies must visibly reduce higher-tier probabilities until cured'
);

// Direct Gold-Pack UR probability check (must honor ~4% Strata Gold UR rate without SSR->UR procedural inflation)
let goldUrHits = 0;
for (let g = 0; g < 800; g++) {
  const gc = drawFromPackKind(PACK_KINDS.stockholmGold, 25, new Set());
  if (gc.tier === 4) goldUrHits++;
}
const goldUrRate = goldUrHits / 800;
assert(
  goldUrRate >= 0.015 && goldUrRate <= 0.075,
  `Expected Gold grant UR rate near 4% (Strata parity), got ${(goldUrRate * 100).toFixed(2)}%`
);

const milestones = [2, 6, 10, 35, 60, 100, 200];
const TRIALS = 18;
const strataAvg: Record<number, number> = {};
const papersAvg: Record<number, number> = {};
const clicksAvg: Record<number, number> = {};
const ursAvg: Record<number, number> = {};
for (const m of milestones) {
  strataAvg[m] = 0;
  papersAvg[m] = 0;
  clicksAvg[m] = 0;
  ursAvg[m] = 0;
}

for (let tr = 0; tr < TRIALS; tr++) {
  const sRes = simulateStrataCardsToLevels(milestones);
  const pRes = simulateTenBillionPapersToLevels(milestones);
  for (const m of milestones) {
    strataAvg[m] += (sRes[m] ?? 6000) / TRIALS;
    papersAvg[m] += (pRes.cardsAtLv[m] ?? 6000) / TRIALS;
    clicksAvg[m] += (pRes.clicksAtLv[m] ?? 0) / TRIALS;
    ursAvg[m] += (pRes.ursAtLv[m] ?? 0) / TRIALS;
  }
}

console.log('[SMOKE TEST] Empirical Progression & UR Rarity Comparison:');
for (const m of milestones) {
  console.log(
    `  Lv.${String(m).padEnd(3)} | Strata: ~${String(Math.round(strataAvg[m])).padStart(4)} specimens | 10B Papers: ~${String(
      Math.round(papersAvg[m])
    ).padStart(4)} works (~${Math.round(clicksAvg[m])} clicks, avg URs=${ursAvg[m].toFixed(2)})`
  );
}
assert(
  ursAvg[35] <= 0.35 && ursAvg[100] <= 1.0 && ursAvg[200] <= 2.4,
  `UR drop rate too high vs Strata: Lv.35=${ursAvg[35]}, Lv.100=${ursAvg[100]}, Lv.200=${ursAvg[200]}`
);

// Assert 10 Billion Papers is genuinely as hard as Strata (within tight difficulty band at Lv.10, Lv.100, Lv.200)!
assert(
  papersAvg[10] >= strataAvg[10] * 0.7 && papersAvg[10] <= strataAvg[10] * 1.45,
  `Lv.10 difficulty mismatch: Strata=${strataAvg[10]}, 10BP=${papersAvg[10]}`
);
assert(
  papersAvg[100] >= strataAvg[100] * 0.75 && papersAvg[100] <= strataAvg[100] * 1.45,
  `Lv.100 difficulty mismatch: Strata=${strataAvg[100]}, 10BP=${papersAvg[100]}`
);
assert(
  papersAvg[200] >= strataAvg[200] * 0.75 && papersAvg[200] <= strataAvg[200] * 1.5,
  `Lv.200 difficulty mismatch: Strata=${strataAvg[200]}, 10BP=${papersAvg[200]}`
);

console.log('[PASS 6] Monte-Carlo Difficulty Parity with STRATA verified from Lv.1 through Lv.200!');
console.log('ALL VERIFICATION & DIFFICULTY SMOKE SUITES PASSED!');

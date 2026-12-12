import type { DisciplineDef, RarityTier, WorkKind } from './types.ts';

function clampInt(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}

function detJitter(seedIdx: number, salt: number, span: number): number {
  const h = Math.imul(seedIdx + 17, 1_103_515_245) + Math.imul(salt + 31, 12_345);
  const u = ((h >>> 0) % 10_000) / 10_000;
  return Math.round((u * 2 - 1) * span);
}

export interface CanonicalCalibrationInput {
  titleEn: string;
  abstractEn: string;
  venue: string;
  year: number;
  disciplineId: string;
  workKind: WorkKind;
  meritTier: RarityTier;
  seedIdx: number;
}

/**
 * Calibrates [NOV, RIG, EMP, CLA, CIT, MEM] for historical landmark papers, books, and patents
 * so radar polygons reflect genuine historical empirical scale and methodological rigor:
 * - Pre-modern works, pure mathematics/logic, theoretical physics, and armchair philosophy have
 *   honestly low-to-moderate Empirical Scale rather than modern planet-scale scores.
 * - Visionary social critiques, manifestos, psychoanalysis, and qualitative ethnographies soar on
 *   Novelty, Citation, Zeitgeist, and Clarity without inflated formal/statistical Rigor.
 * - Large-cohort epidemiology, modern econometrics, replication consortia, colliders, genomics,
 *   and frontier ML benchmarks retain high Empirical Scale and/or Rigor where earned.
 */
export function calibrateCanonicalBaseScores(
  inp: CanonicalCalibrationInput
): [number, number, number, number, number, number] {
  const { titleEn, abstractEn, venue, year, disciplineId: disc, workKind, meritTier, seedIdx } = inp;
  const blob = `${titleEn} ${abstractEn} ${venue}`.toLowerCase();

  // Peak anchor by rarity tier (R=1, SR=2, SSR=3, UR=4)
  const peakByTier: Record<number, number> = {
    0: 84,
    1: 110,
    2: 133,
    3: 156,
    4: 175,
  };
  const peak = peakByTier[meritTier] ?? 133;
  const j = (axis: number, span = 4) => detJitter(seedIdx, axis * 97 + meritTier * 13, span);

  // 1. Core landmark strengths: Novelty, Citation, Clarity, Zeitgeist
  let nov = clampInt(peak + 1 + j(0, 4), 96, 179);
  let cit = clampInt(peak + 2 + j(4, 4), 98, 179);
  let cla = clampInt(peak - 3 + j(3, 6), 88, 178);
  let mem = clampInt(peak - 2 + j(5, 6), 88, 179);

  // Dense continental/formal tomes trade some immediate prose clarity for depth
  if (
    /critique of pure reason|phenomenology|gramsci|quaderni|foucault|butler|gender trouble|principia mathematica.*russell|grothendieck|perelman/.test(
      blob
    )
  ) {
    cla = clampInt(118 + j(31, 8), 108, 134);
  }
  // Iconic public/cultural works & cult classics spike Zeitgeist
  if (
    disc === 'soc_ideo' ||
    disc === 'arxiv_weird' ||
    /manifesto|origin of species|relativity|attention is all you need|silent spring|second sex|orientalism|great american cities|freud|1984|utopia|wealth of nations|contrat social/.test(
      blob
    )
  ) {
    mem = clampInt(peak + 3 + j(51, 3), 112, 179);
  }

  // 2. Methodological Rigor (RIG)
  let rig: number;

  const isFormalAxiomatic =
    disc === 'math_pure' ||
    disc === 'math_prob' ||
    disc === 'math_comb' ||
    disc === 'math_opt' ||
    disc === 'math_dyn' ||
    disc === 'cs_theory' ||
    disc === 'cs_se' ||
    disc === 'cs_sec' ||
    (disc === 'phil_logic' &&
      /organon|syllogis|begriffsschrift|principia|unentscheidbare|incompleteness|tarski|truth|kripke|modal|boolean|logic/.test(
        blob
      )) ||
    (disc === 'econ_game' &&
      /equilibrium|nash|von neumann|impossibility|arrow|debreu|black-scholes|option|mechanism|vickrey|deferred acceptance|shapley|lemons|signaling/.test(
        blob
      )) ||
    /aṣṭādhyāyī|panini|pāṇini|mathematical theory of communication|shannon/.test(blob);

  const isQuantSocialOrEpi =
    /\bcohort\b|british doctors|framingham|six cities|pm2\.5|whitehall|\bmmr\b|657,461|seven countries|cholera|john snow|semmelweis|kaplan-meier|proportional hazards|randomized|\brcts?\b|diff-in-diff|minimum wage|angrist|imbens|instrumental variable|colonial origins|acemoglu|piketty|\btax records\b|opportunity atlas|chetty|goldin|reproducib|100 studies|nosek|weirdest people|small-world|scale-free|pagerank/.test(
      blob
    );

  const isEarlyStatSocial =
    /le suicide|durkheim|philadelphia negro|du bois/.test(blob);

  const isLowRigorClassic =
    /freud|traumdeutung|dream|psychoanaly|stanford prison|zimbardo|samoa|margaret mead|utopia|lucretius|rerum natura/.test(
      blob
    );

  const isManifestoOrCriticalSocial =
    ['soc_ideo', 'eth_bio', 'lit_poet', 'art_aes', 'film_med'].includes(disc) ||
    /manifesto|contrat social|rousseau|\bprincipe\b|machiavelli|leviathan|two treatises|on liberty|vindication|civil government|thoreau|gramsci|quaderni|road to serfdom|open society|second sex|deuxième sexe|feminine mystique|friedan|orientalism|edward said|foucault|surveiller|discipline and punish|sociological imagination|great american cities|jane jacobs|thick description|geertz|gender trouble|wretched of the earth|fanon|small is beautiful|trees have standing|antitrust paradox|new jim crow|mushroom at the end|imagined communities|manufacturing consent|spiral of silence|politeia|\brepublic\b|politika|hammurabi|federalist/.test(
      blob
    );

  if (disc === 'arxiv_weird') {
    rig = clampInt(68 + j(11, 16), 48, 96);
  } else if (isFormalAxiomatic) {
    rig = clampInt(peak + 3 + j(1, 3), Math.min(138, peak - 2), 179);
  } else if (isLowRigorClassic) {
    rig = clampInt(64 + j(12, 8), 54, 76);
  } else if (isQuantSocialOrEpi) {
    const modernBonus = year >= 1950 ? 0 : -12;
    rig = clampInt(peak - 4 + modernBonus + j(13, 6), Math.min(126, peak - 14), 174);
  } else if (isEarlyStatSocial) {
    rig = clampInt(122 + j(14, 5), 114, 130);
  } else if (isManifestoOrCriticalSocial) {
    rig = clampInt(78 + meritTier * 3 + j(15, 10), 62, 99);
  } else if (
    [
      'anthro_ecol',
      'law_rights',
      'psych_behav',
      'ling_hist',
      'econ_pol',
      'soc_net',
      'pol_gov',
      'int_rel',
      'edu_ped',
      'comm_jour',
      'hist_wor',
      'hist_sci',
      'arch_urb',
      'ind_des',
      'mgmt_org',
    ].includes(disc)
  ) {
    // Classic ethnography, jurisprudence, political economy synthesis, or small-N behavioral lab
    const quantHint = /experiment| prospect theory|kahneman|ostrom|commons|rosetta|champollion|syntactic/.test(
      blob
    )
      ? 16
      : 0;
    rig = clampInt(94 + quantHint + j(16, 9), 80, 134);
  } else if (workKind === 'patent') {
    const modernSciPatent = year >= 1948 ? 22 : 0;
    rig = clampInt(98 + modernSciPatent + meritTier * 3 + j(17, 8), 84, 146);
  } else if (year < 1500) {
    // Pre-1500 medicine, natural history, optics, metallurgy (non-axiomatic)
    const expOptics = /manāẓir|optics|alhazen|mengxi|shen kuo/.test(blob) ? 18 : 0;
    rig = clampInt(84 + expOptics + j(18, 9), 70, 116);
  } else if (year < 1700) {
    // Scientific Revolution: Newton/Kepler high mathematical rigor; anatomical/microscope solid early rigor
    const mathPhys = /principia|astronomia nova|kepler|newton|huygens/.test(blob);
    rig = mathPhys ? clampInt(168 + j(19, 6), 158, 177) : clampInt(122 + j(19, 8), 108, 138);
  } else if (['cs_nlp', 'cs_cv', 'cs_rl'].includes(disc)) {
    // Modern ML/AI: strong empirical ablations, typically less formal than pure math/physics
    rig = clampInt(peak - 22 + j(20, 9), 106, 152);
  } else if (year < 1900 && ['bio_evol', 'med_clin', 'earth_clim'].includes(disc)) {
    // 19th-century biology/medicine/geology (Mendel quantitative outlier vs qualitative natural history)
    const mendel = /mendel|pisum|hybrid/.test(blob) ? 24 : 0;
    rig = clampInt(124 + mendel + j(21, 7), 110, 158);
  } else {
    rig = clampInt(peak - 4 + j(1, 6), 104, 177);
  }

  // 3. Empirical Scale (EMP)
  let emp: number;

  const isMegaScaleModern =
    year >= 1945 &&
    /\bgenome\b|\bhiggs\b|atlas collaboration|\bcms\b|collider|\bligo\b|gravitational wave|event horizon|\bm87\b|\bwmap\b|\bplanck\b.*cosmic|\bcobe\b|supernova|accelerating universe|keeling|\bipcc\b|british doctors|framingham|six cities|657,461|100 studies|reproducib|opportunity atlas|chetty|piketty|imagenet|alexnet|resnet|gpt-3|few-shot learners|scaling laws|chinchilla|alphafold|\bllama\b|deepseek|\btransformer\b|attention is all you need|\bbert\b|denoising diffusion|\bclip\b/.test(
      blob
    );

  const isPureConceptualNoData =
    disc === 'math_pure' ||
    disc === 'math_comb' ||
    disc === 'phil_logic' ||
    disc === 'eth_bio' ||
    (['cs_theory', 'math_opt'].includes(disc) && !/\bsystem\b|benchmark|cluster|hardware|logistics/.test(blob)) ||
    (/relativity|electrodynamics of moving|elektrodynamik|einstein|schrödinger|\bdirac\b|heisenberg|matrix mechanics|yang-mills|broken symmetries|hawking|black hole explosions|maldacena|ads\/cft|\bbell\b.*podolsky|more is different|\bnash\b|equilibrium points|impossibility|\barrow\b|black-scholes|market for lemons|job market signaling|\bspence\b|syntactic structures|chomsky|\blisp\b|\beval\b|unentscheidbare|incompleteness|\bturing\b|computable numbers|shannon|mathematical theory of communication/.test(
      blob
    ) &&
      !/eclipse|\bligo\b|telescope|collider/.test(blob));

  const isAncientMathTable =
    (disc === 'math_pure' || disc === 'ling_hist') &&
    /plimpton|rhind|jiuzhang|nine chapters|liber abaci|āryabhaṭīya|aṣṭādhyāyī|panini/.test(blob);

  if (isAncientMathTable) {
    emp = clampInt(64 + j(22, 8), 52, 76);
  } else if (isPureConceptualNoData) {
    emp = clampInt(40 + j(23, 10), 28, 56);
  } else if (disc === 'arxiv_weird') {
    emp = clampInt(54 + j(24, 18), 32, 82);
  } else if (isMegaScaleModern) {
    emp = clampInt(peak + 1 + j(25, 4), Math.min(146, peak - 6), 179);
  } else if (isQuantSocialOrEpi) {
    const pre1945Scale = year < 1945 ? -28 : 0;
    emp = clampInt(Math.min(148, peak) + pre1945Scale + j(26, 8), Math.min(108, peak - 14), 166);
  } else if (isEarlyStatSocial) {
    emp = clampInt(114 + j(27, 5), 106, 122);
  } else if (isManifestoOrCriticalSocial) {
    // Distinguish armchair manifestos/prison notebooks vs archival/urban fieldwork books
    const hasFieldOrArchive =
      /great american cities|jacobs|foucault|archive|communities|consent|second shift|jim crow|mushroom|silent spring|carson/.test(
        blob
      );
    emp = hasFieldOrArchive
      ? clampInt(82 + j(28, 9), 70, 96)
      : clampInt(48 + j(28, 11), 34, 64);
  } else if (
    [
      'anthro_ecol',
      'law_rights',
      'psych_behav',
      'ling_hist',
      'econ_pol',
      'soc_net',
      'econ_game',
      'pol_gov',
      'int_rel',
      'edu_ped',
      'comm_jour',
      'hist_wor',
      'hist_sci',
      'arch_urb',
      'ind_des',
      'mus_acou',
      'mgmt_org',
    ].includes(disc)
  ) {
    const largeHistoricalSynthesis =
      /wealth of nations|kapital|guns, germs|diamond|ostrom|commons|great transformation|democracy in america|protestant ethic/.test(
        blob
      );
    emp = largeHistoricalSynthesis
      ? clampInt(96 + j(29, 10), 82, 114)
      : clampInt(76 + j(29, 11), 60, 96);
  } else if (year < 500) {
    // Ancient observational medicine, astronomy, natural history, architecture
    const majorCatalog = /almagest|ptolemy|historia animalium|phyton|shanghan/.test(blob);
    emp = majorCatalog ? clampInt(86 + j(30, 7), 76, 96) : clampInt(64 + j(30, 9), 48, 78);
  } else if (year < 1450) {
    emp = clampInt(80 + j(31, 10), 64, 96);
  } else if (year < 1700) {
    const orbitalOrCompendium = /astronomia nova|principia|bencao|compendium of materia|fabrica/.test(
      blob
    );
    emp = orbitalOrCompendium ? clampInt(108 + j(32, 7), 98, 118) : clampInt(90 + j(32, 8), 78, 104);
  } else if (year < 1900) {
    const globalVoyageOrBreeding = /origin of species|darwin|principles of geology|lyell|mendel|periodic|mendeleev/.test(
      blob
    );
    emp = globalVoyageOrBreeding
      ? clampInt(124 + j(33, 7), 114, 134)
      : clampInt(94 + j(33, 11), 76, 112);
  } else if (year < 1945) {
    const petriDish = /penicillin|fleming/.test(blob);
    emp = petriDish ? clampInt(78 + j(34, 5), 72, 86) : clampInt(108 + j(34, 12), 88, 126);
  } else if (workKind === 'patent') {
    emp = clampInt(118 + j(35, 14), 94, 144);
  } else {
    // Post-1945 standard lab, molecular model, systems architecture, or benchmark
    const compactClassic = /double helix|watson|crick|graphene|bitcoin|nakamoto|mouse|engelbart/.test(
      blob
    );
    emp = compactClassic
      ? clampInt(96 + j(36, 10), 82, 112)
      : clampInt(peak - 12 + j(2, 10), 108, 166);
  }

  if (year < 500) {
    emp = Math.min(emp, 94);
  } else if (year < 1450) {
    emp = Math.min(emp, 102);
  }

  return [nov, rig, emp, cla, cit, mem];
}

/**
 * Computes era- and discipline-realistic procedural axis score so procedural cards
 * across 5,000 years and 30 disciplines exhibit authentic radar shapes rather than uniform hexagons.
 */
export function calibrateProceduralAxisValue(params: {
  axisIdx: number; // 0:NOV, 1:RIG, 2:EMP, 3:CLA, 4:CIT, 5:MEM
  baseUnboostedScore: number; // scoreForRank(naturalRank) in [8..178]
  boostedTierScore: number; // scoreForRank(boostedRank) when blockTier >= 1
  blockTier: RarityTier;
  cleanGrade: number;
  year: number;
  disc: DisciplineDef;
  workKind: WorkKind;
}): number {
  const {
    axisIdx,
    baseUnboostedScore,
    boostedTierScore,
    blockTier,
    cleanGrade,
    year,
    disc,
    workKind,
  } = params;

  const gradeBonus = (cleanGrade - 1) * 2;
  const bias = Math.round((disc.axisBias[axisIdx] ?? 0) * 0.35);

  // Determine how strongly rarity blockTier lifts this specific axis (0 = unboosted, 1 = full rarity lift)
  let lift = 1.0;
  let hardCap = 178;
  let offset = bias + gradeBonus;

  if (axisIdx === 2) {
    // EMPIRICAL SCALE
    if (['math_pure', 'math_comb', 'phil_logic', 'eth_bio', 'cs_theory'].includes(disc.id)) {
      lift = 0.0;
      hardCap = 68;
      offset -= 10;
    } else if (
      ['soc_ideo', 'law_rights', 'ling_hist', 'lit_poet', 'art_aes', 'film_med', 'arxiv_weird'].includes(
        disc.id
      )
    ) {
      lift = 0.22;
      hardCap = 96;
      offset -= 6;
    } else if (
      ['anthro_ecol', 'econ_game', 'hist_wor', 'hist_sci', 'pol_gov', 'int_rel', 'arch_urb', 'ind_des', 'mus_acou'].includes(
        disc.id
      )
    ) {
      lift = 0.42;
      hardCap = 112;
    }

    // Historical era ceiling on Empirical Scale
    if (year < 500) {
      lift = Math.min(lift, 0.28);
      hardCap = Math.min(hardCap, 92);
    } else if (year < 1450) {
      lift = Math.min(lift, 0.38);
      hardCap = Math.min(hardCap, 100);
    } else if (year < 1700) {
      lift = Math.min(lift, 0.52);
      hardCap = Math.min(hardCap, 114);
    } else if (year < 1900) {
      lift = Math.min(lift, 0.72);
      hardCap = Math.min(hardCap, 128);
    } else if (year < 1945) {
      lift = Math.min(lift, 0.85);
      hardCap = Math.min(hardCap, 142);
    }
  } else if (axisIdx === 1) {
    // METHODOLOGICAL RIGOR
    if (['soc_ideo', 'lit_poet', 'art_aes', 'film_med', 'arxiv_weird'].includes(disc.id)) {
      lift = 0.25;
      hardCap = 98;
      offset -= 6;
    } else if (
      [
        'anthro_ecol',
        'law_rights',
        'psych_behav',
        'ling_hist',
        'eth_bio',
        'hist_wor',
        'hist_sci',
        'pol_gov',
        'int_rel',
        'comm_jour',
        'arch_urb',
        'ind_des',
      ].includes(disc.id)
    ) {
      lift = 0.52;
      hardCap = 122;
    } else if (
      year < 1700 &&
      !['math_pure', 'math_prob', 'math_comb', 'cs_theory', 'phil_logic', 'phys_astro', 'mus_acou'].includes(
        disc.id
      )
    ) {
      lift = 0.45;
      hardCap = 116;
    } else if (workKind === 'patent' && year < 1945) {
      lift = 0.58;
      hardCap = 124;
    } else if (['cs_nlp', 'cs_cv', 'cs_rl', 'cs_hci'].includes(disc.id)) {
      lift = 0.82;
      hardCap = 152;
    } else if (['math_pure', 'math_prob', 'math_comb', 'math_opt', 'math_dyn', 'cs_theory', 'cs_se'].includes(disc.id)) {
      offset += 6;
    }
  } else if (axisIdx === 5) {
    // ZEITGEIST boost for ideological/social/weird works
    if (['soc_ideo', 'arxiv_weird', 'anthro_ecol', 'psych_behav'].includes(disc.id)) {
      offset += 5;
    }
  }

  const blended =
    blockTier >= 1
      ? baseUnboostedScore + lift * (boostedTierScore - baseUnboostedScore)
      : baseUnboostedScore;

  return clampInt(Math.min(hardCap, blended + offset), 12, hardCap);
}

/**
 * Evaluates a work's overall quality from its signature strengths rather than penalizing
 * fields where Empirical Scale (e.g. pure math, philosophy, ancient scrolls) or formal Rigor
 * (e.g. social manifestos, qualitative ethnographies) is intentionally low.
 */
export function computeSignatureWeightedScore(
  axes: readonly { key: string; score: number }[]
): number {
  let cit = 60;
  let nov = 60;
  const others: number[] = [];

  for (const ax of axes) {
    if (ax.key === 'citation') cit = ax.score;
    else if (ax.key === 'novelty') nov = ax.score;
    else others.push(ax.score);
  }
  others.sort((a, b) => b - a);
  const v0 = others[0] ?? 60;
  const v1 = others[1] ?? 60;
  const v2 = others[2] ?? 60;
  const v3 = others[3] ?? 60;

  return 0.32 * cit + 0.24 * nov + 0.20 * v0 + 0.14 * v1 + 0.06 * v2 + 0.04 * v3;
}

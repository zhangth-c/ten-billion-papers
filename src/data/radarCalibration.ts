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
 * Calibrates [NOV, RIG, EMP, CLA, CIT, MEM] for all 2,787 historical landmark papers, books, and patents
 * so each work's 6D radar polygon reflects its authentic intellectual profile rather than inflating all axes:
 * - NOV (Novelty): High for 0-to-1 conceptual/theoretical paradigm births; honest moderate scores for
 *   retrospective chronicles (e.g. WHO Smallpox eradication monograph), encyclopedias, atlases, datasets,
 *   textbooks, standards, routine lab assays, scaling runs, and experimental confirmations of prior theories.
 * - RIG (Methodological Rigor): High for formal proofs, precision physics, RCTs, and exhaustive surveillance;
 *   modest for manifestos, polemics, pre-modern treatises, psychoanalysis, and weird arXiv cult works.
 * - EMP (Empirical Scale): High for planet-scale eradication/genomics/colliders/cohorts/sky surveys; low for
 *   pure math, theoretical physics, statistical estimator derivations (e.g. Kaplan-Meier), and short essays.
 * - CLA (Clarity & Elegance): High for concise crystalline proofs/essays and literary canons; modest for
 *   1,000-page committee reports, consortium dumps, patent claim legalese, and famously abstruse treatises.
 * - CIT (Citation Potential): Highest for universal methods, assays, estimators, datasets, and foundational
 *   pillars; modest for utility patents, ancient artifacts, and cult curiosities.
 * - MEM (Zeitgeist & Memeability): Earned strictly by real cultural shockwave, viral phrasing ("X Is All You
 *   Need", "Considered Harmful", "Selfish Gene"), or public discourse fame—specialist technical papers score low.
 */
export function calibrateCanonicalBaseScores(
  inp: CanonicalCalibrationInput
): [number, number, number, number, number, number] {
  const { titleEn, abstractEn, venue, year, disciplineId: disc, workKind, meritTier, seedIdx } = inp;
  const titleLo = titleEn.toLowerCase();
  const venueLo = venue.toLowerCase();
  const blob = `${titleLo} ${abstractEn.toLowerCase()} ${venueLo}`;

  const peakByTier: Record<number, number> = {
    0: 84,
    1: 111,
    2: 134,
    3: 156,
    4: 176,
  };
  const peak = peakByTier[meritTier] ?? 134;
  const j = (axis: number, span = 4) => detJitter(seedIdx, axis * 97 + meritTier * 13, span);

  // ---------------- ARCHETYPE DETECTORS ----------------

  // A. Retrospective chronicles, eradication/commission/policy reports, historical annals, replication consortia
  const isRetrospectiveChronicleOrCommission =
    /smallpox and its eradication|sanitary condition of the labouring|flexner report|beveridge report|belmont report|brundtland|our common future|coleman report|equality of educational opportunity|surgeon general|\bipcc\b|climate change \d{4}: the physical science|global burden of disease|mortality by cause for eight regions|world development report|kinsey|estimating the reproducibility of psychological|new perspective on the health of canadians|shiji|records of the grand historian|zizhi tongjian|histories.*herodotus|history of the peloponnesian|decline and fall of the roman empire|domesday book|braudel|mediterranean and the mediterranean/.test(
      blob
    ) ||
    (/\b(eradication|commission report|white paper on|national survey of|chronicle of|systematic review and meta-analysis|cochrane)\b/.test(
      titleLo
    ) &&
      !/edvac|bitcoin/.test(titleLo));

  // B. Compendia, encyclopedias, pharmacopoeias, dictionaries, atlases, taxonomies & benchmark datasets/catalogs
  const isCompendiumAtlasOrDataset =
    /bencao gangmu|compendium of materia medica|de materia medica|bencaojing|shanghan|huangdi neijing|al-qānūn|canon of medicine|qimin yaoshu|nongzheng quanshu|de re rustica|tiangong kaiwu|mengxi bitan|yingzao fashi|de architectura|naturalis historia|historia animalium|systema naturae|encyclopédie|diderot|gray's anatomy|shuowen jiezi|oxford english dictionary|\bdsm-(iii|iv|5|v)\b|diagnostic and statistical manual|initial sequencing and analysis of the human genome|1000 genomes|encode project|protein data bank|genbank|sloan digital sky survey|\bgaia\b.*data release|planck \d{4} results|wmap|\bcobe\b|imagenet: a large-scale|microsoft coco|uci machine learning|glue: a multi-task|squad: 100,000|common crawl/.test(
      blob
    ) ||
    /\b(encyclopedia|pharmacopoeia|materia medica|flora of|atlas of|catalogue of|lexicon of|benchmark dataset)\b/.test(
      titleLo
    );

  // C. Textbooks, graduate reference texts, pedagogical syntheses & formal language/protocol committee specifications
  const isTextbookOrCommitteeSpec =
    /reinforcement learning: an introduction|convex optimization|design patterns: elements of reusable|introduction to algorithms|elements of statistical learning|pattern recognition and machine learning|numerical recipes|feynman lectures on physics|course in general linguistics|principles of quantum mechanics|the c programming language|artificial intelligence: a modern approach|^deep learning$|foundations of statistical natural language|speech and language processing|multiple view geometry in computer vision|computer architecture: a quantitative approach|designing data-intensive applications|probabilistic robotics|compilers: principles, techniques|introduction to information retrieval|biological sequence analysis|introduction to probability theory and its applications|elements of information theory|quantum computation and quantum information|^gravitation$|course of theoretical physics|principles of polymer chemistry|^transport phenomena$|report on the algorithmic language algol|ieee standard for binary floating-point|ieee 754|unicode standard|hypertext transfer protocol/.test(
      titleLo
    ) ||
    (/\b(textbook|an introduction$|handbook of|manual of|specification of the)\b/.test(titleLo) &&
      !/democracy and education/.test(titleLo));

  // D. Routine lab assays, measurement reagents & software packages/libraries/toolkits
  const isAssayOrSoftwareToolkit =
    /folin phenol reagent|microgram quantities of protein utilizing the principle of protein-dye|cleavage of structural proteins during the assembly|detection of specific sequences among dna fragments|dna sequencing with chain-terminating|basic local alignment search tool|clustal w|mega: molecular evolutionary|\bshelx\b|gromacs|pytorch:|tensorflow:|scikit-learn:|array programming with numpy|libsvm|rouge: a package|bleu: a method for automatic evaluation|sentencepiece/.test(
      titleLo
    );

  // E. Pure compute/hyperparameter scaling runs building on an existing architecture
  const isScalingOrTuningStudy =
    /roberta: a robustly optimized bert|training compute-optimal large language models|scaling laws for neural language models|language models are few-shot learners|llama: open and efficient|llama 2:/.test(
      titleLo
    );

  // F. Experimental / observational confirmations of an already-published theoretical prediction
  const isExperimentalConfirmation =
    /observation of gravitational waves from a binary black hole|observation of a new particle in the search for the standard model higgs|first m87 event horizon telescope results|experimental test of parity conservation in beta decay|experimental test of bell's inequalities|experimental test ofbell|determination of the deflection of light by the sun|relative motion of the earth and the luminiferous ether|diffraction of electrons by a crystal of nickel|measurement of excess antenna temperature/.test(
      titleLo
    );

  // G. Short position essays, polemics, civic declarations & thought-experiment letters
  const isShortEssayOrPolemic =
    /go to statement considered harmful|no silver bullet|as we may think|the bitter lesson|computing machinery and intelligence|mythical man-month|cathedral and the bazaar|more is different|unreasonable effectiveness of mathematics|what is it like to be a bat|tragedy of the commons|end of history\?|clash of civilizations\?|dangers of stochastic parrots|sparks of artificial general intelligence|declaration of alma-ata|ottawa charter|universal declaration of human rights|bao ren an shu/.test(
      titleLo
    );

  // H. Pure statistical estimators, mathematical algorithms & theoretical micro/macro/ODE models (no large empirical dataset)
  const isPureMethodOrStatisticalEstimator =
    /nonparametric estimation from incomplete observations|regression models and life-tables|bootstrap methods: another look|regression shrinkage and selection via the lasso|new approach to linear filtering and prediction|algorithm for the machine calculation of complex fourier|error bounds for convolutional codes|adam: a method for stochastic optimization|random forests|greedy function approximation: a gradient boosting|support-vector networks|learning representations by back-propagating errors|equation of state calculations by fast computing/.test(
      titleLo
    );

  const isTheoreticalEconOrToyModel =
    /deterministic nonperiodic flow|economic development with unlimited supplies of labour|credit rationing in markets with imperfect information|market for "lemons"|job market signaling|contribution to the theory of economic growth|problem of social cost|nature of the firm|cost of capital, corporation finance|capital asset prices: a theory|pricing of options and corporate liabilities|expectation and the neutrality of money|econometric policy evaluation: a critique|monopolistic competition and optimum product diversity|increasing returns and economic geography|stages of economic growth/.test(
      titleLo
    );

  const isPublicNarrativeOrAwakeningBook =
    /silent spring|sand county almanac|pathologies of power|banker to the poor|limits to growth|small is beautiful|selfish gene|guns, germs, and steel|bowling alone|sociological imagination|death and life of great american cities|feminine mystique|new jim crow|bullshit jobs|manufacturing consent|orientalism|second sex|deuxième sexe/.test(
      titleLo
    );

  const isTheoreticalSciMonograph =
    workKind === 'book' &&
    !isTextbookOrCommitteeSpec &&
    !isCompendiumAtlasOrDataset &&
    !isRetrospectiveChronicleOrCommission &&
    !isPublicNarrativeOrAwakeningBook &&
    /organization of behavior|cybernetics:|causality: models, reasoning|probabilistic reasoning in intelligent|dynamic programming|society of mind|vision: a computational investigation|psychology of human-computer interaction|scaling concepts in polymer physics|theory of island biogeography|neutral theory of molecular evolution|sceptical chymist|^biodiversity$|genetics and the origin of species|systematics and the origin of species/.test(
      titleLo
    );

  // ---------------- 1. NOVELTY (NOV) ----------------
  let nov: number;
  if (isAssayOrSoftwareToolkit) {
    const isFoundationalAlgo = /chain-terminating|basic local alignment|pytorch:|tensorflow:/.test(titleLo) ? 20 : 0;
    nov = clampInt(84 + isFoundationalAlgo + meritTier * 3 + j(0, 7), 76, 126);
  } else if (isRetrospectiveChronicleOrCommission) {
    const hasNovelFramework = /shiji|histories|mediterranean|méditerranée|sanitary condition/.test(titleLo) ? 22 : 0;
    nov = clampInt(94 + hasNovelFramework + meritTier * 3 + j(0, 7), 82, 134);
  } else if (isCompendiumAtlasOrDataset) {
    const taxonomyBirth = /systema naturae|shuowen|imagenet: a large-scale|human genome|shanghan|huangdi/.test(
      titleLo
    )
      ? 16
      : 0;
    nov = clampInt(96 + taxonomyBirth + meritTier * 3 + j(0, 7), 84, 132);
  } else if (isTextbookOrCommitteeSpec) {
    const foundationalBook =
      /principles of quantum mechanics|general linguistics|algol 60|ieee 754|the c programming language|elements of information theory|quantum computation and quantum information|course of theoretical physics|principles of polymer chemistry|^transport phenomena$/.test(
        titleLo
      )
        ? 24
        : 0;
    nov = clampInt(96 + foundationalBook + meritTier * 3 + j(0, 6), 84, 138);
  } else if (isScalingOrTuningStudy) {
    const isInContextDiscovery = /few-shot learners|scaling laws/.test(titleLo) ? 26 : 0;
    nov = clampInt(94 + isInContextDiscovery + meritTier * 3 + j(0, 6), 86, 139);
  } else if (isExperimentalConfirmation) {
    nov = clampInt(114 + meritTier * 4 + j(0, 7), 104, 138);
  } else if (isShortEssayOrPolemic) {
    const coinedParadigm = /computing machinery and intelligence|as we may think|more is different/.test(titleLo)
      ? 24
      : 0;
    nov = clampInt(116 + coinedParadigm + meritTier * 3 + j(0, 7), 104, 160);
  } else if (isPublicNarrativeOrAwakeningBook) {
    const paradigmCoin = /selfish gene|orientalism|deuxième sexe|second sex|great american cities/.test(titleLo)
      ? 18
      : 0;
    nov = clampInt(126 + paradigmCoin + meritTier * 4 + j(0, 7), 114, 166);
  } else if (workKind === 'patent') {
    const zeroToOneInvention =
      /transistor|semiconductor|laser|maser|flying-machine|telephone|integrated circuit|polymerase|pagerank|cryptographic/.test(
        titleLo
      )
        ? 12
        : -8;
    nov = clampInt(peak - 10 + zeroToOneInvention + j(0, 8), 86, 173);
  } else {
    // Core research discoveries, proofs, architectures & philosophical/social breakthroughs
    const iconicZeroToOne =
      /stoicheia|al-jabr|de revolutionibus|principia mathematica|on the origin of species|anzahl der primzahlen|elektrodynamik bewegter|feldgleichungen der gravitation|invariante variationsprobleme|quantisierung als eigenwertproblem|gegenwärtige situation in der quantenmechanik|unentscheidbare|computable numbers|mathematical theory of communication|equilibrium points in n-person|structure for deoxyribose nucleic acid|einstein podolsky rosen|deterministic nonperiodic flow|complexity of theorem-proving|bitcoin:|programmable dual-rna|attention is all you need|denoising diffusion|general theory of employment|aṣṭādhyāyī|hiéroglyphes phonétiques|question of parity conservation/.test(
        titleLo
      );
    // Epidemiological cohorts & clinical trials typically innovate empirically rather than 0-to-1 theory
    const cohortOrClinicalPenalty =
      ['pub_health', 'med_clin', 'med_surg', 'med_ped', 'agr_food'].includes(disc) &&
      !/penicillium|retrovirus|toll-like|pluripotent|chimeric antigen|antiseptic|aetiologie|scurvy/.test(titleLo)
        ? -16
        : 0;
    nov = iconicZeroToOne
      ? clampInt(peak + 1 + j(0, 3), Math.max(118, peak - 3), 179)
      : clampInt(peak - 9 + cohortOrClinicalPenalty + j(0, 9), 86, 174);
  }

  // ---------------- 2. ZEITGEIST & MEMEABILITY (MEM) ----------------
  let mem: number;
  // Match strictly on titleLo (and non-patent) so textbooks/patents mentioning famous works in abstracts don't inherit meme scores
  const isTierSMemeOrCulturalIcon =
    workKind !== 'patent' &&
    !/non-communist manifesto/.test(titleLo) &&
    /attention is all you need|manual_seed\(3407\)|considered harmful|selfish gene|writer's block|writer’s block|ralph wiggum|stochastic parrots|the bitter lesson|manifest der kommunistischen|communist manifesto|on the origin of species|traumdeutung|interpretation of dreams|silent spring|deuxième sexe|second sex|\b1984\b|^utopia\b|\bil principe\b|^leviathan,|du contrat social|wealth of nations|structure of scientific revolutions|bitcoin: a peer-to-peer|computing machinery and intelligence|deterministic nonperiodic flow|gegenwärtige situation in der quantenmechanik|elektrodynamik bewegter|shadow of the supermassive black hole|mastering the game of go/.test(
      titleLo
    );

  const isTierAPublicDiscourse =
    disc === 'arxiv_weird' ||
    (workKind !== 'patent' &&
      /orientalism|gender trouble|surveiller et punir|discipline and punish|sociological imagination|protestantische ethik|protestant ethic|general theory of employment|capital in the twenty-first|le capital au xxie|das kapital|road to serfdom|open society|anarchy, state, and utopia|sand county almanac|end of history\?|clash of civilizations|bowling alone|tragedy of the commons|limits to growth|banker to the poor|small is beautiful|guns, germs|imagined communities|manufacturing consent|bullshit jobs|new jim crow|feminine mystique|great american cities|prospect theory|behavioral study of obedience|stanford prison|small-world|equilibrium points in n-person|pricing of options|theorem-proving procedures|information management: a proposal|hypertextual web search engine|few-shot learners|deepseek-r1|imagenet classification with deep|generative adversarial nets|structure for deoxyribose nucleic acid|programmable dual-rna|sidereus nuncius|de revolutionibus|lunyu|analects|sunzi|art of war|politeia|\brepublic\b|stages of economic growth/.test(
        titleLo
      )) ||
    (workKind === 'patent' && /flying-machine|electric-lamp|electric lamp|improvement in telegraphy|multi-touch/.test(titleLo));

  const isTierBCrossFieldKnown =
    (workKind !== 'patent' &&
      ['soc_ideo', 'psych_behav', 'comm_jour', 'anthro_ecol', 'phil_logic', 'hist_wor', 'hist_sci', 'lit_poet', 'art_aes', 'film_med'].includes(
        disc
      )) ||
    /stoicheia|principia mathematica|unentscheidbare|computable numbers|mathematical theory of communication|fermat's last theorem|fermat’s last theorem|ricci flow|deep residual learning|\bbert:\b|denoising diffusion|alphafold|initial sequencing and analysis of the human genome|observation of gravitational waves|higgs boson|penicillium|penicillin|nucleoside modification|smoking and carcinoma|mode of communication of cholera|code of hammurabi|shiji|zizhi tongjian|bao ren an shu|mythical man-month|no silver bullet|design patterns|as we may think|declaration of alma-ata|universal declaration of human rights/.test(
      titleLo
    );

  const isTierCDomainMonument =
    isRetrospectiveChronicleOrCommission ||
    isCompendiumAtlasOrDataset ||
    isTextbookOrCommitteeSpec ||
    /packet network intercommunication|relational model of data|back-propagating errors|atomically thin carbon films|pluripotent stem cells|artemisinin|framingham|lora:|flashattention/.test(
      titleLo
    );

  if (/attention is all you need|selfish gene/.test(titleLo) && workKind !== 'patent') {
    mem = 179;
  } else if (isTierSMemeOrCulturalIcon) {
    mem = clampInt(173 + j(5, 5), 168, 179);
  } else if (isTierAPublicDiscourse) {
    mem = clampInt(136 + meritTier * 5 + j(5, 8), 124, 164);
  } else if (isTierBCrossFieldKnown) {
    mem = clampInt(96 + meritTier * 6 + j(5, 10), 84, 132);
  } else if (isTierCDomainMonument) {
    mem = clampInt(68 + meritTier * 3 + j(5, 8), 58, 90);
  } else {
    mem = clampInt(48 + meritTier * 4 + j(5, 11), 38, 80);
  }

  // ---------------- 3. CLARITY & STRUCTURAL ELEGANCE (CLA) ----------------
  let cla: number;
  const isFamouslyAbstruse =
    /critique of pure reason|kritik der reinen vernunft|phenomenology of spirit|phänomenologie des geistes|being and time|sein und zeit|quaderni del carcere|surveiller et punir|gender trouble|de la grammatologie|écrits|principia mathematica.*russell|éléments de géométrie algébrique|entropy formula for the ricci flow|begriffsschrift|dynamical theory of the electromagnetic field/.test(
      blob
    );

  // Literary, historiographical & crystalline short scientific masterpieces checked BEFORE massive tomes!
  const isCrystallineGemOrLiteraryCanon =
    !/non-communist manifesto/.test(titleLo) &&
    (['lit_poet', 'art_aes'].includes(disc) ||
      /stoicheia|structure for deoxyribose nucleic acid|equilibrium points in n-person|elektrodynamik bewegter|mathematical theory of communication|computing machinery and intelligence|considered harmful|space-time approach to quantum electrodynamics|deep residual learning|attention is all you need|manifest der kommunistischen|communist manifesto|silent spring|sand county almanac|great american cities|selfish gene|the c programming language|sidereus nuncius|on the origin of species|shiji|bao ren an shu|decline and fall of the roman empire|histories|lunyu|analects|sunzi|art of war|politeia|du contrat social|on liberty|feynman lectures|convex optimization/.test(
        titleLo
      ));

  const isMassiveConsortiumOrTome =
    isRetrospectiveChronicleOrCommission ||
    isCompendiumAtlasOrDataset ||
    /atlas collaboration|cms collaboration|ligo scientific|event horizon telescope|human genome/.test(
      blob
    );

  if (isFamouslyAbstruse) {
    cla = clampInt(88 + j(3, 10), 72, 106);
  } else if (workKind === 'patent') {
    cla = clampInt(92 + meritTier * 3 + j(3, 9), 76, 116);
  } else if (isCrystallineGemOrLiteraryCanon) {
    cla = clampInt(163 + meritTier * 3 + j(3, 5), 154, 179);
  } else if (isMassiveConsortiumOrTome) {
    cla = clampInt(104 + meritTier * 2 + j(3, 8), 90, 122);
  } else {
    cla = clampInt(112 + meritTier * 9 + j(3, 10), 94, 160);
  }

  // ---------------- 4. CITATION POTENTIAL (CIT) ----------------
  let cit: number;
  const isHyperCitedPillar =
    isPureMethodOrStatisticalEstimator ||
    /folin phenol|microgram quantities of protein|cleavage of structural proteins|basic local alignment search tool|clustal w|\bshelx\b|generalized gradient approximation|pytorch:|tensorflow:|scikit-learn:|array programming with numpy|libsvm|imagenet|deep residual learning|attention is all you need|\bbert:\b|adam:|mathematical theory of communication|prospect theory|equilibrium points in n-person|structure for deoxyribose nucleic acid|programmable dual-rna|stoicheia|principia mathematica|origin of species|elektrodynamik bewegter|denoising diffusion|alphafold/.test(
      titleLo
    );

  if (isHyperCitedPillar) {
    cit = clampInt(166 + meritTier * 3 + j(4, 3), 160, 179);
  } else if (workKind === 'patent') {
    const bellOrCorePatent = /transistor|semiconductor|laser|integrated circuit|polymerase/.test(titleLo) ? 20 : 0;
    cit = clampInt(84 + bellOrCorePatent + meritTier * 4 + j(4, 9), 72, 134);
  } else if (disc === 'arxiv_weird' || /writer's block|writer’s block|plimpton 322/.test(titleLo)) {
    cit = clampInt(86 + meritTier * 4 + j(4, 9), 74, 116);
  } else if (isRetrospectiveChronicleOrCommission) {
    cit = clampInt(124 + meritTier * 7 + j(4, 7), 108, 160);
  } else {
    cit = clampInt(peak - 7 + j(4, 8), 94, 176);
  }

  // ---------------- 5. METHODOLOGICAL RIGOR (RIG) ----------------
  let rig: number;

  const isFormalAxiomatic =
    !isShortEssayOrPolemic &&
    (disc === 'math_pure' ||
      disc === 'math_prob' ||
      disc === 'math_comb' ||
      disc === 'math_opt' ||
      disc === 'math_dyn' ||
      disc === 'cs_theory' ||
      disc === 'cs_se' ||
      disc === 'cs_sec' ||
      isPureMethodOrStatisticalEstimator ||
      (disc === 'phil_logic' &&
        /organon|syllogis|begriffsschrift|principia|unentscheidbare|incompleteness|tarski|truth|kripke|modal|boolean|logic/.test(
          blob
        )) ||
      (disc === 'econ_game' &&
        /equilibrium|nash|von neumann|impossibility|arrow|debreu|black-scholes|pricing of options|mechanism|vickrey|deferred acceptance|shapley|lemons|signaling/.test(
          blob
        )) ||
      /aṣṭādhyāyī|panini|pāṇini|mathematical theory of communication|deterministic nonperiodic flow/.test(
        titleLo
      ));

  const isQuantSocialOrEpi =
    !isPureMethodOrStatisticalEstimator &&
    !isShortEssayOrPolemic &&
    !isPublicNarrativeOrAwakeningBook &&
    /\bcohort\b|smallpox and its eradication|mortality by cause|global burden|british doctors|smoking and carcinoma|framingham|six cities|pm2\.5|whitehall|employment grade|\bmmr\b|657,461|seven countries|mode of communication of cholera|john snow|semmelweis|aetiologie|randomized|\brcts?\b|diff-in-diff|minimum wage|angrist|imbens|instrumental variable|colonial origins|acemoglu|piketty|\btax records\b|opportunity atlas|chetty|goldin|reproducib|100 studies|nosek|weirdest people|small-world|scale-free|dentine lead|bed nets|school construction/.test(
      blob
    );

  const isEarlyStatSocial = /le suicide|durkheim|philadelphia negro|du bois|sanitary condition|treatise of the scurvy/.test(
    blob
  );

  const isLowRigorClassic =
    /freud|traumdeutung|interpretation of dreams|psychoanaly|stanford prison|zimbardo|coming of age in samoa|margaret mead|\butopia\b|lucretius|rerum natura|limits to growth/.test(
      blob
    );

  const isManifestoOrCriticalSocial =
    ['soc_ideo', 'eth_bio', 'lit_poet', 'art_aes', 'film_med'].includes(disc) ||
    /manifest der kommunistischen|communist manifesto|stages of economic growth|contrat social|rousseau|\bprincipe\b|machiavelli|\bleviathan\b|two treatises|on liberty|vindication of the rights|civil government|thoreau|gramsci|quaderni|road to serfdom|open society|second sex|deuxième sexe|feminine mystique|orientalism|surveiller|discipline and punish|sociological imagination|great american cities|thick description|gender trouble|wretched of the earth|small is beautiful|banker to the poor|trees have standing|antitrust paradox|new jim crow|mushroom at the end|imagined communities|manufacturing consent|spiral of silence|politeia|\brepublic\b|politika|hammurabi|federalist|declaration of alma-ata|universal declaration/.test(
      blob
    );

  if (disc === 'arxiv_weird') {
    rig = clampInt(68 + j(11, 16), 48, 96);
  } else if (isShortEssayOrPolemic) {
    rig = clampInt(88 + meritTier * 4 + j(11, 9), 74, 116);
  } else if (isFormalAxiomatic) {
    rig = clampInt(peak + 2 + j(1, 3), Math.min(138, peak - 2), 179);
  } else if (isLowRigorClassic) {
    rig = clampInt(64 + j(12, 8), 54, 78);
  } else if (/silent spring|selfish gene/.test(titleLo)) {
    rig = clampInt(114 + j(12, 6), 106, 122);
  } else if (/sand county almanac|pathologies of power/.test(titleLo)) {
    rig = clampInt(94 + j(12, 8), 84, 106);
  } else if (isExperimentalConfirmation) {
    rig = clampInt(156 + meritTier * 5 + j(13, 4), 146, 179);
  } else if (isQuantSocialOrEpi) {
    const modernBonus = year >= 1950 ? 4 : -14;
    rig = clampInt(peak - 4 + modernBonus + j(13, 6), Math.min(122, peak - 16), 176);
  } else if (isEarlyStatSocial) {
    rig = clampInt(120 + j(14, 6), 110, 130);
  } else if (isManifestoOrCriticalSocial) {
    rig = clampInt(78 + meritTier * 3 + j(15, 10), 62, 99);
  } else if (isTheoreticalEconOrToyModel) {
    rig = clampInt(136 + meritTier * 6 + j(16, 7), 124, 168);
  } else if (
    [
      'anthro_ecol',
      'law_rights',
      'psych_behav',
      'med_psyc',
      'ling_hist',
      'econ_pol',
      'econ_dev',
      'econ_mac',
      'econ_int',
      'econ_beh',
      'econ_urb',
      'fin_mkt',
      'acct_aud',
      'mgmt_org',
      'soc_net',
      'pol_gov',
      'int_rel',
      'edu_ped',
      'dem_geo',
      'crim_pen',
      'comm_jour',
      'hist_wor',
      'hist_sci',
      'arch_ant',
      'arch_urb',
      'ind_des',
      'mus_acou',
    ].includes(disc)
  ) {
    const quantHint =
      /experiment|prospect theory|ostrom|commons|hiéroglyphes|syntactic|radiocarbon|neanderthal|paleogenom|fama|french|portfolio|actuarial/.test(
        blob
      )
        ? 22
        : 0;
    rig = clampInt(96 + quantHint + meritTier * 3 + j(16, 9), 80, 148);
  } else if (workKind === 'patent') {
    const modernSciPatent = year >= 1948 ? 22 : 0;
    rig = clampInt(98 + modernSciPatent + meritTier * 3 + j(17, 8), 84, 146);
  } else if (year < 1500) {
    const expOptics = /manāẓir|optics|alhazen|mengxi|shen kuo/.test(blob) ? 18 : 0;
    rig = clampInt(84 + expOptics + j(18, 9), 70, 116);
  } else if (year < 1700) {
    const mathPhys = /principia|astronomia nova|kepler|newton|huygens/.test(blob);
    rig = mathPhys ? clampInt(168 + j(19, 6), 158, 177) : clampInt(114 + j(19, 9), 98, 132);
  } else if (year < 1850) {
    const exactChemPhys = /chimie|lavoisier|electricity|volta|fourier|carnot|agricultur.*liebig/.test(blob)
      ? 18
      : 0;
    rig = clampInt(122 + exactChemPhys + j(19, 8), 106, 152);
  } else if (['cs_nlp', 'cs_cv', 'cs_rl', 'cs_hci', 'cs_ir'].includes(disc)) {
    rig = clampInt(peak - 24 + j(20, 9), 102, 152);
  } else if (year < 1900 && ['bio_evol', 'med_clin', 'med_phar', 'med_surg', 'agr_food', 'earth_clim', 'for_ecol'].includes(disc)) {
    const mendelOrKoch = /mendel|pisum|hybrid|milzbrand|tuberkulose|pasteur/.test(blob) ? 24 : 0;
    rig = clampInt(122 + mendelOrKoch + j(21, 7), 108, 158);
  } else {
    rig = clampInt(peak - 6 + j(1, 7), 102, 177);
  }

  // ---------------- 6. EMPIRICAL SCALE (EMP) ----------------
  let emp: number;

  const isMegaScaleModern =
    year >= 1945 &&
    !isPureMethodOrStatisticalEstimator &&
    !isShortEssayOrPolemic &&
    !isTheoreticalEconOrToyModel &&
    !isTheoreticalSciMonograph &&
    !isTextbookOrCommitteeSpec &&
    !isPublicNarrativeOrAwakeningBook &&
    (/smallpox and its eradication|mortality by cause|global burden of disease|initial sequencing and analysis of the human genome|1000 genomes|encode project|sloan digital sky|\bgaia\b.*data release|atlas collaboration|\bcms\b.*higgs|observation of a new particle in the search for the standard model higgs|observation of gravitational waves|event horizon telescope|first m87|\bwmap\b|\bplanck\b \d{4} results|\bcobe\b|supernova.*accelerating|keeling|\bipcc\b|climate change \d{4}: the physical science|british doctors|smoking and carcinoma|framingham|six cities|657,461|100 studies|estimating the reproducibility|opportunity atlas|capital in the twenty-first/.test(
      blob
    ) ||
      /imagenet|few-shot learners|scaling laws for neural|compute-optimal|alphafold|\bllama\b|deepseek-r1|attention is all you need|\bbert:\b|denoising diffusion|learning transferable visual models/.test(
        titleLo
      ));

  const isPureConceptualNoData =
    isShortEssayOrPolemic ||
    isTheoreticalEconOrToyModel ||
    disc === 'math_pure' ||
    disc === 'math_comb' ||
    disc === 'phil_logic' ||
    disc === 'eth_bio' ||
    (['cs_theory', 'math_opt'].includes(disc) && !/\bsystem\b|benchmark|cluster|hardware|logistics/.test(blob)) ||
    (/relativity|electrodynamics of moving|elektrodynamik|feldgleichungen der gravitation|invariante variationsprobleme|quantisierung als eigenwertproblem|schrödinger|\bdirac\b|heisenberg|matrix mechanics|yang-mills|broken symmetries|question of parity conservation|black hole explosions|maldacena|ads\/cft|\bbell\b.*einstein podolsky|\bnash\b|equilibrium points|impossibility|\barrow\b|syntactic structures|\blisp\b|unentscheidbare|incompleteness|computable numbers|mathematical theory of communication/.test(
      titleLo
    ) &&
      !/eclipse|\bligo\b|telescope|collider|experimental test/.test(titleLo));

  const isAncientMathTable =
    (disc === 'math_pure' || disc === 'ling_hist') &&
    /plimpton|rhind|jiuzhang|nine chapters|liber abaci|āryabhaṭīya|aṣṭādhyāyī|panini/.test(blob);

  if (isAncientMathTable) {
    emp = clampInt(64 + j(22, 8), 52, 76);
  } else if (isPureConceptualNoData) {
    emp = clampInt(40 + j(23, 10), 26, 58);
  } else if (/silent spring/.test(titleLo)) {
    emp = clampInt(114 + j(23, 6), 106, 124);
  } else if (isPublicNarrativeOrAwakeningBook) {
    emp = clampInt(84 + j(23, 10), 68, 102);
  } else if (isTheoreticalSciMonograph) {
    const fieldSynthesis = /island biogeography|neutral theory|genetics and the origin|systematics and the origin|^biodiversity$/.test(
      titleLo
    )
      ? 22
      : 0;
    emp = clampInt(72 + fieldSynthesis + j(23, 9), 56, 108);
  } else if (/treatise of the scurvy/.test(titleLo)) {
    // James Lind's 1753 HMS Salisbury trial had N = 12 sailors!
    emp = clampInt(68 + j(23, 5), 60, 76);
  } else if (isPureMethodOrStatisticalEstimator) {
    const mlBench = /adam:|back-propagating|support-vector|random forests|gradient boosting/.test(titleLo) ? 38 : 0;
    emp = clampInt(56 + mlBench + j(23, 9), 44, 112);
  } else if (isTextbookOrCommitteeSpec) {
    emp = clampInt(72 + j(24, 10), 58, 88);
  } else if (isAssayOrSoftwareToolkit) {
    emp = clampInt(92 + j(24, 12), 74, 118);
  } else if (disc === 'arxiv_weird') {
    emp = clampInt(52 + j(24, 18), 30, 82);
  } else if (isMegaScaleModern) {
    const planetaryBonus =
      /smallpox and its eradication|human genome|atlas collaboration|\bligo\b|global burden|mortality by cause|ipcc|sloan digital sky|imagenet/.test(
        blob
      )
        ? 4
        : 0;
    emp = clampInt(peak + planetaryBonus + j(25, 3), Math.min(152, peak - 4), 179);
  } else if (isQuantSocialOrEpi) {
    const pre1945Scale = year < 1945 ? -28 : 0;
    emp = clampInt(Math.min(152, peak) + pre1945Scale + j(26, 8), Math.min(108, peak - 14), 168);
  } else if (isEarlyStatSocial) {
    emp = clampInt(116 + j(27, 6), 106, 126);
  } else if (isManifestoOrCriticalSocial) {
    const hasFieldOrArchive =
      /great american cities|jacobs|foucault|surveiller|archive|communities|consent|second shift|jim crow|mushroom|banker to the poor/.test(
        blob
      );
    emp = hasFieldOrArchive
      ? clampInt(84 + j(28, 9), 70, 98)
      : clampInt(46 + j(28, 11), 32, 62);
  } else if (
    [
      'anthro_ecol',
      'law_rights',
      'psych_behav',
      'med_psyc',
      'ling_hist',
      'econ_pol',
      'econ_dev',
      'econ_mac',
      'econ_int',
      'econ_beh',
      'econ_urb',
      'fin_mkt',
      'acct_aud',
      'mgmt_org',
      'soc_net',
      'econ_game',
      'pol_gov',
      'int_rel',
      'edu_ped',
      'dem_geo',
      'crim_pen',
      'comm_jour',
      'hist_wor',
      'hist_sci',
      'arch_ant',
      'arch_urb',
      'ind_des',
      'mus_acou',
    ].includes(disc)
  ) {
    const largeHistoricalOrMarketData =
      /wealth of nations|kapital|guns, germs|ostrom|commons|great transformation|démocratie en amérique|democracy in america|protestant|shiji|zizhi tongjian|méditerranée|mediterranean|decline and fall|neanderthal|paleogenom|fama|french|census|demograph/.test(
        blob
      );
    emp = largeHistoricalOrMarketData
      ? clampInt(106 + j(29, 10), 90, 126)
      : clampInt(76 + j(29, 11), 58, 98);
  } else if (year < 500) {
    const majorCatalog = /almagest|ptolemy|historia animalium|phyton|shanghan|materia medica|bencaojing|naturalis historia/.test(
      blob
    );
    emp = majorCatalog ? clampInt(86 + j(30, 6), 76, 94) : clampInt(62 + j(30, 9), 46, 78);
  } else if (year < 1450) {
    emp = clampInt(78 + j(31, 10), 62, 96);
  } else if (year < 1700) {
    const grandCompendium = /bencao gangmu|compendium of materia|nongzheng quanshu|tiangong kaiwu/.test(blob);
    const orbitalOrAnatomy = /astronomia nova|principia|fabrica|tycho/.test(blob);
    emp = grandCompendium
      ? clampInt(132 + j(32, 4), 126, 138)
      : orbitalOrAnatomy
      ? clampInt(108 + j(32, 7), 98, 118)
      : clampInt(88 + j(32, 8), 76, 104);
  } else if (year < 1900) {
    const globalVoyageOrBreeding =
      /origin of species|darwin|principles of geology|lyell|mendel|periodic|mendeleev|systema naturae/.test(blob);
    emp = globalVoyageOrBreeding
      ? clampInt(126 + j(33, 7), 116, 136)
      : clampInt(92 + j(33, 11), 74, 112);
  } else if (year < 1945) {
    const petriDish = /penicillium|penicillin|fleming/.test(blob);
    emp = petriDish ? clampInt(78 + j(34, 5), 72, 86) : clampInt(106 + j(34, 12), 86, 126);
  } else if (workKind === 'patent') {
    emp = clampInt(108 + j(35, 14), 86, 136);
  } else {
    const compactClassic =
      /deoxyribose nucleic acid|double helix|atomically thin carbon|graphene|bitcoin:|mouse|engelbart|packet network|relational model/.test(
        titleLo
      );
    emp = compactClassic
      ? clampInt(90 + j(36, 10), 76, 106)
      : clampInt(peak - 16 + j(2, 11), 98, 162);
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
 * Evaluates a work's overall quality from its sorted signature strengths so a work can achieve high
 * merit through ANY authentic combination of virtues (e.g. planetary Empirical Scale + Rigor for WHO
 * Smallpox eradication; formal Rigor + Clarity for Euclid; Zeitgeist + Clarity for a manifesto; or
 * Citation + Rigor for Kaplan-Meier) without forcing all 6 dimensions to be inflated.
 */
export function computeSignatureWeightedScore(
  axes: readonly { key: string; score: number }[]
): number {
  const sorted = axes.map(ax => ax.score).sort((a, b) => b - a);
  const s0 = sorted[0] ?? 60;
  const s1 = sorted[1] ?? 60;
  const s2 = sorted[2] ?? 60;
  const s3 = sorted[3] ?? 60;
  const s4 = sorted[4] ?? 60;
  const s5 = sorted[5] ?? 60;

  return 0.35 * s0 + 0.27 * s1 + 0.18 * s2 + 0.10 * s3 + 0.06 * s4 + 0.04 * s5;
}

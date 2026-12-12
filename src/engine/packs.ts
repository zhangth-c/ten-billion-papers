import { DISCIPLINES } from '../data/disciplines.ts';
import { ERA_ID_BOUNDS } from '../data/eras.ts';
import { FAMOUS_BY_ID, FAMOUS_PAPERS } from '../data/famousPapers.ts';
import { getAgentModel, getEffortDef } from '../data/models.ts';
import type {
  AgentModelId,
  AgentPathologyId,
  DisciplineCategory,
  EffortLevel,
  MediumStyle,
  PaperCard,
  RarityTier,
  WorkKind,
} from '../data/types.ts';
import { cryptoUniform, paperIdInGiftBlock, weightedPick } from './bigintRNG.ts';
import { generatePaperCard } from './paperGenerator.ts';
import { EXPANDED_PACK_KINDS } from './packsExpansion.ts';

export type ShelfTier = 'normal' | 'blue' | 'purple' | 'gold';
export type PackWeightMode = 'normal' | 'blueThematic' | 'rarePlus' | 'purpleOral' | 'srPlus';

export interface PackKindDef {
  id: string;
  nameEn: string;
  nameZh: string;
  subtitleEn: string;
  subtitleZh: string;
  shelf: ShelfTier;
  mediumStyle: MediumStyle;
  weightMode?: PackWeightMode;
  weights?: [number, number, number, number, number];
  defaultCards: number;
  famousOnly?: boolean;
  eponymous?: boolean;
  minGrade?: number;
  eraFilter?: string[];
  disciplineFilter?: string[];
  categoryFilter?: DisciplineCategory;
  workKindFilter?: WorkKind;
}

// Exact 1:1 rarity curve parity with STRATA: 1 in 5 Billion!
export const LEVEL_START_WEIGHTS: [number, number, number, number, number] = [40000, 10000, 400, 20, 1];
export const LEVEL_REF_WEIGHTS: [number, number, number, number, number] = [1000, 500, 100, 10, 1];
export const LEVEL_REFERENCE = 100;

function rawLevelWeights(lv: number): [number, number, number, number, number] {
  const k = 0.045;
  const t =
    (1 - Math.exp(-k * (Math.max(1, lv) - 1))) /
    (1 - Math.exp(-k * (LEVEL_REFERENCE - 1)));
  const clampedT = Math.min(1.18, Math.max(0, t));
  return LEVEL_START_WEIGHTS.map(
    (a, i) => Math.pow(a, Math.max(0, 1 - clampedT)) * Math.pow(LEVEL_REF_WEIGHTS[i], clampedT)
  ) as [number, number, number, number, number];
}

function normalizeShares(w: readonly number[]): [number, number, number, number, number] {
  const s = w.reduce((a, b) => a + b, 0);
  return w.map(x => x / s) as [number, number, number, number, number];
}

export function getLevelWeights(lv: number): [number, number, number, number, number] {
  return normalizeShares(rawLevelWeights(lv));
}

export interface RarityChoiceContext {
  modelId?: AgentModelId;
  effort?: EffortLevel;
  agentsMdOn?: boolean;
  mcpOn?: boolean;
  subagentsOn?: boolean;
  deskPolishBonus?: number;
  pathology?: AgentPathologyId;
  contextPressure01?: number;
}

const CHOICE_TIER_EXPONENTS: readonly [number, number, number, number, number] = [
  -0.32,
  0.24,
  0.42,
  0.5,
  0.56,
];

export function computeChoiceQualityMultiplier(ctx?: RarityChoiceContext): number {
  if (!ctx) return 1.0;
  let lift = 0;

  if (ctx.modelId) {
    const model = getAgentModel(ctx.modelId);
    lift += (model.gradePolishBonus - 0.03) * 0.65;
  }
  if (ctx.effort) {
    if (ctx.effort === 'low') lift -= 0.055;
    else if (ctx.effort === 'high') lift += 0.045;
    else if (ctx.effort === 'ultrathink') lift += 0.105;
  }
  if (ctx.agentsMdOn) lift += 0.025;
  if (ctx.mcpOn) lift += 0.04;
  if (ctx.subagentsOn) lift += 0.045;
  if (ctx.deskPolishBonus && ctx.deskPolishBonus > 0) {
    lift += Math.min(0.14, ctx.deskPolishBonus * 0.35);
  }
  if (ctx.contextPressure01 !== undefined && ctx.contextPressure01 >= 0.8) {
    lift -= 0.05;
  }
  if (ctx.pathology && ctx.pathology !== 'none') {
    if (ctx.pathology === 'reward_hacking' || ctx.pathology === 'hallucinated_ref') {
      lift -= 0.2;
    } else if (ctx.pathology === 'sycophancy' || ctx.pathology === 'context_rot') {
      lift -= 0.16;
    } else {
      lift -= 0.12;
    }
  }

  return Math.max(0.72, Math.min(1.48, 1 + lift));
}

function applyChoiceTilt(
  baseShares: readonly [number, number, number, number, number],
  q: number
): [number, number, number, number, number] {
  if (Math.abs(q - 1) < 1e-6) return [...baseShares] as [number, number, number, number, number];
  const tilted = baseShares.map((w, idx) =>
    w <= 0 ? 0 : w * Math.pow(q, CHOICE_TIER_EXPONENTS[idx])
  );
  return normalizeShares(tilted);
}

export function resolveBasePackWeights(
  kind: PackKindDef,
  playerLevel: number
): [number, number, number, number, number] {
  if (kind.weights) {
    const lvMastery = 1 + Math.min(0.08, Math.max(0, playerLevel - 1) * 0.0008);
    return applyChoiceTilt(normalizeShares(kind.weights), lvMastery);
  }
  const [wN, wR, wSR, wSSR, wUR] = getLevelWeights(playerLevel);
  const mode: PackWeightMode =
    kind.weightMode ??
    (kind.shelf === 'blue' ? 'blueThematic' : kind.shelf === 'purple' ? 'purpleOral' : 'normal');
  switch (mode) {
    case 'rarePlus':
      return normalizeShares([0, wR, wSR, wSSR, wUR]);
    case 'srPlus':
      return normalizeShares([0, 0, wSR, wSSR, wUR]);
    case 'blueThematic':
      return normalizeShares([wN * 0.42, wR * 1.45, wSR * 1.85, wSSR * 1.35, wUR * 1.15]);
    case 'purpleOral':
      return normalizeShares([wN * 0.15, wR * 1.65, wSR * 4.2, wSSR * 2.2, wUR * 1.35]);
    case 'normal':
    default:
      return [wN, wR, wSR, wSSR, wUR];
  }
}

export function resolvePackWeights(
  kind: PackKindDef,
  playerLevel: number,
  ctx?: RarityChoiceContext
): [number, number, number, number, number] {
  const base = resolveBasePackWeights(kind, playerLevel);
  const q = computeChoiceQualityMultiplier(ctx);
  return applyChoiceTilt(base, q);
}

export const PACK_KINDS: Record<string, PackKindDef> = {
  // === Core & Rarity Boosters ===
  arxivSpark: {
    id: 'arxivSpark',
    nameEn: 'Midnight arXiv Prompt',
    nameZh: '午夜 arXiv 灵感草稿',
    subtitleEn: 'Open-topic manuscript across 5,000 years of knowledge',
    subtitleZh: '跨越五千年人类学术史的自由课题手稿',
    shelf: 'normal',
    mediumStyle: 'arxivPreprint',
    weightMode: 'normal',
    defaultCards: 1,
  },
  peerGrant: {
    id: 'peerGrant',
    nameEn: 'NSF / ERC Funded Grant',
    nameZh: '重点科研基金课题包',
    subtitleEn: '3 guaranteed R+ peer-reviewed publications',
    subtitleZh: '保底 3 篇 R 级及以上同行评审佳作',
    shelf: 'blue',
    mediumStyle: 'classicJournal',
    weightMode: 'rarePlus',
    defaultCards: 3,
    minGrade: 2,
  },
  oralDossier: {
    id: 'oralDossier',
    nameEn: 'Spotlight Oral Dossier',
    nameZh: '顶会 Oral 特邀卷宗',
    subtitleEn: 'Guaranteed SR+ field-shaping Oral paper',
    subtitleZh: '保底 SR 级及以上顶会口头报告里程碑',
    shelf: 'purple',
    mediumStyle: 'conferenceOral',
    weightMode: 'srPlus',
    defaultCards: 1,
    minGrade: 3,
  },
  deadlineBlitz: {
    id: 'deadlineBlitz',
    nameEn: '10-Paper Conference Blitz',
    nameZh: '截稿夜十连冲刺箱',
    subtitleEn: '10 guaranteed R+ submissions before 23:59 AoE',
    subtitleZh: '截稿前压线十连发（全保底 R 级以上）',
    shelf: 'purple',
    mediumStyle: 'conferenceOral',
    weightMode: 'rarePlus',
    defaultCards: 10,
    minGrade: 2,
  },
  stockholmGold: {
    id: 'stockholmGold',
    nameEn: 'Stockholm Nobel Envelope',
    nameZh: '斯德哥尔摩诺奖泥封金函',
    subtitleEn: 'Guaranteed SSR or UR civilization breakthrough',
    subtitleZh: '保底 SSR 或 UR 级改写人类文明进程巨著',
    shelf: 'gold',
    mediumStyle: 'nobelMonograph',
    weights: [0, 0, 0, 96, 4],
    defaultCards: 1,
    minGrade: 4,
  },
  canonVault: {
    id: 'canonVault',
    nameEn: 'Historic Canon Vault',
    nameZh: '人类学术史传世名篇金库',
    subtitleEn: 'Guaranteed real historic famous work (96% SSR / 4% UR)',
    subtitleZh: '100% 必出真实人类历史传世名篇（SSR / UR）！',
    shelf: 'gold',
    mediumStyle: 'nobelMonograph',
    famousOnly: true,
    weights: [0, 0, 0, 96, 4],
    defaultCards: 1,
    minGrade: 4,
  },
  famousReprint: {
    id: 'famousReprint',
    nameEn: 'Great Works Reprint Folio',
    nameZh: '人类学术史经典名篇复刻集',
    subtitleEn: 'Guaranteed real famous work from history (SR–UR)',
    subtitleZh: '100% 必出真实人类历史经典论文、专著或专利',
    shelf: 'purple',
    mediumStyle: 'royalFolio',
    famousOnly: true,
    weightMode: 'srPlus',
    defaultCards: 1,
    minGrade: 3,
  },
  firstAuthor: {
    id: 'firstAuthor',
    nameEn: 'First-Author Dedication Grant',
    nameZh: '第一作者冠名特批课题',
    subtitleEn: 'Publishes an R+ paper with YOUR name as First Author!',
    subtitleZh: '将你的名字署为第一作者正式发表传世论文！',
    shelf: 'purple',
    mediumStyle: 'conferenceOral',
    eponymous: true,
    weightMode: 'rarePlus',
    defaultCards: 1,
    minGrade: 2,
  },

  // === Iconic Thematic & Discipline Packs ===
  transformersPack: {
    id: 'transformersPack',
    nameEn: '2017 Attention & Scaling Rig',
    nameZh: '注意力与大模型 Scaling 课题',
    subtitleEn: 'Transformers, LLMs, RLHF & Deep Learning breakthroughs',
    subtitleZh: '聚焦 Transformer、大模型对齐与深度学习核心突破',
    shelf: 'purple',
    mediumStyle: 'conferenceOral',
    eraFilter: ['deep_learning', 'foundation', 'singularity'],
    disciplineFilter: ['cs_nlp', 'cs_rl', 'cs_cv'],
    minGrade: 2,
    defaultCards: 2,
  },
  visionDiffusion: {
    id: 'visionDiffusion',
    nameEn: 'Vision & Diffusion Studio',
    nameZh: '视觉卷积与生成扩散画室',
    subtitleEn: 'CNNs, ResNets, Diffusion, CLIP & 3D Gaussians',
    subtitleZh: '计算机视觉、残差网络、扩散模型与三维重建',
    shelf: 'blue',
    mediumStyle: 'conferenceOral',
    disciplineFilter: ['cs_cv'],
    minGrade: 2,
    defaultCards: 2,
  },
  agenticSwarm: {
    id: 'agenticSwarm',
    nameEn: '2026 Agentic Harness Prompt',
    nameZh: '2026 智能体工程与强化博弈包',
    subtitleEn: 'RL self-play, context engineering, subagents & swarms',
    subtitleZh: '强化自我博弈、上下文工程与多智能体蜂群',
    shelf: 'blue',
    mediumStyle: 'arxivPreprint',
    disciplineFilter: ['cs_rl', 'cs_robo', 'arxiv_weird'],
    defaultCards: 3,
  },
  turingCrypto: {
    id: 'turingCrypto',
    nameEn: 'Bletchley & STOC Theory Tape',
    nameZh: '图灵纸带与密码复杂性卷宗',
    subtitleEn: 'Computability, P vs NP, zero-knowledge & RSA cryptography',
    subtitleZh: '可计算性理论、P vs NP、零知识证明与现代密码学',
    shelf: 'blue',
    mediumStyle: 'bellMemo',
    disciplineFilter: ['cs_theory', 'cs_sys'],
    minGrade: 2,
    defaultCards: 2,
  },
  annusMirabilis: {
    id: 'annusMirabilis',
    nameEn: '1905 Bern Patent Office Envelope',
    nameZh: '1905 伯尔尼奇迹年物理信封',
    subtitleEn: 'Relativity, Quantum Mechanics, QED & Black Holes',
    subtitleZh: '狭义/广义相对论、量子力学、费曼图与黑洞引力波',
    shelf: 'purple',
    mediumStyle: 'classicJournal',
    eraFilter: ['quantum', 'information', 'deep_learning'],
    disciplineFilter: ['phys_rel', 'phys_quant', 'phys_astro'],
    minGrade: 3,
    defaultCards: 2,
  },
  pureMathChalk: {
    id: 'pureMathChalk',
    nameEn: 'Millennium Chalkboard Folio',
    nameZh: '千禧年纯粹数学黑板手稿',
    subtitleEn: 'Primes, Riemann ζ, Topology, Elliptic Curves & Logic',
    subtitleZh: '素数分布、黎曼猜想、代数拓扑与不完备定理',
    shelf: 'blue',
    mediumStyle: 'classicJournal',
    disciplineFilter: ['math_pure', 'math_prob', 'phil_logic'],
    minGrade: 2,
    defaultCards: 2,
  },
  doubleHelixLab: {
    id: 'doubleHelixLab',
    nameEn: 'Cavendish & CRISPR Wet-Lab Box',
    nameZh: '双螺旋与基因魔剪实验记录本',
    subtitleEn: 'DNA structure, CRISPR-Cas9, AlphaFold & mRNA therapeutics',
    subtitleZh: 'DNA双螺旋、CRISPR基因编辑、蛋白质折叠与临床新药',
    shelf: 'purple',
    mediumStyle: 'classicJournal',
    disciplineFilter: ['bio_mol', 'med_clin', 'bio_neuro'],
    minGrade: 2,
    defaultCards: 2,
  },
  alexandriaScroll: {
    id: 'alexandriaScroll',
    nameEn: 'Library of Alexandria Papyrus',
    nameZh: '亚历山大图书馆莎草古卷',
    subtitleEn: '3000 BCE–1450 CE: Cuneiform, Euclid, Archimedes & Baghdad Codices',
    subtitleZh: '巴比伦泥板、欧几里得、九章算术与智慧宫羊皮卷',
    shelf: 'blue',
    mediumStyle: 'papyrus',
    eraFilter: ['ancient', 'medieval'],
    minGrade: 2,
    defaultCards: 2,
  },
  royalSocietyWax: {
    id: 'royalSocietyWax',
    nameEn: 'Royal Society Wax-Sealed Folio',
    nameZh: '皇家学会火漆封印手稿',
    subtitleEn: '1450–1900: Copernicus, Newton, Euler, Gauss, Darwin & Maxwell',
    subtitleZh: '哥白尼、牛顿、欧拉、高斯、达尔文与麦克斯韦黄金时代',
    shelf: 'purple',
    mediumStyle: 'royalFolio',
    eraFilter: ['renaissance', 'enlightenment', 'industrial'],
    minGrade: 3,
    defaultCards: 2,
  },
  bellLabsMemo: {
    id: 'bellLabsMemo',
    nameEn: 'Bell Labs & CERN Technical Memo',
    nameZh: '贝尔实验室与欧洲核子备忘录',
    subtitleEn: 'Shannon Entropy, Transistors, UNIX, TCP/IP & World Wide Web',
    subtitleZh: '香农信息论、冯诺依曼架构、TCP/IP 与万维网诞生',
    shelf: 'blue',
    mediumStyle: 'bellMemo',
    eraFilter: ['information', 'algorithms'],
    defaultCards: 3,
  },
  darwinGalapagos: {
    id: 'darwinGalapagos',
    nameEn: 'Beagle Naturalist & Earth Core',
    nameZh: '小猎犬号博物与地球演化考察箱',
    subtitleEn: 'Evolution, paleobiology, chaos butterfly & planetary climate',
    subtitleZh: '物种起源、深时古生物演化、混沌蝴蝶效应与板块构造',
    shelf: 'normal',
    mediumStyle: 'classicJournal',
    disciplineFilter: ['bio_evol', 'earth_clim'],
    defaultCards: 3,
  },
  econNashPack: {
    id: 'econNashPack',
    nameEn: 'Game Theory & Cypherpunk Ledger',
    nameZh: '纳什博弈与密码朋克白皮书',
    subtitleEn: 'Nash Equilibrium, Prospect Theory, Black-Scholes & Bitcoin',
    subtitleZh: '纳什均衡、前景理论、柠檬市场与去中心化账本',
    shelf: 'blue',
    mediumStyle: 'classicJournal',
    disciplineFilter: ['econ_game', 'soc_net'],
    defaultCards: 3,
  },
  materialsQuantum: {
    id: 'materialsQuantum',
    nameEn: 'Graphene & Superconductor Wafer',
    nameZh: '石墨烯与凝聚态超导晶圆盒',
    subtitleEn: 'Scotch-tape graphene, magic-angle twistronics & catalysts',
    subtitleZh: '单层石墨烯、魔角超导、量子化学键与芯片材料',
    shelf: 'normal',
    mediumStyle: 'classicJournal',
    disciplineFilter: ['mat_sci', 'chem_org', 'phys_cond'],
    defaultCards: 3,
  },
  rosettaPhilology: {
    id: 'rosettaPhilology',
    nameEn: 'Rosetta & Syntactic Tree Rubbing',
    nameZh: '罗塞塔拓片与语言哲学手札',
    subtitleEn: 'Hieroglyph decipherment, Chomsky grammars & Chinese Room',
    subtitleZh: '古文字破译、生成语法句法树与心灵哲学思辨',
    shelf: 'normal',
    mediumStyle: 'papyrus',
    disciplineFilter: ['ling_hist', 'phil_logic'],
    defaultCards: 3,
  },
  sigbovikFever: {
    id: 'sigbovikFever',
    nameEn: '3:59 AM SIGBOVIK Fever Dream',
    nameZh: '凌晨四点 SIGBOVIK 整活神刊',
    subtitleEn: '0-word Writer’s Block, $200 tip benchmarks & Ralph Loops!',
    subtitleZh: '零字数卡壳报告、200美元小费玄学与删测试奇闻录！',
    shelf: 'blue',
    mediumStyle: 'arxivPreprint',
    disciplineFilter: ['arxiv_weird'],
    minGrade: 2,
    defaultCards: 2,
  },
  patentBlueprint: {
    id: 'patentBlueprint',
    nameEn: 'Patent Office Blueprint Tube',
    nameZh: '专利局发明蓝图筒',
    subtitleEn: 'Historic & frontier patents across engines, chips, telecom & biotech',
    subtitleZh: '蒸汽机、电话、晶体管、激光、芯片与基因编辑传世专利',
    shelf: 'blue',
    mediumStyle: 'bellMemo',
    workKindFilter: 'patent',
    minGrade: 2,
    defaultCards: 2,
  },
  greatTreatises: {
    id: 'greatTreatises',
    nameEn: 'Great Books & Treatises Trunk',
    nameZh: '人类思想传世典籍书箱',
    subtitleEn: 'Monumental books, social manifestos & foundational monographs',
    subtitleZh: '跨越五千年的社会契约、思想宣言、科学巨著与学科专著',
    shelf: 'purple',
    mediumStyle: 'royalFolio',
    workKindFilter: 'book',
    minGrade: 2,
    defaultCards: 2,
  },
  publicHealthCohort: {
    id: 'publicHealthCohort',
    nameEn: 'Public Health & Epidemiology Cohort',
    nameZh: '公共卫生与流行病学世代卷宗',
    subtitleEn: 'Sanitation, Whitehall cohorts, Framingham, DALYs & health equity',
    subtitleZh: '宽街水泵、怀特霍尔社会梯度、弗雷明汉队列与全民健康公平',
    shelf: 'blue',
    mediumStyle: 'classicJournal',
    disciplineFilter: ['pub_health', 'med_clin'],
    minGrade: 2,
    defaultCards: 3,
  },
  socialIdeologyPress: {
    id: 'socialIdeologyPress',
    nameEn: 'Social Contract & Ideology Manifesto',
    nameZh: '社会思潮与意识形态宣言集',
    subtitleEn: 'Liberty, feminism, sociology, media consent, law & civil rights',
    subtitleZh: '社会契约、论自由、第二性、想象的共同体、规训权力与法理平权',
    shelf: 'purple',
    mediumStyle: 'royalFolio',
    disciplineFilter: ['soc_ideo', 'law_rights', 'psych_behav', 'anthro_ecol'],
    minGrade: 2,
    defaultCards: 3,
  },
  politicalEconomyLedger: {
    id: 'politicalEconomyLedger',
    nameEn: 'Political Economy & Inequality Archive',
    nameZh: '政治经济学与贫富民生档案',
    subtitleEn: 'Capital r > g, famines & freedom, gender gap, commons & planetary limits',
    subtitleZh: '21世纪资本论、饥荒与自由、性别薪资差、公地治理与增长的极限',
    shelf: 'blue',
    mediumStyle: 'classicJournal',
    disciplineFilter: ['econ_pol', 'econ_game', 'anthro_ecol'],
    minGrade: 2,
    defaultCards: 3,
  },
  civicSociety: {
    id: 'civicSociety',
    nameEn: 'Civic Society & Ideology Reader',
    nameZh: '公民社会与时代思潮读本',
    subtitleEn: 'Sociology, political thought, psychology, media & civil rights',
    subtitleZh: '社会学、政治思潮、群体心理、大众传播与权利法治',
    shelf: 'normal',
    mediumStyle: 'royalFolio',
    disciplineFilter: ['soc_ideo', 'econ_pol', 'psych_behav', 'law_rights', 'anthro_ecol'],
    defaultCards: 3,
  },
  sanitaryCohort: {
    id: 'sanitaryCohort',
    nameEn: 'Public Health & Sanitary Survey',
    nameZh: '公共卫生与人群健康调查',
    subtitleEn: 'Epidemiology cohorts, clean water, social medicine & longevity',
    subtitleZh: '流行病学队列、清洁卫生、社会医学与人群预期寿命',
    shelf: 'normal',
    mediumStyle: 'classicJournal',
    disciplineFilter: ['pub_health', 'soc_net'],
    defaultCards: 3,
  },
  ...EXPANDED_PACK_KINDS,
};

export function parsePackKey(packKey: string): { kind: PackKindDef; count: number } {
  const [id, nStr] = String(packKey).split(':');
  const kind = PACK_KINDS[id] ?? PACK_KINDS.arxivSpark;
  const count = Math.max(1, Number(nStr) || kind.defaultCards);
  return { kind, count };
}

function rollRarityTier(weights: readonly number[]): RarityTier {
  const pairs = weights.map((w, i) => [w, i as RarityTier] as [number, RarityTier]);
  return weightedPick(pairs, cryptoUniform);
}

function rollVenueGrade(
  kind: PackKindDef,
  tier: RarityTier,
  modelId: AgentModelId,
  effort: EffortLevel,
  deskPolishBonus = 0
): number {
  const model = getAgentModel(modelId);
  const eff = getEffortDef(effort);
  const minG = kind.minGrade ?? 0;

  // Base venue grade expectation rises with rarity tier + model polish + effort + active skills
  const u = cryptoUniform();
  const upgradeBoost = model.gradePolishBonus + eff.gradeBonus + deskPolishBonus;
  let g =
    tier >= 4
      ? 4
      : tier === 3
      ? u < 0.55 + upgradeBoost ? 4 : 3
      : tier === 2
      ? u < 0.25 + upgradeBoost ? 3 : 2
      : tier === 1
      ? u < 0.18 + upgradeBoost ? 3 : u < 0.72 + upgradeBoost ? 2 : 1
      : u < 0.08 + upgradeBoost * 0.6
      ? 2
      : u < 0.72 + upgradeBoost
      ? 1
      : 0;
  return Math.max(minG, Math.min(4, g));
}

export interface DrawContextOpts extends RarityChoiceContext {
  eponymName?: string;
}

// Draws a single PaperCard matching the pack's era, discipline & rarity filters with ZERO duplicates against ownedKeys!
export function drawFromPackKind(
  kind: PackKindDef,
  playerLevel: number,
  ownedKeys: Set<string>,
  opts?: DrawContextOpts
): PaperCard {
  const modelId: AgentModelId = opts?.modelId ?? 'gpt-astra';
  const effort: EffortLevel = opts?.effort ?? 'medium';
  const weights = resolvePackWeights(kind, playerLevel, opts);
  const targetTier = rollRarityTier(weights);

  const ownedPaperIds = new Set<number>();
  for (const k of ownedKeys) {
    const pid = Number(String(k).split(':')[0]);
    if (Number.isFinite(pid) && pid > 0) ownedPaperIds.add(pid);
  }

  // Gemini gives an extra boost to discovering real Famous Historical Canon papers!
  const modelFamousBoost = modelId === 'gemini-carbon' ? 0.12 : 0;
  const famousChance = kind.eponymous
    ? 0
    : kind.famousOnly
    ? 1.0
    : [0, 0.20, 0.42, 0.74, 0.93][targetTier] + (targetTier >= 2 ? modelFamousBoost : 0);

  if (cryptoUniform() < famousChance) {
    const matchesFamous = (fp: (typeof FAMOUS_PAPERS)[number]): boolean => {
      if (kind.eraFilter && !kind.eraFilter.includes(fp.eraId)) return false;
      if (kind.disciplineFilter && !kind.disciplineFilter.includes(fp.disciplineId)) return false;
      if (kind.categoryFilter) {
        const d = DISCIPLINES.find(x => x.id === fp.disciplineId);
        if (d && d.category !== kind.categoryFilter) return false;
      }
      if (kind.workKindFilter) {
        const wk =
          fp.workKind ??
          (/\bPatent\b/i.test(fp.venue)
            ? 'patent'
            : /\b(Folio|Octavo|Quarto|Codex|Press|Murray|Treatise)\b/i.test(fp.venue)
            ? 'book'
            : 'paper');
        if (wk !== kind.workKindFilter) return false;
      }
      return true;
    };

    const minCanonTier = kind.famousOnly && !kind.weights ? 2 : 1;
    const desiredTier = Math.max(minCanonTier, targetTier);
    let pool = FAMOUS_PAPERS.filter(
      fp => !ownedPaperIds.has(fp.paperId) && fp.meritTier === desiredTier && matchesFamous(fp)
    );
    if (pool.length === 0 && kind.famousOnly) {
      pool = FAMOUS_PAPERS.filter(fp => !ownedPaperIds.has(fp.paperId) && matchesFamous(fp));
    }
    if (pool.length === 0 && kind.famousOnly) {
      pool = FAMOUS_PAPERS.filter(fp => !ownedPaperIds.has(fp.paperId));
    }

    if (pool.length > 0) {
      const picked = pool[Math.floor(cryptoUniform() * pool.length)];
      return generatePaperCard(picked.paperId, picked.preferredGrade, {
        authoredByModel: modelId,
        authoredEffort: effort,
      });
    }
  }

  // Procedural draw across 10,000,000,000 papers using O(1) bijective Gift Block jump + rejection filter
  const grade = rollVenueGrade(kind, targetTier, modelId, effort, opts?.deskPolishBonus ?? 0);

  for (let attempt = 0; attempt < 460; attempt++) {
    let candidateId: number;
    if (targetTier >= 1) {
      candidateId = paperIdInGiftBlock(targetTier, cryptoUniform());
    } else if (kind.eraFilter && kind.eraFilter.length > 0) {
      const eId = kind.eraFilter[Math.floor(cryptoUniform() * kind.eraFilter.length)];
      const b = ERA_ID_BOUNDS.find(x => x.eraId === eId) ?? ERA_ID_BOUNDS[9];
      candidateId = b.startId + Math.floor(cryptoUniform() * (b.endId - b.startId + 1));
    } else {
      candidateId = 1 + Math.floor(cryptoUniform() * 10_000_000_000);
    }

    if (ownedPaperIds.has(candidateId) || FAMOUS_BY_ID.has(candidateId)) continue;

    const card = generatePaperCard(candidateId, grade, {
      eponymName: opts?.eponymName,
      authoredByModel: modelId,
      authoredEffort: effort,
    });

    if (kind.eraFilter && !kind.eraFilter.includes(card.eraId) && attempt < 340) continue;
    if (kind.disciplineFilter && !kind.disciplineFilter.includes(card.disciplineId) && attempt < 390) {
      continue;
    }
    if (kind.categoryFilter && card.category !== kind.categoryFilter && attempt < 340) continue;
    if (kind.workKindFilter && card.workKind !== kind.workKindFilter && attempt < 410) continue;

    return card;
  }

  // Ultimate fallback guaranteed unowned ID
  let fallbackId = 1 + Math.floor(cryptoUniform() * 10_000_000_000);
  while (ownedPaperIds.has(fallbackId)) {
    fallbackId = (fallbackId % 10_000_000_000) + 1;
  }
  return generatePaperCard(fallbackId, grade, {
    eponymName: opts?.eponymName,
    authoredByModel: modelId,
    authoredEffort: effort,
  });
}

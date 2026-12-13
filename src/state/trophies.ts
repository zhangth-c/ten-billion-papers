import type { PaperCard, RarityTier } from '../data/types.ts';
import {
  getAllCollectedPapers,
  getLiveScholarHIndex,
  type GameState,
} from './store.ts';

export type TrophyCategory = 'prize' | 'career';

export interface TrophyTierDef {
  goal: number;
  grade: RarityTier; // 0=Bronze, 1=Silver, 2=Gold, 3=Laureate, 4=Immortal
}

export interface TrophyTrackDef {
  id: string;
  category: TrophyCategory;
  icon: string;
  nameEn: string;
  nameZh: string;
  descEn: string;
  descZh: string;
  tiers: readonly TrophyTierDef[];
  measure: (ctx: TrophyEvalContext) => number;
}

export const CUP_GRADE_NAMES_EN = ['Bronze', 'Silver', 'Gold', 'Laureate', 'Immortal'] as const;
export const CUP_GRADE_NAMES_ZH = ['青铜', '白银', '黄金', '桂冠', '不朽'] as const;

export interface TrophyEvalContext {
  state: GameState;
  cards: PaperCard[];
  totalPapers: number;
  byTier: [number, number, number, number, number];
  famousCount: number;
  booksCount: number;
  patentsCount: number;
  grade3PlusCount: number;
  grade4Count: number;
  pre1900Count: number;
  highEmpCount: number;
  highMemeOrWeirdCount: number;
  distinctEras: number;
  distinctDisciplines: number;
  distinctModelsUsed: number;
  hIndex: number;
  byDiscRPlus: Record<string, number>;
  byDiscSRPlus: Record<string, number>;
  mathHighRigorSRPlus: number;
  draperEngCount: number;
}

function t(goals: [number, RarityTier][]): readonly TrophyTierDef[] {
  return goals.map(([goal, grade]) => ({ goal, grade }));
}

function sumDiscs(map: Record<string, number>, ids: readonly string[]): number {
  let s = 0;
  for (const id of ids) s += map[id] ?? 0;
  return s;
}

export function buildTrophyContext(state: GameState): TrophyEvalContext {
  const cards = getAllCollectedPapers(state);
  const byTier: [number, number, number, number, number] = [0, 0, 0, 0, 0];
  const eras = new Set<string>();
  const discs = new Set<string>();
  const models = new Set<string>();
  const byDiscRPlus: Record<string, number> = {};
  const byDiscSRPlus: Record<string, number> = {};

  let famousCount = 0;
  let booksCount = 0;
  let patentsCount = 0;
  let grade3PlusCount = 0;
  let grade4Count = 0;
  let pre1900Count = 0;
  let highEmpCount = 0;
  let highMemeOrWeirdCount = 0;
  let mathHighRigorSRPlus = 0;
  let draperEngCount = 0;

  for (const c of cards) {
    byTier[c.tier] += 1;
    eras.add(c.eraId);
    discs.add(c.disciplineId);
    if (c.authoredByModel) models.add(c.authoredByModel);
    if (c.isFamous) famousCount++;
    if (c.workKind === 'book') booksCount++;
    if (c.workKind === 'patent') patentsCount++;
    if (c.grade >= 3) grade3PlusCount++;
    if (c.grade >= 4) grade4Count++;
    if (c.year < 1900) pre1900Count++;

    const rigScore = c.axes[1]?.score ?? 0;
    const empScore = c.axes[2]?.score ?? 0;
    const memScore = c.axes[5]?.score ?? 0;

    if (c.tier >= 1 && (c.disciplineId === 'cs_sys' || empScore >= 140)) {
      highEmpCount++;
    }
    if (c.disciplineId === 'arxiv_weird' || memScore >= 145) {
      highMemeOrWeirdCount++;
    }
    if (c.tier >= 1) {
      byDiscRPlus[c.disciplineId] = (byDiscRPlus[c.disciplineId] ?? 0) + 1;
    }
    if (c.tier >= 2) {
      byDiscSRPlus[c.disciplineId] = (byDiscSRPlus[c.disciplineId] ?? 0) + 1;
      if (
        ['math_pure', 'math_prob', 'math_comb', 'math_opt', 'math_dyn'].includes(c.disciplineId) &&
        rigScore >= 125
      ) {
        mathHighRigorSRPlus++;
      }
    }
    if (
      c.workKind === 'patent' ||
      c.category === 'Engineering, Architecture & Design' ||
      (c.grade >= 3 && ['cs_robo', 'mat_sci', 'cs_sys', 'phys_cond'].includes(c.disciplineId))
    ) {
      draperEngCount++;
    }
  }

  return {
    state,
    cards,
    totalPapers: cards.length,
    byTier,
    famousCount,
    booksCount,
    patentsCount,
    grade3PlusCount,
    grade4Count,
    pre1900Count,
    highEmpCount,
    highMemeOrWeirdCount,
    distinctEras: eras.size,
    distinctDisciplines: discs.size,
    distinctModelsUsed: models.size,
    hIndex: getLiveScholarHIndex(state),
    byDiscRPlus,
    byDiscSRPlus,
    mathHighRigorSRPlus,
    draperEngCount,
  };
}

// 42 multi-tier trophy tracks: 26 Real-World Field Prizes + 16 Career & Lab Mastery Tracks.
// Awards pure prestige medals (1:1 parity with Strata's Mineral Cups) so progression stays tough!
export const TROPHY_TRACKS: readonly TrophyTrackDef[] = [
  // ==================== REAL-WORLD FIELD PRIZES (26) ====================
  {
    id: 'turing_award',
    category: 'prize',
    icon: '🖥',
    nameEn: 'ACM A.M. Turing Award',
    nameZh: 'ACM 图灵奖',
    descEn: 'Computing & AI (R+)',
    descZh: '计算机与人工智能 (R+)',
    tiers: t([[1, 0], [5, 1], [20, 2], [60, 3], [150, 4]]),
    measure: c =>
      sumDiscs(c.byDiscRPlus, [
        'cs_nlp',
        'cs_cv',
        'cs_rl',
        'cs_sys',
        'cs_theory',
        'cs_robo',
        'cs_sec',
        'cs_hci',
        'cs_se',
        'cs_ir',
        'cs_bio',
      ]),
  },
  {
    id: 'fields_medal',
    category: 'prize',
    icon: '📐',
    nameEn: 'Fields Medal',
    nameZh: '菲尔兹奖',
    descEn: 'Pure & Applied Math (R+)',
    descZh: '纯粹与应用数学 (R+)',
    tiers: t([[1, 0], [5, 1], [16, 2], [45, 3], [110, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['math_pure', 'math_prob', 'math_comb', 'math_dyn', 'math_opt']),
  },
  {
    id: 'abel_prize',
    category: 'prize',
    icon: '∞',
    nameEn: 'Abel Prize',
    nameZh: '阿贝尔数学奖',
    descEn: 'High-rigor Math (SR+)',
    descZh: '高严谨数学突破 (SR+)',
    tiers: t([[1, 1], [3, 2], [10, 3], [28, 4]]),
    measure: c => c.mathHighRigorSRPlus,
  },
  {
    id: 'nobel_physics',
    category: 'prize',
    icon: '⚛',
    nameEn: 'Nobel Prize in Physics',
    nameZh: '诺贝尔物理学奖',
    descEn: 'Quantum, Relativity & Astro (R+)',
    descZh: '量子、相对论与天体凝聚态 (R+)',
    tiers: t([[1, 0], [5, 1], [18, 2], [55, 3], [130, 4]]),
    measure: c =>
      sumDiscs(c.byDiscRPlus, [
        'phys_quant',
        'phys_rel',
        'phys_astro',
        'phys_cond',
        'phys_nuc',
        'phys_opt',
        'phys_soft',
      ]),
  },
  {
    id: 'nobel_chemistry',
    category: 'prize',
    icon: '⚗',
    nameEn: 'Nobel Prize in Chemistry',
    nameZh: '诺贝尔化学奖',
    descEn: 'Chemistry, Synthesis & Biomolecules (R+)',
    descZh: '化学合成、材料与分子结构 (R+)',
    tiers: t([[1, 0], [5, 1], [18, 2], [55, 3], [130, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['chem_org', 'chem_phys', 'chem_inor', 'mat_sci', 'bio_mol']),
  },
  {
    id: 'nobel_medicine',
    category: 'prize',
    icon: '🧬',
    nameEn: 'Nobel Prize in Physiology or Medicine',
    nameZh: '诺贝尔生理学或医学奖',
    descEn: 'Medicine, Neuro & Genetics (R+)',
    descZh: '临床医学、神经与分子遗传 (R+)',
    tiers: t([[1, 0], [5, 1], [18, 2], [55, 3], [130, 4]]),
    measure: c =>
      sumDiscs(c.byDiscRPlus, [
        'med_clin',
        'med_surg',
        'med_phar',
        'bio_imm',
        'bio_cell',
        'bio_micr',
        'pub_health',
        'bio_neuro',
        'bio_mol',
      ]),
  },
  {
    id: 'nobel_economics',
    category: 'prize',
    icon: '⚖',
    nameEn: 'Nobel Memorial Prize in Economic Sciences',
    nameZh: '诺贝尔经济学奖',
    descEn: 'Economics, Finance & Games (R+)',
    descZh: '政治经济、金融宏观与博弈论 (R+)',
    tiers: t([[1, 0], [5, 1], [16, 2], [45, 3], [110, 4]]),
    measure: c =>
      sumDiscs(c.byDiscRPlus, [
        'econ_game',
        'econ_pol',
        'econ_mac',
        'econ_int',
        'econ_dev',
        'econ_beh',
        'econ_urb',
        'fin_mkt',
      ]),
  },
  {
    id: 'who_leon_bernard',
    category: 'prize',
    icon: '🏥',
    nameEn: 'WHO Léon Bernard Foundation Prize',
    nameZh: '世卫组织莱昂·贝尔纳公共卫生奖',
    descEn: 'Epidemiology & Social Medicine (R+)',
    descZh: '流行病学、队列与健康公平 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3], [95, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['pub_health', 'med_clin']),
  },
  {
    id: 'john_bates_clark',
    category: 'prize',
    icon: '📉',
    nameEn: 'John Bates Clark Medal',
    nameZh: '克拉克政治经济学奖章',
    descEn: 'Political Economy & Poverty (R+)',
    descZh: '贫富分化、劳动与制度发展 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3], [95, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['econ_pol', 'econ_game']),
  },
  {
    id: 'hannah_arendt_prize',
    category: 'prize',
    icon: '🗽',
    nameEn: 'Hannah Arendt Prize for Political Thought',
    nameZh: '汉娜·阿伦特政治思想奖',
    descEn: 'Ideology, Sociology, Law & Rights (R+)',
    descZh: '社会思潮、意识形态与宪制权利 (R+)',
    tiers: t([[1, 0], [5, 1], [16, 2], [45, 3], [110, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['soc_ideo', 'law_rights', 'phil_logic']),
  },
  {
    id: 'stein_rokkan_prize',
    category: 'prize',
    icon: '🧭',
    nameEn: 'Stein Rokkan Prize for Comparative Social Science',
    nameZh: '斯泰因·罗坎比较社会科学奖',
    descEn: 'Social Psych, Anthropology & Media (R+)',
    descZh: '社会心理、人类学、媒介与生态社会 (R+)',
    tiers: t([[1, 0], [5, 1], [16, 2], [45, 3], [110, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['psych_behav', 'anthro_ecol', 'soc_net', 'soc_ideo']),
  },
  {
    id: 'neurips_tot',
    category: 'prize',
    icon: '🧠',
    nameEn: 'NeurIPS Test-of-Time Award',
    nameZh: 'NeurIPS 时间检验奖',
    descEn: 'LLMs, Vision & RL (SR+)',
    descZh: '大模型、视觉与强化学习 (SR+)',
    tiers: t([[1, 1], [4, 2], [15, 3], [40, 4]]),
    measure: c => sumDiscs(c.byDiscSRPlus, ['cs_nlp', 'cs_cv', 'cs_rl']),
  },
  {
    id: 'godel_prize',
    category: 'prize',
    icon: '📜',
    nameEn: 'Gödel Prize',
    nameZh: '哥德尔奖',
    descEn: 'Algorithms, Complexity & Logic (R+)',
    descZh: '算法复杂性与数理逻辑 (R+)',
    tiers: t([[1, 0], [5, 1], [16, 2], [45, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['cs_theory', 'phil_logic']),
  },
  {
    id: 'gordon_bell',
    category: 'prize',
    icon: '⚡',
    nameEn: 'ACM Gordon Bell Prize',
    nameZh: 'ACM 戈登·贝尔超算奖',
    descEn: 'Systems & High-Scale Compute (R+)',
    descZh: '分布式系统与超大算力实证 (R+)',
    tiers: t([[1, 0], [5, 1], [18, 2], [50, 3]]),
    measure: c => c.highEmpCount,
  },
  {
    id: 'siggraph_coons',
    category: 'prize',
    icon: '🎨',
    nameEn: 'ACM SIGGRAPH Steven A. Coons Award',
    nameZh: 'ACM SIGGRAPH 孔斯计算机图形学奖',
    descEn: 'Vision, 3D & Diffusion (R+)',
    descZh: '计算机视觉、渲染与生成扩散 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['cs_cv']),
  },
  {
    id: 'ieee_medal',
    category: 'prize',
    icon: '📡',
    nameEn: 'IEEE Medal of Honor',
    nameZh: 'IEEE 最高荣誉奖章',
    descEn: 'Info Theory, Robotics, Chips & Net (R+)',
    descZh: '信息论、机器人、芯片与通信 (R+)',
    tiers: t([[1, 0], [8, 1], [25, 2], [75, 3], [160, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['math_prob', 'cs_robo', 'mat_sci', 'cs_sys']),
  },
  {
    id: 'draper_prize',
    category: 'prize',
    icon: '🛠',
    nameEn: 'Charles Stark Draper Prize for Engineering',
    nameZh: '查尔斯·斯塔克·德雷珀工程奖',
    descEn: 'Patents & Oral+ Engineering',
    descZh: '发明专利与高阶工程突破',
    tiers: t([[1, 0], [6, 1], [20, 2], [55, 3]]),
    measure: c => c.draperEngCount,
  },
  {
    id: 'millennium_tech',
    category: 'prize',
    icon: '⚙',
    nameEn: 'Millennium Technology Prize',
    nameZh: '千禧年技术专利奖',
    descEn: 'Patents granted',
    descZh: '累计获批发明专利',
    tiers: t([[1, 0], [6, 1], [20, 2], [60, 3], [150, 4]]),
    measure: c => c.patentsCount,
  },
  {
    id: 'pulitzer_books',
    category: 'prize',
    icon: '📖',
    nameEn: 'Pulitzer Prize for General Nonfiction',
    nameZh: '普利策非虚构与传世典籍奖',
    descEn: 'Books & treatises published',
    descZh: '累计出版专著与典籍',
    tiers: t([[1, 0], [6, 1], [20, 2], [60, 3], [150, 4]]),
    measure: c => c.booksCount,
  },
  {
    id: 'lasker_award',
    category: 'prize',
    icon: '🩺',
    nameEn: 'Lasker-DeBakey Clinical Medical Research Award',
    nameZh: '拉斯克临床医学研究奖',
    descEn: 'Clinical Trials & Therapeutics (R+)',
    descZh: '临床医学与新药免疫疗法 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['med_clin']),
  },
  {
    id: 'breakthrough_life',
    category: 'prize',
    icon: '🔬',
    nameEn: 'Breakthrough Prize in Life Sciences',
    nameZh: '生命科学突破奖',
    descEn: 'Bio, Genetics, Neuro & Med (SR+)',
    descZh: '生命、基因、脑与医学里程碑 (SR+)',
    tiers: t([[1, 1], [4, 2], [15, 3], [40, 4]]),
    measure: c => sumDiscs(c.byDiscSRPlus, ['bio_mol', 'bio_evol', 'bio_neuro', 'med_clin']),
  },
  {
    id: 'breakthrough_phys',
    category: 'prize',
    icon: '🌌',
    nameEn: 'Breakthrough Prize in Fundamental Physics',
    nameZh: '基础物理学突破奖',
    descEn: 'Quantum, Relativity & Cosmos (SR+)',
    descZh: '量子、引力与宇宙学里程碑 (SR+)',
    tiers: t([[1, 1], [4, 2], [15, 3], [40, 4]]),
    measure: c => sumDiscs(c.byDiscSRPlus, ['phys_quant', 'phys_rel', 'phys_astro']),
  },
  {
    id: 'kavli_prize',
    category: 'prize',
    icon: '🔭',
    nameEn: 'Kavli Prize in Astrophysics, Nanoscience & Neuroscience',
    nameZh: '卡弗里天体物理、纳米科学与神经科学奖',
    descEn: 'Astrophysics, Materials & Brain (R+)',
    descZh: '天体物理、纳米材料与神经科学 (R+)',
    tiers: t([[1, 0], [6, 1], [20, 2], [60, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['phys_astro', 'mat_sci', 'bio_neuro']),
  },
  {
    id: 'crafoord_prize',
    category: 'prize',
    icon: '🌿',
    nameEn: 'Crafoord Prize in Biosciences',
    nameZh: '克拉福德生物科学奖',
    descEn: 'Evolution, Ecology & Paleobiology (R+)',
    descZh: '演化生物学与深时生态 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['bio_evol']),
  },
  {
    id: 'vetlesen_prize',
    category: 'prize',
    icon: '🌍',
    nameEn: 'Vetlesen Prize in Earth Sciences',
    nameZh: '维特勒森地球科学奖',
    descEn: 'Tectonics, Geology & Climate (R+)',
    descZh: '地球物理、板块与气候动力学 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['earth_clim']),
  },
  {
    id: 'wolf_prize',
    category: 'prize',
    icon: '💎',
    nameEn: 'Wolf Prize in Matter & Synthesis',
    nameZh: '沃尔夫物质与合成奖',
    descEn: 'Chemistry, Materials & Cond-Mat (SR+)',
    descZh: '合成化学、材料与凝聚态物理 (SR+)',
    tiers: t([[1, 1], [4, 2], [14, 3], [38, 4]]),
    measure: c => sumDiscs(c.byDiscSRPlus, ['chem_org', 'mat_sci', 'phys_cond']),
  },
  {
    id: 'kyoto_prize',
    category: 'prize',
    icon: '⛩',
    nameEn: 'Kyoto Prize',
    nameZh: '京都奖（基础科学与思想）',
    descEn: 'Philosophy, Logic & Pure Math (SR+)',
    descZh: '哲学认识论、逻辑与纯数 (SR+)',
    tiers: t([[1, 1], [3, 2], [10, 3], [28, 4]]),
    measure: c => sumDiscs(c.byDiscSRPlus, ['phil_logic', 'math_pure']),
  },
  {
    id: 'holberg_prize',
    category: 'prize',
    icon: '🏛',
    nameEn: 'Holberg Prize in Arts and Humanities',
    nameZh: '霍尔伯格人文社科奖',
    descEn: 'Linguistics, Law, History & Society (R+)',
    descZh: '语言、法学、人类学与社会思想 (R+)',
    tiers: t([[1, 0], [6, 1], [20, 2], [60, 3], [130, 4]]),
    measure: c =>
      sumDiscs(c.byDiscRPlus, [
        'ling_hist',
        'phil_logic',
        'soc_ideo',
        'law_rights',
        'anthro_ecol',
        'psych_behav',
      ]),
  },
  {
    id: 'copley_medal',
    category: 'prize',
    icon: '🕯',
    nameEn: 'Royal Society Copley Medal',
    nameZh: '皇家学会科普利奖章',
    descEn: 'Pre-1900 historical works',
    descZh: '1900 年以前古典文献与著作',
    tiers: t([[1, 0], [6, 1], [20, 2], [60, 3], [140, 4]]),
    measure: c => c.pre1900Count,
  },
  {
    id: 'ig_nobel',
    category: 'prize',
    icon: '🦆',
    nameEn: 'Ig Nobel Prize',
    nameZh: '搞笑诺贝尔奖',
    descEn: 'SIGBOVIK & high-Meme works',
    descZh: '奇思整活与高破圈梗作',
    tiers: t([[1, 0], [4, 1], [15, 2], [45, 3]]),
    measure: c => c.highMemeOrWeirdCount,
  },
  // --- Expanded World Prizes Across All 8 Branches (+36 -> 82 total tracks!) ---
  {
    id: 'pritzker_arch',
    category: 'prize',
    icon: '🏛',
    nameEn: 'Pritzker Architecture Prize',
    nameZh: '普利兹克建筑奖',
    descEn: 'Architecture, Urbanism & Civil Spans (R+)',
    descZh: '建筑营造、城市规划与桥梁结构 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3], [90, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['arch_urb', 'eng_civil']),
  },
  {
    id: 'compasso_doro',
    category: 'prize',
    icon: '✒',
    nameEn: 'Compasso d’Oro Industrial Design Award',
    nameZh: '金圆规工业设计奖',
    descEn: 'Industrial Design, Typography & HCI (R+)',
    descZh: '工业设计、字体排印与人机交互 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['ind_des', 'cs_hci']),
  },
  {
    id: 'von_karman_aero',
    category: 'prize',
    icon: '🚀',
    nameEn: 'Von Kármán Aerospace Medal',
    nameZh: '冯·卡门航空航天奖章',
    descEn: 'Aerospace, Rocketry & Fluid Dynamics (R+)',
    descZh: '航空航天、火箭推进与流体力学 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3], [90, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['eng_aero', 'eng_mech', 'math_dyn']),
  },
  {
    id: 'timoshenko_mech',
    category: 'prize',
    icon: '⚙',
    nameEn: 'Timoshenko Mechanics Medal',
    nameZh: '铁木辛柯应用力学奖章',
    descEn: 'Mechanical, Structural & Manufacturing (R+)',
    descZh: '机械动力、固体结构与精密制造 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['eng_mech', 'eng_civil', 'eng_auto']),
  },
  {
    id: 'marconi_prize',
    category: 'prize',
    icon: '📶',
    nameEn: 'Marconi Communications Prize',
    nameZh: '马可尼无线与光纤通信奖',
    descEn: 'Telecom, Wireless, Chips & Web (R+)',
    descZh: '无线网络、光纤通信与射频芯片 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['eng_tele', 'eng_elec', 'cs_ir']),
  },
  {
    id: 'queen_elizabeth_eng',
    category: 'prize',
    icon: '🔋',
    nameEn: 'Queen Elizabeth Prize for Engineering',
    nameZh: '伊丽莎白女王工程奖',
    descEn: 'Clean Energy, Photovoltaics, Fusion & ChemEng (R+)',
    descZh: '光伏储能、核聚变与化学过程工程 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3], [90, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['eng_enrg', 'eng_chem', 'phys_nuc']),
  },
  {
    id: 'world_food_borlaug',
    category: 'prize',
    icon: '🌾',
    nameEn: 'World Food Prize',
    nameZh: '世界粮食奖',
    descEn: 'Agronomy, Crop Breeding & Soil Science (R+)',
    descZh: '农学育种、土壤肥力与粮食安全 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3], [90, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['agr_food', 'bio_micr']),
  },
  {
    id: 'stockholm_water',
    category: 'prize',
    icon: '💧',
    nameEn: 'Stockholm Water & Ocean Prize',
    nameZh: '斯德哥尔摩水与大洋科学奖',
    descEn: 'Hydrology, Oceanography & Glaciology (R+)',
    descZh: '水文学、大洋环流、冰冻圈与大气化学 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['earth_hyd', 'earth_oce']),
  },
  {
    id: 'tyler_environment',
    category: 'prize',
    icon: '🌲',
    nameEn: 'Tyler Prize for Environmental Achievement',
    nameZh: '泰勒环境成就奖',
    descEn: 'Conservation Ecology, Climate & Biosphere (R+)',
    descZh: '保护生态学、森林碳汇与地球边界 (R+)',
    tiers: t([[1, 0], [5, 1], [16, 2], [45, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['for_ecol', 'earth_clim', 'anthro_ecol']),
  },
  {
    id: 'wollaston_geology',
    category: 'prize',
    icon: '🌋',
    nameEn: 'Wollaston & Kuiper Planetary Medal',
    nameZh: '沃拉斯顿地质与行星科学奖',
    descEn: 'Seismology, Volcanology & Planetary Science (R+)',
    descZh: '构造地震、火山矿物与行星天体生物 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['earth_geo', 'earth_pla']),
  },
  {
    id: 'carl_sagan_medal',
    category: 'prize',
    icon: '🪐',
    nameEn: 'Carl Sagan Astrobiology Medal',
    nameZh: '卡尔·萨根行星与生命探索奖',
    descEn: 'Exoplanets, Meteoritics & Origins of Life (R+)',
    descZh: '系外行星、碳质陨石与生命起源 (R+)',
    tiers: t([[1, 0], [3, 1], [10, 2], [30, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['earth_pla', 'phys_astro']),
  },
  {
    id: 'rsa_security_award',
    category: 'prize',
    icon: '🔐',
    nameEn: 'RSA & Levchin Cryptography Prize',
    nameZh: 'RSA 密码学与网络安全奖',
    descEn: 'Cryptography, Privacy & Formal Security (R+)',
    descZh: '公钥密码、零知识证明与系统安全 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['cs_sec', 'cs_theory']),
  },
  {
    id: 'knuth_pl_award',
    category: 'prize',
    icon: 'λ',
    nameEn: 'Knuth & Milner Software Prize',
    nameZh: '高德纳与米尔纳程序科学奖',
    descEn: 'Programming Languages, Verification & Compilers (R+)',
    descZh: '程序语言、编译器与形式化验证 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['cs_se', 'cs_sys']),
  },
  {
    id: 'overton_bioinfo',
    category: 'prize',
    icon: '🧬',
    nameEn: 'ISCB Overton Bioinformatics Prize',
    nameZh: '计算基因组与生物信息学奖',
    descEn: 'Bioinformatics, Pangenomes & Protein Folding (R+)',
    descZh: '生物信息、序列比对与单细胞计算组学 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['cs_bio', 'bio_mol']),
  },
  {
    id: 'dantzig_von_neumann',
    category: 'prize',
    icon: '📈',
    nameEn: 'Dantzig & Fulkerson Optimization Prize',
    nameZh: '丹齐格与福尔克森运筹组合奖',
    descEn: 'Optimization, Operations Research & Combinatorics (R+)',
    descZh: '最优化理论、运筹学与离散组合图论 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['math_opt', 'math_comb']),
  },
  {
    id: 'townes_photonics',
    category: 'prize',
    icon: '🔦',
    nameEn: 'Charles Townes Laser & Optics Medal',
    nameZh: '汤斯激光与超快光子学奖章',
    descEn: 'Lasers, Photonics, Frequency Combs & Soft Matter (R+)',
    descZh: '激光物理、光学频率梳与软物质流变 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['phys_opt', 'phys_soft']),
  },
  {
    id: 'faraday_electrochem',
    category: 'prize',
    icon: '⚡',
    nameEn: 'Faraday & Supramolecular Medal',
    nameZh: '法拉第电化学与分子机器奖章',
    descEn: 'Physical, Electro- & Supramolecular Chemistry (R+)',
    descZh: '物理化学、电化学界面与分子机器配位 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['chem_phys', 'chem_inor']),
  },
  {
    id: 'debakey_surgery',
    category: 'prize',
    icon: '🫀',
    nameEn: 'DeBakey Surgery & Bionic Device Prize',
    nameZh: '德贝基外科移植与生物医工奖',
    descEn: 'Surgery, Transplantation & Biomedical Devices (R+)',
    descZh: '外科学、器官移植、医学成像与神经假体 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['med_surg', 'eng_bme']),
  },
  {
    id: 'tu_youyou_pharma',
    category: 'prize',
    icon: '🌿',
    nameEn: 'Gairdner Pharmacology & Vaccine Prize',
    nameZh: '盖尔德纳药理学与疫苗免疫奖',
    descEn: 'Pharmacology, Vaccines, Immunology & Microbiomes (R+)',
    descZh: '药物化学、广谱疫苗、免疫与微生态 (R+)',
    tiers: t([[1, 0], [5, 1], [16, 2], [45, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['med_phar', 'bio_imm', 'bio_micr']),
  },
  {
    id: 'issr_stem_cell',
    category: 'prize',
    icon: '🧫',
    nameEn: 'Ogawa-Yamanaka Stem Cell & Aging Prize',
    nameZh: '干细胞重编程与发育长寿奖',
    descEn: 'Cell Biology, Organoids, Perinatal & Aging (R+)',
    descZh: '细胞自噬、类器官发育、妇儿与衰老医学 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['bio_cell', 'med_ped']),
  },
  {
    id: 'sarnat_mental_health',
    category: 'prize',
    icon: '🕊',
    nameEn: 'Sarnat Prize in Mental Health',
    nameZh: '萨纳特精神医学与心理健康奖',
    descEn: 'Psychiatry, Clinical & Social Psychology (R+)',
    descZh: '精神病学、心理治疗与认知行为干预 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['med_psyc', 'psych_behav']),
  },
  {
    id: 'fischer_black_finance',
    category: 'prize',
    icon: '💹',
    nameEn: 'Fischer Black Finance & Macro Prize',
    nameZh: '费雪·布莱克金融与货币宏观奖',
    descEn: 'Asset Pricing, Central Banking & Trade (R+)',
    descZh: '资产定价、货币银行周期与国际贸易 (R+)',
    tiers: t([[1, 0], [5, 1], [16, 2], [45, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['fin_mkt', 'econ_mac', 'econ_int']),
  },
  {
    id: 'pacioli_simon_mgmt',
    category: 'prize',
    icon: '📒',
    nameEn: 'Pacioli & Simon Organization Medal',
    nameZh: '帕乔利簿记与西蒙组织管理奖',
    descEn: 'Accounting, Actuarial, Strategy & Supply Chains (R+)',
    descZh: '复式会计精算、组织决策与供应链管理 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['acct_aud', 'mgmt_org']),
  },
  {
    id: 'ester_boserup_dev',
    category: 'prize',
    icon: '🌍',
    nameEn: 'Amartya Sen & Ostrom Development Prize',
    nameZh: '森与奥斯特罗姆减贫及城市经济奖',
    descEn: 'Development RCTs, Behavioral Nudges & Urban Econ (R+)',
    descZh: '减贫田野实验、行为助推与城市环境经济 (R+)',
    tiers: t([[1, 0], [5, 1], [16, 2], [45, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['econ_dev', 'econ_beh', 'econ_urb']),
  },
  {
    id: 'johan_skytte_pol',
    category: 'prize',
    icon: '🗳',
    nameEn: 'Johan Skytte Political Science Prize',
    nameZh: '约翰·斯凯特政治学与国际关系奖',
    descEn: 'Comparative Politics, Voting, Diplomacy & Peace (R+)',
    descZh: '比较政体、投票选择、外交史与和平调解 (R+)',
    tiers: t([[1, 0], [5, 1], [16, 2], [45, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['pol_gov', 'int_rel']),
  },
  {
    id: 'stockholm_criminology',
    category: 'prize',
    icon: '⚖',
    nameEn: 'Stockholm Prize in Criminology & Law',
    nameZh: '斯德哥尔摩犯罪学与法理平权奖',
    descEn: 'Criminology, Restorative Justice & Civil Rights (R+)',
    descZh: '犯罪学、刑罚改革、反垄断与宪制权利 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['crim_pen', 'law_rights']),
  },
  {
    id: 'yidan_education',
    category: 'prize',
    icon: '🎒',
    nameEn: 'Yidan Education & Learning Prize',
    nameZh: '一丹教育研究与学习科学奖',
    descEn: 'Pedagogy, Learning Sciences & Human Development (R+)',
    descZh: '教育学、启发精熟辅导与儿童认知发展 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['edu_ped']),
  },
  {
    id: 'vautrin_lud_demog',
    category: 'prize',
    icon: '🗺',
    nameEn: 'Vautrin Lud Geography & Demography Prize',
    nameZh: '沃特林·路德人文地理与人口学奖',
    descEn: 'Demography, Migration & Spatial Geography (R+)',
    descZh: '人口生育转型、全球迁徙与空间人文地理 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['dem_geo', 'eng_nav']),
  },
  {
    id: 'mcluhan_pulitzer_media',
    category: 'prize',
    icon: '📰',
    nameEn: 'McLuhan & Pulitzer Public-Sphere Medal',
    nameZh: '麦克卢汉传播学与公共新闻奖',
    descEn: 'Journalism, Media Ecology & Public Opinion (R+)',
    descZh: '新闻调查、媒介生态与数字公共领域 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['comm_jour', 'psych_behav']),
  },
  {
    id: 'kluge_history',
    category: 'prize',
    icon: '🏺',
    nameEn: 'Kluge & Balzan History-Archaeology Prize',
    nameZh: '克鲁格全球史学与巴尔赞考古奖',
    descEn: 'World Historiography, Paleogenomics & Scripts (R+)',
    descZh: '全球史学、古DNA激光考古与古文字破译 (R+)',
    tiers: t([[1, 0], [5, 1], [16, 2], [45, 3], [100, 4]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['hist_wor', 'arch_ant', 'ling_hist']),
  },
  {
    id: 'sarton_metascience',
    category: 'prize',
    icon: '🧭',
    nameEn: 'George Sarton History of Science Medal',
    nameZh: '萨顿科学技术史与元科学奖章',
    descEn: 'History/Philosophy of Science & Paradigm Shifts (R+)',
    descZh: '科技史、范式革命结构与开放元科学 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['hist_sci']),
  },
  {
    id: 'berggruen_ethics',
    category: 'prize',
    icon: '🕯',
    nameEn: 'Berggruen Philosophy & Bioethics Prize',
    nameZh: '博古睿哲学与生命伦理奖',
    descEn: 'Moral Philosophy, Bioethics, Logic & Alignment (R+)',
    descZh: '道德哲学、生命伦理、代际正义与逻辑 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['eth_bio', 'phil_logic']),
  },
  {
    id: 'neustadt_poetics',
    category: 'prize',
    icon: '🪶',
    nameEn: 'Neustadt & Norton Poetics Prize',
    nameZh: '诺伊斯塔特世界诗学与叙事学奖',
    descEn: 'Poetics, Literary Theory, Rhetoric & Hermeneutics (R+)',
    descZh: '诗学批评、叙事学、修辞与世界文学 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['lit_poet']),
  },
  {
    id: 'warburg_art_medal',
    category: 'prize',
    icon: '🖼',
    nameEn: 'Praemium Imperiale & Aby Warburg Art Prize',
    nameZh: '高松宫世界文化奖与瓦尔堡艺术史奖',
    descEn: 'Art Theory, Perspective, Color & Visual Culture (R+)',
    descZh: '透视色彩科学、图像学与视觉艺术美学 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['art_aes']),
  },
  {
    id: 'siemens_sabine_music',
    category: 'prize',
    icon: '🎼',
    nameEn: 'Ernst von Siemens Music Prize & Sabine Medal',
    nameZh: '恩斯特·冯·西门子音乐奖与赛宾声学奖章',
    descEn: 'Equal Temperament, Counterpoint & Acoustics (R+)',
    descZh: '十二平均律、复调音乐学与建筑音频声学 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['mus_acou']),
  },
  {
    id: 'academy_cinema_games',
    category: 'prize',
    icon: '🎬',
    nameEn: 'Academy Scientific and Technical Award',
    nameZh: '奥斯卡科学与工程技术奖',
    descEn: 'Photography, Cinema Montage, Animation & Games (R+)',
    descZh: '摄影光学、蒙太奇电影美学与交互游戏学 (R+)',
    tiers: t([[1, 0], [4, 1], [14, 2], [40, 3]]),
    measure: c => sumDiscs(c.byDiscRPlus, ['film_med']),
  },

  // ==================== CAREER & LAB MASTERY (16) ====================
  {
    id: 'prolific_author',
    category: 'career',
    icon: '📚',
    nameEn: 'Publications',
    nameZh: '发表总量',
    descEn: 'Distinct works cataloged',
    descZh: '累计收录不同文献',
    tiers: t([[5, 0], [25, 1], [100, 2], [350, 3], [1000, 4]]),
    measure: c => c.totalPapers,
  },
  {
    id: 'citation_titan',
    category: 'career',
    icon: '📈',
    nameEn: 'Total Citations',
    nameZh: '累计总引用',
    descEn: 'Citations accrued over time',
    descZh: '随时间累积总被引次数',
    tiers: t([[1_000, 0], [25_000, 1], [300_000, 2], [3_000_000, 3], [25_000_000, 4]]),
    measure: c => Math.floor(c.state.totalCitations),
  },
  {
    id: 'h_index_climb',
    category: 'career',
    icon: '📊',
    nameEn: 'Hirsch h-Index',
    nameZh: 'h 指数',
    descEn: 'h works with ≥ h citations',
    descZh: '至少 h 篇文献各获 ≥ h 次引用',
    tiers: t([[5, 0], [18, 1], [45, 2], [95, 3], [160, 4]]),
    measure: c => c.hIndex,
  },
  {
    id: 'scholar_level',
    category: 'career',
    icon: '🎓',
    nameEn: 'Scholar Level',
    nameZh: '学术等级',
    descEn: 'Academic rank reached',
    descZh: '当前学术声望等级',
    tiers: t([[3, 0], [10, 1], [35, 2], [100, 3], [200, 4]]),
    measure: c => c.state.scholarLv,
  },
  {
    id: 'canon_historian',
    category: 'career',
    icon: '🏛',
    nameEn: 'Historic Canon',
    nameZh: '人类科学史真迹',
    descEn: 'Real historic papers, books & patents',
    descZh: '发掘真实历史名篇、典籍与专利',
    tiers: t([[1, 1], [10, 2], [40, 3], [120, 4], [350, 4], [800, 4], [1600, 4]]),
    measure: c => c.famousCount,
  },
  {
    id: 'rare_reviewer',
    category: 'career',
    icon: '🔹',
    nameEn: 'Peer-Reviewed (R+)',
    nameZh: '同行录用佳作 (R+)',
    descEn: 'R or higher works',
    descZh: 'R 级及以上文献数量',
    tiers: t([[1, 0], [12, 1], [45, 2], [160, 3], [500, 4]]),
    measure: c => c.byTier[1] + c.byTier[2] + c.byTier[3] + c.byTier[4],
  },
  {
    id: 'sr_landmarks',
    category: 'career',
    icon: '🟣',
    nameEn: 'Field Landmarks (SR+)',
    nameZh: '领域里程碑 (SR+)',
    descEn: 'SR or higher works',
    descZh: 'SR 级及以上文献数量',
    tiers: t([[1, 1], [6, 2], [22, 3], [75, 4], [200, 4]]),
    measure: c => c.byTier[2] + c.byTier[3] + c.byTier[4],
  },
  {
    id: 'ssr_classics',
    category: 'career',
    icon: '🟠',
    nameEn: 'Best Papers (SSR+)',
    nameZh: '最佳论文典范 (SSR+)',
    descEn: 'SSR or UR works',
    descZh: 'SSR 或 UR 级殿堂文献',
    tiers: t([[1, 2], [3, 3], [10, 4], [30, 4], [80, 4]]),
    measure: c => c.byTier[3] + c.byTier[4],
  },
  {
    id: 'ur_singularities',
    category: 'career',
    icon: '🌟',
    nameEn: 'Paradigm Singularities (UR)',
    nameZh: '文明奇点神作 (UR)',
    descEn: 'Top 1-in-2,000,000 UR works',
    descZh: '两百万分之一 UR 奇点巨著',
    tiers: t([[1, 3], [2, 4], [5, 4], [12, 4]]),
    measure: c => c.byTier[4],
  },
  {
    id: 'g4_editions',
    category: 'career',
    icon: '👑',
    nameEn: 'G4 Canon Editions',
    nameZh: 'G4 传世典藏版',
    descEn: 'Grade 4 venue publications',
    descZh: '最高档次 G4 传世级发表',
    tiers: t([[1, 1], [6, 2], [20, 3], [65, 4]]),
    measure: c => c.grade4Count,
  },
  {
    id: 'first_author_ded',
    category: 'career',
    icon: '✒',
    nameEn: 'First-Author Dedications',
    nameZh: '第一作者冠名',
    descEn: 'Custom First-Author works',
    descZh: '亲笔冠名第一作者文献',
    tiers: t([[1, 2], [3, 3], [10, 4]]),
    measure: c => Object.keys(c.state.eponyms).length,
  },
  {
    id: 'all_12_eras',
    category: 'career',
    icon: '⏳',
    nameEn: '12 Historical Eras',
    nameZh: '十二纪元贯通',
    descEn: 'Eras with ≥ 1 publication',
    descZh: '已发表覆盖历史纪元数',
    tiers: t([[3, 0], [6, 1], [9, 2], [12, 4]]),
    measure: c => c.distinctEras,
  },
  {
    id: 'universal_renaissance',
    category: 'career',
    icon: '🌐',
    nameEn: 'Polymath Horizon',
    nameZh: '博物通才',
    descEn: 'Fields with ≥ 1 publication',
    descZh: '已发表覆盖学科数',
    tiers: t([[6, 0], [18, 1], [36, 2], [60, 3], [85, 4]]),
    measure: c => c.distinctDisciplines,
  },
  {
    id: 'multi_model_pi',
    category: 'career',
    icon: '🤖',
    nameEn: 'Agent Roster',
    nameZh: '六大智能体阵容',
    descEn: 'Distinct Agents published with',
    descZh: '已执笔发表的不同智能体数',
    tiers: t([[2, 0], [3, 1], [5, 2], [6, 4]]),
    measure: c => c.distinctModelsUsed,
  },
  {
    id: 'grill_auditor',
    category: 'career',
    icon: '🔍',
    nameEn: '/grill-me Audits',
    nameZh: '/grill-me 审计',
    descEn: 'Agent pathologies caught',
    descZh: '识破拍马屁与作弊故障次数',
    tiers: t([[3, 0], [20, 1], [80, 2], [250, 3]]),
    measure: c => c.state.stats.grillCrits,
  },
  {
    id: 'context_engineer',
    category: 'career',
    icon: '🧹',
    nameEn: '/compact Purges',
    nameZh: '/compact 压缩',
    descEn: 'Context windows compacted',
    descZh: '清理压缩上下文腐败次数',
    tiers: t([[3, 0], [20, 1], [80, 2], [250, 3]]),
    measure: c => c.state.stats.compactsUsed,
  },
];

export interface UnlockedCupEvent {
  trackId: string;
  tierIdx: number;
  grade: RarityTier;
}

export function evaluateAndAwardTrophies(state: GameState): UnlockedCupEvent[] {
  const ctx = buildTrophyContext(state);
  const unlocked: UnlockedCupEvent[] = [];

  for (const tr of TROPHY_TRACKS) {
    const val = tr.measure(ctx);
    let earned = 0;
    for (const ti of tr.tiers) {
      if (val >= ti.goal) earned++;
    }
    const prevTier = state.claimedTrophies[tr.id] ?? 0;
    if (earned > prevTier) {
      for (let i = prevTier; i < earned; i++) {
        unlocked.push({
          trackId: tr.id,
          tierIdx: i + 1,
          grade: tr.tiers[i].grade,
        });
      }
      state.claimedTrophies[tr.id] = earned;
    }
  }
  return unlocked;
}

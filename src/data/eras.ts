import type { EraDef, RarityKey, RarityTier } from './types.ts';

export const TOTAL_PAPERS = 10_000_000_000;
export const TOTAL_BIG = 10_000_000_000n;

export interface RarityMetaItem {
  tier: RarityTier;
  key: RarityKey;
  nameEn: string;
  nameZh: string;
  threshold: number; // Max rank out of 10,000,000,000
  pctLabelEn: string;
  pctLabelZh: string;
  colorHex: string;
}

export const RARITY_META: readonly RarityMetaItem[] = [
  {
    tier: 0,
    key: 'N',
    nameEn: 'Working Manuscript',
    nameZh: '常规手稿',
    threshold: 10_000_000_000,
    pctLabelEn: 'Common Pool',
    pctLabelZh: '常规池',
    colorHex: '#7f8ea3',
  },
  {
    tier: 1,
    key: 'R',
    nameEn: 'Notable Publication',
    nameZh: '录用佳作',
    threshold: 100_000_000, // Top 1%
    pctLabelEn: 'Top 1%',
    pctLabelZh: '前 1%',
    colorHex: '#3b82f6',
  },
  {
    tier: 2,
    key: 'SR',
    nameEn: 'Field Landmark',
    nameZh: '领域里程碑',
    threshold: 4_000_000, // Top 0.04%
    pctLabelEn: 'Top 0.04%',
    pctLabelZh: '前 0.04%',
    colorHex: '#a855f7',
  },
  {
    tier: 3,
    key: 'SSR',
    nameEn: 'Disciplinary Classic',
    nameZh: '传世经典',
    threshold: 100_000, // Top 0.001% (1 in 100k)
    pctLabelEn: '1 in 100,000',
    pctLabelZh: '十万分之一',
    colorHex: '#f59e0b',
  },
  {
    tier: 4,
    key: 'UR',
    nameEn: 'Civilizational Milestone',
    nameZh: '文明丰碑',
    threshold: 5_000, // Top 0.00005% (1 in 2,000,000)
    pctLabelEn: '1 in 2,000,000',
    pctLabelZh: '两百万分之一',
    colorHex: '#ec4899',
  },
] as const;

export const VENUE_GRADES: readonly {
  grade: number;
  shortEn: string;
  shortZh: string;
  labelEn: string;
  labelZh: string;
  impactMult: number;
}[] = [
  {
    grade: 0,
    shortEn: 'G0 · Draft',
    shortZh: 'G0 · 草稿',
    labelEn: 'Unbound Draft, Field Notes & Marginalia',
    labelZh: '未定草稿、田野札记与页边批注',
    impactMult: 0.75,
  },
  {
    grade: 1,
    shortEn: 'G1 · Working',
    shortZh: 'G1 · 初印',
    labelEn: 'Working Paper, Pamphlet & Provisional Filing',
    labelZh: '工作手稿、初印单行本与临时申请',
    impactMult: 1.0,
  },
  {
    grade: 2,
    shortEn: 'G2 · Formal',
    shortZh: 'G2 · 正刊',
    labelEn: 'Refereed Journal, Press Edition & Granted Patent',
    labelZh: '审稿正刊、正式书册与授权专利',
    impactMult: 1.28,
  },
  {
    grade: 3,
    shortEn: 'G3 · Featured',
    shortZh: 'G3 · 特选',
    labelEn: 'Lead Feature, Cover Monograph & Priority Charter',
    labelZh: '封面特稿、精装专著与优先特许',
    impactMult: 1.65,
  },
  {
    grade: 4,
    shortEn: 'G4 · Canon',
    shortZh: 'G4 · 典藏',
    labelEn: 'Archival Masterwork & Civilizational Canon',
    labelZh: '馆藏定本与人类文明典藏',
    impactMult: 2.15,
  },
] as const;

export const AXIS_META = [
  {
    key: 'novelty' as const,
    shortEn: 'NOV',
    shortZh: '创新',
    nameEn: 'Novelty',
    nameZh: '范式创新度',
    descEn: 'Measures conceptual leap beyond prior thought—zero-to-one paradigm shifts score highest.',
    descZh: '衡量跨越既有文献的原创思想跃迁；从零到一开创全新领域的范式突破得分最高。',
  },
  {
    key: 'rigor' as const,
    shortEn: 'RIG',
    shortZh: '严谨',
    nameEn: 'Rigor',
    nameZh: '方法严谨度',
    descEn:
      'Measures formal proof completeness, causal/experimental identification, or logical tightness. Bold social critiques, manifestos, and pre-modern treatises naturally trade strict rigor for novelty and impact.',
    descZh:
      '衡量定理证明完备性、因果实验识别或论证严密度；思辨宣言、定性民族志与早期历史文献往往不以形式严谨见长。',
  },
  {
    key: 'empirical' as const,
    shortEn: 'EMP',
    shortZh: '实证',
    nameEn: 'Empirical Scale',
    nameZh: '实证规模',
    descEn:
      'Measures observational span, cohort or archival sample breadth, experimental apparatus, or dataset scale. Pure math, philosophy, and early historical works naturally score lower here.',
    descZh:
      '衡量观测跨度、田野与队列样本量、实验装置或数据规模；纯数学公理、哲学思辨与早期历史名著在此维度天然偏低。',
  },
  {
    key: 'clarity' as const,
    shortEn: 'CLA',
    shortZh: '清晰',
    nameEn: 'Clarity & Elegance',
    nameZh: '论述与美学',
    descEn: 'Measures structural elegance, expressive lucidity, and rhetorical or formal beauty.',
    descZh: '衡量推演或叙事的简洁之美、结构张力与行文通透度。',
  },
  {
    key: 'citation' as const,
    shortEn: 'CIT',
    shortZh: '引证',
    nameEn: 'Citation Potential',
    nameZh: '引证辐射力',
    descEn: 'Primary driver of long-horizon academic citation velocity across downstream fields.',
    descZh: '决定作品发表后随时间推移在各学科与思想史中持续收获引用速度的核心指标。',
  },
  {
    key: 'meme' as const,
    shortEn: 'MEM',
    shortZh: '破圈',
    nameEn: 'Zeitgeist & Memeability',
    nameZh: '时代破圈度',
    descEn: 'Captures cultural shockwave, public discourse impact, iconic phrasing, and enduring lore.',
    descZh: '衡量对公共思想与社会观念的冲击力、经典命题传播度与跨界破圈影响力。',
  },
] as const;

// 12 Multi-Disciplinary Intellectual Horizons partitioning [1 .. 10,000,000,000]
export const ERAS: readonly EraDef[] = [
  {
    id: 'ancient',
    nameEn: 'Classical Antiquity: Scripts, Law Codes & First Principles',
    nameZh: '古典轴心：泥板简帛、成文法典与先哲思辨',
    shortEn: 'Antiquity',
    shortZh: '古典轴心',
    startYear: -3000,
    endYear: 500,
    sharePct: 3,
    color: '#d97706',
    defaultMedium: 'clayTablet',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'medieval',
    nameEn: 'Manuscripts, Woodblocks & Cross-Continental Learning',
    nameZh: '写本雕版、经院义理与跨陆学脉',
    shortEn: '500–1450',
    shortZh: '写本雕版',
    startYear: 500,
    endYear: 1450,
    sharePct: 3,
    color: '#b45309',
    defaultMedium: 'vellumCodex',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'renaissance',
    nameEn: 'Print Press, Renaissance Arts & Maritime Horizons',
    nameZh: '印刷革命、人文艺术复兴与远洋新视野',
    shortEn: '1450–1700',
    shortZh: '人文印刷',
    startYear: 1450,
    endYear: 1700,
    sharePct: 4,
    color: '#ca8a04',
    defaultMedium: 'royalFolio',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'enlightenment',
    nameEn: 'Enlightenment, Constitutional Order & Industrial Dawn',
    nameZh: '启蒙宪制、古典政治经济学与工业黎明',
    shortEn: '1700–1850',
    shortZh: '启蒙工业',
    startYear: 1700,
    endYear: 1850,
    sharePct: 5,
    color: '#65a30d',
    defaultMedium: 'royalFolio',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'industrial',
    nameEn: 'Industrial Society, Public Health, Evolution & Social Theory',
    nameZh: '工业社会、公共卫生、演化论与现代社会学',
    shortEn: '1850–1900',
    shortZh: '近代转型',
    startYear: 1850,
    endYear: 1900,
    sharePct: 6,
    color: '#16a34a',
    defaultMedium: 'classicJournal',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'quantum',
    nameEn: 'Modernism, Macroeconomics, Antibiotics & Quantum Shift',
    nameZh: '现代主义文艺、宏观经济学、抗生素与量子变革',
    shortEn: '1900–1945',
    shortZh: '二十世纪初',
    startYear: 1900,
    endYear: 1945,
    sharePct: 8,
    color: '#0d9488',
    defaultMedium: 'classicJournal',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'information',
    nameEn: 'Postwar Order, Civil Rights, Welfare & Molecular Life',
    nameZh: '战后国际宪制、民权思潮、福利社会与分子生命',
    shortEn: '1945–1970',
    shortZh: '战后秩序',
    startYear: 1945,
    endYear: 1970,
    sharePct: 9,
    color: '#0284c7',
    defaultMedium: 'bellMemo',
    backdropId: 'bg_arxiv_midnight',
  },
  {
    id: 'algorithms',
    nameEn: 'Global Markets, Ecological Awakening & Digital Networks',
    nameZh: '全球市场、生态觉醒、文化批评与数字网络',
    shortEn: '1970–1995',
    shortZh: '生态与全球市场',
    startYear: 1970,
    endYear: 1995,
    sharePct: 11,
    color: '#2563eb',
    defaultMedium: 'bellMemo',
    backdropId: 'bg_arxiv_midnight',
  },
  {
    id: 'web_genome',
    nameEn: 'Globalization, Human Genome & The Connected Public',
    nameZh: '全球化浪潮、人类基因组与互联公共空间',
    shortEn: '1995–2011',
    shortZh: '世纪之交',
    startYear: 1995,
    endYear: 2011,
    sharePct: 12,
    color: '#4f46e5',
    defaultMedium: 'classicJournal',
    backdropId: 'bg_arxiv_midnight',
  },
  {
    id: 'deep_learning',
    nameEn: 'Inequality Debates, Climate Accords, Gene Editing & Deep Nets',
    nameZh: '不平等思潮、气候协定、基因编辑与深度网络',
    shortEn: '2012–2019',
    shortZh: '二〇一〇年代',
    startYear: 2012,
    endYear: 2019,
    sharePct: 14,
    color: '#7c3aed',
    defaultMedium: 'conferenceOral',
    backdropId: 'bg_modern_lab',
  },
  {
    id: 'foundation',
    nameEn: 'Planetary Public Health, Energy Transition & Generative Era',
    nameZh: '全球公共卫生、清洁能源转型与生成式浪潮',
    shortEn: '2020–2026',
    shortZh: '二〇二〇年代',
    startYear: 2020,
    endYear: 2026,
    sharePct: 15,
    color: '#c026d3',
    defaultMedium: 'arxivPreprint',
    backdropId: 'bg_modern_lab',
  },
  {
    id: 'singularity',
    nameEn: 'Autonomous Synthesis & Near-Future Civilization',
    nameZh: '自主学术综合与近未来文明图景',
    shortEn: '2026–2035',
    shortZh: '近未来图景',
    startYear: 2026,
    endYear: 2035,
    sharePct: 10,
    color: '#e11d48',
    defaultMedium: 'arxivPreprint',
    backdropId: 'bg_modern_lab',
  },
] as const;

export interface EraIdBound {
  eraIndex: number;
  eraId: string;
  startId: number;
  endId: number;
}

export const ERA_ID_BOUNDS: readonly EraIdBound[] = (() => {
  const bounds: EraIdBound[] = [];
  let cursor = 1;
  ERAS.forEach((era, idx) => {
    const span =
      idx === ERAS.length - 1
        ? TOTAL_PAPERS - cursor + 1
        : Math.round((era.sharePct / 100) * TOTAL_PAPERS);
    const endId = Math.min(TOTAL_PAPERS, cursor + span - 1);
    bounds.push({
      eraIndex: idx,
      eraId: era.id,
      startId: cursor,
      endId,
    });
    cursor = endId + 1;
  });
  return bounds;
})();

export function formatYearLabel(year: number, lang: 'en' | 'zh'): string {
  if (year < 0) {
    return lang === 'zh' ? `公元前 ${Math.abs(year)} 年` : `${Math.abs(year)} BCE`;
  }
  if (year <= 500) {
    return lang === 'zh' ? `公元 ${year} 年` : `${year} CE`;
  }
  return lang === 'zh' ? `${year} 年` : `${year}`;
}

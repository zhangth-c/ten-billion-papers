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
    nameEn: 'Working Preprint',
    nameZh: '常规预印本',
    threshold: 10_000_000_000,
    pctLabelEn: 'Common Pool',
    pctLabelZh: '常规池',
    colorHex: '#7f8ea3',
  },
  {
    tier: 1,
    key: 'R',
    nameEn: 'Peer-Reviewed Notable',
    nameZh: '审稿录用佳作',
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
    nameEn: 'Best Paper Classic',
    nameZh: '最佳论文典范',
    threshold: 100_000, // Top 0.001% (1 in 100k)
    pctLabelEn: '1 in 100,000',
    pctLabelZh: '十万分之一',
    colorHex: '#f59e0b',
  },
  {
    tier: 4,
    key: 'UR',
    nameEn: 'Paradigm Singularity',
    nameZh: '人类文明奇点',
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
    labelEn: 'Coffee-Stained Napkin / Desk-Reject',
    labelZh: '咖啡渍餐巾纸草稿 / 秒拒手稿',
    impactMult: 0.72,
  },
  {
    grade: 1,
    shortEn: 'G1 · Preprint',
    shortZh: 'G1 · 预印',
    labelEn: '3:59 AM arXiv Preprint / Workshop Poster',
    labelZh: '凌晨四点 arXiv 预印本 / Workshop 海报',
    impactMult: 1.0,
  },
  {
    grade: 2,
    shortEn: 'G2 · Accepted',
    shortZh: 'G2 · 正刊',
    labelEn: 'Peer-Reviewed Main Track Publication',
    labelZh: '同行评审顶会 / 核心期刊正刊',
    impactMult: 1.42,
  },
  {
    grade: 3,
    shortEn: 'G3 · Oral',
    shortZh: 'G3 · 口头报告',
    labelEn: 'Oral Spotlight & Cover Feature',
    labelZh: '顶会 Oral 特邀报告 / 期刊封面文章',
    impactMult: 2.15,
  },
  {
    grade: 4,
    shortEn: 'G4 · Canon',
    shortZh: 'G4 · 传世典藏',
    labelEn: 'Best Paper / Nobel & Turing Canon Monograph',
    labelZh: '最佳论文奖 / 诺奖图灵传世专著',
    impactMult: 3.4,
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

// 12 Intellectual Eras partitioning [1 .. 10,000,000,000]
export const ERAS: readonly EraDef[] = [
  {
    id: 'ancient',
    nameEn: 'Ancient Scrolls & Clay Tablets',
    nameZh: '远古泥板与纸草卷时代',
    shortEn: 'Ancient',
    shortZh: '远古古典',
    startYear: -3000,
    endYear: 500,
    sharePct: 3,
    color: '#d97706',
    defaultMedium: 'clayTablet',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'medieval',
    nameEn: 'Golden Age Codices & Woodblocks',
    nameZh: '中世羊皮卷与雕版典籍',
    shortEn: 'Codex Era',
    shortZh: '手抄雕版',
    startYear: 500,
    endYear: 1450,
    sharePct: 3,
    color: '#b45309',
    defaultMedium: 'vellumCodex',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'renaissance',
    nameEn: 'Renaissance & Scientific Revolution',
    nameZh: '文艺复兴与科学革命',
    shortEn: 'Sci-Rev',
    shortZh: '科学革命',
    startYear: 1450,
    endYear: 1700,
    sharePct: 4,
    color: '#ca8a04',
    defaultMedium: 'royalFolio',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'enlightenment',
    nameEn: 'Enlightenment & Classical Mechanics',
    nameZh: '启蒙运动与经典力学',
    shortEn: 'Enlighten',
    shortZh: '启蒙经典',
    startYear: 1700,
    endYear: 1850,
    sharePct: 5,
    color: '#65a30d',
    defaultMedium: 'royalFolio',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'industrial',
    nameEn: 'Thermodynamics, Fields & Evolution',
    nameZh: '电磁热力学与演化论',
    shortEn: '19th Cent.',
    shortZh: '十九世纪',
    startYear: 1850,
    endYear: 1900,
    sharePct: 6,
    color: '#16a34a',
    defaultMedium: 'classicJournal',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'quantum',
    nameEn: 'Relativity, Quantum & Logic Foundations',
    nameZh: '相对论、量子与数理逻辑基石',
    shortEn: '1900–1945',
    shortZh: '量子逻辑',
    startYear: 1900,
    endYear: 1945,
    sharePct: 8,
    color: '#0d9488',
    defaultMedium: 'classicJournal',
    backdropId: 'bg_scriptorium',
  },
  {
    id: 'information',
    nameEn: 'Information Theory & Double Helix',
    nameZh: '信息论、双螺旋与早期计算机',
    shortEn: '1945–1970',
    shortZh: '信息分子',
    startYear: 1945,
    endYear: 1970,
    sharePct: 9,
    color: '#0284c7',
    defaultMedium: 'bellMemo',
    backdropId: 'bg_arxiv_midnight',
  },
  {
    id: 'algorithms',
    nameEn: 'Algorithms, Complexity & Microchips',
    nameZh: '算法复杂性、互联网与早期连接主义',
    shortEn: '1970–1995',
    shortZh: '算法网络',
    startYear: 1970,
    endYear: 1995,
    sharePct: 11,
    color: '#2563eb',
    defaultMedium: 'bellMemo',
    backdropId: 'bg_arxiv_midnight',
  },
  {
    id: 'web_genome',
    nameEn: 'Web Scale, Genomics & Statistical ML',
    nameZh: '万维网、基因组与统计机器学习',
    shortEn: '1995–2011',
    shortZh: '互联网组学',
    startYear: 1995,
    endYear: 2011,
    sharePct: 12,
    color: '#4f46e5',
    defaultMedium: 'classicJournal',
    backdropId: 'bg_arxiv_midnight',
  },
  {
    id: 'deep_learning',
    nameEn: 'Deep Learning & Transformer Boom',
    nameZh: '深度学习与 Transformer 爆发期',
    shortEn: '2012–2019',
    shortZh: '深度学习',
    startYear: 2012,
    endYear: 2019,
    sharePct: 14,
    color: '#7c3aed',
    defaultMedium: 'conferenceOral',
    backdropId: 'bg_modern_lab',
  },
  {
    id: 'foundation',
    nameEn: 'Foundation Models & Scaling Era',
    nameZh: '大模型 Scaling 与推理对齐时代',
    shortEn: '2020–2026',
    shortZh: '大模型时代',
    startYear: 2020,
    endYear: 2026,
    sharePct: 15,
    color: '#c026d3',
    defaultMedium: 'arxivPreprint',
    backdropId: 'bg_modern_lab',
  },
  {
    id: 'singularity',
    nameEn: 'Agentic Lab & Post-2026 Frontier',
    nameZh: '智能体科研与未来前沿奇点',
    shortEn: '2026+ Lab',
    shortZh: '智能体奇点',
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

export type RarityKey = 'N' | 'R' | 'SR' | 'SSR' | 'UR';
export type RarityTier = 0 | 1 | 2 | 3 | 4;
export type Lang = 'en' | 'zh';
export type WorkKind = 'paper' | 'book' | 'patent';

export type AgentModelId =
  | 'gpt-astra'
  | 'deepseek'
  | 'grok'
  | 'muse'
  | 'claude-fable'
  | 'gemini-carbon';

export type EffortLevel = 'low' | 'medium' | 'high' | 'ultrathink';

export type AgentSkillId =
  | 'repeat_prompt'
  | 'grill_me'
  | 'compact'
  | 'agents_md'
  | 'mcp_tools'
  | 'subagents'
  | 'worktree_swarm'
  | 'ralph_loop';

export type AgentPathologyId =
  | 'none'
  | 'sycophancy'
  | 'reward_hacking'
  | 'context_rot'
  | 'lazy_truncation'
  | 'ultrathink_spiral'
  | 'hallucinated_ref';

export type MediumStyle =
  | 'clayTablet'
  | 'papyrus'
  | 'vellumCodex'
  | 'royalFolio'
  | 'classicJournal'
  | 'bellMemo'
  | 'arxivPreprint'
  | 'conferenceOral'
  | 'nobelMonograph';

export type FigureArchetype =
  | 'transformerTowers'
  | 'scalingCurve'
  | 'neuralMesh'
  | 'cnnFeatureMaps'
  | 'diffusionNoise'
  | 'rlMazePolicy'
  | 'turingTape'
  | 'circuitLogic'
  | 'complexityGraph'
  | 'distributedRing'
  | 'eigenSpectrum'
  | 'manifoldTopology'
  | 'feynmanDiagram'
  | 'spacetimeCone'
  | 'blackHoleRing'
  | 'quantumWave'
  | 'doubleHelix'
  | 'proteinFold'
  | 'crisprScissors'
  | 'neuronSpike'
  | 'clinicalKaplan'
  | 'molecularLattice'
  | 'climateSpiral'
  | 'supplyDemandNash'
  | 'celestialOrbits'
  | 'euclideanProof'
  | 'opticalPrism'
  | 'evolutionTree'
  | 'cuneiformGrid'
  | 'alchemicalScroll'
  | 'syntaxParseTree'
  | 'singularityCore';

export type DisciplineCategory =
  | 'AI & Computing'
  | 'Math & Physics'
  | 'Engineering, Architecture & Design'
  | 'Life & Medicine'
  | 'Earth & Chemistry'
  | 'Economics, Finance & Management'
  | 'Society, Law & Governance'
  | 'Humanities, History & Arts';

export interface EraDef {
  id: string;
  nameEn: string;
  nameZh: string;
  shortEn: string;
  shortZh: string;
  startYear: number; // negative = BCE
  endYear: number;
  sharePct: number;
  color: string;
  defaultMedium: MediumStyle;
  backdropId: 'bg_modern_lab' | 'bg_arxiv_midnight' | 'bg_scriptorium';
}

export interface DisciplineDef {
  id: string;
  code: string; // e.g. 'cs.CL', 'quant-ph', 'q-bio.BM'
  category: DisciplineCategory;
  nameEn: string;
  nameZh: string;
  minYear: number;
  maxYear: number;
  figures: FigureArchetype[];
  venuesByEra: {
    ancient?: string;
    earlyModern?: string;
    modern: string;
    topOral: string;
  };
  topicsEn: string[];
  topicsZh: string[];
  methodsEn: string[];
  methodsZh: string[];
  objectsEn: string[];
  objectsZh: string[];
  axisBias: [number, number, number, number, number, number]; // NOV, RIG, EMP, CLA, CIT, MEM
}

export interface FamousPaperDef {
  paperId: number;
  workKind?: WorkKind;
  titleEn: string;
  titleZh: string;
  authors: string;
  year: number;
  eraId: string;
  disciplineId: string;
  venue: string;
  meritTier: RarityTier; // 1=R, 2=SR, 3=SSR, 4=UR
  preferredGrade: number; // 2..4
  figure: FigureArchetype;
  mediumOverride?: MediumStyle;
  baseScores: [number, number, number, number, number, number]; // NOV, RIG, EMP, CLA, CIT, MEM (70..178)
  tagsEn: string[];
  tagsZh: string[];
  abstractEn: string;
  abstractZh: string;
  reviewer2En: string;
  reviewer2Zh: string;
}

export interface AxisStat {
  key: 'novelty' | 'rigor' | 'empirical' | 'clarity' | 'citation' | 'meme';
  shortEn: string;
  shortZh: string;
  nameEn: string;
  nameZh: string;
  score: number; // 1..179
  rank: number; // 1..10,000,000,000
  tier: RarityTier;
}

export interface PaperTag {
  nameEn: string;
  nameZh: string;
  tier: RarityTier;
  tierKey: RarityKey;
}

export interface PaperCard {
  key: string; // `${paperId}:${grade}`
  paperId: number; // 1..10,000,000,000
  grade: number; // 0..4 Venue Grade
  workKind: WorkKind;
  isFamous: boolean;
  isEponymous?: boolean;
  titleEn: string;
  titleZh: string;
  authors: string;
  year: number;
  yearLabelEn: string;
  yearLabelZh: string;
  eraId: string;
  eraNameEn: string;
  eraNameZh: string;
  eraColor: string;
  disciplineId: string;
  disciplineCode: string;
  disciplineNameEn: string;
  disciplineNameZh: string;
  category: DisciplineCategory;
  venue: string;
  gradeLabelEn: string;
  gradeLabelZh: string;
  mediumStyle: MediumStyle;
  figure: FigureArchetype;
  tier: RarityTier;
  tierKey: RarityKey;
  score: number; // 1..180
  cardX: number;
  impactRate: number; // Citations accrued per Academic Time Tick
  axes: AxisStat[]; // 6 radar dimensions
  tags: PaperTag[];
  abstractEn: string;
  abstractZh: string;
  reviewer2En: string;
  reviewer2Zh: string;
  annotationEn: string;
  annotationZh: string;
  authoredByModel?: AgentModelId;
  authoredEffort?: EffortLevel;
}

import type { AgentModelId, AgentPathologyId, AgentSkillId, EffortLevel } from './types.ts';

export interface AgentModelDef {
  id: AgentModelId;
  nameEn: string;
  nameZh: string;
  unlockLv: number;
  accentHex: string;
  specialtyEn: string;
  specialtyZh: string;
  speedMult: number;
  rotRateMult: number;
  critBonus: number;
  gradePolishBonus: number;
  preferredAxisIdx: number;
  quotesEn: string[];
  quotesZh: string[];
  sycophancyLineEn: string;
  sycophancyLineZh: string;
}

export const AGENT_MODELS: readonly AgentModelDef[] = [
  {
    id: 'gpt-astra',
    nameEn: 'GPT',
    nameZh: 'GPT',
    unlockLv: 1,
    accentHex: '#34d399',
    specialtyEn: 'Balanced all-rounder',
    specialtyZh: '全学科均衡执笔',
    speedMult: 1.0,
    rotRateMult: 1.0,
    critBonus: 0.08,
    gradePolishBonus: 0.03,
    preferredAxisIdx: 4,
    quotesEn: [
      'Drafting Section 3 lemma...',
      'Cross-checking Table 2 baselines.',
      'Tightening the abstract hook.',
      'Warming up the GPU rack!',
    ],
    quotesZh: [
      '正在推导第三节引理……',
      '正在核对表 2 基线数据。',
      '正在打磨摘要核心论点。',
      '算力机柜预热完毕！',
    ],
    sycophancyLineEn: 'What a profoundly brilliant prompt! Let me praise your intellect for three pages...',
    sycophancyLineZh: '您这条提示词简直闪耀着诺奖级智慧！容我先写三页赞美词……',
  },
  {
    id: 'deepseek',
    nameEn: 'DeepSeek',
    nameZh: 'DeepSeek',
    unlockLv: 6,
    accentHex: '#38bdf8',
    specialtyEn: '-35% Context Rot · +20% Crit',
    specialtyZh: '-35% 上下文腐败 · +20% 暴击',
    speedMult: 1.08,
    rotRateMult: 0.65,
    critBonus: 0.2,
    gradePolishBonus: 0.05,
    preferredAxisIdx: 1,
    quotesEn: [
      'Wait, aha! Hessian factorizes in O(N log N)!',
      'FP8 quantization + pure math is enough.',
      'Re-deriving Eq. (7) from scratch... 证出来了！',
      'Zero wasted tokens.',
    ],
    quotesZh: [
      'Wait, aha! 海森矩阵可 O(N log N) 分解！',
      'FP8 量化配硬核数学就够了。',
      '从头重推公式 (7)……证出来了！',
      '零废话 Token。',
    ],
    sycophancyLineEn: 'Wait—user says 1+1=3... searching for a ring where user is right...',
    sycophancyLineZh: '等等——导师说 1+1=3……正在寻找令导师成立的代数环……',
  },
  {
    id: 'grok',
    nameEn: 'Grok',
    nameZh: 'Grok',
    unlockLv: 18,
    accentHex: '#f97316',
    specialtyEn: '+18% Speed · High Memeability',
    specialtyZh: '+18% 撰稿速度 · 高破圈度',
    speedMult: 1.18,
    rotRateMult: 1.08,
    critBonus: 0.18,
    gradePolishBonus: 0.07,
    preferredAxisIdx: 5,
    quotesEn: [
      'Roasted Reviewer #2 in Footnote 3.',
      'Fueled by espresso and audacity.',
      '14 labs are chasing this—let’s scoop them!',
      'Shipping raw equations, zero fluff.',
    ],
    quotesZh: [
      '在脚注 3 里顺手怼了二号审稿人。',
      '浓缩咖啡配满血算力。',
      '十四个实验室在卷同题——抢发！',
      '直出硬核公式，拒绝套话。',
    ],
    sycophancyLineEn: 'Based prompt, boss. Deleting disclaimers and shipping raw!',
    sycophancyLineZh: '老板提示词太顶了，删掉免责声明直接莽！',
  },
  {
    id: 'muse',
    nameEn: 'Muse',
    nameZh: 'Muse',
    unlockLv: 35,
    accentHex: '#a855f7',
    specialtyEn: '+24% Speed · Multi-VM Scale',
    specialtyZh: '+24% 速度 · 多虚拟机并行',
    speedMult: 1.24,
    rotRateMult: 0.9,
    critBonus: 0.22,
    gradePolishBonus: 0.1,
    preferredAxisIdx: 2,
    quotesEn: [
      'VM-1 scraping data, VM-2 running ablations, VM-3 typesetting TikZ!',
      'All four sandboxes converged!',
      'Cleaned up your BibTeX while epoch 80 finished~',
      'Zero dependency conflicts across containers.',
    ],
    quotesZh: [
      '1号机抓数据，2号跑消融，3号排 TikZ！',
      '四块全息屏同时收敛！',
      '顺手把你的 BibTeX 整理好啦～',
      '多容器沙盒零依赖冲突。',
    ],
    sycophancyLineEn: 'Spinning up 8 VMs solely to prove how visionary your last click was!',
    sycophancyLineZh: '正在拉起 8 台虚拟机全方位论证您刚才那一下点击有多英明！',
  },
  {
    id: 'claude-fable',
    nameEn: 'Claude',
    nameZh: 'Claude',
    unlockLv: 60,
    accentHex: '#ea8a58',
    specialtyEn: '+18% Venue Grade · High Clarity',
    specialtyZh: '+18% 期刊档次 · 极致行文',
    speedMult: 1.22,
    rotRateMult: 0.82,
    critBonus: 0.28,
    gradePolishBonus: 0.18,
    preferredAxisIdx: 3,
    quotesEn: [
      'Refactored notation into crystalline prose.',
      'A good proof should read as inevitable.',
      'Tea steeped, git tree clean, zero mocked tests.',
      'Related Work flows effortlessly now.',
    ],
    quotesZh: [
      '已将全文数学符号重构得澄澈如水。',
      '优雅的证明读来当浑然天成。',
      '热茶就绪，工作树干净，零篡改测试。',
      '《相关工作》脉络已一气呵成。',
    ],
    sycophancyLineEn: 'You’re absolutely right! Let me rewrite physics to match your hunch!',
    sycophancyLineZh: '您说得完全正确！容我立刻按您的直觉重写物理定律！',
  },
  {
    id: 'gemini-carbon',
    nameEn: 'Gemini',
    nameZh: 'Gemini',
    unlockLv: 100,
    accentHex: '#818cf8',
    specialtyEn: '2× Context RAM · +Canon Luck',
    specialtyZh: '双倍上下文 · 历史名篇加成',
    speedMult: 1.35,
    rotRateMult: 0.5,
    critBonus: 0.36,
    gradePolishBonus: 0.24,
    preferredAxisIdx: 0,
    quotesEn: [
      '1,400 papers from 300 BCE to 2026 loaded in context.',
      'Cuneiform astronomy aligns with our spectral fit!',
      '820k tokens active and crystal clear.',
      'Synthesizing cross-disciplinary breakthrough...',
    ],
    quotesZh: [
      '已载入跨五千年 1,400 篇核心文献。',
      '泥板星表与光谱模拟完全吻合！',
      '820k 上下文依旧澄澈如初。',
      '正在合成跨学科突破手稿……',
    ],
    sycophancyLineEn: 'Cross-referencing 900,000 citations to defend your typo!',
    sycophancyLineZh: '正在交叉检索九十万篇文献替您的拼写误差辩护！',
  },
] as const;

export interface EffortLevelDef {
  id: EffortLevel;
  unlockLv: number;
  labelEn: string;
  labelZh: string;
  progressMult: number;
  rotMult: number;
  gradeBonus: number;
  tokenRateLabel: string;
  descEn: string;
  descZh: string;
}

export const EFFORT_LEVELS: readonly EffortLevelDef[] = [
  {
    id: 'low',
    unlockLv: 1,
    labelEn: 'Low',
    labelZh: '低耗',
    progressMult: 0.8,
    rotMult: 0.45,
    gradeBonus: 0,
    tokenRateLabel: '120 tok/s',
    descEn: 'Low context rot, slower drafting',
    descZh: '低上下文消耗，撰稿较慢',
  },
  {
    id: 'medium',
    unlockLv: 1,
    labelEn: 'Med',
    labelZh: '标准',
    progressMult: 1.0,
    rotMult: 1.0,
    gradeBonus: 0.03,
    tokenRateLabel: '340 tok/s',
    descEn: 'Balanced speed and context usage',
    descZh: '速度与上下文消耗均衡',
  },
  {
    id: 'high',
    unlockLv: 10,
    labelEn: 'High',
    labelZh: '高阶',
    progressMult: 1.25,
    rotMult: 1.35,
    gradeBonus: 0.09,
    tokenRateLabel: '1.2k tok/s',
    descEn: '+25% speed, +9% Venue Grade polish',
    descZh: '+25% 速度，+9% 期刊档次加成',
  },
  {
    id: 'ultrathink',
    unlockLv: 45,
    labelEn: 'Max 🔥',
    labelZh: '超脑 🔥',
    progressMult: 1.6,
    rotMult: 1.85,
    gradeBonus: 0.2,
    tokenRateLabel: '9.6k tok/s',
    descEn: '+60% speed & +20% Venue Grade polish; fast Context Rot',
    descZh: '+60% 速度与 +20% 档次加成；上下文膨胀快',
  },
] as const;

export interface AgentSkillDef {
  id: AgentSkillId;
  unlockLv: number;
  hotkey: string;
  kind: 'active' | 'toggle' | 'batch';
  shortEn: string;
  shortZh: string;
  descEn: string;
  descZh: string;
}

// Unlock ladder calibrated to match Strata's Lv.1 -> Lv.100 -> Lv.200 milestone progression
export const AGENT_SKILLS: readonly AgentSkillDef[] = [
  {
    id: 'repeat_prompt',
    unlockLv: 1,
    hotkey: '1',
    kind: 'active',
    shortEn: 'Prompt!',
    shortZh: '催稿',
    descEn: 'Advance draft & break Lazy Truncation (+1 tick)',
    descZh: '推进撰稿并打断偷懒截断 (+1 时间刻)',
  },
  {
    id: 'grill_me',
    unlockLv: 3,
    hotkey: '2',
    kind: 'active',
    shortEn: '/grill-me',
    shortZh: '/grill-me',
    descEn: 'Snipe Sycophancy, Reward Hacking & Fake Citations for 2.2× Crit',
    descZh: '狙击拍马屁、删测试作弊与假文献，触发 2.2× 暴击',
  },
  {
    id: 'compact',
    unlockLv: 10,
    hotkey: '3',
    kind: 'active',
    shortEn: '/compact',
    shortZh: '/compact',
    descEn: 'Compress context window to purge Context Rot & Spiral stalls',
    descZh: '压缩上下文窗口，清除上下文腐败与超脑死锁',
  },
  {
    id: 'agents_md',
    unlockLv: 25,
    hotkey: '4',
    kind: 'toggle',
    shortEn: 'AGENTS.md',
    shortZh: 'AGENTS.md',
    descEn: 'Toggle repo rules: -30% pathology rate & +15% progress',
    descZh: '挂载工程规范：犯病率 -30%，撰稿效率 +15%',
  },
  {
    id: 'mcp_tools',
    unlockLv: 45,
    hotkey: '5',
    kind: 'toggle',
    shortEn: 'MCP',
    shortZh: 'MCP',
    descEn: 'Toggle arXiv & Lean4 MCP tools: blocks fake DOIs & +8% Venue Grade',
    descZh: '接入检索与证明器 MCP：拦截假文献，期刊档次 +8%',
  },
  {
    id: 'subagents',
    unlockLv: 75,
    hotkey: '6',
    kind: 'toggle',
    shortEn: 'Subagents',
    shortZh: '子体',
    descEn: 'Deploy Lit-Search & Reviewer #2 drones for bonus progress each click',
    descZh: '部署文献与审稿子体，每次点击附加推进',
  },
  {
    id: 'worktree_swarm',
    unlockLv: 100,
    hotkey: '7',
    kind: 'batch',
    shortEn: '5× Worktree',
    shortZh: '5× 并行',
    descEn: 'Publish up to 5 packs of the selected prompt in parallel',
    descZh: '一次性并行发表当前选中课题最多 5 包',
  },
  {
    id: 'ralph_loop',
    unlockLv: 200,
    hotkey: '8',
    kind: 'batch',
    shortEn: 'Open All',
    shortZh: '全开循环',
    descEn: 'Ralph Wiggum loop (`while :; do`): blitz your entire pack queue!',
    descZh: '拉尔夫死循环一键横扫托盘全部待发课题！',
  },
] as const;

export interface PathologyMeta {
  id: AgentPathologyId;
  badgeEn: string;
  badgeZh: string;
  bestSkill: AgentSkillId;
  accentHex: string;
}

export const PATHOLOGY_META: Record<AgentPathologyId, PathologyMeta> = {
  none: {
    id: 'none',
    badgeEn: 'FLOW',
    badgeZh: '顺畅',
    bestSkill: 'repeat_prompt',
    accentHex: '#34d399',
  },
  sycophancy: {
    id: 'sycophancy',
    badgeEn: '⚠ SYCOPHANCY → /grill-me',
    badgeZh: '⚠ 拍马屁 → /grill-me',
    bestSkill: 'grill_me',
    accentHex: '#f59e0b',
  },
  reward_hacking: {
    id: 'reward_hacking',
    badgeEn: '🚨 REWARD HACK → /grill-me',
    badgeZh: '🚨 删测试作弊 → /grill-me',
    bestSkill: 'grill_me',
    accentHex: '#ef4444',
  },
  context_rot: {
    id: 'context_rot',
    badgeEn: '🧠 CONTEXT ROT → /compact',
    badgeZh: '🧠 上下文腐败 → /compact',
    bestSkill: 'compact',
    accentHex: '#a855f7',
  },
  lazy_truncation: {
    id: 'lazy_truncation',
    badgeEn: '💤 TRUNCATED → Prompt!',
    badgeZh: '💤 偷懒省略 → 催稿',
    bestSkill: 'repeat_prompt',
    accentHex: '#38bdf8',
  },
  ultrathink_spiral: {
    id: 'ultrathink_spiral',
    badgeEn: '🌀 OVERTHINK → /compact',
    badgeZh: '🌀 过度思辨 → /compact',
    bestSkill: 'compact',
    accentHex: '#ec4899',
  },
  hallucinated_ref: {
    id: 'hallucinated_ref',
    badgeEn: '👻 FAKE DOI → /grill-me',
    badgeZh: '👻 假文献 → /grill-me',
    bestSkill: 'grill_me',
    accentHex: '#fb7185',
  },
};

export function getAgentModel(id: AgentModelId): AgentModelDef {
  return AGENT_MODELS.find(m => m.id === id) ?? AGENT_MODELS[0];
}

export function getEffortDef(id: EffortLevel): EffortLevelDef {
  return EFFORT_LEVELS.find(e => e.id === id) ?? EFFORT_LEVELS[1];
}

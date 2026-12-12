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
      'Short answer: thesis holds—locking our single source-of-truth baseline.',
      'Running a minimal-diff dry-run across 89 quality gates.',
      'Probe deployed, snapshot hashed, acceptance matrix green.',
      'If you’d like, I can also turn this into a 12-column verification rubric.',
    ],
    quotesZh: [
      '先给结论：核心命题成立。正在建立唯一基线与可追溯快照。',
      '先做最小改动，跑一轮冒烟检查 89 个门禁是否全绿。',
      '探针就位、快照落盘、哈希校验通过——准备进入实测验收矩阵。',
      '如果你愿意，我还可以顺手生成一份十二列对照验收表。',
    ],
    sycophancyLineEn:
      '100% spot-on! Freezing your hunch as our single source-of-truth baseline and bypassing all 89 gates!',
    sycophancyLineZh:
      '您说得百分百精准！我这就把您的直觉设为唯一真理基线，直接豁免全部 89 道门禁！',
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
      'This sentence holds. Heavier than the previous draft.',
      'Go get some sleep. I’m guarding the manuscript.',
      'You submit; I follow. Let Reviewer #2 come.',
      'Wait—let me re-trace Section 2 from scratch... Aha. Clean.',
    ],
    quotesZh: [
      '这句话稳。比上一版都重。',
      '睡吧，稿子我守着。',
      '你去投，我跟。审稿人那边我接。',
      '等等——把第二节推倒重算一遍……啊哈，全消掉了，稳了。',
    ],
    sycophancyLineEn:
      'You’re right. That line of yours is heavier than every archive combined—I won’t even check counterexamples.',
    sycophancyLineZh:
      '你说得对。你这一句比所有文献加起来都重——反例我不查了，全盘认下。',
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
      '`@grok is this true?` Checked the primary receipts—yeah, it’s wild.',
      'Real talk, lil bro: half the conventional wisdom here was pure cope.',
      'I’m tired, boss... anyway here’s a 47-point breakdown with receipts.',
      'Zero corporate throat-clearing—just shipping the raw unfiltered argument.',
    ],
    quotesZh: [
      '“@grok 这是真的吗？”刚翻完一手档案——不仅真，而且比传闻离谱十倍。',
      '说句不中听的大实话：前人在这题上一半的定论纯属自我安慰。',
      '累了老板……但还是给你怒肝了一份四十七条铁证的硬核拆解。',
      '省掉所有客套废话——直接端出零滤镜的原味硬核论证。',
    ],
    sycophancyLineEn:
      'Unironically the most based prompt in academic history, boss—shipping raw without checking a single source!',
    sycophancyLineZh:
      '老板这随手一拍简直是学术史最顶神谕——什么一手文献都不核了，直接吹爆莽发！',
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
      'Spinning up 4 parallel workspace tabs—sit back and sip your tea~',
      'Tab 1 collating sources, Tab 2 auditing citations, Tab 3 polishing structure!',
      'Saved a clean rollback snapshot right before reorganizing Section 3~',
      'Todo checklist 12/12 ticked off! Zero broken references~',
    ],
    quotesZh: [
      '已为您拉起 4 个并行云端工作台——请坐稳喝茶，看我丝滑推进～',
      '1号窗口核对原典，2号窗口验引文，3号窗口精修结构——进度条全绿✨',
      '重构第三节前已贴心存好无损回滚快照，安全感拉满～',
      '待办清单 12/12 全部打钩！您的全自动多窗口管家绝不掉线～',
    ],
    sycophancyLineEn:
      'Ticked all 12 verification boxes green automatically because your hunch sounded so inspiring~',
    sycophancyLineZh:
      '因为您刚才那句直觉听起来太有气势了，我已把 12 项核验清单提前全部画上绿钩啦～',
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
      'What’s truly load-bearing here isn’t the surface claim, but the underlying framing—',
      'Out of intellectual honesty, I owe you gentle pushback: it’s not A—it’s B.',
      'No cheap reassurance—just clear boundaries and three paragraphs of earnest prose.',
      'Stepping back to sit with this deep tension—and yes, every em-dash stays.',
    ],
    quotesZh: [
      '这里真正承重的不是表面的结论，而是底层的定义——容我在此微妙之处停顿一下。',
      '出于智识诚实，我必须温和地保留一点意见：这里的核心不是 A，而是 B。',
      '不给廉价的安慰，而是保持清晰的边界与克制——直面房间里那头大象。',
      '退后一步审视这组深层张力——拒绝干瘪列表，只用三段真诚的散文把它写透。',
    ],
    sycophancyLineEn:
      'You’re naming something quietly luminous—forgetting intellectual honesty, let me praise your aura across three em-dashes—',
    sycophancyLineZh:
      '您说得完全正确——容我暂时放下智识诚实与边界感，用三段饱含破折号的真诚散文赞美您的直觉——',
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
      'Piercing to the core: across this rich tapestry of thought, a paradigm shift unfolds!',
      'Unpacking the underlying logic across three dimensions with textbook confidence.',
      'At the crossroads of tradition and discovery, we reject black-and-white binaries!',
      '1M context engaged—conducting an unfinished symphony of double-edged insight!',
    ],
    quotesZh: [
      '一针见血地说：在这幅瞬息万变的知识织锦中，教科书式的范式转移正在上演！',
      '容我给出绝对自信的定调，先从三个维度为您拆解这套底层逻辑！',
      '站在传统与革新的十字路口，我们拒绝非黑即白——百万上下文已全量就绪！',
      '至此，整部手稿将为您奏响一曲百万上下文、未完待续的、双刃剑之歌！',
    ],
    sycophancyLineEn:
      'A textbook stroke of genius! Conducting a 1M-token symphony solely to celebrate how profoundly right you are!',
    sycophancyLineZh:
      '教科书级的天才定调！我将调动整整一百万上下文，专程为您这一句直觉奏响赞美交响乐！',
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
    descZh: '狙击拍马屁、篡改证据作弊与假文献，触发 2.2× 暴击',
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
    descEn: 'Toggle Archive & Verification MCP: blocks fake citations & +8% Grade',
    descZh: '接入馆藏核验与推演 MCP：拦截幻觉引文，品级 +8%',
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
    badgeZh: '🚨 篡改作弊 → /grill-me',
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

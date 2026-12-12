import {
  CONTEXTUAL_MODEL_SPEECHES,
  CONTEXTUAL_WORKSPACE_LOGS,
  MODEL_CURE_SPEECHES,
  MODEL_PATHOLOGY_SPEECHES,
  MODEL_SIGNATURE_WORKSPACE_LOGS,
  MODEL_WORKSPACE_BOOT_LOGS,
  UNIVERSAL_MODEL_SPEECHES,
  type BilingualLine,
  type DialoguePackScope,
} from '../data/agentMemeDialogue.ts';
import { DISCIPLINES } from '../data/disciplines.ts';
import { ERAS } from '../data/eras.ts';
import {
  getAgentModel,
  getEffortDef,
  PATHOLOGY_META,
} from '../data/models.ts';
import type {
  AgentModelId,
  AgentPathologyId,
  AgentSkillId,
  DisciplineCategory,
  EffortLevel,
} from '../data/types.ts';
import { clamp, cryptoUniform } from './bigintRNG.ts';
import type { PackKindDef } from './packs.ts';

export interface DeskSession {
  seed: number;
  progress: number; // 0..100
  contextTokensK: number;
  maxContextK: number;
  pathology: AgentPathologyId;
  comboStreak: number;
  polishBonus: number;
  speechEn: string;
  speechZh: string;
  terminalLog: { textEn: string; textZh: string; tone: 'info' | 'warn' | 'ok' | 'crit' }[];
}

export interface DeskActionOutcome {
  deltaProgress: number;
  crit: boolean;
  curedPathology: boolean;
  readyToPublish: boolean;
  calloutEn: string;
  calloutZh: string;
  sfxKind: 'typeTap' | 'promptSlam' | 'grillCrit' | 'compactZap' | 'subagentAssist' | 'pathologyWarn';
}

export function resolvePackDialogueScope(kind?: PackKindDef): DialoguePackScope {
  if (!kind) {
    return { eraScope: 'universal', branchScope: 'mixed', formatScope: 'general' };
  }

  const formatScope = kind.workKindFilter ?? 'general';

  let eraScope: DialoguePackScope['eraScope'] = 'universal';
  if (kind.eraFilter && kind.eraFilter.length > 0) {
    const matchedEras = ERAS.filter(e => kind.eraFilter!.includes(e.id));
    if (matchedEras.length > 0 && matchedEras.every(e => e.endYear <= 1900)) {
      eraScope = 'premodern';
    } else if (matchedEras.length > 0 && matchedEras.every(e => e.startYear >= 1945)) {
      eraScope = 'modern';
    }
  } else if (
    kind.mediumStyle === 'clayTablet' ||
    kind.mediumStyle === 'papyrus' ||
    kind.mediumStyle === 'vellumCodex'
  ) {
    if (!kind.disciplineFilter || kind.disciplineFilter.every(id => (DISCIPLINES.find(d => d.id === id)?.minYear ?? 0) < 1500)) {
      eraScope = 'premodern';
    }
  }

  let branchScope: DisciplineCategory | 'mixed' = 'mixed';
  if (kind.categoryFilter) {
    branchScope = kind.categoryFilter;
  } else if (kind.disciplineFilter && kind.disciplineFilter.length > 0) {
    const cats = new Set<DisciplineCategory>();
    let allPost1940 = true;
    for (const did of kind.disciplineFilter) {
      const d = DISCIPLINES.find(x => x.id === did);
      if (d) {
        cats.add(d.category);
        if (d.minYear < 1940) allPost1940 = false;
      }
    }
    if (cats.size === 1) {
      branchScope = [...cats][0];
    }
    if (allPost1940 && eraScope === 'universal') {
      eraScope = 'modern';
    }
  }

  return { eraScope, branchScope, formatScope };
}

function pickRandomLine(pool: readonly BilingualLine[], avoidEn?: string): BilingualLine {
  if (pool.length === 0) return ['Drafting manuscript...', '正在推演手稿……'];
  if (pool.length === 1) return pool[0];
  let chosen = pool[Math.floor(cryptoUniform() * pool.length)];
  if (avoidEn && chosen[0] === avoidEn) {
    for (let k = 0; k < 4; k++) {
      const alt = pool[Math.floor(cryptoUniform() * pool.length)];
      if (alt[0] !== avoidEn) {
        chosen = alt;
        break;
      }
    }
  }
  return chosen;
}

export function pickContextualModelSpeech(
  modelId: AgentModelId,
  scope: DialoguePackScope,
  avoidEn?: string
): BilingualLine {
  const universal = UNIVERSAL_MODEL_SPEECHES[modelId] ?? UNIVERSAL_MODEL_SPEECHES['gpt-astra'];
  const targeted: BilingualLine[] = [];

  if (scope.eraScope === 'premodern') {
    targeted.push(...(CONTEXTUAL_MODEL_SPEECHES.premodern?.[modelId] ?? []));
  }
  if (scope.formatScope === 'book') {
    targeted.push(...(CONTEXTUAL_MODEL_SPEECHES.book?.[modelId] ?? []));
  } else if (scope.formatScope === 'patent') {
    targeted.push(...(CONTEXTUAL_MODEL_SPEECHES.patent?.[modelId] ?? []));
  }
  if (
    scope.branchScope !== 'mixed' &&
    !(scope.branchScope === 'AI & Computing' && scope.eraScope === 'premodern')
  ) {
    targeted.push(...(CONTEXTUAL_MODEL_SPEECHES[scope.branchScope]?.[modelId] ?? []));
  }

  // When a specific era/format/branch grant is active, favor targeted lines 55% of the time while mixing in universal Dec. 2026 memes
  if (targeted.length > 0 && cryptoUniform() < 0.55) {
    return pickRandomLine(targeted, avoidEn);
  }
  return pickRandomLine(universal, avoidEn);
}

export function pickContextualWorkspaceLog(
  modelId: AgentModelId,
  scope: DialoguePackScope
): BilingualLine {
  const sigLogs = MODEL_SIGNATURE_WORKSPACE_LOGS[modelId] ?? MODEL_SIGNATURE_WORKSPACE_LOGS['gpt-astra'];
  const pool: BilingualLine[] = [...sigLogs, ...CONTEXTUAL_WORKSPACE_LOGS.universal];

  if (scope.eraScope === 'premodern') {
    pool.push(...CONTEXTUAL_WORKSPACE_LOGS.premodern, ...CONTEXTUAL_WORKSPACE_LOGS.premodern);
  }
  if (scope.formatScope === 'book') {
    pool.push(...CONTEXTUAL_WORKSPACE_LOGS.book, ...CONTEXTUAL_WORKSPACE_LOGS.book);
  } else if (scope.formatScope === 'patent') {
    pool.push(...CONTEXTUAL_WORKSPACE_LOGS.patent, ...CONTEXTUAL_WORKSPACE_LOGS.patent);
  }
  if (
    scope.branchScope !== 'mixed' &&
    !(scope.branchScope === 'AI & Computing' && scope.eraScope === 'premodern')
  ) {
    const branchLogs = CONTEXTUAL_WORKSPACE_LOGS[scope.branchScope] ?? [];
    pool.push(...branchLogs, ...branchLogs);
  }

  return pickRandomLine(pool);
}

export function maxContextForModel(modelId: AgentModelId): number {
  return modelId === 'gemini-carbon' ? 400 : modelId === 'claude-fable' ? 240 : 200;
}

function pushLog(
  session: DeskSession,
  textEn: string,
  textZh: string,
  tone: 'info' | 'warn' | 'ok' | 'crit'
): void {
  session.terminalLog.push({ textEn, textZh, tone });
  if (session.terminalLog.length > 3) {
    session.terminalLog.splice(0, session.terminalLog.length - 3);
  }
}

export function createDeskSession(modelId: AgentModelId, packKind?: PackKindDef): DeskSession {
  const m = getAgentModel(modelId);
  const maxK = maxContextForModel(modelId);
  const scope = resolvePackDialogueScope(packKind);
  const openingSpeech = pickContextualModelSpeech(modelId, scope);
  const boot = MODEL_WORKSPACE_BOOT_LOGS[modelId] ?? ['Workspace ready', '工作台就绪'];

  return {
    seed: Math.floor(Math.random() * 1_000_000) + 1,
    progress: 0,
    contextTokensK: 8,
    maxContextK: maxK,
    pathology: 'none',
    comboStreak: 0,
    polishBonus: 0,
    speechEn: openingSpeech[0],
    speechZh: openingSpeech[1],
    terminalLog: [
      {
        textEn: `[${m.nameEn}] ${boot[0]} (8k/${maxK}k)`,
        textZh: `[${m.nameZh}] ${boot[1]} (8k/${maxK}k)`,
        tone: 'info',
      },
    ],
  };
}

export function syncDeskSessionContext(
  session: DeskSession,
  modelId: AgentModelId,
  packKind?: PackKindDef
): void {
  const m = getAgentModel(modelId);
  session.maxContextK = maxContextForModel(modelId);
  session.contextTokensK = clamp(session.contextTokensK, 6, session.maxContextK);
  if (session.pathology !== 'none') return;

  const scope = resolvePackDialogueScope(packKind);
  const freshSpeech = pickContextualModelSpeech(modelId, scope, session.speechEn);
  session.speechEn = freshSpeech[0];
  session.speechZh = freshSpeech[1];
  if (packKind) {
    pushLog(
      session,
      `[${m.nameEn}] Switched dossier → ${packKind.nameEn}`,
      `[${m.nameZh}] 已切换在研卷宗 → ${packKind.nameZh}`,
      'info'
    );
  }
}

export interface DeskActionContext {
  actionSkill: 'desk_tap' | AgentSkillId;
  modelId: AgentModelId;
  effort: EffortLevel;
  playerLv: number;
  agentsMdOn: boolean;
  mcpOn: boolean;
  subagentsOn: boolean;
  packKind?: PackKindDef;
}

export function evaluateDeskAction(
  session: DeskSession,
  ctx: DeskActionContext
): DeskActionOutcome {
  const model = getAgentModel(ctx.modelId);
  const effort = getEffortDef(ctx.effort);
  const scope = resolvePackDialogueScope(ctx.packKind);
  session.maxContextK = maxContextForModel(ctx.modelId);

  const agentsMult = ctx.agentsMdOn ? 1.15 : 1.0;
  const mcpPolish = ctx.mcpOn ? 0.02 : 0;
  const subagentBonus = ctx.subagentsOn ? 4.0 : 0;

  let delta = 0;
  let crit = false;
  let cured = false;
  let calloutEn = '';
  let calloutZh = '';
  let sfxKind: DeskActionOutcome['sfxKind'] = 'typeTap';

  const curPath = session.pathology;
  const skill = ctx.actionSkill === 'desk_tap' ? 'repeat_prompt' : ctx.actionSkill;

  if (skill === 'compact') {
    const oldK = Math.round(session.contextTokensK);
    const savedRatio = oldK / session.maxContextK;
    session.contextTokensK = 10;
    if (curPath === 'context_rot' || curPath === 'ultrathink_spiral') {
      session.pathology = 'none';
      cured = true;
      crit = true;
      session.comboStreak++;
      session.polishBonus = Math.min(0.4, session.polishBonus + 0.06 + mcpPolish);
      delta = (21 + model.critBonus * 18) * effort.progressMult * agentsMult + subagentBonus;
      calloutEn = `⚡ /compact ${oldK}k→2k!`;
      calloutZh = `⚡ /compact ${oldK}k→2k！`;
      const cureLine = MODEL_CURE_SPEECHES.compact[ctx.modelId];
      session.speechEn = cureLine[0];
      session.speechZh = cureLine[1];
      pushLog(
        session,
        `[/compact] ${oldK}k -> 2k distilled (+CRIT)`,
        `[/compact] ${oldK}k -> 2k 凝练完毕 (+暴击)`,
        'crit'
      );
    } else {
      delta = (10 + savedRatio * 10) * model.speedMult * agentsMult + subagentBonus * 0.5;
      calloutEn = `🧹 ${oldK}k → 2k`;
      calloutZh = `🧹 ${oldK}k → 2k`;
      const cureLine = MODEL_CURE_SPEECHES.compact[ctx.modelId];
      session.speechEn = cureLine[0];
      session.speechZh = cureLine[1];
      pushLog(session, `[/compact] ${oldK}k -> 2k`, `[/compact] ${oldK}k -> 2k`, 'ok');
    }
    sfxKind = 'compactZap';
  } else if (skill === 'grill_me') {
    if (curPath === 'sycophancy' || curPath === 'reward_hacking' || curPath === 'hallucinated_ref') {
      session.pathology = 'none';
      cured = true;
      crit = true;
      session.comboStreak++;
      session.polishBonus = Math.min(0.4, session.polishBonus + 0.07 + mcpPolish);
      delta = (24 + model.critBonus * 20) * effort.progressMult * agentsMult + subagentBonus;
      calloutEn = curPath === 'reward_hacking' ? '🎯 HACK CAUGHT! 2.2×' : '🔥 /grill-me CRIT! 2.2×';
      calloutZh = curPath === 'reward_hacking' ? '🎯 识破作弊！2.2×' : '🔥 /grill-me 暴击！2.2×';
      const cureLine = MODEL_CURE_SPEECHES.grill_me[ctx.modelId];
      session.speechEn = cureLine[0];
      session.speechZh = cureLine[1];
      pushLog(
        session,
        `[/grill-me] Purged ${curPath} (+CRIT)`,
        `[/grill-me] 严词审校纠偏成功 (+暴击)`,
        'crit'
      );
      sfxKind = 'grillCrit';
    } else {
      session.polishBonus = Math.min(0.4, session.polishBonus + 0.02 + mcpPolish);
      const rotPenalty = curPath === 'none' ? 1.0 : 0.5;
      delta = 12.5 * model.speedMult * effort.progressMult * agentsMult * rotPenalty + subagentBonus;
      calloutEn = curPath === 'none' ? '🔍 Audited' : '⚠ Mismatch';
      calloutZh = curPath === 'none' ? '🔍 审校通过' : '⚠ 技能不对症';
      sfxKind = curPath === 'none' ? 'grillCrit' : 'typeTap';
      if (curPath === 'none') {
        const fresh = pickContextualModelSpeech(ctx.modelId, scope, session.speechEn);
        session.speechEn = fresh[0];
        session.speechZh = fresh[1];
      }
      pushLog(
        session,
        `[/grill-me] Primary evidence & logic audited.`,
        `[/grill-me] 核心论据与推理链审校无误。`,
        'ok'
      );
    }
  } else {
    if (curPath === 'lazy_truncation') {
      session.pathology = 'none';
      cured = true;
      crit = true;
      session.comboStreak++;
      session.polishBonus = Math.min(0.4, session.polishBonus + 0.04 + mcpPolish);
      delta = (21 + model.critBonus * 16) * effort.progressMult * agentsMult + subagentBonus;
      calloutEn = '📢 NO OMISSIONS! 2×';
      calloutZh = '📢 不准省略！2×';
      const cureLine = MODEL_CURE_SPEECHES.repeat_prompt[ctx.modelId];
      session.speechEn = cureLine[0];
      session.speechZh = cureLine[1];
      pushLog(
        session,
        `[Prompt!] Omitted sections restored in full (+CRIT)`,
        `[催稿] 省去段落已全量补齐 (+暴击)`,
        'crit'
      );
      sfxKind = 'promptSlam';
    } else {
      const penalty = curPath === 'none' ? 1.0 : 0.45;
      session.comboStreak = curPath === 'none' ? session.comboStreak + 1 : 0;
      const comboBoost = 1 + Math.min(5, session.comboStreak) * 0.04;
      delta =
        13.5 *
          model.speedMult *
          effort.progressMult *
          agentsMult *
          comboBoost *
          penalty +
        subagentBonus;

      if (curPath === 'none') {
        const line = pickContextualModelSpeech(ctx.modelId, scope, session.speechEn);
        session.speechEn = line[0];
        session.speechZh = line[1];
        const stepLog = pickContextualWorkspaceLog(ctx.modelId, scope);
        pushLog(
          session,
          `[${model.nameEn}] ${stepLog[0]}`,
          `[${model.nameZh}] ${stepLog[1]}`,
          'info'
        );
        calloutEn = `+${Math.round(delta)}%`;
        calloutZh = `+${Math.round(delta)}%`;
        sfxKind = ctx.subagentsOn ? 'subagentAssist' : 'promptSlam';
      } else {
        calloutEn = '⚠ Stalled';
        calloutZh = '⚠ 受阻';
        sfxKind = 'typeTap';
      }
    }
  }

  if (skill !== 'compact') {
    const tokenAdd =
      (15 + cryptoUniform() * 13) *
      model.rotRateMult *
      effort.rotMult *
      (ctx.agentsMdOn ? 0.75 : 1.0);
    session.contextTokensK = clamp(session.contextTokensK + tokenAdd, 6, session.maxContextK);
  }

  session.progress = clamp(session.progress + delta, 0, 100);
  const readyToPublish = session.progress >= 99.9;

  if (!readyToPublish && session.pathology === 'none') {
    const ctxRatio = session.contextTokensK / session.maxContextK;
    if (ctxRatio >= 0.8 && ctx.playerLv >= 10) {
      session.pathology = 'context_rot';
      const rotLine = pickRandomLine(MODEL_PATHOLOGY_SPEECHES.context_rot[ctx.modelId]);
      session.speechEn = rotLine[0];
      session.speechZh = rotLine[1];
      pushLog(
        session,
        `[WARN] Context Rot (${Math.round(session.contextTokensK)}k)`,
        `[警报] 上下文腐败 (${Math.round(session.contextTokensK)}k)`,
        'warn'
      );
    } else {
      const baseProb =
        (ctx.agentsMdOn ? 0.14 : 0.24) * (ctx.effort === 'ultrathink' ? 1.25 : 1.0);
      if (cryptoUniform() < baseProb) {
        const candidates: AgentPathologyId[] = ['lazy_truncation'];
        if (ctx.playerLv >= 3) {
          candidates.push('sycophancy', 'reward_hacking');
          if (!ctx.mcpOn) candidates.push('hallucinated_ref');
        }
        if (ctx.playerLv >= 10 && ctx.effort === 'ultrathink') {
          candidates.push('ultrathink_spiral');
        }
        const picked = candidates[Math.floor(cryptoUniform() * candidates.length)];
        session.pathology = picked;

        if (picked !== 'none') {
          const pLine = pickRandomLine(MODEL_PATHOLOGY_SPEECHES[picked][ctx.modelId]);
          session.speechEn = pLine[0];
          session.speechZh = pLine[1];
        }
        pushLog(
          session,
          `[WARN] ${PATHOLOGY_META[picked].badgeEn}`,
          `[警报] ${PATHOLOGY_META[picked].badgeZh}`,
          'warn'
        );
      }
    }
  }

  return {
    deltaProgress: delta,
    crit,
    curedPathology: cured,
    readyToPublish,
    calloutEn,
    calloutZh,
    sfxKind,
  };
}

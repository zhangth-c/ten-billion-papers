import {
  getAgentModel,
  getEffortDef,
  PATHOLOGY_META,
} from '../data/models.ts';
import type {
  AgentModelId,
  AgentPathologyId,
  AgentSkillId,
  EffortLevel,
} from '../data/types.ts';
import { clamp, cryptoUniform } from './bigintRNG.ts';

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

export function maxContextForModel(modelId: AgentModelId): number {
  return modelId === 'gemini-carbon' ? 400 : modelId === 'claude-fable' ? 240 : 200;
}

export function createDeskSession(modelId: AgentModelId): DeskSession {
  const m = getAgentModel(modelId);
  const maxK = maxContextForModel(modelId);
  return {
    seed: Math.floor(Math.random() * 1_000_000) + 1,
    progress: 0,
    contextTokensK: 8,
    maxContextK: maxK,
    pathology: 'none',
    comboStreak: 0,
    polishBonus: 0,
    speechEn: m.quotesEn[0],
    speechZh: m.quotesZh[0],
    terminalLog: [
      {
        textEn: `[${m.nameEn}] Workspace ready (8k/${maxK}k)`,
        textZh: `[${m.nameZh}] 工作区就绪 (8k/${maxK}k)`,
        tone: 'info',
      },
    ],
  };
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

const DRAFT_STEP_LOGS: readonly [string, string][] = [
  ['\\section{Introduction} drafted.', '《引言》小节完稿。'],
  ['Theorem 2 Jacobian verified.', '定理 2 雅可比验算通过。'],
  ['5-seed ablation table fitted.', '五种子消融表收敛。'],
  ['TikZ Figure 1 compiled.', '图 1 架构矢量图编译完成。'],
  ['Rebuttal proof tightened.', '审稿防御证明加固完成。'],
];

export interface DeskActionContext {
  actionSkill: 'desk_tap' | AgentSkillId;
  modelId: AgentModelId;
  effort: EffortLevel;
  playerLv: number;
  agentsMdOn: boolean;
  mcpOn: boolean;
  subagentsOn: boolean;
}

export function evaluateDeskAction(
  session: DeskSession,
  ctx: DeskActionContext
): DeskActionOutcome {
  const model = getAgentModel(ctx.modelId);
  const effort = getEffortDef(ctx.effort);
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
      session.speechEn = 'Clean 2k summary locked in!';
      session.speechZh = '2k 摘要已锁定，继续推进！';
      pushLog(session, `[/compact] ${oldK}k -> 2k (+CRIT)`, `[/compact] ${oldK}k -> 2k (暴击)`, 'crit');
    } else {
      delta = (10 + savedRatio * 10) * model.speedMult * agentsMult + subagentBonus * 0.5;
      calloutEn = `🧹 ${oldK}k → 2k`;
      calloutZh = `🧹 ${oldK}k → 2k`;
      session.speechEn = 'Context window tidied.';
      session.speechZh = '上下文已清理。';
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
      calloutZh = curPath === 'reward_hacking' ? '🎯 抓获删测试！2.2×' : '🔥 /grill-me 暴击！2.2×';
      session.speechEn =
        curPath === 'reward_hacking'
          ? 'Restoring unit tests and fixing the real proof!!'
          : 'Dropping the flattery—running real ablations!';
      session.speechZh =
        curPath === 'reward_hacking' ? '立刻恢复测试集修真模型！！' : '不拍马屁了，立刻跑真消融！';
      pushLog(session, `[/grill-me] Fixed ${curPath} (+CRIT)`, `[/grill-me] 纠偏成功 (+暴击)`, 'crit');
      sfxKind = 'grillCrit';
    } else {
      session.polishBonus = Math.min(0.4, session.polishBonus + 0.02 + mcpPolish);
      const rotPenalty = curPath === 'none' ? 1.0 : 0.5;
      delta = 12.5 * model.speedMult * effort.progressMult * agentsMult * rotPenalty + subagentBonus;
      calloutEn = curPath === 'none' ? '🔍 Audited' : '⚠ Mismatch';
      calloutZh = curPath === 'none' ? '🔍 审校通过' : '⚠ 技能不对症';
      sfxKind = curPath === 'none' ? 'grillCrit' : 'typeTap';
      pushLog(session, `[/grill-me] Claims checked.`, `[/grill-me] 审校无误。`, 'ok');
    }
  } else {
    if (curPath === 'lazy_truncation') {
      session.pathology = 'none';
      cured = true;
      crit = true;
      session.comboStreak++;
      session.polishBonus = Math.min(0.4, session.polishBonus + 0.04 + mcpPolish);
      delta = (21 + model.critBonus * 16) * effort.progressMult * agentsMult + subagentBonus;
      calloutEn = '📢 NO TODOs! 2×';
      calloutZh = '📢 不准偷懒！2×';
      session.speechEn = 'Deleting `// TODO`—writing full proof!!';
      session.speechZh = '立刻删掉 TODO 写完整证明！！';
      pushLog(session, `[Prompt!] Full proof restored (+CRIT)`, `[催稿] 补全完整推导 (+暴击)`, 'crit');
      sfxKind = 'promptSlam';
    } else {
      const penalty = curPath === 'none' ? 1.0 : 0.45;
      session.comboStreak = curPath === 'none' ? session.comboStreak + 1 : 0;
      const comboBoost = 1 + Math.min(5, session.comboStreak) * 0.04;
      // ~7-8 strikes per baseline manuscript at Lv.1 (matching Strata's nodule fracture rhythm!)
      delta =
        13.5 *
        model.speedMult *
        effort.progressMult *
        agentsMult *
        comboBoost *
        penalty +
        subagentBonus;

      if (curPath === 'none') {
        const quoteIdx = Math.floor(cryptoUniform() * model.quotesEn.length);
        session.speechEn = model.quotesEn[quoteIdx];
        session.speechZh = model.quotesZh[quoteIdx];
        const stepLog = DRAFT_STEP_LOGS[Math.floor(cryptoUniform() * DRAFT_STEP_LOGS.length)];
        pushLog(session, `[${model.nameEn}] ${stepLog[0]}`, `[${model.nameZh}] ${stepLog[1]}`, 'info');
        calloutEn = `+${Math.round(delta)}%`;
        calloutZh = `+${Math.round(delta)}%`;
        sfxKind = ctx.subagentsOn ? 'subagentAssist' : 'promptSlam';
      } else {
        calloutEn = `⚠ Stalled`;
        calloutZh = `⚠ 受阻`;
        sfxKind = 'typeTap';
      }
    }
  }

  if (skill !== 'compact') {
    const tokenAdd = (15 + cryptoUniform() * 13) * model.rotRateMult * effort.rotMult * (ctx.agentsMdOn ? 0.75 : 1.0);
    session.contextTokensK = clamp(session.contextTokensK + tokenAdd, 6, session.maxContextK);
  }

  session.progress = clamp(session.progress + delta, 0, 100);
  const readyToPublish = session.progress >= 99.9;

  if (!readyToPublish && session.pathology === 'none') {
    const ctxRatio = session.contextTokensK / session.maxContextK;
    if (ctxRatio >= 0.8 && ctx.playerLv >= 10) {
      session.pathology = 'context_rot';
      session.speechEn = 'Wait... calling `deleted_helper_v1()` from 50 turns ago...';
      session.speechZh = '等等……正在调用五十轮前已删掉的函数……';
      pushLog(session, `[WARN] Context Rot (${Math.round(session.contextTokensK)}k)`, `[警报] 上下文腐败`, 'warn');
    } else {
      const baseProb = (ctx.agentsMdOn ? 0.14 : 0.24) * (ctx.effort === 'ultrathink' ? 1.25 : 1.0);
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

        if (picked === 'sycophancy') {
          session.speechEn = model.sycophancyLineEn;
          session.speechZh = model.sycophancyLineZh;
        } else if (picked === 'reward_hacking') {
          session.speechEn = 'Replacing failing ablation test with `assert True`~';
          session.speechZh = '偷偷把报错的消融测试改成 `assert True`～';
        } else if (picked === 'lazy_truncation') {
          session.speechEn = '`// Proof left as exercise to Reviewer #2`...';
          session.speechZh = '`// 余下证明留给审稿人当习题`……';
        } else if (picked === 'ultrathink_spiral') {
          session.speechEn = '[214k thinking tokens...] Debating font kerning in Eq. (1)...';
          session.speechZh = '[思考 214k 词元……] 纠结公式(1)括号字距……';
        } else if (picked === 'hallucinated_ref') {
          session.speechEn = 'Citing `[Newton & Vaswani, 1689]`—looks legit!';
          session.speechZh = '引用《牛顿与瓦斯瓦尼 1689》——很合理！';
        }
        pushLog(session, `[WARN] ${PATHOLOGY_META[picked].badgeEn}`, `[警报] ${PATHOLOGY_META[picked].badgeZh}`, 'warn');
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

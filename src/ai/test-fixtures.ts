import { createBlueprint, defaultFraming } from '../game/data'
import { buildCoachRequest } from './snapshot'
import type { CoachNarrative, CoachRequest } from './contracts'

export function missionBriefFixture(): CoachRequest {
  return buildCoachRequest({
    task: 'mission-brief',
    locale: 'zh-TW',
    framing: defaultFraming,
    blueprint: createBlueprint(defaultFraming),
  })
}

export function narrativeFixture(task: CoachNarrative['task'] = 'mission-brief'): CoachNarrative {
  return {
    schemaVersion: '1',
    task,
    headline: { en: 'Mission ready', 'zh-TW': '任務就緒' },
    explanation: { en: 'Connect the reasoning.', 'zh-TW': '把推理連接起來。' },
    observations: [{ en: 'The scope is narrow.', 'zh-TW': '範圍很明確。' }],
    nextMoves: [{
      focus: 'connection',
      action: { en: 'Match neighboring logic.', 'zh-TW': '配對相鄰邏輯。' },
      rationale: { en: 'Shared logic makes a link.', 'zh-TW': '共享邏輯能建立連線。' },
    }],
    evidenceCaveat: { en: 'Respect source limits.', 'zh-TW': '尊重來源限制。' },
  }
}

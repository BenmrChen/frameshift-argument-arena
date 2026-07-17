import type { Card, CardType, Framing, Lane, LocalizedText, Scenario } from './types'

const text = (en: string, zh: string): LocalizedText => ({ en, 'zh-TW': zh })
const lanes = (effect = 0, cost = 0, fairness = 0) => ({ effect, cost, fairness })

export const laneText: Record<Lane, LocalizedText> = {
  effect: text('Effect', '效果'),
  cost: text('Cost', '成本'),
  fairness: text('Fairness', '公平'),
}

export const typeText: Record<CardType, LocalizedText> = {
  claim: text('Claim', '主張'),
  reason: text('Reason', '理由'),
  evidence: text('Evidence', '證據'),
  warrant: text('Warrant', '推論'),
  rebuttal: text('Rebuttal', '反駁'),
  clarify: text('Clarify', '限定'),
}

export const cards: Card[] = [
  {
    id: 'clarify-scope', type: 'clarify', cost: 1, lanes: lanes(1, 0, 1), tags: ['scope', 'definition'],
    name: text('Draw the Boundary', '劃定邊界'),
    statement: text('Distinguish AI assistance from submitting a fully generated answer.', '區分 AI 輔助與直接提交完整生成答案。'),
    effect: text('+1 Effect, +1 Fairness. Follow with a Claim to trigger FOCUSED CLAIM.', '+1 效果、+1 公平；接 Claim 觸發精準主張。'),
  },
  {
    id: 'claim-learning', type: 'claim', cost: 2, lanes: lanes(2, 0, 0), tags: ['learning', 'position'],
    name: text('Protect the Learning', '守住學習'),
    statement: text('Rules should target uses that replace the thinking students are meant to practice.', '規範應針對取代學生練習思考的使用方式。'),
    effect: text('+2 Effect.', '+2 效果。'),
  },
  {
    id: 'reason-thinking', type: 'reason', cost: 1, lanes: lanes(2, 0, 0), tags: ['learning', 'causal'],
    name: text('Practice Builds Skill', '練習形成能力'),
    statement: text('Students improve by doing the reasoning, not merely presenting an answer.', '學生透過親自推理進步，而不只是呈現答案。'),
    effect: text('+2 Effect. Follow with Evidence to trigger GROUNDED REASON.', '+2 效果；接 Evidence 觸發實證理由。'),
  },
  {
    id: 'claim-fairness', type: 'claim', cost: 2, lanes: lanes(0, 0, 2), tags: ['fairness', 'position'],
    name: text('Equal Rules, Unequal Reality', '同規則，不同現實'),
    statement: text('A blanket ban can punish students who rely on accessibility support.', '全面禁止可能懲罰依賴無障礙輔助的學生。'),
    effect: text('+2 Fairness.', '+2 公平。'),
  },
  {
    id: 'rebuttal-enforcement', type: 'rebuttal', cost: 2, lanes: lanes(0, 2, 1), tags: ['enforceability', 'counter'],
    name: text('Detection Is Not Proof', '偵測不等於證明'),
    statement: text('Unreliable detection cannot carry the full burden of enforcement.', '不可靠的偵測工具無法承擔執法的全部責任。'),
    effect: text('+2 Cost, +1 Fairness. Matching the Intent triggers PIVOT.', '+2 成本、+1 公平；命中 Intent 觸發轉守為攻。'),
  },
  {
    id: 'reason-access', type: 'reason', cost: 1, lanes: lanes(0, 0, 2), tags: ['access', 'fairness'],
    name: text('Support Is Uneven', '支援並不平均'),
    statement: text('Students do not have equal access to tutors, editors, or family help.', '學生取得家教、編輯協助或家庭支援的機會並不相同。'),
    effect: text('+2 Fairness.', '+2 公平。'),
  },
  {
    id: 'evidence-guidance', type: 'evidence', cost: 2, lanes: lanes(1, 1, 1), tags: ['evidence', 'guidance'],
    name: text('Guidance Changes Outcomes', '引導改變結果'),
    statement: text('The impact of AI use depends on the task design and guidance around it.', 'AI 使用的影響取決於任務設計與周邊引導。'),
    effect: text('+1 to every lane. Best after a Reason.', '三線各 +1；接在 Reason 後效果最佳。'),
    source: {
      title: 'Guidance and task design evidence fixture', publisher: 'Curated demo pack', year: 2026, url: '#fixture',
      limitation: text('Demo fixture: replace with a verified source before submission.', 'Demo fixture：提交前必須替換成已驗證來源。'),
    },
  },
  {
    id: 'clarify-assessment', type: 'clarify', cost: 1, lanes: lanes(0, 2, 1), tags: ['assessment', 'scope'],
    name: text('Name the Context', '說清楚情境'),
    statement: text('Practice, homework, and formal assessment should not share one rule.', '練習、作業與正式評量不應套用同一規則。'),
    effect: text('+2 Cost, +1 Fairness.', '+2 成本、+1 公平。'),
  },
  {
    id: 'evidence-integrity', type: 'evidence', cost: 2, lanes: lanes(2, 0, 1), tags: ['evidence', 'integrity'],
    name: text('Assessment Needs Integrity', '評量需要可信'),
    statement: text('An assessment loses meaning when the submitted work no longer reflects student ability.', '提交內容不再反映學生能力時，評量就失去意義。'),
    effect: text('+2 Effect, +1 Fairness.', '+2 效果、+1 公平。'),
    source: {
      title: 'Assessment integrity evidence fixture', publisher: 'Curated demo pack', year: 2026, url: '#fixture',
      limitation: text('Conceptual fixture without a numerical claim.', '不含數字主張的概念型 fixture。'),
    },
  },
  {
    id: 'warrant-validity', type: 'warrant', cost: 1, lanes: lanes(2, 1, 0), tags: ['connection', 'validity'],
    name: text('Connect Work to Ability', '連結作品與能力'),
    statement: text('If the goal is to measure student ability, the submitted reasoning must substantially be theirs.', '若目標是衡量學生能力，提交的推理就必須主要來自學生。'),
    effect: text('+2 Effect, +1 Cost. Best after Evidence.', '+2 效果、+1 成本；接在 Evidence 後效果最佳。'),
  },
  {
    id: 'qualify-exception', type: 'clarify', cost: 1, lanes: lanes(0, 1, 2), tags: ['concession', 'access'],
    name: text('Preserve Legitimate Support', '保留正當輔助'),
    statement: text('Allow documented accessibility and teacher-approved assistance.', '保留有紀錄的無障礙與教師核准輔助。'),
    effect: text('+1 Cost, +2 Fairness.', '+1 成本、+2 公平。'),
  },
  {
    id: 'rebuttal-dichotomy', type: 'rebuttal', cost: 2, lanes: lanes(1, 1, 1), tags: ['false-dichotomy', 'counter'],
    name: text('Reject the False Choice', '拒絕假兩難'),
    statement: text('The options are not “ban everything” or “allow everything.”', '選項不是「全部禁止」或「全部允許」二選一。'),
    effect: text('+1 to every lane. Matching the Intent triggers PIVOT.', '三線各 +1；命中 Intent 觸發轉守為攻。'),
  },
]

export const turnHands = [
  ['clarify-scope', 'claim-learning', 'reason-thinking', 'claim-fairness'],
  ['rebuttal-enforcement', 'reason-access', 'evidence-guidance', 'clarify-assessment'],
  ['evidence-integrity', 'warrant-validity', 'qualify-exception', 'rebuttal-dichotomy'],
]

const proposition = (framing: Framing): LocalizedText => {
  const use = framing.use === 'all-use' ? 'any use of generative AI' : 'submitting fully AI-generated answers'
  const useZh = framing.use === 'all-use' ? '任何生成式 AI 使用' : '提交完全由 AI 生成的答案'
  const context = framing.context === 'all-learning' ? 'across all learning activities' : 'in formal assessments'
  const contextZh = framing.context === 'all-learning' ? '所有學習活動中' : '正式評量中'
  const verb = framing.side === 'support' ? 'prohibit' : 'avoid broadly prohibiting'
  const verbZh = framing.side === 'support' ? '禁止' : '避免全面禁止'
  return text(`Should schools ${verb} ${use} ${context}?`, `學校是否應在${contextZh}${verbZh}${useZh}？`)
}

export function createScenario(framing: Framing): Scenario {
  const narrow = framing.use === 'full-answer' && framing.context === 'formal-assessment'
  const criterionLane: Lane = framing.criterion === 'learning' ? 'effect' : framing.criterion === 'fairness' ? 'fairness' : 'cost'
  const otherIntents: Lane[] = (['effect', 'cost', 'fairness'] as Lane[]).filter((lane) => lane !== criterionLane)

  return {
    proposition: proposition(framing),
    routeName: narrow ? text('Precision Protocol', '精準規範路線') : text('Blanket Ban', '全面禁止路線'),
    routeDescription: narrow
      ? text('A narrow rule is easier to defend, but the opponent will test its loopholes.', '範圍較窄、較容易防守，但對手會攻擊漏洞。')
      : text('A broad rule starts with pressure, but is vulnerable on fairness and enforcement.', '範圍廣、初始壓力強，但容易在公平與執行面被突破。'),
    initialPlayer: narrow ? lanes(2, 1, 1) : lanes(1, 0, 0),
    initialOpponent: narrow ? lanes(1, 1, 1) : lanes(1, 2, 2),
    intents: [criterionLane, ...otherIntents],
    boostedCards: narrow
      ? ['clarify-assessment', 'evidence-integrity', 'warrant-validity']
      : ['clarify-scope', 'reason-access', 'rebuttal-dichotomy'],
  }
}

export const defaultFraming: Framing = {
  use: 'all-use',
  context: 'all-learning',
  criterion: 'learning',
  side: 'oppose',
}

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
    name: text('Draw the Boundary', 'AI 輔助，不等於 AI 代寫'),
    statement: text('Distinguish AI assistance from submitting a fully generated answer.', '學校應區分「用 AI 幫忙想、改」和「直接交 AI 寫好的答案」。'),
    effect: text('+1 Effect, +1 Fairness. Follow with a Claim to trigger FOCUSED CLAIM.', '讓規則更有效也更公平。下一張接「主張」會形成完整開場。'),
  },
  {
    id: 'claim-learning', type: 'claim', cost: 2, lanes: lanes(2, 0, 0), tags: ['learning', 'position'],
    name: text('Protect the Learning', '重點是學生有沒有學到'),
    statement: text('Rules should target uses that replace the thinking students are meant to practice.', '規則應禁止 AI 取代學生思考，而不是看到 AI 就一律處罰。'),
    effect: text('+2 Effect.', '直接加強「學習成效」。'),
  },
  {
    id: 'reason-thinking', type: 'reason', cost: 1, lanes: lanes(2, 0, 0), tags: ['learning', 'causal'],
    name: text('Practice Builds Skill', '學生必須自己完成思考'),
    statement: text('Students improve by doing the reasoning, not merely presenting an answer.', '只交出答案不代表學會；學生必須自己說明推理過程。'),
    effect: text('+2 Effect. Follow with Evidence to trigger GROUNDED REASON.', '加強「學習成效」。下一張接「證據」會更有說服力。'),
  },
  {
    id: 'claim-fairness', type: 'claim', cost: 2, lanes: lanes(0, 0, 2), tags: ['fairness', 'position'],
    name: text('Equal Rules, Unequal Reality', '全面禁止會傷到需要輔助的人'),
    statement: text('A blanket ban can punish students who rely on accessibility support.', '有些學生需要 AI 協助閱讀、寫作或翻譯；全面禁止會讓他們更吃虧。'),
    effect: text('+2 Fairness.', '直接加強「公平性」。'),
  },
  {
    id: 'rebuttal-enforcement', type: 'rebuttal', cost: 2, lanes: lanes(0, 2, 1), tags: ['enforceability', 'counter'],
    name: text('Detection Is Not Proof', 'AI 偵測器可能誤判'),
    statement: text('Unreliable detection cannot carry the full burden of enforcement.', '學校不能只靠 AI 偵測器判定作弊，因為它可能把學生自己寫的內容也判成 AI。'),
    effect: text('+2 Cost, +1 Fairness. Matching the Intent triggers PIVOT.', '回答「學校要怎麼抓」；讓規則更可執行、更公平。'),
  },
  {
    id: 'reason-access', type: 'reason', cost: 1, lanes: lanes(0, 0, 2), tags: ['access', 'fairness'],
    name: text('Support Is Uneven', '有些學生更需要輔助'),
    statement: text('Students do not have equal access to tutors, editors, or family help.', '讀寫障礙、語言能力或家庭資源不同，學生需要的協助本來就不一樣。'),
    effect: text('+2 Fairness.', '回答「全面禁止是否公平」；加強「公平性」。'),
  },
  {
    id: 'evidence-guidance', type: 'evidence', cost: 2, lanes: lanes(1, 1, 1), tags: ['evidence', 'guidance'],
    name: text('Guidance Changes Outcomes', '要求說明過程，比全面禁止有效'),
    statement: text('The impact of AI use depends on the task design and guidance around it.', '要求學生附上 AI 使用紀錄並口頭解釋答案，老師更能判斷學生是否真的理解。'),
    effect: text('+1 to every lane. Best after a Reason.', '三個問題都能回應；接在「理由」後會形成理由＋證據。'),
    source: {
      title: 'Guidance and task design evidence fixture', publisher: 'Curated demo pack', year: 2026, url: '#fixture',
      limitation: text('Demo fixture: replace with a verified source before submission.', 'Demo fixture：提交前必須替換成已驗證來源。'),
    },
  },
  {
    id: 'clarify-assessment', type: 'clarify', cost: 1, lanes: lanes(0, 2, 1), tags: ['assessment', 'scope'],
    name: text('Name the Context', '只限制正式考試'),
    statement: text('Practice, homework, and formal assessment should not share one rule.', '把規則縮小到正式評量，不要把練習、作業和考試全部混在一起。'),
    effect: text('+2 Cost, +1 Fairness.', '回答「規則範圍太大」；讓規則更可執行、更公平。'),
  },
  {
    id: 'evidence-integrity', type: 'evidence', cost: 2, lanes: lanes(2, 0, 1), tags: ['evidence', 'integrity'],
    name: text('Assessment Needs Integrity', '考試答案要反映學生能力'),
    statement: text('An assessment loses meaning when the submitted work no longer reflects student ability.', '如果答案主要由 AI 完成，這場考試就測不到學生真正會多少。'),
    effect: text('+2 Effect, +1 Fairness.', '加強「學習成效」，也讓評量更公平。'),
    source: {
      title: 'Assessment integrity evidence fixture', publisher: 'Curated demo pack', year: 2026, url: '#fixture',
      limitation: text('Conceptual fixture without a numerical claim.', '不含數字主張的概念型 fixture。'),
    },
  },
  {
    id: 'warrant-validity', type: 'warrant', cost: 1, lanes: lanes(2, 1, 0), tags: ['connection', 'validity'],
    name: text('Connect Work to Ability', '因為考試是在測學生，不是在測 AI'),
    statement: text('If the goal is to measure student ability, the submitted reasoning must substantially be theirs.', '既然考試要衡量學生能力，答案裡的主要推理就必須由學生完成。'),
    effect: text('+2 Effect, +1 Cost. Best after Evidence.', '把「證據」連回主張；接在證據後最有力。'),
  },
  {
    id: 'qualify-exception', type: 'clarify', cost: 1, lanes: lanes(0, 1, 2), tags: ['concession', 'access'],
    name: text('Preserve Legitimate Support', '保留無障礙與教師核准用途'),
    statement: text('Allow documented accessibility and teacher-approved assistance.', '允許有紀錄的無障礙需求，以及老師事先同意的 AI 輔助。'),
    effect: text('+1 Cost, +2 Fairness.', '補上例外規則；大幅加強「公平性」。'),
  },
  {
    id: 'rebuttal-dichotomy', type: 'rebuttal', cost: 2, lanes: lanes(1, 1, 1), tags: ['false-dichotomy', 'counter'],
    name: text('Reject the False Choice', '不是「全禁」或「全放任」二選一'),
    statement: text('The options are not “ban everything” or “allow everything.”', '學校可以限制代寫、保留正當輔助，不必在兩個極端中選一個。'),
    effect: text('+1 to every lane. Matching the Intent triggers PIVOT.', '同時回應三個問題；命中對手問題時會轉守為攻。'),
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

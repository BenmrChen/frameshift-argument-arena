import type { Blueprint, Card, CardType, Challenge, Framing, LocalizedText, SlotType } from './types'

const text = (en: string, zh: string): LocalizedText => ({ en, 'zh-TW': zh })

export const slotOrder: SlotType[] = ['claim', 'reason', 'evidence', 'warrant', 'boundary']

export const slotText: Record<SlotType, LocalizedText> = {
  claim: text('Claim', '主張'),
  reason: text('Reason', '理由'),
  evidence: text('Evidence', '證據'),
  warrant: text('Warrant', '推論'),
  boundary: text('Boundary', '邊界'),
}

export const slotQuestion: Record<SlotType, LocalizedText> = {
  claim: text('What do you claim?', '你究竟主張什麼？'),
  reason: text('Why accept it?', '為什麼應該接受？'),
  evidence: text('What supports it?', '什麼資訊能支持？'),
  warrant: text('How does it connect?', '證據如何連回理由？'),
  boundary: text('Where is the limit?', '哪裡是例外？'),
}

export const typeText: Record<CardType, LocalizedText> = {
  ...slotText,
  rebuttal: text('Rebuttal', '反駁'),
}

export const cards: Card[] = [
  {
    id: 'claim-integrity', type: 'claim', cost: 2, allowedSlots: ['claim'], tags: ['assessment', 'validity', 'integrity'], scope: ['formal-assessment'], relation: 'normative',
    name: text('Protect Assessment Integrity', '守住評量效度'),
    statement: text('Formal assessments should restrict AI use that replaces the student’s entire answer.', '正式評量應限制完全取代學生作答的 AI 使用。'),
    effect: text('Best for a narrow, assessment-focused blueprint.', '適合範圍明確的正式評量藍圖。'),
  },
  {
    id: 'claim-guided-use', type: 'claim', cost: 2, allowedSlots: ['claim'], tags: ['learning', 'guidance', 'fairness'], scope: ['formal-assessment', 'learning-activities'], relation: 'normative',
    name: text('Regulate the Use, Not the Tool', '規範用法，不是工具'),
    statement: text('Schools should regulate harmful AI uses without banning legitimate learning support.', '學校應規範有害用法，不應禁止正當學習輔助。'),
    effect: text('Best for a broad, learning-centered blueprint.', '適合廣泛、以學習為中心的藍圖。'),
  },
  {
    id: 'claim-total-ban', type: 'claim', cost: 2, allowedSlots: ['claim'], tags: ['enforceability', 'blanket', 'control'], scope: ['formal-assessment', 'learning-activities'], relation: 'normative',
    name: text('Ban Every AI Tool', '全面禁止 AI'),
    statement: text('Any student use of generative AI should be prohibited.', '學生任何生成式 AI 使用都應被禁止。'),
    effect: text('Simple, but poorly matched to scoped or fairness-focused missions.', '簡單直接，但很難連接限定範圍或公平性任務。'),
  },
  {
    id: 'reason-authorship', type: 'reason', cost: 1, allowedSlots: ['reason'], tags: ['assessment', 'validity', 'authorship'], scope: ['formal-assessment'], relation: 'causal',
    name: text('Work Must Reflect Ability', '作品必須反映能力'),
    statement: text('If the answer is not substantially the student’s work, the score cannot show what they learned.', '若答案並非主要來自學生，成績就無法反映學習成果。'),
    effect: text('Connects assessment integrity to measurement validity.', '把評量誠信連接到測量效度。'),
  },
  {
    id: 'reason-guidance', type: 'reason', cost: 1, allowedSlots: ['reason'], tags: ['learning', 'guidance', 'fairness'], scope: ['formal-assessment', 'learning-activities'], relation: 'causal',
    name: text('Guidance Changes the Outcome', '引導方式改變結果'),
    statement: text('AI can replace thinking or support it; task design determines which one happens.', 'AI 可能取代思考，也可能支持思考；關鍵在任務設計。'),
    effect: text('Connects guided use to learning outcomes.', '把受引導的用法連接到學習成果。'),
  },
  {
    id: 'reason-detection', type: 'reason', cost: 1, allowedSlots: ['reason'], tags: ['enforceability', 'detection', 'control'], scope: ['formal-assessment'], relation: 'causal',
    name: text('Detection Makes Rules Easy', '偵測讓規則變簡單'),
    statement: text('Automated detectors can identify AI-written work reliably enough to enforce a ban.', '自動偵測工具足以穩定識別 AI 作品並執行禁令。'),
    effect: text('A tempting shortcut with a fragile evidence base.', '很誘人的捷徑，但證據基礎脆弱。'),
  },
  {
    id: 'evidence-authenticity', type: 'evidence', cost: 2, allowedSlots: ['evidence'], tags: ['assessment', 'validity', 'authorship'], scope: ['formal-assessment'], relation: 'causal',
    name: text('Assessment Validity Principle', '評量效度原則'),
    statement: text('An assessment is valid only when the submitted performance reflects the ability being measured.', '只有當提交表現反映所測能力時，評量才具有效度。'),
    effect: text('Verified concept card. Open details to inspect its limits.', '已驗證的概念卡，可開啟詳情查看限制。'),
    source: {
      title: 'Standards for Educational and Psychological Testing', publisher: 'AERA / APA / NCME', year: 2014,
      url: 'https://www.testingstandards.net/open-access-files.html',
      method: text('Professional measurement standards', '專業測量與評量標準'),
      scope: text('Formal educational assessment', '正式教育評量'),
      limitation: text('A measurement principle, not a direct study of generative AI use.', '這是測量學原則，不是生成式 AI 使用的直接實證研究。'),
    },
  },
  {
    id: 'evidence-guidance', type: 'evidence', cost: 2, allowedSlots: ['evidence'], tags: ['learning', 'guidance', 'fairness'], scope: ['formal-assessment', 'learning-activities'], relation: 'causal',
    name: text('Human Guidance Matters', '人類引導很重要'),
    statement: text('Learning outcomes depend on how generative AI is integrated into teaching and assessment.', '學習成果取決於生成式 AI 如何被整合進教學與評量。'),
    effect: text('A sourced policy card with an explicit scope limit.', '有來源的政策卡，並明示適用範圍。'),
    source: {
      title: 'Guidance for generative AI in education and research', publisher: 'UNESCO', year: 2023,
      url: 'https://unesdoc.unesco.org/ark:/48223/pf0000386693',
      method: text('Policy guidance and research synthesis', '政策指南與研究綜整'),
      scope: text('Teaching, learning, and assessment', '教學、學習與評量'),
      limitation: text('Policy guidance synthesizing risks and practices, not a single causal experiment.', '這是整合風險與實務的政策指南，不是單一因果實驗。'),
    },
  },
  {
    id: 'evidence-access', type: 'evidence', cost: 2, allowedSlots: ['evidence'], tags: ['access', 'fairness', 'support'], scope: ['learning-activities', 'access-support'], relation: 'causal',
    name: text('Support Is Uneven', '學習支援並不平均'),
    statement: text('Students differ in access to tutoring, editing, disability support, and language assistance.', '學生能取得的家教、編輯、無障礙與語言支援並不相同。'),
    effect: text('Useful for fairness, but does not prove every AI use improves learning.', '適合公平性論證，但不能證明所有 AI 使用都能改善學習。'),
    source: {
      title: 'Global education monitoring report 2023: technology in education', publisher: 'UNESCO', year: 2023,
      url: 'https://unesdoc.unesco.org/ark:/48223/pf0000385723',
      method: text('Global monitoring report and policy synthesis', '全球監測報告與政策綜整'),
      scope: text('Education technology access and support', '教育科技可及性與學習支援'),
      limitation: text('Global technology access context; it is broader than classroom generative AI.', '這是全球教育科技可及性背景，範圍廣於課堂生成式 AI。'),
    },
  },
  {
    id: 'warrant-measurement', type: 'warrant', cost: 1, allowedSlots: ['warrant'], tags: ['assessment', 'validity', 'authorship'], scope: ['formal-assessment'], relation: 'causal',
    name: text('Connect Work to Ability', '把作品連回能力'),
    statement: text('Because the goal is to measure student ability, the assessed reasoning must substantially be theirs.', '因為目標是測量學生能力，受評推理必須主要來自學生。'),
    effect: text('Closes an assessment → validity inference.', '完成「評量 → 效度」的推論連線。'),
  },
  {
    id: 'warrant-scaffolding', type: 'warrant', cost: 1, allowedSlots: ['warrant'], tags: ['learning', 'guidance', 'fairness'], scope: ['formal-assessment', 'learning-activities'], relation: 'causal',
    name: text('Judge the Learning Process', '應該檢視學習過程'),
    statement: text('If guidance determines whether AI supports thinking, rules should judge the learning process, not tool access alone.', '若引導方式決定 AI 是否支持思考，規則就應檢視學習過程，不是只看有沒有使用工具。'),
    effect: text('Closes a guidance → learning inference.', '完成「引導 → 學習」的推論連線。'),
  },
  {
    id: 'warrant-convenience', type: 'warrant', cost: 1, allowedSlots: ['warrant'], tags: ['speed', 'convenience', 'productivity'], scope: ['formal-assessment', 'learning-activities'], relation: 'causal',
    name: text('Faster Means Better', '更快就是更好'),
    statement: text('If AI makes work faster, it necessarily improves education.', '只要 AI 讓工作更快，就必然改善教育。'),
    effect: text('A weak bridge: speed is not the same as learning.', '這是脆弱的橋：速度不等於學習。'),
  },
  {
    id: 'boundary-accessibility', type: 'boundary', cost: 1, allowedSlots: ['boundary'], tags: ['fairness', 'guidance', 'access'], scope: ['formal-assessment', 'learning-activities', 'access-support'], relation: 'exception',
    name: text('Preserve Legitimate Support', '保留正當輔助'),
    statement: text('Allow documented accessibility support and teacher-approved assistance.', '保留有紀錄的無障礙支援與教師核准輔助。'),
    effect: text('Answers an overbreadth or fairness challenge.', '回應規則過度廣泛或公平性質疑。'),
  },
  {
    id: 'boundary-formal-only', type: 'boundary', cost: 1, allowedSlots: ['boundary'], tags: ['assessment', 'validity', 'scope', 'enforceability'], scope: ['formal-assessment'], relation: 'definition',
    name: text('Limit the Rule to Assessment', '把規則限定在評量'),
    statement: text('Apply the restriction to formal assessment, not practice, brainstorming, or feedback.', '限制只適用於正式評量，不包含練習、腦力激盪與回饋。'),
    effect: text('Narrows the claim so it can survive edge cases.', '縮小主張範圍，讓它能承受例外。'),
  },
  {
    id: 'rebuttal-false-choice', type: 'rebuttal', cost: 2, allowedSlots: [], tags: ['fairness', 'guidance', 'counter'], scope: ['formal-assessment', 'learning-activities'], relation: 'counter', counters: ['broad-boundary'],
    name: text('Reject the False Choice', '拒絕假兩難'),
    statement: text('The options are not “ban everything” or “allow everything.”', '選項不是「全面禁止」或「完全放任」。'),
    effect: text('Counters the overbreadth challenge this turn.', '回應當回合的過度廣泛質疑。'),
  },
  {
    id: 'rebuttal-detection', type: 'rebuttal', cost: 2, allowedSlots: [], tags: ['enforceability', 'validity', 'counter'], scope: ['formal-assessment'], relation: 'counter', counters: ['narrow-evidence'],
    name: text('Detection Is Not Proof', '偵測不等於證明'),
    statement: text('A detector score cannot carry the full burden of proving misconduct.', '偵測分數無法單獨承擔證明不當行為的責任。'),
    effect: text('Counters an evidence-quality challenge this turn.', '回應當回合的證據品質質疑。'),
  },
]

export const challenges: Challenge[] = [
  { id: 'narrow-claim', target: 'claim', acceptedTags: ['assessment'], title: text('Define the rule', '定義這條規則'), prompt: text('What exactly should schools restrict?', '學校究竟應限制什麼？'), hint: text('Deploy a Claim that matches formal assessment.', '部署一張符合正式評量範圍的主張。') },
  { id: 'narrow-evidence', target: 'reason-evidence', acceptedTags: ['assessment', 'validity'], title: text('Prove the connection', '證明這個連線'), prompt: text('Does your evidence really support the reason, or only sound related?', '你的證據真的支持這個理由，還是只是聽起來相關？'), hint: text('Build a valid Reason → Evidence link, or counter the evidence challenge.', '建立有效的「理由 → 證據」連線，或反駁證據質疑。') },
  { id: 'narrow-boundary', target: 'boundary', acceptedTags: ['assessment', 'fairness', 'access'], title: text('Test the exception', '檢驗例外'), prompt: text('What about accessibility support or teacher-approved assistance?', '無障礙支援或教師核准的輔助呢？'), hint: text('Add a Boundary that protects a legitimate exception.', '加入一張保護正當例外的邊界卡。') },
  { id: 'broad-boundary', target: 'boundary', acceptedTags: ['fairness', 'guidance', 'access'], title: text('Avoid the blanket ban', '避免全面禁止'), prompt: text('Are you treating helpful guidance and full answer generation as the same thing?', '你是否把有益引導與完整代做當成同一件事？'), hint: text('Define a Boundary, or play a Rebuttal that rejects the false choice.', '定義邊界，或打出拒絕假兩難的反駁卡。') },
  { id: 'broad-evidence', target: 'evidence', acceptedTags: ['learning', 'guidance'], title: text('Show the learning effect', '說明學習效果'), prompt: text('What supports the claim that guidance changes learning outcomes?', '什麼資訊支持「引導方式會改變學習成果」？'), hint: text('Deploy sourced Evidence tagged learning or guidance.', '部署含有「學習」或「引導」標籤的來源證據。') },
  { id: 'broad-warrant', target: 'evidence-warrant', acceptedTags: ['learning', 'guidance'], title: text('Close the inference', '完成推論'), prompt: text('Why does that evidence justify your rule instead of a total ban?', '為什麼這份證據支持你的規則，而不是全面禁止？'), hint: text('Deploy a Warrant that shares the Evidence’s learning logic.', '部署一張和證據共用學習邏輯的推論卡。') },
]

const proposition = (framing: Framing): LocalizedText => {
  const behavior = framing.use === 'full-answer' ? 'submitting fully AI-generated answers' : 'using generative AI'
  const behaviorZh = framing.use === 'full-answer' ? '提交完全由 AI 生成的答案' : '使用生成式 AI'
  const context = framing.context === 'formal-assessment' ? 'in formal assessments' : 'across learning activities'
  const contextZh = framing.context === 'formal-assessment' ? '正式評量中' : '所有學習活動中'
  const action = framing.side === 'support' ? 'restrict' : 'avoid broadly restricting'
  const actionZh = framing.side === 'support' ? '限制' : '避免全面限制'
  const criterion = { learning: 'protecting learning outcomes', fairness: 'using fairness as the standard', enforceability: 'keeping the rule enforceable' }[framing.criterion]
  const criterionZh = { learning: '保障學習成效', fairness: '以公平性為判準', enforceability: '維持規則可執行' }[framing.criterion]
  return text(`Should schools ${action} students from ${behavior} ${context}, while ${criterion}?`, `學校是否應在${contextZh}${actionZh}學生${behaviorZh}，同時${criterionZh}？`)
}

const narrowHands = [
  ['claim-integrity', 'reason-authorship', 'claim-total-ban', 'boundary-formal-only'],
  ['evidence-authenticity', 'warrant-measurement', 'evidence-guidance', 'rebuttal-detection'],
  ['boundary-accessibility', 'evidence-access', 'claim-guided-use', 'reason-guidance'],
]

const broadHands = [
  ['claim-guided-use', 'boundary-accessibility', 'rebuttal-false-choice', 'claim-total-ban'],
  ['reason-guidance', 'evidence-guidance', 'reason-authorship', 'evidence-authenticity'],
  ['warrant-scaffolding', 'claim-guided-use', 'warrant-convenience', 'evidence-access'],
]

// The criterion is not presentation-only: it changes the late-round recovery
// option that the player can use to reinforce the route they selected.
const criterionRouteCard: Record<Framing['criterion'], string> = {
  learning: 'reason-guidance',
  fairness: 'evidence-access',
  enforceability: 'boundary-formal-only',
}

const routeHandsFor = (hands: string[][], criterion: Framing['criterion']) => hands.map((hand, turn) => (
  turn === 2 ? [...hand.slice(0, 3), criterionRouteCard[criterion]] : [...hand]
))

const preferredTagsFor = (routeTags: string[], criterion: Framing['criterion']) => [
  ...routeTags.filter((tag) => tag !== criterion),
  criterion,
]

export function createBlueprint(framing: Framing): Blueprint {
  // Opposing a blanket restriction always routes through fair-use guardrails so
  // the playable Claim, challenges, and hand match the position the player chose.
  const narrow = framing.side === 'support' && framing.use === 'full-answer' && framing.context === 'formal-assessment'
  return narrow ? {
    id: 'assessment-integrity',
    name: text('Assessment Integrity', '評量誠信藍圖'),
    description: text('A precise rule is easier to defend, but every inference must support assessment validity.', '範圍精準的規則較容易防守，但每個推論都必須回到評量效度。'),
    proposition: proposition(framing), requiredSlots: ['claim', 'reason', 'evidence', 'warrant'],
    preferredTags: preferredTagsFor(['assessment', 'validity'], framing.criterion), challengeIds: ['narrow-claim', 'narrow-evidence', 'narrow-boundary'], turnHands: routeHandsFor(narrowHands, framing.criterion),
  } : {
    id: 'fair-use-guardrails',
    name: text('Fair-use Guardrails', '公平使用防護藍圖'),
    description: text('A broad mission requires an explicit boundary between harmful substitution and legitimate support.', '廣泛任務必須明確區分「有害取代」與「正當輔助」。'),
    proposition: proposition(framing), requiredSlots: ['claim', 'reason', 'evidence', 'warrant', 'boundary'],
    preferredTags: preferredTagsFor(['learning', 'guidance'], framing.criterion), challengeIds: ['broad-boundary', 'broad-evidence', 'broad-warrant'], turnHands: routeHandsFor(broadHands, framing.criterion),
  }
}

export const defaultFraming: Framing = { use: 'full-answer', context: 'formal-assessment', criterion: 'learning', side: 'support' }

export const getChallenge = (id: string) => {
  const challenge = challenges.find((item) => item.id === id)
  if (!challenge) throw new Error(`Unknown challenge: ${id}`)
  return challenge
}

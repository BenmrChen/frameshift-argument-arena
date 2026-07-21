export type Locale = 'en' | 'zh-TW'
export type SlotType = 'claim' | 'reason' | 'evidence' | 'warrant' | 'boundary'
export type CardType = SlotType | 'rebuttal'
export type Side = 'support' | 'oppose'
export type CardScope = 'formal-assessment' | 'learning-activities' | 'access-support'
export type CardRelation = 'causal' | 'normative' | 'definition' | 'exception' | 'counter'

export type LocalizedText = Record<Locale, string>

export interface Framing {
  use: 'all-use' | 'full-answer'
  context: 'all-learning' | 'formal-assessment'
  criterion: 'learning' | 'fairness' | 'enforceability'
  side: Side
}

export interface Source {
  title: string
  publisher: string
  year: number
  url: string
  method: LocalizedText
  scope: LocalizedText
  limitation: LocalizedText
}

export interface Card {
  id: string
  type: CardType
  name: LocalizedText
  statement: LocalizedText
  effect: LocalizedText
  cost: number
  allowedSlots: SlotType[]
  tags: string[]
  scope: CardScope[]
  relation: CardRelation
  counters?: string[]
  source?: Source
}

export interface Challenge {
  id: string
  target: SlotType | 'claim-reason' | 'reason-evidence' | 'evidence-warrant'
  title: LocalizedText
  prompt: LocalizedText
  hint: LocalizedText
  acceptedTags: string[]
}

export interface Blueprint {
  id: 'assessment-integrity' | 'fair-use-guardrails'
  name: LocalizedText
  description: LocalizedText
  proposition: LocalizedText
  requiredSlots: SlotType[]
  preferredTags: string[]
  challengeIds: string[]
  turnHands: string[][]
}

export interface PlacementAction {
  cardId: string
  slot: SlotType | 'tactic'
}

export type ActionValidationError =
  | 'rebuttal-needs-tactic'
  | 'tactic-needs-rebuttal'
  | 'slot-incompatible'
  | 'slot-unavailable'
  | 'card-not-in-hand'

export type Board = Partial<Record<SlotType, string>>

export interface ConnectionResult {
  id: 'claim-reason' | 'reason-evidence' | 'evidence-warrant'
  from: SlotType
  to: SlotType
  valid: boolean
  sharedTags: string[]
  scopeCompatible: boolean
  relationCompatible: boolean
  failure: 'missing-card' | 'no-shared-tag' | 'scope-mismatch' | 'relation-mismatch' | null
}

export interface TurnResult {
  turn: number
  challengeId: string
  actions: PlacementAction[]
  board: Board
  answered: boolean
  crack: boolean
  feedback: LocalizedText
}

export interface ChallengeEvaluation {
  turn: number
  challengeId: string
  answered: boolean
  crack: boolean
  feedback: LocalizedText
}

export interface BlueprintReview {
  complete: boolean
  mastery: number
  filledRequired: number
  requiredCount: number
  validConnections: number
  connections: ConnectionResult[]
  cracks: string[]
  answeredChallenges: number
  strongestConnection: ConnectionResult | null
  repairSlot: SlotType
}

export interface RepairResult {
  board: Board
  review: BlueprintReview
  comparison: {
    before: BlueprintReview
    after: BlueprintReview
    challengeEvaluations: ChallengeEvaluation[]
    resolvedCracks: string[]
    introducedCracks: string[]
  }
  replacedCardId?: string
  newCardId: string
  slot: SlotType
}

export type Locale = 'en' | 'zh-TW'
export type Lane = 'effect' | 'cost' | 'fairness'
export type CardType = 'claim' | 'reason' | 'evidence' | 'warrant' | 'rebuttal' | 'clarify'
export type Side = 'support' | 'oppose'

export type LocalizedText = Record<Locale, string>

export interface Framing {
  use: 'all-use' | 'full-answer'
  context: 'all-learning' | 'formal-assessment'
  criterion: 'learning' | 'fairness' | 'enforceability'
  side: Side
}

export interface Card {
  id: string
  type: CardType
  name: LocalizedText
  statement: LocalizedText
  effect: LocalizedText
  cost: number
  lanes: Record<Lane, number>
  tags: string[]
  source?: {
    title: string
    publisher: string
    year: number
    url: string
    limitation: LocalizedText
  }
}

export interface Scenario {
  proposition: LocalizedText
  routeName: LocalizedText
  routeDescription: LocalizedText
  initialPlayer: Record<Lane, number>
  initialOpponent: Record<Lane, number>
  intents: Lane[]
  boostedCards: string[]
}

export interface TurnResult {
  turn: number
  intent: Lane
  cardIds: string[]
  playerDelta: Record<Lane, number>
  opponentDelta: Record<Lane, number>
  combo: string | null
  chainTypes: CardType[]
  rebuttal: LocalizedText
}

export interface BattleResult {
  playerScores: Record<Lane, number>
  opponentScores: Record<Lane, number>
  controlledByPlayer: Lane[]
  controlledByOpponent: Lane[]
  tiedLanes: Lane[]
  persuasion: number
  opponentPersuasion: number
  winner: 'player' | 'opponent' | 'draw'
}

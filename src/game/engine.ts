import { cards, getChallenge } from './data'
import type { ActionValidationError, Blueprint, BlueprintReview, Board, Card, ChallengeEvaluation, ConnectionResult, PlacementAction, RepairResult, SlotType, TurnResult } from './types'

const connectionDefinitions: Array<Pick<ConnectionResult, 'id' | 'from' | 'to'>> = [
  { id: 'claim-reason', from: 'claim', to: 'reason' },
  { id: 'reason-evidence', from: 'reason', to: 'evidence' },
  { id: 'evidence-warrant', from: 'evidence', to: 'warrant' },
]

const semanticTags = new Set(['assessment', 'validity', 'authorship', 'learning', 'guidance', 'fairness', 'access', 'enforceability'])

const isScopeSubset = (candidate: Card['scope'], container: Card['scope']) => (
  candidate.every((scope) => container.includes(scope))
)

function scopesAlign(id: ConnectionResult['id'], fromCard: Card, toCard: Card) {
  if (id === 'evidence-warrant') return isScopeSubset(fromCard.scope, toCard.scope)
  return isScopeSubset(toCard.scope, fromCard.scope)
}

function relationsAlign(id: ConnectionResult['id'], fromCard: Card, toCard: Card) {
  if (id === 'claim-reason') {
    return fromCard.relation === 'normative' && (toCard.relation === 'causal' || toCard.relation === 'definition')
  }
  return fromCard.relation === toCard.relation
}

export function evaluateConnection(
  id: ConnectionResult['id'],
  fromCard: Card | null,
  toCard: Card | null,
): Pick<ConnectionResult, 'valid' | 'sharedTags' | 'scopeCompatible' | 'relationCompatible' | 'failure'> {
  if (!fromCard || !toCard) {
    return { valid: false, sharedTags: [], scopeCompatible: false, relationCompatible: false, failure: 'missing-card' }
  }

  const sharedTags = fromCard.tags.filter((tag) => semanticTags.has(tag) && toCard.tags.includes(tag))
  const scopeCompatible = scopesAlign(id, fromCard, toCard)
  const relationCompatible = relationsAlign(id, fromCard, toCard)
  const failure = sharedTags.length === 0
    ? 'no-shared-tag'
    : !scopeCompatible
      ? 'scope-mismatch'
      : !relationCompatible
        ? 'relation-mismatch'
        : null

  return {
    valid: failure === null,
    sharedTags,
    scopeCompatible,
    relationCompatible,
    failure,
  }
}

export const getCard = (id: string): Card => {
  const card = cards.find((item) => item.id === id)
  if (!card) throw new Error(`Unknown card: ${id}`)
  return card
}

export function getConnections(board: Board): ConnectionResult[] {
  return connectionDefinitions.map((definition) => {
    const fromCard = board[definition.from] ? getCard(board[definition.from]!) : null
    const toCard = board[definition.to] ? getCard(board[definition.to]!) : null
    return { ...definition, ...evaluateConnection(definition.id, fromCard, toCard) }
  })
}

export const actionCost = (board: Board, action: PlacementAction) => {
  const card = getCard(action.cardId)
  const replacement = action.slot !== 'tactic' && board[action.slot] && board[action.slot] !== action.cardId ? 1 : 0
  return card.cost + replacement
}

export const selectionCost = (board: Board, actions: PlacementAction[]) => actions.reduce((sum, action) => sum + actionCost(board, action), 0)

export function validateAction(blueprint: Blueprint, board: Board, action: PlacementAction): ActionValidationError | null {
  const card = getCard(action.cardId)
  if (card.type === 'rebuttal') return action.slot === 'tactic' ? null : 'rebuttal-needs-tactic'
  if (action.slot === 'tactic') return 'tactic-needs-rebuttal'
  if (!card.allowedSlots.includes(action.slot)) return 'slot-incompatible'
  if (!blueprint.requiredSlots.includes(action.slot) && action.slot !== 'boundary') return 'slot-unavailable'
  return null
}

export function isSelectionLegal(blueprint: Blueprint, board: Board, actions: PlacementAction[]) {
  if (actions.length === 0 || actions.length > 2) return false
  if (selectionCost(board, actions) > 3) return false
  if (new Set(actions.map((action) => action.cardId)).size !== actions.length) return false
  if (new Set(actions.map((action) => action.slot)).size !== actions.length) return false
  return actions.every((action) => validateAction(blueprint, board, action) === null)
}

export function applyActions(blueprint: Blueprint, board: Board, actions: PlacementAction[]) {
  if (!isSelectionLegal(blueprint, board, actions)) throw new Error('Illegal deployment')
  const next = { ...board }
  actions.forEach((action) => {
    if (action.slot !== 'tactic') next[action.slot] = action.cardId
  })
  return next
}

export function isChallengeAnswered(challengeId: string, board: Board, actions: PlacementAction[]) {
  const challenge = getChallenge(challengeId)
  const tactic = actions.find((action) => action.slot === 'tactic')
  if (tactic && getCard(tactic.cardId).counters?.includes(challengeId)) return true

  if (challenge.target.includes('-')) {
    const connection = getConnections(board).find((item) => item.id === challenge.target)
    return Boolean(connection?.valid && connection.sharedTags.some((tag) => challenge.acceptedTags.includes(tag)))
  }

  const cardId = board[challenge.target as SlotType]
  if (!cardId) return false
  const card = getCard(cardId)
  return card.tags.some((tag) => challenge.acceptedTags.includes(tag))
}

const feedbackFor = (answered: boolean, challengeId: string) => {
  const challenge = getChallenge(challengeId)
  if (answered) return {
    en: `Challenge resolved. Your ${challenge.title.en.toLowerCase()} now has a defensible answer.`,
    'zh-TW': `已解除質疑。你已為「${challenge.title['zh-TW']}」建立可防守的回應。`,
  }
  return {
    en: `Crack detected. ${challenge.prompt.en}`,
    'zh-TW': `發現裂痕。${challenge.prompt['zh-TW']}`,
  }
}

export function resolveTurn(blueprint: Blueprint, board: Board, turn: number, actions: PlacementAction[]): TurnResult {
  const challengeId = blueprint.challengeIds[turn]
  if (!challengeId) throw new Error(`No challenge for turn ${turn}`)
  const hand = new Set(blueprint.turnHands[turn] ?? [])
  const unexpectedCard = actions.find((action) => !hand.has(action.cardId))
  if (unexpectedCard) throw new Error(`card-not-in-hand:${unexpectedCard.cardId}` satisfies `card-not-in-hand:${string}`)
  const nextBoard = applyActions(blueprint, board, actions)
  const answered = isChallengeAnswered(challengeId, nextBoard, actions)
  return { turn, challengeId, actions, board: nextBoard, answered, crack: !answered, feedback: feedbackFor(answered, challengeId) }
}

export function boardFromTurns(turns: TurnResult[]): Board {
  return turns.at(-1)?.board ?? {}
}

type ChallengeOutcome = Pick<TurnResult, 'challengeId' | 'crack'>

function calculateBlueprintReview(blueprint: Blueprint, board: Board, outcomes: ChallengeOutcome[]): BlueprintReview {
  const connections = getConnections(board)
  const validConnections = connections.filter((connection) => connection.valid).length
  const filledRequired = blueprint.requiredSlots.filter((slot) => Boolean(board[slot])).length
  const cracks = outcomes.filter((outcome) => outcome.crack).map((outcome) => outcome.challengeId)
  const answeredChallenges = outcomes.length - cracks.length
  const evidenceSourced = board.evidence ? Boolean(getCard(board.evidence).source) : false
  const completionPoints = Math.round((filledRequired / blueprint.requiredSlots.length) * 40)
  const connectionPoints = validConnections * 9
  const challengePoints = answeredChallenges * 6
  const evidencePoints = evidenceSourced ? 5 : 0
  const boundaryBonus = board.boundary ? 4 : 0
  const crackPenalty = cracks.length * 6
  const mastery = Math.max(0, Math.min(100, completionPoints + connectionPoints + challengePoints + evidencePoints + boundaryBonus - crackPenalty))
  const complete = filledRequired === blueprint.requiredSlots.length && validConnections === 3 && cracks.length < 2
  const strongestConnection = connections.find((connection) => connection.valid) ?? null
  const missingRequired = blueprint.requiredSlots.find((slot) => !board[slot])
  const invalidConnection = connections.find((connection) => !connection.valid)
  const crackedChallenge = cracks[0] ? getChallenge(cracks[0]) : null
  const challengedConnection = crackedChallenge?.target.includes('-')
    ? connectionDefinitions.find((connection) => connection.id === crackedChallenge.target)
    : null
  const repairSlot = missingRequired
    ?? invalidConnection?.to
    ?? challengedConnection?.to
    ?? (crackedChallenge?.target as SlotType | undefined)
    ?? 'boundary'

  return { complete, mastery, filledRequired, requiredCount: blueprint.requiredSlots.length, validConnections, connections, cracks, answeredChallenges, strongestConnection, repairSlot }
}

export function reviewBlueprint(blueprint: Blueprint, turns: TurnResult[], boardOverride?: Board): BlueprintReview {
  return calculateBlueprintReview(blueprint, boardOverride ?? boardFromTurns(turns), turns)
}

export function reevaluateChallenges(turns: TurnResult[], board: Board): ChallengeEvaluation[] {
  return turns.map((turn) => {
    const answered = isChallengeAnswered(turn.challengeId, board, turn.actions)
    return {
      turn: turn.turn,
      challengeId: turn.challengeId,
      answered,
      crack: !answered,
      feedback: feedbackFor(answered, turn.challengeId),
    }
  })
}

export function repairBoard(blueprint: Blueprint, turns: TurnResult[], slot: SlotType, newCardId: string): RepairResult {
  const board = boardFromTurns(turns)
  const card = getCard(newCardId)
  if (!card.allowedSlots.includes(slot)) throw new Error(`Card cannot repair ${slot}`)
  const nextBoard = { ...board, [slot]: newCardId }
  const before = reviewBlueprint(blueprint, turns)
  const challengeEvaluations = reevaluateChallenges(turns, nextBoard)
  const after = calculateBlueprintReview(blueprint, nextBoard, challengeEvaluations)
  const beforeCracks = new Set(before.cracks)
  const afterCracks = new Set(after.cracks)

  return {
    board: nextBoard,
    review: after,
    comparison: {
      before,
      after,
      challengeEvaluations,
      resolvedCracks: before.cracks.filter((challengeId) => !afterCracks.has(challengeId)),
      introducedCracks: after.cracks.filter((challengeId) => !beforeCracks.has(challengeId)),
    },
    replacedCardId: board[slot],
    newCardId,
    slot,
  }
}

export function repairOptions(slot: SlotType, blueprint: Blueprint) {
  return cards.filter((card) => card.allowedSlots.includes(slot)).sort((a, b) => {
    const aMatch = a.tags.filter((tag) => blueprint.preferredTags.includes(tag)).length
    const bMatch = b.tags.filter((tag) => blueprint.preferredTags.includes(tag)).length
    return bMatch - aMatch
  }).slice(0, 4)
}

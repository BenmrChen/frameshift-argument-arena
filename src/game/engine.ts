import { cards, getChallenge } from './data'
import type { Blueprint, BlueprintReview, Board, Card, ConnectionResult, PlacementAction, RepairResult, SlotType, TurnResult } from './types'

const connectionDefinitions: Array<Pick<ConnectionResult, 'id' | 'from' | 'to'>> = [
  { id: 'claim-reason', from: 'claim', to: 'reason' },
  { id: 'reason-evidence', from: 'reason', to: 'evidence' },
  { id: 'evidence-warrant', from: 'evidence', to: 'warrant' },
]

const semanticTags = new Set(['assessment', 'validity', 'authorship', 'learning', 'guidance', 'fairness', 'access', 'enforcement'])

export const getCard = (id: string): Card => {
  const card = cards.find((item) => item.id === id)
  if (!card) throw new Error(`Unknown card: ${id}`)
  return card
}

export function getConnections(board: Board): ConnectionResult[] {
  return connectionDefinitions.map((definition) => {
    const fromCard = board[definition.from] ? getCard(board[definition.from]!) : null
    const toCard = board[definition.to] ? getCard(board[definition.to]!) : null
    const sharedTags = fromCard && toCard
      ? fromCard.tags.filter((tag) => semanticTags.has(tag) && toCard.tags.includes(tag))
      : []
    return { ...definition, valid: sharedTags.length > 0, sharedTags }
  })
}

export const actionCost = (board: Board, action: PlacementAction) => {
  const card = getCard(action.cardId)
  const replacement = action.slot !== 'tactic' && board[action.slot] && board[action.slot] !== action.cardId ? 1 : 0
  return card.cost + replacement
}

export const selectionCost = (board: Board, actions: PlacementAction[]) => actions.reduce((sum, action) => sum + actionCost(board, action), 0)

export function validateAction(blueprint: Blueprint, board: Board, action: PlacementAction): string | null {
  const card = getCard(action.cardId)
  if (card.type === 'rebuttal') return action.slot === 'tactic' ? null : 'Rebuttal cards belong in the tactic channel.'
  if (action.slot === 'tactic') return 'Only Rebuttal cards can enter the tactic channel.'
  if (!card.allowedSlots.includes(action.slot)) return `${card.type} cards cannot enter the ${action.slot} slot.`
  if (!blueprint.requiredSlots.includes(action.slot) && action.slot !== 'boundary') return 'That slot is not part of this blueprint.'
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

function challengeAnswered(blueprint: Blueprint, challengeId: string, board: Board, actions: PlacementAction[]) {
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
  const nextBoard = applyActions(blueprint, board, actions)
  const answered = challengeAnswered(blueprint, challengeId, nextBoard, actions)
  return { turn, challengeId, actions, board: nextBoard, answered, crack: !answered, feedback: feedbackFor(answered, challengeId) }
}

export function boardFromTurns(turns: TurnResult[]): Board {
  return turns.at(-1)?.board ?? {}
}

export function reviewBlueprint(blueprint: Blueprint, turns: TurnResult[], boardOverride?: Board): BlueprintReview {
  const board = boardOverride ?? boardFromTurns(turns)
  const connections = getConnections(board)
  const validConnections = connections.filter((connection) => connection.valid).length
  const filledRequired = blueprint.requiredSlots.filter((slot) => Boolean(board[slot])).length
  const cracks = turns.filter((turn) => turn.crack).map((turn) => turn.challengeId)
  const answeredChallenges = turns.length - cracks.length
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
  const repairSlot = missingRequired
    ?? (invalidConnection?.to ?? (crackedChallenge?.target.includes('-') ? 'warrant' : crackedChallenge?.target as SlotType | undefined))
    ?? 'boundary'

  return { complete, mastery, filledRequired, requiredCount: blueprint.requiredSlots.length, validConnections, connections, cracks, answeredChallenges, strongestConnection, repairSlot }
}

export function repairBoard(blueprint: Blueprint, turns: TurnResult[], slot: SlotType, newCardId: string): RepairResult {
  const board = boardFromTurns(turns)
  const card = getCard(newCardId)
  if (!card.allowedSlots.includes(slot)) throw new Error(`Card cannot repair ${slot}`)
  const nextBoard = { ...board, [slot]: newCardId }
  const syntheticTurns = turns.map((turn) => ({ ...turn, crack: turn.challengeId === 'narrow-boundary' && slot === 'boundary' ? false : turn.crack }))
  return { board: nextBoard, review: reviewBlueprint(blueprint, syntheticTurns, nextBoard), replacedCardId: board[slot], newCardId, slot }
}

export function repairOptions(slot: SlotType, blueprint: Blueprint) {
  return cards.filter((card) => card.allowedSlots.includes(slot)).sort((a, b) => {
    const aMatch = a.tags.filter((tag) => blueprint.preferredTags.includes(tag)).length
    const bMatch = b.tags.filter((tag) => blueprint.preferredTags.includes(tag)).length
    return bMatch - aMatch
  }).slice(0, 4)
}

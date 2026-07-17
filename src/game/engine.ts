import { cards, createScenario } from './data'
import type { BattleResult, Card, CardType, Framing, Lane, LocalizedText, Scenario, TurnResult } from './types'

const laneList: Lane[] = ['effect', 'cost', 'fairness']
const zeroScores = (): Record<Lane, number> => ({ effect: 0, cost: 0, fairness: 0 })
const addScores = (a: Record<Lane, number>, b: Record<Lane, number>) => ({
  effect: a.effect + b.effect,
  cost: a.cost + b.cost,
  fairness: a.fairness + b.fairness,
})

export const getCard = (id: string): Card => {
  const card = cards.find((item) => item.id === id)
  if (!card) throw new Error(`Unknown card: ${id}`)
  return card
}

export const selectionCost = (cardIds: string[]) => cardIds.reduce((sum, id) => sum + getCard(id).cost, 0)

export const isSelectionLegal = (cardIds: string[]) =>
  cardIds.length > 0 && cardIds.length <= 2 && selectionCost(cardIds) <= 3 && new Set(cardIds).size === cardIds.length

const detectCombo = (selected: Card[], intent: Lane): { name: string | null; bonus: Record<Lane, number> } => {
  const [first, second] = selected
  if (first?.type === 'clarify' && second?.type === 'claim') {
    return { name: 'FOCUSED CLAIM', bonus: { ...zeroScores(), [intent]: 2 } }
  }
  if (first?.type === 'reason' && second?.type === 'evidence') {
    return { name: 'GROUNDED REASON', bonus: { effect: 1, cost: 1, fairness: 1 } }
  }
  if (first?.type === 'evidence' && second?.type === 'warrant') {
    return { name: 'EVIDENCE LINK', bonus: { effect: 2, cost: 1, fairness: 0 } }
  }
  const matchingRebuttal = selected.find((card) => card.type === 'rebuttal' && card.lanes[intent] > 0)
  if (matchingRebuttal) {
    const pivotLane = laneList.filter((lane) => lane !== intent).sort((a, b) => matchingRebuttal.lanes[b] - matchingRebuttal.lanes[a])[0]
    return { name: 'REBUTTAL → PIVOT', bonus: { ...zeroScores(), [pivotLane]: 2 } }
  }
  return { name: null, bonus: zeroScores() }
}

const rebuttalText = (intent: Lane, answered: boolean, combo: string | null): LocalizedText => {
  if (combo === 'REBUTTAL → PIVOT') return {
    en: 'Clean counter. You answered my attack and moved the burden back to me.',
    'zh-TW': '漂亮的反擊。你回應了攻勢，還把舉證責任推回給我。',
  }
  if (answered) return {
    en: 'You reinforced the lane I targeted. But is every link in your reasoning actually connected?',
    'zh-TW': '你補強了我攻擊的戰線。但你的每個推理環節真的連得起來嗎？',
  }
  return intent === 'fairness' ? {
    en: 'You left fairness exposed. Who bears the cost of your rule—and why is that justified?',
    'zh-TW': '你讓公平戰線毫無防備。誰承擔規則的代價？這為什麼合理？',
  } : intent === 'cost' ? {
    en: 'A policy that cannot be enforced is only a slogan. Your mechanism is still missing.',
    'zh-TW': '無法執行的政策只是口號。你的執行機制仍然缺席。',
  } : {
    en: 'You asserted an outcome without closing the causal gap. Why would this policy work?',
    'zh-TW': '你宣稱了結果，卻沒有補上因果缺口。這項政策為什麼會有效？',
  }
}

export function resolveTurn(scenario: Scenario, turn: number, cardIds: string[]): TurnResult {
  if (!isSelectionLegal(cardIds)) throw new Error('Illegal card selection')
  const selected = cardIds.map(getCard)
  const intent = scenario.intents[turn]
  let playerDelta = selected.reduce((total, card) => addScores(total, card.lanes), zeroScores())
  const framingBonus = selected.some((card) => scenario.boostedCards.includes(card.id)) ? 1 : 0
  if (framingBonus) playerDelta = { ...playerDelta, [intent]: playerDelta[intent] + framingBonus }
  const combo = detectCombo(selected, intent)
  playerDelta = addScores(playerDelta, combo.bonus)
  const opponentDelta = { ...zeroScores(), [intent]: turn === 2 ? 3 : 2 }
  const answered = playerDelta[intent] >= opponentDelta[intent]

  return {
    turn,
    intent,
    cardIds,
    playerDelta,
    opponentDelta,
    combo: combo.name,
    chainTypes: selected.map((card) => card.type),
    rebuttal: rebuttalText(intent, answered, combo.name),
  }
}

export function calculateBattle(scenario: Scenario, turns: TurnResult[]): BattleResult {
  const playerScores = turns.reduce((score, turn) => addScores(score, turn.playerDelta), scenario.initialPlayer)
  const opponentScores = turns.reduce((score, turn) => addScores(score, turn.opponentDelta), scenario.initialOpponent)
  const controlledByPlayer = laneList.filter((lane) => playerScores[lane] > opponentScores[lane])
  const controlledByOpponent = laneList.filter((lane) => opponentScores[lane] > playerScores[lane])
  const tiedLanes = laneList.filter((lane) => opponentScores[lane] === playerScores[lane])
  const playedTypes = new Set<CardType>(turns.flatMap((turn) => turn.chainTypes))
  const chainBonus = (['claim', 'reason', 'evidence', 'warrant'] as CardType[]).filter((type) => playedTypes.has(type)).length
  const comboBonus = turns.filter((turn) => turn.combo).length * 2
  const persuasion = laneList.reduce((sum, lane) => sum + playerScores[lane], 0) + chainBonus + comboBonus
  const opponentPersuasion = laneList.reduce((sum, lane) => sum + opponentScores[lane], 0) + 3
  const winner = controlledByPlayer.length >= 2 ? 'player'
    : controlledByOpponent.length >= 2 ? 'opponent'
      : persuasion > opponentPersuasion ? 'player'
        : persuasion < opponentPersuasion ? 'opponent' : 'draw'

  return { playerScores, opponentScores, controlledByPlayer, controlledByOpponent, tiedLanes, persuasion, opponentPersuasion, winner }
}

export function findRetryTurn(turns: TurnResult[]): number {
  return turns.reduce((weakest, turn, index) => {
    const margin = laneList.reduce((sum, lane) => sum + turn.playerDelta[lane] - turn.opponentDelta[lane], 0)
    const weakestMargin = laneList.reduce((sum, lane) => sum + turns[weakest].playerDelta[lane] - turns[weakest].opponentDelta[lane], 0)
    return margin < weakestMargin ? index : weakest
  }, 0)
}

export function replaceTurn(framing: Framing, turns: TurnResult[], turnIndex: number, cardIds: string[]) {
  const scenario = createScenario(framing)
  const nextTurns = turns.map((turn, index) => index === turnIndex ? resolveTurn(scenario, turnIndex, cardIds) : turn)
  return { turns: nextTurns, result: calculateBattle(scenario, nextTurns) }
}

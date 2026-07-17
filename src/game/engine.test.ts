import { describe, expect, it } from 'vitest'
import { createBlueprint, defaultFraming } from './data'
import { actionCost, boardFromTurns, getConnections, isSelectionLegal, repairBoard, resolveTurn, reviewBlueprint, selectionCost, validateAction } from './engine'
import type { Board, PlacementAction, TurnResult } from './types'

const play = (blueprint = createBlueprint(defaultFraming)) => {
  const turns: TurnResult[] = []
  let board: Board = {}
  const actions: PlacementAction[][] = [
    [{ cardId: 'claim-integrity', slot: 'claim' }, { cardId: 'reason-authorship', slot: 'reason' }],
    [{ cardId: 'evidence-authenticity', slot: 'evidence' }, { cardId: 'warrant-measurement', slot: 'warrant' }],
    [{ cardId: 'boundary-accessibility', slot: 'boundary' }],
  ]
  actions.forEach((turnActions, turn) => {
    const result = resolveTurn(blueprint, board, turn, turnActions)
    turns.push(result)
    board = result.board
  })
  return { blueprint, turns, board }
}

describe('deployment rules', () => {
  it('enforces slot compatibility, two actions, unique slots, and three Focus', () => {
    const blueprint = createBlueprint(defaultFraming)
    const board: Board = {}
    const legal = [{ cardId: 'claim-integrity', slot: 'claim' }, { cardId: 'reason-authorship', slot: 'reason' }] as PlacementAction[]
    expect(selectionCost(board, legal)).toBe(3)
    expect(isSelectionLegal(blueprint, board, legal)).toBe(true)
    expect(validateAction(blueprint, board, { cardId: 'claim-integrity', slot: 'evidence' })).toContain('cannot enter')
    expect(isSelectionLegal(blueprint, board, [...legal, { cardId: 'boundary-formal-only', slot: 'boundary' }])).toBe(false)
    expect(isSelectionLegal(blueprint, board, [{ cardId: 'claim-integrity', slot: 'claim' }, { cardId: 'claim-total-ban', slot: 'claim' }])).toBe(false)
  })

  it('charges a one-Focus surcharge when replacing an occupied slot', () => {
    const board = { claim: 'claim-total-ban' } as Board
    expect(actionCost(board, { cardId: 'claim-integrity', slot: 'claim' })).toBe(3)
  })

  it('stages a matching Rebuttal in the tactic channel without occupying a module', () => {
    const blueprint = createBlueprint({ ...defaultFraming, use: 'all-use', context: 'all-learning', side: 'oppose' })
    const action = [{ cardId: 'rebuttal-false-choice', slot: 'tactic' }] as PlacementAction[]
    expect(isSelectionLegal(blueprint, {}, action)).toBe(true)
    const result = resolveTurn(blueprint, {}, 0, action)
    expect(result.answered).toBe(true)
    expect(result.board).toEqual({})
  })
})

describe('framing divergence', () => {
  it('changes the blueprint, required slots, challenges, preferred tags, and hands', () => {
    const narrow = createBlueprint(defaultFraming)
    const broad = createBlueprint({ ...defaultFraming, use: 'all-use', context: 'all-learning', side: 'oppose' })
    expect(narrow.id).toBe('assessment-integrity')
    expect(broad.id).toBe('fair-use-guardrails')
    expect(narrow.requiredSlots).not.toEqual(broad.requiredSlots)
    expect(narrow.challengeIds).not.toEqual(broad.challengeIds)
    expect(narrow.preferredTags).not.toEqual(broad.preferredTags)
    expect(narrow.turnHands).not.toEqual(broad.turnHands)
  })

  it('reflects the selected success criterion in the mission proposition', () => {
    const learning = createBlueprint(defaultFraming)
    const fairness = createBlueprint({ ...defaultFraming, criterion: 'fairness' })
    expect(learning.proposition.en).toContain('learning outcomes')
    expect(fairness.proposition.en).toContain('fairness')
    expect(learning.preferredTags).not.toEqual(fairness.preferredTags)
  })
})

describe('blueprint review', () => {
  it('builds three semantic connections and completes a coherent blueprint', () => {
    const { blueprint, turns, board } = play()
    expect(getConnections(board).map((connection) => connection.valid)).toEqual([true, true, true])
    expect(turns.every((turn) => turn.answered)).toBe(true)
    const review = reviewBlueprint(blueprint, turns)
    expect(review.complete).toBe(true)
    expect(review.mastery).toBe(94)
    expect(review.cracks).toEqual([])
  })

  it('keeps deterministic results for the same event log', () => {
    const { blueprint, turns } = play()
    expect(reviewBlueprint(blueprint, turns)).toEqual(reviewBlueprint(blueprint, turns))
    expect(boardFromTurns(turns).warrant).toBe('warrant-measurement')
  })

  it('rejects type-correct but semantically disconnected content', () => {
    const board: Board = {
      claim: 'claim-integrity', reason: 'reason-guidance', evidence: 'evidence-access', warrant: 'warrant-convenience',
    }
    expect(getConnections(board).filter((connection) => connection.valid)).toHaveLength(1)
  })

  it('marks an unanswered challenge as a crack', () => {
    const blueprint = createBlueprint(defaultFraming)
    const turn = resolveTurn(blueprint, {}, 0, [{ cardId: 'claim-total-ban', slot: 'claim' }])
    expect(turn.answered).toBe(false)
    expect(turn.crack).toBe(true)
  })

  it('repairs a weak slot and improves mastery', () => {
    const blueprint = createBlueprint(defaultFraming)
    const first = resolveTurn(blueprint, {}, 0, [{ cardId: 'claim-integrity', slot: 'claim' }])
    const second = resolveTurn(blueprint, first.board, 1, [{ cardId: 'reason-guidance', slot: 'reason' }, { cardId: 'evidence-authenticity', slot: 'evidence' }])
    const third = resolveTurn(blueprint, second.board, 2, [{ cardId: 'warrant-measurement', slot: 'warrant' }])
    const turns = [first, second, third]
    const before = reviewBlueprint(blueprint, turns)
    const repaired = repairBoard(blueprint, turns, 'reason', 'reason-authorship')
    expect(repaired.review.mastery).toBeGreaterThan(before.mastery)
    expect(repaired.review.validConnections).toBeGreaterThan(before.validConnections)
  })
})

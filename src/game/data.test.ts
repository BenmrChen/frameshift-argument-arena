import { describe, expect, it } from 'vitest'
import { cards, createBlueprint, defaultFraming } from './data'
import { resolveTurn, reviewBlueprint } from './engine'
import type { Board, Framing, PlacementAction, TurnResult } from './types'

const criteria: Framing['criterion'][] = ['learning', 'fairness', 'enforceability']

const broadFraming = (criterion: Framing['criterion']): Framing => ({
  ...defaultFraming,
  use: 'all-use',
  context: 'all-learning',
  criterion,
  side: 'oppose',
})

describe('criterion-driven route content', () => {
  it('uses enforceability as the single canonical tag', () => {
    expect(cards.flatMap((card) => card.tags)).not.toContain('enforcement')

    const blueprint = createBlueprint({ ...defaultFraming, criterion: 'enforceability' })
    expect(blueprint.proposition.en).toContain('enforceable')
    expect(blueprint.proposition['zh-TW']).toContain('可執行')
    expect(blueprint.preferredTags).toContain('enforceability')

    const routeCards = blueprint.turnHands.flat().map((id) => cards.find((card) => card.id === id))
    expect(routeCards.some((card) => card?.tags.includes('enforceability'))).toBe(true)
  })

  it('changes the preferred tags and recovery card for every criterion', () => {
    const blueprints = criteria.map((criterion) => createBlueprint(broadFraming(criterion)))

    expect(blueprints.map((blueprint) => blueprint.preferredTags.at(-1))).toEqual(criteria)
    expect(blueprints.map((blueprint) => blueprint.turnHands[2][3])).toEqual([
      'reason-guidance',
      'evidence-access',
      'boundary-formal-only',
    ])
    blueprints.forEach((blueprint, index) => {
      const recoveryCard = cards.find((card) => card.id === blueprint.turnHands[2][3])
      expect(recoveryCard?.tags).toContain(criteria[index])
    })
    expect(new Set(blueprints.map((blueprint) => blueprint.proposition.en)).size).toBe(criteria.length)
  })
})

describe('position-driven route content', () => {
  it('changes the playable route when only the selected position changes', () => {
    const support = createBlueprint(defaultFraming)
    const oppose = createBlueprint({ ...defaultFraming, side: 'oppose' })

    expect(support.id).toBe('assessment-integrity')
    expect(oppose.id).toBe('fair-use-guardrails')
    expect(oppose.proposition.en).toContain('avoid broadly restricting')
    expect(oppose.turnHands[0]).toContain('claim-guided-use')
    expect(oppose.turnHands[0]).not.toContain('claim-integrity')
  })
})

describe('rebuttal timing', () => {
  it('offers each Rebuttal in the same turn as the challenge it counters', () => {
    const routes = [
      createBlueprint(defaultFraming),
      createBlueprint(broadFraming('learning')),
    ]

    cards.filter((card) => card.type === 'rebuttal').forEach((card) => {
      card.counters?.forEach((challengeId) => {
        const route = routes.find((blueprint) => blueprint.challengeIds.includes(challengeId))
        expect(route, `missing route for ${challengeId}`).toBeDefined()
        const turn = route!.challengeIds.indexOf(challengeId)
        expect(route!.turnHands[turn]).toContain(card.id)
      })
    })
  })

  it('keeps both the standard and rebuttal-first broad builds feasible', () => {
    const blueprint = createBlueprint(broadFraming('learning'))
    const standardPlan = [
      ['claim-guided-use', 'boundary-accessibility'],
      ['reason-guidance', 'evidence-guidance'],
      ['warrant-scaffolding'],
    ]
    const rebuttalPlan = [
      ['rebuttal-false-choice', 'boundary-accessibility'],
      ['reason-guidance', 'evidence-guidance'],
      ['claim-guided-use', 'warrant-scaffolding'],
    ]

    for (const plan of [standardPlan, rebuttalPlan]) {
      const turns: TurnResult[] = []
      let board: Board = {}

      plan.forEach((turnCards, turn) => {
        expect(turnCards.every((cardId) => blueprint.turnHands[turn].includes(cardId))).toBe(true)
        expect(turnCards.reduce((focus, cardId) => focus + cards.find((card) => card.id === cardId)!.cost, 0)).toBeLessThanOrEqual(3)

        const actions = turnCards.map((cardId): PlacementAction => {
          const card = cards.find((item) => item.id === cardId)!
          return { cardId, slot: card.type === 'rebuttal' ? 'tactic' : card.allowedSlots[0] }
        })
        const result = resolveTurn(blueprint, board, turn, actions)
        turns.push(result)
        board = result.board
      })

      expect(turns.every((turn) => turn.answered)).toBe(true)
      expect(reviewBlueprint(blueprint, turns).complete).toBe(true)
    }
  })
})

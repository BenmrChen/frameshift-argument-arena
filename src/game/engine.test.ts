import { describe, expect, it } from 'vitest'
import { createScenario, defaultFraming } from './data'
import { calculateBattle, isSelectionLegal, replaceTurn, resolveTurn, selectionCost } from './engine'

describe('selection rules', () => {
  it('enforces four-card-hand play constraints: max two cards and three Focus', () => {
    expect(selectionCost(['clarify-scope', 'claim-learning'])).toBe(3)
    expect(isSelectionLegal(['clarify-scope', 'claim-learning'])).toBe(true)
    expect(isSelectionLegal(['claim-learning', 'claim-fairness'])).toBe(false)
    expect(isSelectionLegal(['clarify-scope', 'reason-thinking', 'claim-learning'])).toBe(false)
    expect(isSelectionLegal([])).toBe(false)
  })
})

describe('framing divergence', () => {
  it('changes proposition, starting pressure, intent, and boosted cards', () => {
    const broad = createScenario(defaultFraming)
    const narrow = createScenario({
      ...defaultFraming,
      use: 'full-answer',
      context: 'formal-assessment',
      criterion: 'fairness',
    })

    expect(broad.proposition.en).not.toEqual(narrow.proposition.en)
    expect(broad.initialOpponent).not.toEqual(narrow.initialOpponent)
    expect(broad.intents[0]).not.toEqual(narrow.intents[0])
    expect(broad.boostedCards).not.toEqual(narrow.boostedCards)
  })
})

describe('deterministic battle', () => {
  it('resolves identical event logs to identical scores and winner', () => {
    const scenario = createScenario(defaultFraming)
    const turns = [
      resolveTurn(scenario, 0, ['clarify-scope', 'claim-learning']),
      resolveTurn(scenario, 1, ['reason-access', 'evidence-guidance']),
      resolveTurn(scenario, 2, ['evidence-integrity', 'warrant-validity']),
    ]
    const first = calculateBattle(scenario, turns)
    const second = calculateBattle(scenario, turns)

    expect(first).toEqual(second)
    expect(turns[0].combo).toBe('FOCUSED CLAIM')
    expect(turns[1].combo).toBe('GROUNDED REASON')
    expect(turns[2].combo).toBe('EVIDENCE LINK')
  })

  it('lets a targeted rebuttal trigger the pivot combo', () => {
    const scenario = createScenario({ ...defaultFraming, criterion: 'enforceability' })
    const turn = resolveTurn(scenario, 0, ['rebuttal-enforcement'])
    expect(turn.intent).toBe('cost')
    expect(turn.combo).toBe('REBUTTAL → PIVOT')
  })

  it('replaces only the selected retry turn', () => {
    const framing = defaultFraming
    const scenario = createScenario(framing)
    const turns = [
      resolveTurn(scenario, 0, ['claim-learning']),
      resolveTurn(scenario, 1, ['reason-access']),
      resolveTurn(scenario, 2, ['evidence-integrity']),
    ]
    const revised = replaceTurn(framing, turns, 2, ['evidence-integrity', 'warrant-validity'])

    expect(revised.turns[0]).toBe(turns[0])
    expect(revised.turns[1]).toBe(turns[1])
    expect(revised.turns[2].combo).toBe('EVIDENCE LINK')
    expect(revised.result.persuasion).toBeGreaterThan(calculateBattle(scenario, turns).persuasion)
  })
})

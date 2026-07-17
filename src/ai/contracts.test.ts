import { describe, expect, it } from 'vitest'
import {
  CoachNarrativeSchema,
  CoachRequestSchema,
} from './contracts'
import { missionBriefFixture, narrativeFixture } from './test-fixtures'

describe('coach contracts', () => {
  it('builds a bounded mission snapshot from authoritative game data', () => {
    const request = missionBriefFixture()

    expect(CoachRequestSchema.safeParse(request).success).toBe(true)
    expect(request.snapshot.mission.challenges).toHaveLength(3)
    expect(request.snapshot.boardCards).toEqual([])
  })

  it('requires a deterministic review for an argument X-ray', () => {
    const request = missionBriefFixture()
    const result = CoachRequestSchema.safeParse({ ...request, task: 'argument-xray' })

    expect(result.success).toBe(false)
  })

  it('requires a before/after comparison for repair coaching', () => {
    const request = missionBriefFixture()
    const result = CoachRequestSchema.safeParse({
      ...request,
      task: 'repair-coaching',
      snapshot: {
        ...request.snapshot,
        review: {
          mastery: 72,
          filledRequired: 4,
          requiredCount: 4,
          validConnections: 2,
          totalConnections: 3,
          answeredChallenges: 2,
          totalChallenges: 3,
          crackChallengeIds: ['narrow-evidence'],
          strongestConnectionId: 'claim-reason',
        },
      },
    })

    expect(result.success).toBe(false)
  })

  it('keeps model output explanatory by rejecting extra game-state fields', () => {
    const result = CoachNarrativeSchema.safeParse({
      ...narrativeFixture(),
      mastery: 100,
      cracks: [],
      cardPlacements: {},
    })

    expect(result.success).toBe(false)
  })
})

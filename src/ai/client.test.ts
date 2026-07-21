import { describe, expect, it, vi } from 'vitest'
import { COACH_AUTHORITY, CoachNarrativeSchema, type CoachApiSuccess } from './contracts'
import { fetchCoach, requestCoachWithFallback } from './client'
import { missionBriefFixture, narrativeFixture } from './test-fixtures'

const jsonResponse = (payload: unknown, status = 200) => new Response(JSON.stringify(payload), {
  status,
  headers: { 'content-type': 'application/json' },
})

describe('coach client', () => {
  it('accepts a valid structured gateway response', async () => {
    const payload: CoachApiSuccess = {
      ok: true,
      data: { coach: narrativeFixture(), authority: COACH_AUTHORITY },
      meta: { model: 'gpt-5.6', responseId: 'resp_test' },
    }
    const fetchImpl = vi.fn(async () => jsonResponse(payload)) as unknown as typeof fetch

    const response = await fetchCoach(missionBriefFixture(), { fetchImpl })

    expect(response.ok).toBe(true)
    expect(fetchImpl).toHaveBeenCalledOnce()
    if (response.ok) expect(response.meta.model).toBe('gpt-5.6')
  })

  it('rejects an unrecognized gateway payload', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({ coach: 'free-form text' })) as unknown as typeof fetch

    const response = await fetchCoach(missionBriefFixture(), { fetchImpl })

    expect(response).toMatchObject({
      ok: false,
      error: { code: 'INVALID_MODEL_OUTPUT', fallbackRecommended: true },
    })
  })

  it('returns bilingual deterministic coaching when the gateway is unavailable', async () => {
    const fetchImpl = vi.fn(async () => jsonResponse({
      ok: false,
      error: {
        code: 'NOT_CONFIGURED',
        retryable: false,
        fallbackRecommended: true,
        userMessage: { en: 'Not configured.', 'zh-TW': '尚未設定。' },
      },
    }, 503)) as unknown as typeof fetch

    const result = await requestCoachWithFallback(missionBriefFixture(), { fetchImpl })

    expect(result.source).toBe('deterministic-fallback')
    expect(result.coach.headline.en).toBeTruthy()
    expect(result.coach.headline['zh-TW']).toBeTruthy()
    expect(CoachNarrativeSchema.safeParse(result.coach).success).toBe(true)
    expect(result.authority.mode).toBe('explanatory-only')
    expect(result.error?.code).toBe('NOT_CONFIGURED')
  })
})

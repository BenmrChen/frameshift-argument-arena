import { APIConnectionTimeoutError } from 'openai'
import { describe, expect, it, vi } from 'vitest'
import { narrativeFixture, missionBriefFixture } from '../src/ai/test-fixtures'
import {
  CoachGatewayError,
  MAX_COACH_PAYLOAD_BYTES,
  createCoachHandler,
  type VercelRequest,
  type VercelResponse,
} from './coach'

function request(overrides: Partial<VercelRequest> = {}): VercelRequest {
  return {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: missionBriefFixture(),
    ...overrides,
  } as VercelRequest
}

function response() {
  const state: { status?: number; body?: unknown; headers: Record<string, string | string[]> } = { headers: {} }
  const mock = {
    setHeader: vi.fn((name: string, value: string | string[]) => {
      state.headers[name] = value
      return mock
    }),
    status: vi.fn((status: number) => {
      state.status = status
      return mock
    }),
    json: vi.fn((body: unknown) => {
      state.body = body
      return mock
    }),
  } as unknown as VercelResponse

  return { mock, state }
}

describe('/api/coach', () => {
  it('rejects non-POST requests with a fallback-friendly contract', async () => {
    const output = response()
    await createCoachHandler()(request({ method: 'GET' }), output.mock)

    expect(output.state.status).toBe(405)
    expect(output.state.body).toMatchObject({
      ok: false,
      error: { code: 'METHOD_NOT_ALLOWED', fallbackRecommended: true },
    })
    expect(output.state.headers.allow).toBe('POST')
  })

  it('returns NOT_CONFIGURED without exposing or requiring a client key', async () => {
    const output = response()
    await createCoachHandler({ getApiKey: () => undefined })(request(), output.mock)

    expect(output.state.status).toBe(503)
    expect(output.state.body).toMatchObject({ ok: false, error: { code: 'NOT_CONFIGURED' } })
  })

  it('rejects oversized snapshots before calling the model', async () => {
    const output = response()
    const generateCoach = vi.fn()
    await createCoachHandler({ getApiKey: () => 'server-secret', generateCoach })(request({
      headers: { 'content-length': String(MAX_COACH_PAYLOAD_BYTES + 1) },
    }), output.mock)

    expect(output.state.status).toBe(413)
    expect(generateCoach).not.toHaveBeenCalled()
  })

  it('returns structured GPT-5.6 coaching with a fixed authority boundary', async () => {
    const output = response()
    const generateCoach = vi.fn(async () => ({
      coach: narrativeFixture(),
      responseId: 'resp_test',
    }))
    await createCoachHandler({ getApiKey: () => 'server-secret', generateCoach })(request(), output.mock)

    expect(output.state.status).toBe(200)
    expect(output.state.body).toMatchObject({
      ok: true,
      data: { authority: { mode: 'explanatory-only' } },
      meta: { model: 'gpt-5.6', responseId: 'resp_test' },
    })
    expect(generateCoach).toHaveBeenCalledWith('server-secret', missionBriefFixture())
  })

  it.each([
    [new CoachGatewayError('MODEL_REFUSAL'), 422, 'MODEL_REFUSAL'],
    [new APIConnectionTimeoutError(), 504, 'MODEL_TIMEOUT'],
  ])('maps model failures without leaking upstream details', async (error, status, code) => {
    const output = response()
    await createCoachHandler({
      getApiKey: () => 'server-secret',
      generateCoach: async () => { throw error },
    })(request(), output.mock)

    expect(output.state.status).toBe(status)
    expect(output.state.body).toMatchObject({
      ok: false,
      error: { code, fallbackRecommended: true },
    })
  })
})

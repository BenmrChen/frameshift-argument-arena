import {
  COACH_AUTHORITY,
  CoachApiResponseSchema,
  CoachRequestSchema,
  type BilingualCoachText,
  type CoachApiError,
  type CoachApiResponse,
  type CoachNarrative,
  type CoachRequest,
} from './contracts'

const localError = (
  code: CoachApiError['error']['code'],
  retryable: boolean,
  en: string,
  zh: string,
): CoachApiError => ({
  ok: false,
  error: {
    code,
    retryable,
    fallbackRecommended: true,
    userMessage: { en, 'zh-TW': zh },
  },
})

export interface FetchCoachOptions {
  endpoint?: string
  signal?: AbortSignal
  fetchImpl?: typeof fetch
}

export async function fetchCoach(
  request: CoachRequest,
  options: FetchCoachOptions = {},
): Promise<CoachApiResponse> {
  const validatedRequest = CoachRequestSchema.safeParse(request)
  if (!validatedRequest.success) {
    return localError(
      'INVALID_REQUEST',
      false,
      'This coaching snapshot is incomplete. The deterministic game can continue without Nova.',
      '這份教練快照不完整；遊戲仍可不靠 Nova 繼續進行。',
    )
  }

  const fetchImpl = options.fetchImpl ?? fetch
  let response: Response
  try {
    response = await fetchImpl(options.endpoint ?? '/api/coach', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(validatedRequest.data),
      signal: options.signal,
    })
  } catch {
    return localError(
      'MODEL_UNAVAILABLE',
      true,
      'Nova is offline, so the deterministic coach will take over.',
      'Nova 暫時離線，將改由確定性教練接手。',
    )
  }

  let payload: unknown
  try {
    payload = await response.json()
  } catch {
    return localError(
      'MODEL_UNAVAILABLE',
      response.status >= 500,
      'Nova returned an unreadable response. The deterministic coach will take over.',
      'Nova 回傳了無法讀取的內容，將改由確定性教練接手。',
    )
  }

  const parsedResponse = CoachApiResponseSchema.safeParse(payload)
  if (!parsedResponse.success) {
    return localError(
      'INVALID_MODEL_OUTPUT',
      false,
      'Nova returned an unexpected format. The deterministic coach will take over.',
      'Nova 回傳了非預期格式，將改由確定性教練接手。',
    )
  }

  return parsedResponse.data
}

export interface CoachWithFallback {
  source: 'gpt-5.6' | 'deterministic-fallback'
  coach: CoachNarrative
  authority: typeof COACH_AUTHORITY
  error?: CoachApiError['error']
  responseId?: string
}

const line = (en: string, zh: string): BilingualCoachText => ({ en, 'zh-TW': zh })
const counted = (count: number, singular: string, plural = `${singular}s`) => `${count} ${count === 1 ? singular : plural}`

const fallbackSlotName = {
  claim: line('Claim', '主張'),
  reason: line('Reason', '理由'),
  evidence: line('Evidence', '證據'),
  warrant: line('Warrant', '推論'),
  boundary: line('Boundary', '邊界'),
} as const

export function createDeterministicFallback(request: CoachRequest): CoachNarrative {
  const { task, snapshot } = request
  const review = snapshot.review
  const crackCount = review?.crackChallengeIds.length ?? 0

  if (task === 'mission-brief') {
    return {
      schemaVersion: '1',
      task,
      headline: line('Blueprint ready', '藍圖已就緒'),
      explanation: line(
        `Build a defensible answer to: ${snapshot.mission.proposition.en}`,
        `請為這個問題建立可防守的答案：${snapshot.mission.proposition['zh-TW']}`,
      ),
      observations: [snapshot.mission.blueprintDescription],
      nextMoves: [
        {
          focus: 'strategy',
          action: line('Fill each required module with a card that answers its question.', '用能回答各模組問題的卡牌填滿必要模組。'),
          rationale: line('A complete blueprint makes every inference visible.', '完整藍圖能讓每一步推論都清楚可見。'),
        },
        {
          focus: 'connection',
          action: line('Match semantic tags across neighboring cards.', '讓相鄰卡牌共享語意標籤。'),
          rationale: line('Shared logic creates valid links; surface similarity does not.', '共享邏輯才能建立有效連線，只有表面相似並不夠。'),
        },
      ],
      evidenceCaveat: line('Source cards still carry scope limits; open their details before relying on them.', '來源卡仍有適用範圍限制；採用前請先打開詳情確認。'),
    }
  }

  if (task === 'repair-coaching' && snapshot.comparison) {
    const before = snapshot.comparison.beforeReview
    const after = snapshot.comparison.afterReview
    const slotName = fallbackSlotName[snapshot.comparison.slot]
    return {
      schemaVersion: '1',
      task,
      headline: line('Repair compared', '修補比較完成'),
      explanation: line(
        `The deterministic engine now shows ${after.validConnections}/${after.totalConnections} valid links and ${counted(after.crackChallengeIds.length, 'crack')}, compared with ${before.validConnections}/${before.totalConnections} links and ${counted(before.crackChallengeIds.length, 'crack')} before the swap.`,
        `確定性引擎顯示，換卡後有 ${after.validConnections}/${after.totalConnections} 條有效連線與 ${after.crackChallengeIds.length} 道裂痕；換卡前則是 ${before.validConnections}/${before.totalConnections} 條連線與 ${before.crackChallengeIds.length} 道裂痕。`,
      ),
      observations: [line(
        `The ${slotName.en} module changed from ${snapshot.comparison.beforeCard?.name.en ?? 'empty'} to ${snapshot.comparison.afterCard.name.en}.`,
        `${slotName['zh-TW']}模組由${snapshot.comparison.beforeCard?.name['zh-TW'] ?? '空白'}換成${snapshot.comparison.afterCard.name['zh-TW']}。`,
      )],
      nextMoves: [{
        focus: snapshot.comparison.slot,
        action: line('Read the repaired card beside both neighboring modules.', '把修補後的卡牌和前後相鄰模組一起閱讀。'),
        rationale: line('A stronger card must improve the reasoning chain, not just sound better alone.', '更強的卡牌必須改善整條推理鏈，而不是單獨聽起來更好。'),
      }],
      evidenceCaveat: line('Only the deterministic engine decides whether a crack or connection changed.', '只有確定性引擎能決定裂痕或連線是否改變。'),
    }
  }

  return {
    schemaVersion: '1',
    task,
    headline: line(crackCount === 0 ? 'Argument held' : 'Argument needs repair', crackCount === 0 ? '論證守住了' : '論證需要修補'),
    explanation: line(
      `The deterministic review found ${review?.validConnections ?? 0}/${review?.totalConnections ?? 0} valid links and ${counted(crackCount, 'crack')}.`,
      `確定性審查找到 ${review?.validConnections ?? 0}/${review?.totalConnections ?? 0} 條有效連線與 ${crackCount} 道裂痕。`,
    ),
    observations: [line(
      review?.strongestConnectionId ? `Strongest visible link: ${review.strongestConnectionId}.` : 'No strongest link was identified.',
      review?.strongestConnectionId ? `目前最強連線：${review.strongestConnectionId}。` : '目前沒有可辨識的最強連線。',
    )],
    nextMoves: [{
      focus: crackCount > 0 ? 'connection' : 'strategy',
      action: line(crackCount > 0 ? 'Repair the cracked challenge before polishing the wording.' : 'Inspect the source limits before reusing this blueprint.', crackCount > 0 ? '先修補破裂的質疑，再潤飾文字。' : '再次使用這份藍圖前，先檢查來源限制。'),
      rationale: line('Structural reasoning matters more than confident phrasing.', '論證結構比自信的措辭更重要。'),
    }],
    evidenceCaveat: line('This explanation cannot change the engine score, cards, connections, or cracks.', '這份解釋不能改變引擎分數、卡牌、連線或裂痕。'),
  }
}

export async function requestCoachWithFallback(
  request: CoachRequest,
  options: FetchCoachOptions = {},
): Promise<CoachWithFallback> {
  const response = await fetchCoach(request, options)
  if (response.ok) {
    return {
      source: 'gpt-5.6',
      coach: response.data.coach,
      authority: response.data.authority,
      responseId: response.meta.responseId,
    }
  }

  return {
    source: 'deterministic-fallback',
    coach: createDeterministicFallback(request),
    authority: COACH_AUTHORITY,
    error: response.error,
  }
}

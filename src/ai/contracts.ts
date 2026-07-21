import { z } from 'zod'

export const COACH_MODEL = 'gpt-5.6' as const
export const COACH_SCHEMA_VERSION = '1' as const

export const CoachTaskSchema = z.enum(['mission-brief', 'argument-xray', 'repair-coaching'])
export type CoachTask = z.infer<typeof CoachTaskSchema>

export const CoachLocaleSchema = z.enum(['en', 'zh-TW'])
export type CoachLocale = z.infer<typeof CoachLocaleSchema>

export const CoachSlotSchema = z.enum(['claim', 'reason', 'evidence', 'warrant', 'boundary'])
export type CoachSlot = z.infer<typeof CoachSlotSchema>

export const BilingualCoachTextSchema = z.object({
  en: z.string().min(1).max(600),
  'zh-TW': z.string().min(1).max(600),
}).strict()
export type BilingualCoachText = z.infer<typeof BilingualCoachTextSchema>

const CoachFramingSchema = z.object({
  use: z.enum(['all-use', 'full-answer']),
  context: z.enum(['all-learning', 'formal-assessment']),
  criterion: z.enum(['learning', 'fairness', 'enforceability']),
  side: z.enum(['support', 'oppose']),
}).strict()

export const CoachCardSnapshotSchema = z.object({
  slot: CoachSlotSchema,
  cardId: z.string().min(1).max(80),
  name: BilingualCoachTextSchema,
  statement: BilingualCoachTextSchema,
  tags: z.array(z.string().min(1).max(40)).max(10),
  source: z.object({
    title: z.string().min(1).max(180),
    publisher: z.string().min(1).max(120),
    year: z.number().int().min(1900).max(2100),
    method: BilingualCoachTextSchema,
    scope: BilingualCoachTextSchema,
    limitation: BilingualCoachTextSchema,
  }).strict().optional(),
}).strict()
export type CoachCardSnapshot = z.infer<typeof CoachCardSnapshotSchema>

export const DeterministicReviewSnapshotSchema = z.object({
  mastery: z.number().int().min(0).max(100),
  filledRequired: z.number().int().min(0).max(5),
  requiredCount: z.number().int().min(1).max(5),
  validConnections: z.number().int().min(0).max(3),
  totalConnections: z.number().int().min(0).max(3),
  answeredChallenges: z.number().int().min(0).max(3),
  totalChallenges: z.number().int().min(1).max(3),
  crackChallengeIds: z.array(z.string().min(1).max(80)).max(3),
  strongestConnectionId: z.enum(['claim-reason', 'reason-evidence', 'evidence-warrant']).nullable(),
}).strict()
export type DeterministicReviewSnapshot = z.infer<typeof DeterministicReviewSnapshotSchema>

const MissionSnapshotSchema = z.object({
  blueprintId: z.string().min(1).max(80),
  blueprintName: BilingualCoachTextSchema,
  blueprintDescription: BilingualCoachTextSchema,
  proposition: BilingualCoachTextSchema,
  framing: CoachFramingSchema,
  requiredSlots: z.array(CoachSlotSchema).min(1).max(5),
  challenges: z.array(z.object({
    challengeId: z.string().min(1).max(80),
    target: z.string().min(1).max(80),
    title: BilingualCoachTextSchema,
    prompt: BilingualCoachTextSchema,
  }).strict()).min(1).max(3),
}).strict()

const RepairComparisonSchema = z.object({
  slot: CoachSlotSchema,
  beforeCard: CoachCardSnapshotSchema.nullable(),
  afterCard: CoachCardSnapshotSchema,
  beforeReview: DeterministicReviewSnapshotSchema,
  afterReview: DeterministicReviewSnapshotSchema,
}).strict()

export const CoachRequestSchema = z.object({
  schemaVersion: z.literal(COACH_SCHEMA_VERSION),
  task: CoachTaskSchema,
  locale: CoachLocaleSchema,
  snapshot: z.object({
    mission: MissionSnapshotSchema,
    boardCards: z.array(CoachCardSnapshotSchema).max(5),
    review: DeterministicReviewSnapshotSchema.optional(),
    comparison: RepairComparisonSchema.optional(),
  }).strict(),
}).strict().superRefine((request, context) => {
  if (request.task !== 'mission-brief' && !request.snapshot.review) {
    context.addIssue({
      code: 'custom',
      path: ['snapshot', 'review'],
      message: `${request.task} requires the deterministic review`,
    })
  }

  if (request.task === 'repair-coaching' && !request.snapshot.comparison) {
    context.addIssue({
      code: 'custom',
      path: ['snapshot', 'comparison'],
      message: 'repair-coaching requires the deterministic before/after comparison',
    })
  }

  const boardSlots = request.snapshot.boardCards.map((card) => card.slot)
  if (new Set(boardSlots).size !== boardSlots.length) {
    context.addIssue({
      code: 'custom',
      path: ['snapshot', 'boardCards'],
      message: 'boardCards may contain only one authoritative card per slot',
    })
  }

  const comparison = request.snapshot.comparison
  if (comparison && comparison.afterCard.slot !== comparison.slot) {
    context.addIssue({
      code: 'custom',
      path: ['snapshot', 'comparison', 'afterCard', 'slot'],
      message: 'the repaired card must occupy the repaired slot',
    })
  }

  if (
    request.task === 'repair-coaching'
    && comparison
    && request.snapshot.review
    && JSON.stringify(request.snapshot.review) !== JSON.stringify(comparison.afterReview)
  ) {
    context.addIssue({
      code: 'custom',
      path: ['snapshot', 'review'],
      message: 'the current review must match the deterministic after-repair review',
    })
  }
})
export type CoachRequest = z.infer<typeof CoachRequestSchema>

export const CoachNarrativeSchema = z.object({
  schemaVersion: z.literal(COACH_SCHEMA_VERSION),
  task: CoachTaskSchema,
  headline: BilingualCoachTextSchema,
  explanation: BilingualCoachTextSchema,
  observations: z.array(BilingualCoachTextSchema).min(1).max(3),
  nextMoves: z.array(z.object({
    focus: z.enum(['claim', 'reason', 'evidence', 'warrant', 'boundary', 'connection', 'strategy']),
    action: BilingualCoachTextSchema,
    rationale: BilingualCoachTextSchema,
  }).strict()).min(1).max(3),
  evidenceCaveat: BilingualCoachTextSchema,
}).strict()
export type CoachNarrative = z.infer<typeof CoachNarrativeSchema>

export const CoachAuthoritySchema = z.object({
  mode: z.literal('explanatory-only'),
  authoritativeFields: z.tuple([
    z.literal('score'),
    z.literal('card placements'),
    z.literal('connections'),
    z.literal('cracks'),
  ]),
}).strict()
export type CoachAuthority = z.infer<typeof CoachAuthoritySchema>

export const COACH_AUTHORITY: CoachAuthority = {
  mode: 'explanatory-only',
  authoritativeFields: ['score', 'card placements', 'connections', 'cracks'],
}

export const CoachErrorCodeSchema = z.enum([
  'METHOD_NOT_ALLOWED',
  'NOT_CONFIGURED',
  'PAYLOAD_TOO_LARGE',
  'INVALID_REQUEST',
  'MODEL_REFUSAL',
  'MODEL_TIMEOUT',
  'MODEL_RATE_LIMITED',
  'MODEL_UNAVAILABLE',
  'INVALID_MODEL_OUTPUT',
])
export type CoachErrorCode = z.infer<typeof CoachErrorCodeSchema>

export const CoachApiSuccessSchema = z.object({
  ok: z.literal(true),
  data: z.object({
    coach: CoachNarrativeSchema,
    authority: CoachAuthoritySchema,
  }).strict(),
  meta: z.object({
    model: z.literal(COACH_MODEL),
    responseId: z.string().min(1).max(160),
  }).strict(),
}).strict()
export type CoachApiSuccess = z.infer<typeof CoachApiSuccessSchema>

export const CoachApiErrorSchema = z.object({
  ok: z.literal(false),
  error: z.object({
    code: CoachErrorCodeSchema,
    retryable: z.boolean(),
    fallbackRecommended: z.literal(true),
    userMessage: BilingualCoachTextSchema,
  }).strict(),
}).strict()
export type CoachApiError = z.infer<typeof CoachApiErrorSchema>

export const CoachApiResponseSchema = z.discriminatedUnion('ok', [
  CoachApiSuccessSchema,
  CoachApiErrorSchema,
])
export type CoachApiResponse = z.infer<typeof CoachApiResponseSchema>

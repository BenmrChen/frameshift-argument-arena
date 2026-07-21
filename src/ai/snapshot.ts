import { cards, getChallenge, slotOrder } from '../game/data'
import type { Blueprint, BlueprintReview, Board, Framing, SlotType } from '../game/types'
import type {
  CoachCardSnapshot,
  CoachRequest,
  CoachTask,
  DeterministicReviewSnapshot,
} from './contracts'

interface SnapshotBase {
  locale: 'en' | 'zh-TW'
  framing: Framing
  blueprint: Blueprint
  board?: Board
}

interface MissionBriefSnapshot extends SnapshotBase {
  task: 'mission-brief'
  review?: never
  repair?: never
}

interface XraySnapshot extends SnapshotBase {
  task: 'argument-xray'
  review: BlueprintReview
  repair?: never
}

interface RepairCoachSnapshot extends SnapshotBase {
  task: 'repair-coaching'
  repair: {
    slot: SlotType
    beforeBoard: Board
    beforeReview: BlueprintReview
    afterBoard: Board
    afterReview: BlueprintReview
  }
}

export type BuildCoachRequestInput = MissionBriefSnapshot | XraySnapshot | RepairCoachSnapshot

function cardAt(slot: SlotType, board: Board): CoachCardSnapshot | null {
  const cardId = board[slot]
  if (!cardId) return null

  const card = cards.find((candidate) => candidate.id === cardId)
  if (!card) throw new Error(`Cannot build coach snapshot for unknown card: ${cardId}`)

  return {
    slot,
    cardId: card.id,
    name: card.name,
    statement: card.statement,
    tags: card.tags,
    ...(card.source ? {
      source: {
        title: card.source.title,
        publisher: card.source.publisher,
        year: card.source.year,
        method: card.source.method,
        scope: card.source.scope,
        limitation: card.source.limitation,
      },
    } : {}),
  }
}

function boardCards(board: Board = {}): CoachCardSnapshot[] {
  return slotOrder.flatMap((slot) => {
    const card = cardAt(slot, board)
    return card ? [card] : []
  })
}

function reviewSnapshot(review: BlueprintReview, blueprint: Blueprint): DeterministicReviewSnapshot {
  return {
    mastery: review.mastery,
    filledRequired: review.filledRequired,
    requiredCount: review.requiredCount,
    validConnections: review.validConnections,
    totalConnections: review.connections.length,
    answeredChallenges: review.answeredChallenges,
    totalChallenges: blueprint.challengeIds.length,
    crackChallengeIds: review.cracks,
    strongestConnectionId: review.strongestConnection?.id ?? null,
  }
}

export function buildCoachRequest(input: BuildCoachRequestInput): CoachRequest {
  const mission = {
    blueprintId: input.blueprint.id,
    blueprintName: input.blueprint.name,
    blueprintDescription: input.blueprint.description,
    proposition: input.blueprint.proposition,
    framing: input.framing,
    requiredSlots: input.blueprint.requiredSlots,
    challenges: input.blueprint.challengeIds.map((challengeId) => {
      const challenge = getChallenge(challengeId)
      return {
        challengeId,
        target: challenge.target,
        title: challenge.title,
        prompt: challenge.prompt,
      }
    }),
  }

  if (input.task === 'mission-brief') {
    return {
      schemaVersion: '1',
      task: input.task,
      locale: input.locale,
      snapshot: { mission, boardCards: boardCards(input.board) },
    }
  }

  if (input.task === 'argument-xray') {
    return {
      schemaVersion: '1',
      task: input.task,
      locale: input.locale,
      snapshot: {
        mission,
        boardCards: boardCards(input.board),
        review: reviewSnapshot(input.review, input.blueprint),
      },
    }
  }

  const beforeCard = cardAt(input.repair.slot, input.repair.beforeBoard)
  const afterCard = cardAt(input.repair.slot, input.repair.afterBoard)
  if (!afterCard) throw new Error(`Repair snapshot must include an after-card in ${input.repair.slot}`)

  return {
    schemaVersion: '1',
    task: input.task,
    locale: input.locale,
    snapshot: {
      mission,
      boardCards: boardCards(input.repair.afterBoard),
      review: reviewSnapshot(input.repair.afterReview, input.blueprint),
      comparison: {
        slot: input.repair.slot,
        beforeCard,
        afterCard,
        beforeReview: reviewSnapshot(input.repair.beforeReview, input.blueprint),
        afterReview: reviewSnapshot(input.repair.afterReview, input.blueprint),
      },
    },
  }
}

export function isCoachTask(task: string): task is CoachTask {
  return task === 'mission-brief' || task === 'argument-xray' || task === 'repair-coaching'
}

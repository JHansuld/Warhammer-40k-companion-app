import { PRE_GAME_STEP_IDS, STEP_BY_ID, TURN_STEP_IDS } from '../data/steps'
import type { GameState, PhaseStep, PlayerId, StepId, TurnSlot } from '../types/game'

export interface FlowCursor {
  stage: GameState['stage']
  battleRound: number
  turnSlot: TurnSlot | null
  currentStepId: StepId
  activePlayer: PlayerId
}

export function phaseKeyFor(state: Pick<GameState, 'stage' | 'battleRound' | 'turnSlot' | 'currentStepId'>): string {
  const step = STEP_BY_ID[state.currentStepId]
  return `${state.stage}:${state.battleRound}:${state.turnSlot ?? 'none'}:${step.phase}`
}

export function firstPlayer(state: Pick<GameState, 'firstTurnPlayer'>): PlayerId {
  return state.firstTurnPlayer ?? 'you'
}

export function activePlayerForSlot(state: Pick<GameState, 'firstTurnPlayer'>, slot: TurnSlot): PlayerId {
  const first = firstPlayer(state)
  if (slot === 'first') return first
  return first === 'you' ? 'opponent' : 'you'
}

export function nextCursor(state: GameState): FlowCursor | 'complete' {
  if (state.stage === 'pre_game') {
    const index = PRE_GAME_STEP_IDS.indexOf(state.currentStepId)
    if (index < PRE_GAME_STEP_IDS.length - 1) {
      return {
        stage: 'pre_game',
        battleRound: 1,
        turnSlot: null,
        currentStepId: PRE_GAME_STEP_IDS[index + 1],
        activePlayer: 'you',
      }
    }
    return {
      stage: 'battle',
      battleRound: 1,
      turnSlot: null,
      currentStepId: 'battle_round.start',
      activePlayer: firstPlayer(state),
    }
  }

  if (state.currentStepId === 'battle_round.start') {
    return {
      stage: 'battle',
      battleRound: state.battleRound,
      turnSlot: 'first',
      currentStepId: 'turn.start',
      activePlayer: activePlayerForSlot(state, 'first'),
    }
  }

  if (state.turnSlot && TURN_STEP_IDS.includes(state.currentStepId)) {
    const index = TURN_STEP_IDS.indexOf(state.currentStepId)
    if (index < TURN_STEP_IDS.length - 1) {
      return {
        stage: 'battle',
        battleRound: state.battleRound,
        turnSlot: state.turnSlot,
        currentStepId: TURN_STEP_IDS[index + 1],
        activePlayer: activePlayerForSlot(state, state.turnSlot),
      }
    }
    if (state.turnSlot === 'first') {
      return {
        stage: 'battle',
        battleRound: state.battleRound,
        turnSlot: 'second',
        currentStepId: 'turn.start',
        activePlayer: activePlayerForSlot(state, 'second'),
      }
    }
    return {
      stage: 'battle',
      battleRound: state.battleRound,
      turnSlot: null,
      currentStepId: 'battle_round.end',
      activePlayer: activePlayerForSlot(state, 'second'),
    }
  }

  if (state.currentStepId === 'battle_round.end') {
    if (state.battleRound >= 5) return 'complete'
    return {
      stage: 'battle',
      battleRound: state.battleRound + 1,
      turnSlot: null,
      currentStepId: 'battle_round.start',
      activePlayer: firstPlayer(state),
    }
  }

  return 'complete'
}

export function previousCursor(state: GameState): FlowCursor | null {
  if (state.stage === 'pre_game') {
    const index = PRE_GAME_STEP_IDS.indexOf(state.currentStepId)
    if (index <= 0) return null
    return {
      stage: 'pre_game',
      battleRound: 1,
      turnSlot: null,
      currentStepId: PRE_GAME_STEP_IDS[index - 1],
      activePlayer: 'you',
    }
  }

  if (state.stage !== 'battle') return null

  if (state.currentStepId === 'battle_round.start') {
    if (state.battleRound <= 1) {
      return {
        stage: 'pre_game',
        battleRound: 1,
        turnSlot: null,
        currentStepId: 'pre_game.pre_battle_rules',
        activePlayer: 'you',
      }
    }
    return {
      stage: 'battle',
      battleRound: state.battleRound - 1,
      turnSlot: null,
      currentStepId: 'battle_round.end',
      activePlayer: activePlayerForSlot(state, 'second'),
    }
  }

  if (state.currentStepId === 'turn.start' && state.turnSlot === 'first') {
    return {
      stage: 'battle',
      battleRound: state.battleRound,
      turnSlot: null,
      currentStepId: 'battle_round.start',
      activePlayer: firstPlayer(state),
    }
  }

  if (state.currentStepId === 'turn.start' && state.turnSlot === 'second') {
    return {
      stage: 'battle',
      battleRound: state.battleRound,
      turnSlot: 'first',
      currentStepId: 'turn.end',
      activePlayer: activePlayerForSlot(state, 'first'),
    }
  }

  if (state.turnSlot && TURN_STEP_IDS.includes(state.currentStepId)) {
    const index = TURN_STEP_IDS.indexOf(state.currentStepId)
    return {
      stage: 'battle',
      battleRound: state.battleRound,
      turnSlot: state.turnSlot,
      currentStepId: TURN_STEP_IDS[index - 1],
      activePlayer: activePlayerForSlot(state, state.turnSlot),
    }
  }

  if (state.currentStepId === 'battle_round.end') {
    return {
      stage: 'battle',
      battleRound: state.battleRound,
      turnSlot: 'second',
      currentStepId: 'turn.end',
      activePlayer: activePlayerForSlot(state, 'second'),
    }
  }

  return null
}

export function jumpCursor(
  state: GameState,
  target: { stage: 'pre_game' | 'battle'; stepId: StepId; battleRound?: number; turnSlot?: TurnSlot | null },
): FlowCursor {
  if (target.stage === 'pre_game') {
    return {
      stage: 'pre_game',
      battleRound: 1,
      turnSlot: null,
      currentStepId: target.stepId,
      activePlayer: 'you',
    }
  }

  const round = target.battleRound ?? state.battleRound ?? 1
  const slot = target.turnSlot === undefined ? state.turnSlot : target.turnSlot
  if (target.stepId === 'battle_round.start' || target.stepId === 'battle_round.end') {
    return {
      stage: 'battle',
      battleRound: round,
      turnSlot: null,
      currentStepId: target.stepId,
      activePlayer: target.stepId === 'battle_round.end' ? activePlayerForSlot(state, 'second') : firstPlayer(state),
    }
  }

  const resolvedSlot = slot ?? 'first'
  return {
    stage: 'battle',
    battleRound: round,
    turnSlot: resolvedSlot,
    currentStepId: target.stepId,
    activePlayer: activePlayerForSlot(state, resolvedSlot),
  }
}

export function progressFor(state: GameState): { label: string; value: number } {
  if (state.stage === 'pre_game') {
    const index = PRE_GAME_STEP_IDS.indexOf(state.currentStepId)
    return { label: `Pre-Game ${index + 1}/7`, value: ((index + 1) / 7) * 100 }
  }
  if (state.stage !== 'battle') return { label: 'Battle complete', value: 100 }

  if (state.currentStepId === 'battle_round.start') {
    return { label: `Round ${state.battleRound} · Start`, value: 4 }
  }
  if (state.currentStepId === 'battle_round.end') {
    return { label: `Round ${state.battleRound} · End`, value: 100 }
  }
  const turnIndex = state.turnSlot === 'second' ? 1 : 0
  const stepIndex = Math.max(0, TURN_STEP_IDS.indexOf(state.currentStepId))
  const within = (turnIndex * TURN_STEP_IDS.length + stepIndex + 1) / (TURN_STEP_IDS.length * 2)
  return {
    label: `Round ${state.battleRound} · ${STEP_BY_ID[state.currentStepId].phase}`,
    value: 4 + within * 92,
  }
}

export function currentStep(state: GameState): PhaseStep {
  return STEP_BY_ID[state.currentStepId]
}

export function turnBanner(state: GameState): { text: string; tone: 'you' | 'opponent' | 'setup' } {
  if (state.stage === 'pre_game') return { text: 'PRE-GAME SETUP', tone: 'setup' }
  if (state.stage === 'complete') return { text: 'BATTLE COMPLETE', tone: 'setup' }
  if (state.currentStepId === 'battle_round.start' || state.currentStepId === 'battle_round.end') {
    return { text: `BATTLE ROUND ${state.battleRound}`, tone: 'setup' }
  }
  return state.activePlayer === 'you'
    ? { text: 'YOUR TURN', tone: 'you' }
    : { text: "OPPONENT'S TURN", tone: 'opponent' }
}

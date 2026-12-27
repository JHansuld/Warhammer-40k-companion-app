import { useEffect, useMemo, useReducer } from 'react'
import { getRoster } from '../data/rosters'
import { nextCursor, phaseKeyFor, previousCursor, jumpCursor, type FlowCursor } from '../lib/flow'
import { clearGame, loadGame, saveGame } from '../lib/storage'
import { effectiveCpCost, ritesAppliesToUnit } from '../lib/triggers'
import type {
  CustomTrigger,
  DeploymentStatus,
  GameState,
  PlayerId,
  Role,
  RosterId,
  SecondaryMode,
  SetupNotes,
  StepId,
  TurnSlot,
  UnitState,
} from '../types/game'
import { RULE_TRIGGERS } from '../data/rules'

function emptyNotes(detachments: string[]): SetupNotes {
  return {
    warlordConfirmed: false,
    detachments,
    primaryMission: '',
    deploymentNotes: '',
    twist: '',
    secondaryMode: null,
    coreCpClaimed: false,
    strategicCommanderClaimed: false,
    yourDrops: 0,
    opponentDrops: 0,
    nextDrop: 'opponent',
    skipNextDrop: false,
  }
}

function blankUnits(rosterId: RosterId): UnitState[] {
  return getRoster(rosterId).units.map((unit) => ({
    unitId: unit.id,
    deploymentStatus: 'unplaced',
    attachedLeaderId: null,
    transportId: null,
    isBattleShocked: false,
    isHalfStrength: false,
    isEngaged: false,
    isHidden: false,
    isDestroyed: false,
    stratagemUsedThisPhase: false,
    actedThisPhase: false,
    scoutResolved: false,
    weaponsUsedThisPhase: [],
  }))
}

export function createSetupState(): GameState {
  return {
    version: 1,
    stage: 'setup',
    rosterId: null,
    battleRound: 1,
    activePlayer: 'you',
    turnSlot: null,
    currentStepId: 'pre_game.muster_leaders',
    role: null,
    firstTurnPlayer: null,
    yourCp: 0,
    opponentCp: 0,
    yourVp: 0,
    opponentVp: 0,
    units: [],
    notes: emptyNotes([]),
    customTriggers: [],
    usedOncePerBattle: [],
    usedOncePerRound: [],
    usedStratagemIdsThisPhase: [],
    ritesDiscountAvailable: false,
    phaseKey: 'setup',
  }
}

function startGame(rosterId: RosterId, jumpToBattle: boolean, firstTurn: PlayerId): GameState {
  const roster = getRoster(rosterId)
  const units = blankUnits(rosterId)
  if (jumpToBattle) {
    for (const unit of units) {
      const def = roster.units.find((item) => item.id === unit.unitId)
      unit.deploymentStatus = def?.deepStrike || def?.mustStartInReserves ? 'in_reserves' : 'on_battlefield'
    }
  }
  const base: GameState = {
    ...createSetupState(),
    stage: jumpToBattle ? 'battle' : 'pre_game',
    rosterId,
    units,
    notes: {
      ...emptyNotes(roster.defaultDetachments),
      warlordConfirmed: jumpToBattle,
      nextDrop: 'opponent',
    },
    firstTurnPlayer: jumpToBattle ? firstTurn : null,
    activePlayer: jumpToBattle ? firstTurn : 'you',
    currentStepId: jumpToBattle ? 'battle_round.start' : 'pre_game.muster_leaders',
    ritesDiscountAvailable: rosterId === 'space-marines',
  }
  return { ...base, phaseKey: phaseKeyFor(base) }
}

function resetPhaseFlags(state: GameState): GameState {
  const nextKey = phaseKeyFor(state)
  if (nextKey === state.phaseKey) return state
  const roundChanged = !state.phaseKey.startsWith(`${state.stage}:${state.battleRound}:`)
  return {
    ...state,
    phaseKey: nextKey,
    usedStratagemIdsThisPhase: [],
    notes: {
      ...state.notes,
      coreCpClaimed: state.currentStepId === 'command.gain_cp' ? state.notes.coreCpClaimed : false,
      strategicCommanderClaimed:
        state.currentStepId === 'battle_round.start' ? false : state.notes.strategicCommanderClaimed,
    },
    usedOncePerRound: roundChanged && state.currentStepId === 'battle_round.start' ? [] : state.usedOncePerRound,
    ritesDiscountAvailable:
      state.rosterId === 'space-marines' &&
      (roundChanged && state.currentStepId === 'battle_round.start'
        ? true
        : state.ritesDiscountAvailable),
    units: state.units.map((unit) => ({
      ...unit,
      stratagemUsedThisPhase: false,
      actedThisPhase: false,
      weaponsUsedThisPhase: [],
    })),
  }
}

function placeRemainingUnits(state: GameState): GameState {
  if (state.stage !== 'battle') return state
  return {
    ...state,
    units: state.units.map((unit) =>
      unit.deploymentStatus === 'unplaced' ? { ...unit, deploymentStatus: 'on_battlefield' } : unit,
    ),
  }
}

function applyCursor(state: GameState, cursor: FlowCursor): GameState {
  return placeRemainingUnits(
    resetPhaseFlags({
      ...state,
      stage: cursor.stage,
      battleRound: cursor.battleRound,
      turnSlot: cursor.turnSlot,
      currentStepId: cursor.currentStepId,
      activePlayer: cursor.activePlayer,
    }),
  )
}

type Action =
  | { type: 'hydrate'; state: GameState }
  | { type: 'start'; rosterId: RosterId; jumpToBattle: boolean; firstTurn: PlayerId }
  | { type: 'reset' }
  | { type: 'next' }
  | { type: 'prev' }
  | { type: 'jump'; stage: 'pre_game' | 'battle'; stepId: StepId; battleRound?: number; turnSlot?: TurnSlot | null }
  | { type: 'adjust'; field: 'yourCp' | 'opponentCp' | 'yourVp' | 'opponentVp'; delta: number }
  | { type: 'confirmWarlord'; value: boolean }
  | { type: 'setDetachments'; detachments: string[] }
  | { type: 'attachLeader'; leaderId: string; bodyguardId: string | null }
  | { type: 'setMission'; field: 'primaryMission' | 'deploymentNotes' | 'twist'; value: string }
  | { type: 'setSecondary'; mode: SecondaryMode }
  | { type: 'setRole'; role: Role }
  | { type: 'setFormation'; unitId: string; status: DeploymentStatus; transportId?: string | null }
  | { type: 'deployUnit'; unitId: string }
  | { type: 'recordDrop'; player: PlayerId }
  | { type: 'toggleSkipDrop' }
  | { type: 'redeployUnit'; unitId: string }
  | { type: 'setFirstTurn'; player: PlayerId }
  | { type: 'resolveScout'; unitId: string }
  | { type: 'claimCoreCp' }
  | { type: 'claimStrategicCommander' }
  | { type: 'battleShock'; unitId: string; passed: boolean }
  | { type: 'toggleUnit'; unitId: string; field: keyof Pick<UnitState, 'isBattleShocked' | 'isHalfStrength' | 'isEngaged' | 'isHidden' | 'isDestroyed' | 'actedThisPhase'> }
  | { type: 'markWeaponUsed'; unitId: string; weaponId: string }
  | { type: 'finishUnit'; unitId: string }
  | { type: 'skipToMovementEnd' }
  | { type: 'setDeployment'; unitId: string; status: DeploymentStatus }
  | { type: 'useTrigger'; triggerId: string; unitId?: string }
  | { type: 'addCustom'; trigger: CustomTrigger }
  | { type: 'removeCustom'; id: string }

function clamp(value: number): number {
  return Math.max(0, value)
}

function reducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'hydrate':
      return action.state
    case 'start':
      return startGame(action.rosterId, action.jumpToBattle, action.firstTurn)
    case 'reset':
      return createSetupState()
    case 'next': {
      const cursor = nextCursor(state)
      if (cursor === 'complete') return { ...state, stage: 'complete' }
      return applyCursor(state, cursor)
    }
    case 'prev': {
      const cursor = previousCursor(state)
      return cursor ? applyCursor(state, cursor) : state
    }
    case 'jump':
      return applyCursor(state, jumpCursor(state, action))
    case 'adjust':
      return { ...state, [action.field]: clamp(state[action.field] + action.delta) }
    case 'confirmWarlord':
      return { ...state, notes: { ...state.notes, warlordConfirmed: action.value } }
    case 'setDetachments':
      return { ...state, notes: { ...state.notes, detachments: action.detachments.slice(0, 3) } }
    case 'attachLeader': {
      return {
        ...state,
        units: state.units.map((unit) => {
          if (unit.unitId === action.bodyguardId) return { ...unit, attachedLeaderId: action.leaderId }
          if (unit.attachedLeaderId === action.leaderId) return { ...unit, attachedLeaderId: null }
          return unit
        }),
      }
    }
    case 'setMission':
      return { ...state, notes: { ...state.notes, [action.field]: action.value } }
    case 'setSecondary':
      return { ...state, notes: { ...state.notes, secondaryMode: action.mode } }
    case 'setRole':
      return {
        ...state,
        role: action.role,
        notes: { ...state.notes, nextDrop: action.role === 'defender' ? 'you' : 'opponent' },
      }
    case 'setFormation':
      return {
        ...state,
        units: state.units.map((unit) => {
          if (unit.unitId !== action.unitId) {
            if (action.transportId && unit.transportId === action.transportId && unit.unitId !== action.unitId) {
              return unit
            }
            return unit
          }
          return {
            ...unit,
            deploymentStatus: action.status,
            transportId: action.status === 'embarked' ? action.transportId ?? unit.transportId : null,
          }
        }),
      }
    case 'deployUnit':
      return {
        ...state,
        units: state.units.map((unit) =>
          unit.unitId === action.unitId && unit.deploymentStatus !== 'in_reserves' && unit.deploymentStatus !== 'embarked'
            ? { ...unit, deploymentStatus: 'on_battlefield' }
            : unit,
        ),
      }
    case 'recordDrop': {
      const notes = { ...state.notes }
      if (action.player === 'you') notes.yourDrops += 1
      else notes.opponentDrops += 1
      if (notes.skipNextDrop) {
        notes.skipNextDrop = false
        notes.nextDrop = action.player
      } else {
        notes.nextDrop = action.player === 'you' ? 'opponent' : 'you'
      }
      return { ...state, notes }
    }
    case 'toggleSkipDrop':
      return { ...state, notes: { ...state.notes, skipNextDrop: !state.notes.skipNextDrop } }
    case 'redeployUnit':
      return {
        ...state,
        units: state.units.map((unit) =>
          unit.unitId === action.unitId ? { ...unit, deploymentStatus: 'on_battlefield' } : unit,
        ),
      }
    case 'setFirstTurn':
      return { ...state, firstTurnPlayer: action.player, activePlayer: action.player }
    case 'resolveScout':
      return {
        ...state,
        units: state.units.map((unit) => (unit.unitId === action.unitId ? { ...unit, scoutResolved: true } : unit)),
      }
    case 'claimCoreCp':
      if (state.notes.coreCpClaimed) return state
      return {
        ...state,
        yourCp: state.yourCp + 1,
        opponentCp: state.opponentCp + 1,
        notes: { ...state.notes, coreCpClaimed: true },
      }
    case 'claimStrategicCommander': {
      if (state.notes.strategicCommanderClaimed) return state
      const roster = state.rosterId ? getRoster(state.rosterId) : null
      const warlord = roster?.units.find((unit) => unit.isWarlord)
      const live = state.units.find((unit) => unit.unitId === warlord?.id)
      if (!live || live.isDestroyed) return state
      return {
        ...state,
        yourCp: state.yourCp + 1,
        notes: { ...state.notes, strategicCommanderClaimed: true },
      }
    }
    case 'battleShock':
      return {
        ...state,
        units: state.units.map((unit) =>
          unit.unitId === action.unitId ? { ...unit, isBattleShocked: !action.passed } : unit,
        ),
      }
    case 'markWeaponUsed':
      return {
        ...state,
        units: state.units.map((unit) =>
          unit.unitId === action.unitId && !unit.weaponsUsedThisPhase.includes(action.weaponId)
            ? { ...unit, weaponsUsedThisPhase: [...unit.weaponsUsedThisPhase, action.weaponId] }
            : unit,
        ),
      }
    case 'finishUnit':
      return {
        ...state,
        units: state.units.map((unit) =>
          unit.unitId === action.unitId ? { ...unit, actedThisPhase: true } : unit,
        ),
      }
    case 'skipToMovementEnd':
      return applyCursor(
        state,
        jumpCursor(state, {
          stage: 'battle',
          stepId: 'movement.end',
          battleRound: state.battleRound,
          turnSlot: state.turnSlot,
        }),
      )
    case 'toggleUnit':
      return {
        ...state,
        units: state.units.map((unit) =>
          unit.unitId === action.unitId ? { ...unit, [action.field]: !unit[action.field] } : unit,
        ),
      }
    case 'setDeployment':
      return {
        ...state,
        units: state.units.map((unit) =>
          unit.unitId === action.unitId
            ? {
                ...unit,
                deploymentStatus: action.status,
                transportId: action.status === 'embarked' ? unit.transportId : null,
              }
            : unit,
        ),
      }
    case 'useTrigger': {
      const trigger = RULE_TRIGGERS.find((item) => item.id === action.triggerId)
      if (!trigger) return state
      const cost = effectiveCpCost(trigger, state, action.unitId)
      if (trigger.cpCost && state.yourCp < cost) return state
      if (action.unitId) {
        const live = state.units.find((unit) => unit.unitId === action.unitId)
        if (!live || live.isBattleShocked || live.stratagemUsedThisPhase) return state
      }
      const usedDiscount = Boolean(trigger.cpCost && ritesAppliesToUnit(state, action.unitId))
      return {
        ...state,
        yourCp: trigger.cpCost ? state.yourCp - cost : state.yourCp,
        ritesDiscountAvailable: usedDiscount ? false : state.ritesDiscountAvailable,
        usedOncePerBattle: trigger.oncePerBattle
          ? [...state.usedOncePerBattle, trigger.id]
          : state.usedOncePerBattle,
        usedOncePerRound:
          trigger.oncePerBattleRound || usedDiscount
            ? [...state.usedOncePerRound, ...(trigger.oncePerBattleRound ? [trigger.id] : []), ...(usedDiscount ? ['sm.rites-of-battle'] : [])]
            : state.usedOncePerRound,
        usedStratagemIdsThisPhase: trigger.oncePerPhase
          ? [...state.usedStratagemIdsThisPhase, trigger.id]
          : state.usedStratagemIdsThisPhase,
        units: action.unitId
          ? state.units.map((unit) =>
              unit.unitId === action.unitId ? { ...unit, stratagemUsedThisPhase: true } : unit,
            )
          : state.units,
      }
    }
    case 'addCustom':
      return { ...state, customTriggers: [...state.customTriggers, action.trigger] }
    case 'removeCustom':
      return { ...state, customTriggers: state.customTriggers.filter((trigger) => trigger.id !== action.id) }
    default:
      return state
  }
}

export function useGame() {
  const [state, dispatch] = useReducer(reducer, undefined, () => loadGame() ?? createSetupState())

  useEffect(() => {
    if (state.stage === 'setup') clearGame()
    else saveGame(state)
  }, [state])

  const roster = useMemo(() => (state.rosterId ? getRoster(state.rosterId) : null), [state.rosterId])

  return { state, dispatch, roster }
}

export type GameDispatch = ReturnType<typeof useGame>['dispatch']

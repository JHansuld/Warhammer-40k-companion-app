import { RULE_TRIGGERS } from '../data/rules'
import { getRoster } from '../data/rosters'
import type {
  CustomTrigger,
  GameState,
  RosterDefinition,
  RuleConditions,
  RuleTrigger,
  SurfacedTrigger,
  TurnOwner,
  UnitDefinition,
  UnitState,
} from '../types/game'

function unitMatches(
  def: UnitDefinition,
  live: UnitState,
  conditions: RuleConditions | undefined,
  state: GameState,
): boolean {
  if (!conditions) return true
  if (conditions.requireNotDestroyed && live.isDestroyed) return false
  if (conditions.requireOnBattlefield && live.deploymentStatus !== 'on_battlefield') return false
  if (conditions.requireInReserves && live.deploymentStatus !== 'in_reserves') return false
  if (conditions.requireEmbarked && live.deploymentStatus !== 'embarked') return false
  if (conditions.requireBattleShocked && !live.isBattleShocked) return false
  if (conditions.requireHalfOrShocked && !(live.isBattleShocked || live.isHalfStrength)) return false
  if (conditions.requireHidden && !live.isHidden) return false
  if (conditions.requireSmoke && !def.smoke && !def.keywords.includes('SMOKE')) return false
  if (conditions.requireDeepStrike && !def.deepStrike) return false
  if (conditions.requireInfiltrators && !def.infiltrators) return false
  if (conditions.requireScouts && !def.scoutsInches) return false
  if (conditions.requireTransport && !def.isTransport) return false
  if (conditions.keywords && !conditions.keywords.every((keyword) => def.keywords.includes(keyword))) return false
  if (conditions.anyKeywords && !conditions.anyKeywords.some((keyword) => def.keywords.includes(keyword))) return false
  if (conditions.excludeKeywords && conditions.excludeKeywords.some((keyword) => def.keywords.includes(keyword))) {
    return false
  }
  if (conditions.abilityIds && !conditions.abilityIds.some((id) => def.abilityIds.includes(id))) return false
  if (conditions.minBattleRound && state.battleRound < conditions.minBattleRound) return false
  if (conditions.requireWarlordAlive) {
    if (!def.isWarlord || live.isDestroyed) return false
  }
  return true
}

function ownerMatches(owner: TurnOwner, state: GameState): boolean {
  if (state.stage === 'pre_game') return true
  if (owner === 'both') return true
  const youAreActive = state.activePlayer === 'you'
  if (owner === 'active') return youAreActive
  return !youAreActive
}

function warlordAlive(state: GameState, roster: RosterDefinition): boolean {
  const warlord = roster.units.find((unit) => unit.isWarlord)
  if (!warlord) return false
  const live = state.units.find((unit) => unit.unitId === warlord.id)
  return Boolean(live && !live.isDestroyed)
}

export function matchingUnits(trigger: RuleTrigger, state: GameState, roster: RosterDefinition): string[] {
  if (!trigger.conditions) return []
  return roster.units
    .filter((def) => {
      const live = state.units.find((unit) => unit.unitId === def.id)
      return live ? unitMatches(def, live, trigger.conditions, state) : false
    })
    .map((unit) => unit.id)
}

function blockedReason(trigger: RuleTrigger, state: GameState, unitIds: string[]): string | null {
  if (trigger.oncePerBattle && state.usedOncePerBattle.includes(trigger.id)) {
    return 'Already used this battle.'
  }
  if (trigger.oncePerBattleRound && state.usedOncePerRound.includes(trigger.id)) {
    return 'Already used this Battle Round.'
  }
  if (trigger.oncePerPhase && state.usedStratagemIdsThisPhase.includes(trigger.id)) {
    return 'This Stratagem was already used this phase.'
  }
  if (trigger.cpCost && state.yourCp < (trigger.cpCost ?? 0) && !ritesDiscountReady(state)) {
    return `Need ${trigger.cpCost} CP.`
  }
  if (trigger.source === 'stratagem' && unitIds.length > 0) {
    const usable = unitIds.filter((id) => {
      const live = state.units.find((unit) => unit.unitId === id)
      return live && !live.isBattleShocked && !live.stratagemUsedThisPhase && !live.isDestroyed
    })
    if (usable.length === 0) {
      const shocked = unitIds.some((id) => state.units.find((unit) => unit.unitId === id)?.isBattleShocked)
      if (shocked) return 'Eligible units are Battle-shocked and cannot be targeted by Stratagems.'
      return 'Eligible units already used a Stratagem this phase.'
    }
  }
  return null
}

export function ritesDiscountReady(state: GameState): boolean {
  if (!state.ritesDiscountAvailable || state.rosterId !== 'space-marines') return false
  const captain = state.units.find((unit) => unit.unitId === 'sm-captain')
  return Boolean(captain && !captain.isDestroyed)
}

export function ritesAppliesToUnit(state: GameState, unitId?: string): boolean {
  if (!unitId || !ritesDiscountReady(state)) return false
  if (unitId === 'sm-captain') return true
  const target = state.units.find((unit) => unit.unitId === unitId)
  return target?.attachedLeaderId === 'sm-captain'
}

export function effectiveCpCost(trigger: RuleTrigger, state: GameState, unitId?: string): number {
  const base = trigger.cpCost ?? 0
  if (base > 0 && ritesAppliesToUnit(state, unitId)) {
    return Math.max(0, base - 1)
  }
  return base
}

export function surfaceTriggers(state: GameState): SurfacedTrigger[] {
  if (!state.rosterId) return []
  const roster = getRoster(state.rosterId)
  return RULE_TRIGGERS.filter((trigger) => {
    if (!trigger.stepIds.includes(state.currentStepId)) return false
    if (trigger.rosterIds && !trigger.rosterIds.includes(state.rosterId!)) return false
    if (!ownerMatches(trigger.turnOwner, state)) return false
    if (trigger.conditions?.requireWarlordAlive && !warlordAlive(state, roster)) return false
    if (trigger.conditions?.minBattleRound && state.battleRound < trigger.conditions.minBattleRound) return false
    if (trigger.conditions) {
      const units = matchingUnits(trigger, state, roster)
      const needsUnit =
        trigger.conditions.keywords ||
        trigger.conditions.anyKeywords ||
        trigger.conditions.abilityIds ||
        trigger.conditions.requireDeepStrike ||
        trigger.conditions.requireInfiltrators ||
        trigger.conditions.requireScouts ||
        trigger.conditions.requireSmoke ||
        trigger.conditions.requireHidden ||
        trigger.conditions.requireHalfOrShocked ||
        trigger.conditions.requireInReserves ||
        trigger.conditions.requireTransport ||
        trigger.conditions.requireWarlordAlive
      if (needsUnit && units.length === 0) return false
    }
    return true
  }).map((trigger) => {
    const eligibleUnitIds = matchingUnits(trigger, state, roster)
    return {
      trigger,
      eligibleUnitIds,
      blockedReason: blockedReason(trigger, state, eligibleUnitIds),
      alreadyUsed:
        state.usedOncePerBattle.includes(trigger.id) ||
        state.usedOncePerRound.includes(trigger.id) ||
        state.usedStratagemIdsThisPhase.includes(trigger.id),
    }
  })
}

export function surfaceCustomTriggers(state: GameState): CustomTrigger[] {
  return state.customTriggers.filter((trigger) => trigger.stepIds.includes(state.currentStepId))
}

export function isArmyBoardTrigger(trigger: RuleTrigger): boolean {
  if (
    trigger.source === 'stratagem' ||
    trigger.source === 'army' ||
    trigger.source === 'detachment' ||
    trigger.source === 'mission'
  ) {
    return true
  }
  if (trigger.id === 'core.strategic-commander') return true
  if (trigger.source !== 'core') return false
  const conditions = trigger.conditions
  if (!conditions) return true
  return !(
    conditions.keywords ||
    conditions.anyKeywords ||
    conditions.abilityIds ||
    conditions.requireDeepStrike ||
    conditions.requireInfiltrators ||
    conditions.requireScouts ||
    conditions.requireSmoke ||
    conditions.requireHidden ||
    conditions.requireHalfOrShocked ||
    conditions.requireInReserves ||
    conditions.requireTransport ||
    conditions.requireBattleShocked
  )
}

export function isMovementStep(stepId: GameState['currentStepId']): boolean {
  return stepId.startsWith('movement.')
}

export function triggersForUnit(triggers: SurfacedTrigger[], unitId: string): SurfacedTrigger[] {
  return triggers.filter((item) => !isArmyBoardTrigger(item.trigger) && item.eligibleUnitIds.includes(unitId))
}

export function unitFlags(live: UnitState): string[] {
  const flags: string[] = []
  if (live.isDestroyed) flags.push('Destroyed')
  if (live.isBattleShocked) flags.push('Battle-shocked · no Stratagems')
  if (live.isHalfStrength) flags.push('Half-strength')
  if (live.isEngaged) flags.push('Engaged')
  if (live.isHidden) flags.push('Hidden')
  if (live.deploymentStatus === 'in_reserves') flags.push('In Reserves')
  if (live.deploymentStatus === 'embarked') flags.push('Embarked')
  if (live.deploymentStatus === 'unplaced') flags.push('Unplaced')
  if (live.stratagemUsedThisPhase) flags.push('Stratagem used this phase')
  if (live.actedThisPhase) flags.push('Acted this phase')
  return flags
}

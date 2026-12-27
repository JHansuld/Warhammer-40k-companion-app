export type Stage = 'setup' | 'pre_game' | 'battle' | 'complete'
export type PlayerId = 'you' | 'opponent'
export type Role = 'attacker' | 'defender'
export type TurnOwner = 'active' | 'inactive' | 'both'
export type RuleSource = 'core' | 'army' | 'detachment' | 'datasheet' | 'stratagem' | 'mission'
export type DeploymentStatus = 'unplaced' | 'on_battlefield' | 'in_reserves' | 'embarked'
export type SecondaryMode = 'tactical' | 'fixed'
export type TurnSlot = 'first' | 'second'
export type RosterId = 'space-marines' | 'orks'

export type StepId =
  | 'pre_game.muster_leaders'
  | 'pre_game.mission_deployment'
  | 'pre_game.attacker_defender'
  | 'pre_game.battle_formations'
  | 'pre_game.deploy_armies'
  | 'pre_game.first_turn'
  | 'pre_game.pre_battle_rules'
  | 'battle_round.start'
  | 'turn.start'
  | 'command.start'
  | 'command.gain_cp'
  | 'command.battle_shock'
  | 'command.abilities'
  | 'command.end'
  | 'movement.start'
  | 'movement.move'
  | 'movement.reinforcements'
  | 'movement.end'
  | 'shooting.start'
  | 'shooting.shoot'
  | 'shooting.end'
  | 'charge.start'
  | 'charge.charge'
  | 'charge.end'
  | 'fight.start'
  | 'fight.pile_in'
  | 'fight.fight'
  | 'fight.consolidate'
  | 'fight.end'
  | 'turn.end'
  | 'battle_round.end'

export interface PhaseStep {
  id: StepId
  stage: 'pre_game' | 'battle'
  phase: string
  name: string
  shortName: string
  explainer: string
  checklist: string[]
}

export interface RuleConditions {
  keywords?: string[]
  anyKeywords?: string[]
  excludeKeywords?: string[]
  abilityIds?: string[]
  requireOnBattlefield?: boolean
  requireInReserves?: boolean
  requireEmbarked?: boolean
  requireNotDestroyed?: boolean
  requireBattleShocked?: boolean
  requireHalfOrShocked?: boolean
  requireHidden?: boolean
  requireSmoke?: boolean
  requireWarlordAlive?: boolean
  requireDeepStrike?: boolean
  requireInfiltrators?: boolean
  requireScouts?: boolean
  requireTransport?: boolean
  minBattleRound?: number
}

export interface RuleTrigger {
  id: string
  name: string
  source: RuleSource
  stepIds: StepId[]
  turnOwner: TurnOwner
  eventHook?: string
  cpCost?: number
  conditions?: RuleConditions
  plainSummary: string
  rulesText: string
  rosterIds?: RosterId[]
  oncePerBattle?: boolean
  oncePerPhase?: boolean
  oncePerBattleRound?: boolean
}

export interface UnitAbility {
  id: string
  name: string
  summary: string
  rulesText: string
  defensePhases?: Array<'command' | 'movement' | 'shooting' | 'charge' | 'fight'>
}

export type WeaponType = 'ranged' | 'melee'

export interface WeaponProfile {
  id: string
  name: string
  type: WeaponType
  attacks: string
  skill: number | null
  strength: number
  ap: number
  damage: string
  keywords: string[]
}

export interface DefenseProfile {
  toughness: number
  save: number
  invuln?: number
  wounds: number
  models: number
}

export interface UnitDefinition {
  id: string
  name: string
  points: number
  models: number
  keywords: string[]
  abilityIds: string[]
  defense: DefenseProfile
  weapons: WeaponProfile[]
  isWarlord?: boolean
  canLead?: boolean
  canBeLed?: boolean
  isTransport?: boolean
  dedicatedTransport?: boolean
  transportCapacity?: number
  mustStartInReserves?: boolean
  deepStrike?: boolean
  infiltrators?: boolean
  scoutsInches?: number
  smoke?: boolean
  titanic?: boolean
}

export interface RosterDefinition {
  id: RosterId
  name: string
  faction: string
  blurb: string
  points: number
  defaultDetachments: string[]
  units: UnitDefinition[]
  abilities: UnitAbility[]
}

export interface UnitState {
  unitId: string
  deploymentStatus: DeploymentStatus
  attachedLeaderId: string | null
  transportId: string | null
  isBattleShocked: boolean
  isHalfStrength: boolean
  isEngaged: boolean
  isHidden: boolean
  isDestroyed: boolean
  stratagemUsedThisPhase: boolean
  actedThisPhase: boolean
  scoutResolved: boolean
  weaponsUsedThisPhase: string[]
}

export interface CustomTrigger {
  id: string
  name: string
  stepIds: StepId[]
  plainSummary: string
  cpCost?: number
}

export interface SetupNotes {
  warlordConfirmed: boolean
  detachments: string[]
  primaryMission: string
  deploymentNotes: string
  twist: string
  secondaryMode: SecondaryMode | null
  coreCpClaimed: boolean
  strategicCommanderClaimed: boolean
  yourDrops: number
  opponentDrops: number
  nextDrop: PlayerId
  skipNextDrop: boolean
}

export interface GameState {
  version: 1
  stage: Stage
  rosterId: RosterId | null
  battleRound: number
  activePlayer: PlayerId
  turnSlot: TurnSlot | null
  currentStepId: StepId
  role: Role | null
  firstTurnPlayer: PlayerId | null
  yourCp: number
  opponentCp: number
  yourVp: number
  opponentVp: number
  units: UnitState[]
  notes: SetupNotes
  customTriggers: CustomTrigger[]
  usedOncePerBattle: string[]
  usedOncePerRound: string[]
  usedStratagemIdsThisPhase: string[]
  ritesDiscountAvailable: boolean
  phaseKey: string
}

export interface SurfacedTrigger {
  trigger: RuleTrigger
  eligibleUnitIds: string[]
  blockedReason: string | null
  alreadyUsed: boolean
}

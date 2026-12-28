import { triggersForUnit } from '../lib/triggers'
import { DefenseCards } from './DefenseCards'
import { MovementUnitAbilities } from './MovementUnitAbilities'
import { UnitAbilityList } from './UnitAbilityList'
import type { GameDispatch } from '../state/useGame'
import type { GameState, RosterDefinition, SurfacedTrigger, WeaponType } from '../types/game'

interface Props {
  state: GameState
  roster: RosterDefinition
  dispatch: GameDispatch
  unitTriggers: SurfacedTrigger[]
  onOpenCombat: (unitId: string, weaponType: WeaponType) => void
  onSkipPhase: () => void
}

function unitName(roster: RosterDefinition, id: string): string {
  return roster.units.find((unit) => unit.id === id)?.name ?? id
}

function opponentDefensePhase(state: GameState): boolean {
  if (state.stage !== 'battle' || state.activePlayer !== 'opponent') return false
  return (
    state.currentStepId.startsWith('command.') ||
    state.currentStepId.startsWith('movement.') ||
    state.currentStepId.startsWith('shooting.') ||
    state.currentStepId.startsWith('charge.')
  )
}

export function StepActions({ state, roster, dispatch, unitTriggers, onOpenCombat, onSkipPhase }: Props) {
  const step = state.currentStepId

  if (opponentDefensePhase(state) && step !== 'movement.reinforcements' && step !== 'command.gain_cp' && step !== 'command.battle_shock') {
    return <DefenseCards state={state} roster={roster} unitTriggers={unitTriggers} />
  }

  if (step === 'pre_game.muster_leaders') {
    const leaders = roster.units.filter((unit) => unit.canLead)
    const bodyguards = roster.units.filter((unit) => unit.canBeLed)
    return (
      <div className="space-y-3">
        <label className="flex items-center gap-3 rounded-xl bg-[var(--panel-2)] px-3 py-3">
          <input
            type="checkbox"
            className="h-5 w-5 accent-[var(--amber)]"
            checked={state.notes.warlordConfirmed}
            onChange={(event) => dispatch({ type: 'confirmWarlord', value: event.target.checked })}
          />
          <span>
            Warlord confirmed:{' '}
            <strong>{roster.units.find((unit) => unit.isWarlord)?.name ?? 'None'}</strong>
          </span>
        </label>
        <div>
          <p className="mb-2 text-sm text-[var(--muted)]">Detachments (1–3)</p>
          <div className="flex flex-wrap gap-2">
            {state.notes.detachments.map((detachment) => (
              <span key={detachment} className="rounded-full bg-[var(--panel-2)] px-3 py-1 text-sm">
                {detachment}
              </span>
            ))}
          </div>
          <button
            type="button"
            className="mt-2 rounded-xl border border-[var(--line)] px-3 py-2 text-sm"
            onClick={() => {
              const next = window.prompt('Detachment name')
              if (next?.trim()) dispatch({ type: 'setDetachments', detachments: [...state.notes.detachments, next.trim()] })
            }}
          >
            Add detachment
          </button>
        </div>
        {leaders.map((leader) => {
          const attachedTo = state.units.find((unit) => unit.attachedLeaderId === leader.id)?.unitId ?? ''
          return (
            <label key={leader.id} className="block rounded-xl bg-[var(--panel-2)] px-3 py-3">
              <span className="text-sm font-medium">{leader.name} attaches to</span>
              <select
                className="mt-2 w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3 py-3"
                value={attachedTo}
                onChange={(event) =>
                  dispatch({
                    type: 'attachLeader',
                    leaderId: leader.id,
                    bodyguardId: event.target.value || null,
                  })
                }
              >
                <option value="">Not attached</option>
                {bodyguards.map((unit) => (
                  <option key={unit.id} value={unit.id}>
                    {unit.name}
                  </option>
                ))}
              </select>
            </label>
          )
        })}
      </div>
    )
  }

  if (step === 'pre_game.mission_deployment') {
    return (
      <div className="space-y-3">
        <input
          className="w-full rounded-xl border border-[var(--line)] bg-[var(--panel-2)] px-3 py-3"
          placeholder="Primary Mission"
          value={state.notes.primaryMission}
          onChange={(event) => dispatch({ type: 'setMission', field: 'primaryMission', value: event.target.value })}
        />
        <textarea
          className="min-h-20 w-full rounded-xl border border-[var(--line)] bg-[var(--panel-2)] px-3 py-3"
          placeholder="Deployment card / terrain objectives"
          value={state.notes.deploymentNotes}
          onChange={(event) => dispatch({ type: 'setMission', field: 'deploymentNotes', value: event.target.value })}
        />
        <input
          className="w-full rounded-xl border border-[var(--line)] bg-[var(--panel-2)] px-3 py-3"
          placeholder="Optional Twist"
          value={state.notes.twist}
          onChange={(event) => dispatch({ type: 'setMission', field: 'twist', value: event.target.value })}
        />
        <div className="grid grid-cols-2 gap-2">
          {(['tactical', 'fixed'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => dispatch({ type: 'setSecondary', mode })}
              className={`rounded-xl px-3 py-3 text-sm font-semibold capitalize ${
                state.notes.secondaryMode === mode ? 'bg-[var(--amber)] text-black' : 'bg-[var(--panel-2)]'
              }`}
            >
              {mode} secondaries
            </button>
          ))}
        </div>
      </div>
    )
  }

  if (step === 'pre_game.attacker_defender') {
    return (
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => dispatch({ type: 'setRole', role: 'attacker' })}
          className={`rounded-xl px-3 py-4 font-semibold ${state.role === 'attacker' ? 'bg-[var(--amber)] text-black' : 'bg-[var(--panel-2)]'}`}
        >
          You are Attacker
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'setRole', role: 'defender' })}
          className={`rounded-xl px-3 py-4 font-semibold ${state.role === 'defender' ? 'bg-[var(--amber)] text-black' : 'bg-[var(--panel-2)]'}`}
        >
          You are Defender
        </button>
      </div>
    )
  }

  if (step === 'pre_game.battle_formations') {
    const transports = roster.units.filter((unit) => unit.isTransport)
    return (
      <div className="space-y-2">
        {roster.units.map((def) => {
          const live = state.units.find((unit) => unit.unitId === def.id)
          if (!live) return null
          return (
            <div
              key={def.id}
              className={`rounded-xl border px-3 py-3 ${
                def.deepStrike ? 'border-[var(--amber)] bg-[rgba(224,177,90,0.08)]' : 'border-[var(--line)] bg-[var(--panel-2)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{def.name}</span>
                <span className="text-xs text-[var(--muted)]">
                  {def.mustStartInReserves ? 'AIRCRAFT' : def.deepStrike ? 'Deep Strike' : def.keywords.includes('INFANTRY') ? 'Infantry' : ''}
                </span>
              </div>
              <div className="mt-2 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  disabled={def.mustStartInReserves}
                  onClick={() => dispatch({ type: 'setFormation', unitId: def.id, status: 'unplaced' })}
                  className={`rounded-lg px-2 py-2 text-sm ${live.deploymentStatus === 'unplaced' ? 'bg-[var(--amber)] text-black' : 'bg-[var(--panel)]'}`}
                >
                  Deploy later
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'setFormation', unitId: def.id, status: 'in_reserves' })}
                  className={`rounded-lg px-2 py-2 text-sm ${live.deploymentStatus === 'in_reserves' ? 'bg-[var(--amber)] text-black' : 'bg-[var(--panel)]'}`}
                >
                  Reserves
                </button>
              </div>
              {!def.isTransport && (
                <select
                  className="mt-2 w-full rounded-lg bg-[var(--panel)] px-3 py-2 text-sm"
                  value={live.transportId ?? ''}
                  onChange={(event) =>
                    dispatch({
                      type: 'setFormation',
                      unitId: def.id,
                      status: event.target.value ? 'embarked' : 'unplaced',
                      transportId: event.target.value || null,
                    })
                  }
                >
                  <option value="">No transport</option>
                  {transports.map((transport) => (
                    <option key={transport.id} value={transport.id}>
                      Embark in {transport.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          )
        })}
      </div>
    )
  }

  if (step === 'pre_game.deploy_armies') {
    return (
      <div className="space-y-3">
        <div className="rounded-xl bg-[var(--panel-2)] px-3 py-3 text-sm">
          Next drop: <strong>{state.notes.nextDrop === 'you' ? 'You' : 'Opponent'}</strong>
          <span className="text-[var(--muted)]">
            {' '}
            · You {state.notes.yourDrops} / Opp {state.notes.opponentDrops}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: 'recordDrop', player: 'you' })}
            className="rounded-xl bg-[var(--you)] px-3 py-3 text-sm font-semibold text-black"
          >
            Your drop done
          </button>
          <button
            type="button"
            onClick={() => dispatch({ type: 'recordDrop', player: 'opponent' })}
            className="rounded-xl bg-[var(--opp)] px-3 py-3 text-sm font-semibold text-black"
          >
            Opponent drop done
          </button>
        </div>
        <button
          type="button"
          onClick={() => dispatch({ type: 'toggleSkipDrop' })}
          className="w-full rounded-xl border border-[var(--line)] px-3 py-3 text-sm"
        >
          {state.notes.skipNextDrop ? 'TITANIC skip armed' : 'Arm TITANIC skip-next-drop'}
        </button>
        {roster.units.map((def) => {
          const live = state.units.find((unit) => unit.unitId === def.id)
          if (!live || live.deploymentStatus === 'in_reserves' || live.deploymentStatus === 'embarked') return null
          return (
            <div key={def.id} className="flex items-center justify-between gap-2 rounded-xl bg-[var(--panel-2)] px-3 py-3">
              <div>
                <div className="font-medium">{def.name}</div>
                <div className="text-xs text-[var(--muted)]">
                  {def.infiltrators ? 'Infiltrators · >8" from enemy zone & units' : live.deploymentStatus.replace('_', ' ')}
                </div>
              </div>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'deployUnit', unitId: def.id })}
                  className="rounded-lg bg-[var(--amber)] px-3 py-2 text-xs font-semibold text-black"
                >
                  {live.deploymentStatus === 'on_battlefield' ? 'Placed' : 'Place'}
                </button>
                <button
                  type="button"
                  onClick={() => dispatch({ type: 'redeployUnit', unitId: def.id })}
                  className="rounded-lg border border-[var(--line)] px-3 py-2 text-xs"
                >
                  Redeploy
                </button>
              </div>
            </div>
          )
        })}
      </div>
    )
  }

  if (step === 'pre_game.first_turn') {
    return (
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => dispatch({ type: 'setFirstTurn', player: 'you' })}
          className={`rounded-xl px-3 py-4 font-semibold ${state.firstTurnPlayer === 'you' ? 'bg-[var(--you)] text-black' : 'bg-[var(--panel-2)]'}`}
        >
          You go first
        </button>
        <button
          type="button"
          onClick={() => dispatch({ type: 'setFirstTurn', player: 'opponent' })}
          className={`rounded-xl px-3 py-4 font-semibold ${state.firstTurnPlayer === 'opponent' ? 'bg-[var(--opp)] text-black' : 'bg-[var(--panel-2)]'}`}
        >
          Opponent first
        </button>
      </div>
    )
  }

  if (step === 'pre_game.pre_battle_rules') {
    const scouts = roster.units.filter((unit) => unit.scoutsInches)
    return (
      <div className="space-y-2">
        {scouts.length === 0 && <p className="text-sm text-[var(--muted)]">No Scouts units in this starter roster.</p>}
        {scouts.map((def) => {
          const live = state.units.find((unit) => unit.unitId === def.id)
          return (
            <button
              key={def.id}
              type="button"
              onClick={() => dispatch({ type: 'resolveScout', unitId: def.id })}
              className={`w-full rounded-xl px-3 py-3 text-left ${live?.scoutResolved ? 'bg-[rgba(52,211,153,0.16)]' : 'bg-[var(--panel-2)]'}`}
            >
              <div className="font-medium">{def.name}</div>
              <div className="text-xs text-[var(--muted)]">
                Scouts {def.scoutsInches}" · end more than 8" from enemies
                {live?.scoutResolved ? ' · resolved' : ''}
              </div>
            </button>
          )
        })}
      </div>
    )
  }

  if (step === 'battle_round.start') {
    return (
      <button
        type="button"
        onClick={() => dispatch({ type: 'claimStrategicCommander' })}
        disabled={state.notes.strategicCommanderClaimed}
        className="w-full rounded-xl bg-[var(--amber)] px-3 py-4 font-semibold text-black disabled:opacity-40"
      >
        {state.notes.strategicCommanderClaimed ? 'Strategic Commander CP claimed' : 'Claim Strategic Commander +1 CP'}
      </button>
    )
  }

  if (step === 'command.gain_cp') {
    return (
      <button
        type="button"
        onClick={() => dispatch({ type: 'claimCoreCp' })}
        disabled={state.notes.coreCpClaimed}
        className="w-full rounded-xl bg-[var(--amber)] px-3 py-4 font-semibold text-black disabled:opacity-40"
      >
        {state.notes.coreCpClaimed ? 'Core CP gained' : 'Both players +1 Core CP'}
      </button>
    )
  }

  if (step === 'command.battle_shock') {
    const eligible = state.units.filter((unit) => !unit.isDestroyed && (unit.isBattleShocked || unit.isHalfStrength))
    return (
      <div className="space-y-2">
        {eligible.length === 0 && (
          <p className="text-sm text-[var(--muted)]">
            No units are flagged Battle-shocked or Half-strength. Mark them in the Units drawer if needed.
          </p>
        )}
        {eligible.map((live) => (
          <div key={live.unitId} className="rounded-xl bg-[var(--panel-2)] px-3 py-3">
            <div className="font-medium">{unitName(roster, live.unitId)}</div>
            <div className="mt-1 text-xs text-[var(--muted)]">
              {live.isBattleShocked ? 'Currently Battle-shocked — must pass to clear. ' : ''}
              {live.isHalfStrength ? 'Half-strength.' : ''}
            </div>
            <div className="mt-2 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => dispatch({ type: 'battleShock', unitId: live.unitId, passed: true })}
                className="rounded-lg bg-[var(--you)] px-3 py-2 text-sm font-semibold text-black"
              >
                Passed
              </button>
              <button
                type="button"
                onClick={() => dispatch({ type: 'battleShock', unitId: live.unitId, passed: false })}
                className="rounded-lg bg-[var(--opp)] px-3 py-2 text-sm font-semibold text-black"
              >
                Failed
              </button>
            </div>
          </div>
        ))}
      </div>
    )
  }

  if (step === 'movement.reinforcements') {
    if (state.battleRound === 1) {
      return (
        <div className="space-y-3">
          <p className="rounded-xl bg-[rgba(224,177,90,0.12)] px-3 py-3 text-sm leading-6">
            Reinforcements cannot arrive on Turn 1. Strategic Reserves and Deep Strike units stay off the battlefield unless a unit has a specific Turn 1 exception.
          </p>
          <button
            type="button"
            onClick={() => dispatch({ type: 'skipToMovementEnd' })}
            className="min-h-14 w-full rounded-2xl bg-[var(--amber)] font-semibold text-black"
          >
            Skip to End of Movement
          </button>
          <MovementUnitAbilities state={state} roster={roster} triggers={unitTriggers} />
        </div>
      )
    }
    const reserves = state.units.filter((unit) => unit.deploymentStatus === 'in_reserves' && !unit.isDestroyed)
    return (
      <div className="space-y-2">
        {reserves.length === 0 && <p className="text-sm text-[var(--muted)]">No units are waiting in Reserves.</p>}
        {reserves.map((live) => (
          <div key={live.unitId} className="rounded-xl bg-[var(--panel-2)] px-3 py-3" data-unit-card={live.unitId}>
            <button
              type="button"
              onClick={() => dispatch({ type: 'setDeployment', unitId: live.unitId, status: 'on_battlefield' })}
              className="w-full text-left"
            >
              Arrive {unitName(roster, live.unitId)} · more than 8" from enemies
            </button>
            <UnitAbilityList abilities={triggersForUnit(unitTriggers, live.unitId)} />
          </div>
        ))}
        <MovementUnitAbilities
          state={state}
          roster={roster}
          triggers={unitTriggers}
          excludeUnitIds={reserves.map((unit) => unit.unitId)}
        />
      </div>
    )
  }

  if (step === 'shooting.shoot' && state.activePlayer === 'you') {
    return (
      <CombatUnitList
        state={state}
        roster={roster}
        actionLabel="Shot"
        idleLabel="Open weapons"
        onOpen={(unitId) => onOpenCombat(unitId, 'ranged')}
        onSkip={onSkipPhase}
        skipLabel="Skip Shooting Phase"
      />
    )
  }

  if (step === 'fight.fight') {
    return (
      <CombatUnitList
        state={state}
        roster={roster}
        actionLabel="Fought"
        idleLabel="Open melee"
        onOpen={(unitId) => onOpenCombat(unitId, 'melee')}
        onSkip={onSkipPhase}
        skipLabel="Skip Fight Phase"
      />
    )
  }

  if (['movement.move', 'charge.charge'].includes(step) && state.activePlayer === 'you') {
    const movers = state.units.filter((unit) => !unit.isDestroyed && unit.deploymentStatus === 'on_battlefield')
    return (
      <div className="space-y-2">
        {movers.map((live) => (
          <div
            key={live.unitId}
            className={`rounded-xl px-3 py-3 ${live.actedThisPhase ? 'bg-[rgba(52,211,153,0.16)]' : 'bg-[var(--panel-2)]'}`}
            data-unit-card={live.unitId}
          >
            <button
              type="button"
              onClick={() => dispatch({ type: 'toggleUnit', unitId: live.unitId, field: 'actedThisPhase' })}
              className="w-full text-left"
            >
              {unitName(roster, live.unitId)}{' '}
              <span className="ml-2 text-xs text-[var(--muted)]">{live.actedThisPhase ? 'Acted' : 'Mark acted'}</span>
            </button>
            {step === 'movement.move' && <UnitAbilityList abilities={triggersForUnit(unitTriggers, live.unitId)} />}
          </div>
        ))}
        {step === 'movement.move' && (
          <MovementUnitAbilities
            state={state}
            roster={roster}
            triggers={unitTriggers}
            excludeUnitIds={movers.map((unit) => unit.unitId)}
          />
        )}
      </div>
    )
  }

  if ((step === 'movement.start' || step === 'movement.end') && state.activePlayer === 'you') {
    return <MovementUnitAbilities state={state} roster={roster} triggers={unitTriggers} />
  }

  return null
}

function CombatUnitList({
  state,
  roster,
  actionLabel,
  idleLabel,
  onOpen,
  onSkip,
  skipLabel,
}: {
  state: GameState
  roster: RosterDefinition
  actionLabel: string
  idleLabel: string
  onOpen: (unitId: string) => void
  onSkip: () => void
  skipLabel: string
}) {
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={onSkip}
        className="min-h-12 w-full rounded-xl border border-[var(--line)] font-semibold"
      >
        {skipLabel}
      </button>
      {state.units
        .filter((unit) => !unit.isDestroyed && unit.deploymentStatus === 'on_battlefield')
        .map((live) => (
          <button
            key={live.unitId}
            type="button"
            onClick={() => onOpen(live.unitId)}
            className={`w-full rounded-xl px-3 py-3 text-left ${live.actedThisPhase ? 'bg-[rgba(52,211,153,0.16)]' : 'bg-[var(--panel-2)]'}`}
          >
            {unitName(roster, live.unitId)}{' '}
            <span className="ml-2 text-xs text-[var(--muted)]">{live.actedThisPhase ? actionLabel : idleLabel}</span>
          </button>
        ))}
    </div>
  )
}

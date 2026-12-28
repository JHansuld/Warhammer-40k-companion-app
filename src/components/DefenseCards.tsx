import { useState } from 'react'
import { triggersForUnit } from '../lib/triggers'
import { MovementUnitAbilities } from './MovementUnitAbilities'
import { UnitAbilityList } from './UnitAbilityList'
import type { GameState, RosterDefinition, StepId, SurfacedTrigger } from '../types/game'

interface Props {
  state: GameState
  roster: RosterDefinition
  unitTriggers?: SurfacedTrigger[]
}

function phaseFor(stepId: StepId): 'command' | 'movement' | 'shooting' | 'charge' | null {
  if (stepId.startsWith('command.')) return 'command'
  if (stepId.startsWith('movement.')) return 'movement'
  if (stepId.startsWith('shooting.')) return 'shooting'
  if (stepId.startsWith('charge.')) return 'charge'
  return null
}

export function DefenseCards({ state, roster, unitTriggers = [] }: Props) {
  const [openId, setOpenId] = useState<string | null>(null)
  const phase = phaseFor(state.currentStepId)
  const units = roster.units.filter((unit) => {
    const live = state.units.find((item) => item.unitId === unit.id)
    return live && !live.isDestroyed && live.deploymentStatus === 'on_battlefield'
  })

  return (
    <div className="space-y-2">
      <p className="text-sm text-[var(--muted)]">Tap a unit for its defensive stats and the abilities that matter this phase.</p>
      {units.map((unit) => {
        const live = state.units.find((item) => item.unitId === unit.id)!
        const open = openId === unit.id
        const abilities = roster.abilities.filter(
          (ability) => unit.abilityIds.includes(ability.id) && phase && ability.defensePhases?.includes(phase),
        )
        const extras: string[] = []
        if (phase === 'shooting' && live.isHidden) extras.push('Hidden: cannot be targeted by enemies more than 15" away.')
        if (phase === 'shooting' && unit.smoke) extras.push('SMOKE: this unit can be targeted by Smokescreen.')
        if (live.isBattleShocked) extras.push('Battle-shocked: OC is “-” and this unit cannot be targeted by Stratagems.')
        const stepAbilities = triggersForUnit(unitTriggers, unit.id)
        return (
          <article key={unit.id} className="rounded-2xl border border-[var(--line)] bg-[var(--panel-2)]" data-unit-card={unit.id}>
            <button
              type="button"
              onClick={() => setOpenId(open ? null : unit.id)}
              className="flex w-full items-center justify-between px-3 py-3 text-left"
            >
              <span className="font-medium">{unit.name}</span>
              <span className="text-xs text-[var(--muted)]">
                T{unit.defense.toughness} · {unit.defense.save}+ · W{unit.defense.wounds}
              </span>
            </button>
            {stepAbilities.length > 0 && (
              <div className="px-3 pb-3">
                <UnitAbilityList abilities={stepAbilities} />
              </div>
            )}
            {open && (
              <div className="border-t border-[var(--line)] px-3 py-3">
                <div className="grid grid-cols-3 gap-2 text-center">
                  <Stat label="T" value={String(unit.defense.toughness)} />
                  <Stat label="Sv" value={`${unit.defense.save}+`} />
                  <Stat label="W" value={String(unit.defense.wounds)} />
                </div>
                {unit.defense.invuln && (
                  <p className="mt-2 text-sm">Invulnerable save: {unit.defense.invuln}+</p>
                )}
                <div className="mt-3 space-y-2">
                  {abilities.length === 0 && extras.length === 0 && (
                    <p className="text-sm text-[var(--muted)]">No defensive abilities apply in this phase.</p>
                  )}
                  {abilities.map((ability) => (
                    <div key={ability.id}>
                      <div className="text-sm font-medium text-[var(--amber)]">{ability.name}</div>
                      <div className="text-xs leading-5 text-[var(--muted)]">{ability.summary}</div>
                    </div>
                  ))}
                  {extras.map((item) => (
                    <p key={item} className="text-xs leading-5 text-[var(--muted)]">
                      {item}
                    </p>
                  ))}
                </div>
              </div>
            )}
          </article>
        )
      })}
      <MovementUnitAbilities
        state={state}
        roster={roster}
        triggers={unitTriggers}
        excludeUnitIds={units.map((unit) => unit.id)}
      />
    </div>
  )
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-[var(--panel)] px-2 py-2">
      <div className="text-[10px] uppercase tracking-wide text-[var(--muted)]">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  )
}

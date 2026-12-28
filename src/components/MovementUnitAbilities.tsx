import { triggersForUnit } from '../lib/triggers'
import { UnitAbilityList } from './UnitAbilityList'
import type { GameState, RosterDefinition, SurfacedTrigger } from '../types/game'

interface Props {
  state: GameState
  roster: RosterDefinition
  triggers: SurfacedTrigger[]
  excludeUnitIds?: string[]
}

export function MovementUnitAbilities({ state, roster, triggers, excludeUnitIds = [] }: Props) {
  const excluded = new Set(excludeUnitIds)
  const units = roster.units.filter((unit) => {
    if (excluded.has(unit.id)) return false
    const live = state.units.find((item) => item.unitId === unit.id)
    if (!live || live.isDestroyed) return false
    return triggersForUnit(triggers, unit.id).length > 0
  })

  if (units.length === 0) return null

  return (
    <div className="space-y-2" data-movement-unit-abilities="">
      {units.map((unit) => (
        <article key={unit.id} className="rounded-xl bg-[var(--panel-2)] px-3 py-3" data-unit-card={unit.id}>
          <div className="font-medium">{unit.name}</div>
          <UnitAbilityList abilities={triggersForUnit(triggers, unit.id)} />
        </article>
      ))}
    </div>
  )
}

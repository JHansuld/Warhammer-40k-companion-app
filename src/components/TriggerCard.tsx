import { getRoster } from '../data/rosters'
import { effectiveCpCost, ritesAppliesToUnit } from '../lib/triggers'
import type { GameState, SurfacedTrigger } from '../types/game'

const SOURCE_LABEL: Record<string, string> = {
  core: 'Core',
  army: 'Army',
  detachment: 'Detachment',
  datasheet: 'Datasheet',
  stratagem: 'Stratagem',
  mission: 'Mission',
}

interface Props {
  state: GameState
  item: SurfacedTrigger
  onUse: (triggerId: string, unitId?: string) => void
}

export function TriggerCard({ state, item, onUse }: Props) {
  const roster = state.rosterId ? getRoster(state.rosterId) : null
  const { trigger, eligibleUnitIds, blockedReason, alreadyUsed } = item
  const discountedUnit = eligibleUnitIds.find((id) => ritesAppliesToUnit(state, id))
  const cost = trigger.cpCost ?? 0
  const discounted = Boolean(discountedUnit && trigger.cpCost)

  return (
    <article className="rounded-2xl border border-[rgba(224,177,90,0.35)] bg-[rgba(224,177,90,0.08)] p-3">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h4 className="font-semibold">{trigger.name}</h4>
          <p className="text-[11px] uppercase tracking-wide text-[var(--amber)]">
            {SOURCE_LABEL[trigger.source]} · {trigger.turnOwner} player
          </p>
        </div>
        {trigger.cpCost !== undefined && (
          <span className="rounded-full bg-[var(--amber)] px-2 py-1 text-xs font-bold text-black">
            {discounted ? `${Math.max(0, cost - 1)}–${cost} CP` : `${trigger.cpCost} CP`}
          </span>
        )}
      </div>
      <p className="mt-2 text-sm leading-5">{trigger.plainSummary}</p>
      <p className="mt-2 text-xs leading-5 text-[var(--muted)]">{trigger.rulesText}</p>
      {eligibleUnitIds.length > 0 && roster && (
        <p className="mt-2 text-xs text-[var(--muted)]">
          Units:{' '}
          {eligibleUnitIds
            .map((id) => {
              const live = state.units.find((unit) => unit.unitId === id)
              const name = roster.units.find((unit) => unit.id === id)?.name ?? id
              const marks = [
                live?.isBattleShocked ? 'Battle-shocked' : null,
                live?.stratagemUsedThisPhase ? 'Stratagem used' : null,
              ].filter(Boolean)
              return marks.length ? `${name} (${marks.join(', ')})` : name
            })
            .join(', ')}
        </p>
      )}
      {blockedReason && <p className="mt-2 text-xs font-medium text-[var(--opp)]">{blockedReason}</p>}
      {trigger.cpCost !== undefined && (
        <div className="mt-3 flex flex-wrap gap-2">
          {(eligibleUnitIds.length > 0 ? eligibleUnitIds : [undefined]).map((unitId) => {
            const live = unitId ? state.units.find((unit) => unit.unitId === unitId) : null
            const unitCost = effectiveCpCost(trigger, state, unitId)
            const disabled =
              Boolean(blockedReason && !blockedReason.startsWith('Need')) ||
              alreadyUsed ||
              Boolean(live?.isBattleShocked) ||
              Boolean(live?.stratagemUsedThisPhase) ||
              state.yourCp < unitCost
            const unitLabel = unitId ? roster?.units.find((unit) => unit.id === unitId)?.name ?? 'unit' : null
            const label = unitLabel ? `Use on ${unitLabel} · ${unitCost} CP` : `Spend ${unitCost} CP`
            return (
              <button
                key={unitId ?? trigger.id}
                type="button"
                disabled={disabled}
                onClick={() => onUse(trigger.id, unitId)}
                className="rounded-xl bg-[var(--amber)] px-3 py-2 text-sm font-semibold text-black disabled:cursor-not-allowed disabled:opacity-40"
              >
                {label}
              </button>
            )
          })}
        </div>
      )}
    </article>
  )
}

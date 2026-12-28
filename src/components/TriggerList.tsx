import { TriggerCard } from './TriggerCard'
import type { CustomTrigger, GameState, SurfacedTrigger } from '../types/game'

interface Props {
  state: GameState
  triggers: SurfacedTrigger[]
  custom: CustomTrigger[]
  onUse: (triggerId: string, unitId?: string) => void
  onRemoveCustom: (id: string) => void
}

export function TriggerList({ state, triggers, custom, onUse, onRemoveCustom }: Props) {
  if (triggers.length === 0 && custom.length === 0) return null

  return (
    <section className="mt-4" data-bottom-triggers="">
      <h3 className="text-sm font-semibold uppercase tracking-wide text-[var(--amber)]">Unit Abilities</h3>
      <div className="mt-2 space-y-2">
        {triggers.map((item) => (
          <TriggerCard key={item.trigger.id} state={state} item={item} onUse={onUse} />
        ))}
        {custom.map((trigger) => (
          <article key={trigger.id} className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-3">
            <div className="flex items-start justify-between gap-2">
              <h4 className="font-semibold">{trigger.name}</h4>
              <button type="button" onClick={() => onRemoveCustom(trigger.id)} className="text-xs text-[var(--muted)]">
                Remove
              </button>
            </div>
            <p className="mt-1 text-sm text-[var(--muted)]">{trigger.plainSummary}</p>
          </article>
        ))}
      </div>
    </section>
  )
}

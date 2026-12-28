import { useState } from 'react'
import { TriggerCard } from './TriggerCard'
import type { GameState, SurfacedTrigger } from '../types/game'

interface Props {
  state: GameState
  triggers: SurfacedTrigger[]
  onUse: (triggerId: string, unitId?: string) => void
}

export function ArmyBoardMenu({ state, triggers, onUse }: Props) {
  const [open, setOpen] = useState(false)
  const count = triggers.length
  if (count === 0) return null

  return (
    <section className="mb-3 rounded-2xl border border-[var(--line)] bg-[var(--panel)]" data-army-board-menu="">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left"
        aria-expanded={open}
      >
        <span className="text-sm font-semibold leading-5">Army & Board Abilities & Stratagems ({count})</span>
        <span className="shrink-0 text-xs text-[var(--muted)]">{open ? 'Hide' : 'Show'}</span>
      </button>
      {open && (
        <div className="space-y-2 border-t border-[var(--line)] px-3 py-3">
          {triggers.map((item) => (
            <TriggerCard key={item.trigger.id} state={state} item={item} onUse={onUse} />
          ))}
        </div>
      )}
    </section>
  )
}

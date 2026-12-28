import { useState } from 'react'
import type { SurfacedTrigger } from '../types/game'

export function UnitAbilityList({ abilities }: { abilities: SurfacedTrigger[] }) {
  if (abilities.length === 0) return null
  return (
    <div className="mt-2 space-y-1">
      {abilities.map((item) => (
        <AbilityChip key={item.trigger.id} item={item} />
      ))}
    </div>
  )
}

function AbilityChip({ item }: { item: SurfacedTrigger }) {
  const [open, setOpen] = useState(false)
  return (
    <button
      type="button"
      onClick={() => setOpen((value) => !value)}
      className="w-full rounded-lg bg-[rgba(224,177,90,0.12)] px-2 py-2 text-left"
      data-unit-ability={item.trigger.id}
      aria-expanded={open}
    >
      <div className="text-xs font-semibold text-[var(--amber)]">{item.trigger.name}</div>
      <div className="text-xs leading-4 text-[var(--muted)]">{item.trigger.plainSummary}</div>
      {open && <div className="mt-1 text-xs leading-4 text-[var(--text)]">{item.trigger.rulesText}</div>}
    </button>
  )
}

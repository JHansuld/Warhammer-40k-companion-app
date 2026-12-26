import { useState } from 'react'
import { PHASE_STEPS } from '../data/steps'
import type { CustomTrigger, StepId } from '../types/game'

interface Props {
  open: boolean
  currentStepId: StepId
  onClose: () => void
  onAdd: (trigger: CustomTrigger) => void
}

export function CustomTriggerSheet({ open, currentStepId, onClose, onAdd }: Props) {
  const [name, setName] = useState('')
  const [summary, setSummary] = useState('')
  const [stepId, setStepId] = useState<StepId>(currentStepId)
  const [error, setError] = useState('')

  if (!open) return null

  return (
    <div className="fixed inset-0 z-30 bg-black/60" onClick={onClose}>
      <aside
        className="absolute inset-x-0 bottom-0 rounded-t-3xl border-t border-[var(--line)] bg-[var(--bg)] px-4 pb-8 pt-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Custom quick trigger</h2>
          <button type="button" onClick={onClose} className="rounded-full border border-[var(--line)] px-3 py-1 text-sm">
            Close
          </button>
        </div>
        <p className="mb-3 text-sm text-[var(--muted)]">
          Add a reminder for your own army rule. It appears when the companion reaches that step.
        </p>
        <input
          className="mb-2 w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3 py-3"
          placeholder="Ability or reminder name"
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <textarea
          className="mb-2 min-h-20 w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3 py-3"
          placeholder="What should you remember?"
          value={summary}
          onChange={(event) => setSummary(event.target.value)}
        />
        <select
          className="mb-3 w-full rounded-xl border border-[var(--line)] bg-[var(--panel)] px-3 py-3"
          value={stepId}
          onChange={(event) => setStepId(event.target.value as StepId)}
        >
          {PHASE_STEPS.map((step) => (
            <option key={step.id} value={step.id}>
              {step.phase}: {step.name}
            </option>
          ))}
        </select>
        {error && <p className="mb-2 text-sm text-[var(--opp)]">{error}</p>}
        <button
          type="button"
          className="w-full rounded-xl bg-[var(--amber)] px-3 py-3 font-semibold text-black"
          onClick={() => {
            if (!name.trim() || !summary.trim()) {
              setError('Add both a name and a short reminder before saving.')
              return
            }
            onAdd({
              id: `custom-${Date.now()}`,
              name: name.trim(),
              plainSummary: summary.trim(),
              stepIds: [stepId],
            })
            setName('')
            setSummary('')
            onClose()
          }}
        >
          Save reminder
        </button>
      </aside>
    </div>
  )
}

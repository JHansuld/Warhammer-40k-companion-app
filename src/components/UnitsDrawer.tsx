import { unitFlags } from '../lib/triggers'
import type { GameDispatch } from '../state/useGame'
import type { DeploymentStatus, GameState, RosterDefinition } from '../types/game'

interface Props {
  open: boolean
  state: GameState
  roster: RosterDefinition
  dispatch: GameDispatch
  onClose: () => void
}

const TOGGLES: Array<{
  field: 'isBattleShocked' | 'isHalfStrength' | 'isEngaged' | 'isHidden' | 'isDestroyed'
  label: string
}> = [
  { field: 'isBattleShocked', label: 'Battle-shocked' },
  { field: 'isHalfStrength', label: 'Half-strength' },
  { field: 'isEngaged', label: 'Engaged' },
  { field: 'isHidden', label: 'Hidden' },
  { field: 'isDestroyed', label: 'Destroyed' },
]

export function UnitsDrawer({ open, state, roster, dispatch, onClose }: Props) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-30 bg-black/60" onClick={onClose}>
      <aside
        className="absolute inset-x-0 bottom-0 max-h-[86dvh] overflow-y-auto rounded-t-3xl border-t border-[var(--line)] bg-[var(--bg)] px-4 pb-8 pt-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Your units</h2>
          <button type="button" onClick={onClose} className="rounded-full border border-[var(--line)] px-3 py-1 text-sm">
            Close
          </button>
        </div>
        <div className="space-y-3">
          {roster.units.map((def) => {
            const live = state.units.find((unit) => unit.unitId === def.id)
            if (!live) return null
            const abilities = roster.abilities.filter((ability) => def.abilityIds.includes(ability.id))
            const leader = live.attachedLeaderId
              ? roster.units.find((unit) => unit.id === live.attachedLeaderId)?.name
              : null
            return (
              <article key={def.id} className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-3">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h3 className="font-semibold">{def.name}</h3>
                    <p className="text-xs text-[var(--muted)]">
                      {def.points} pts · {def.models} model{def.models === 1 ? '' : 's'}
                      {leader ? ` · led by ${leader}` : ''}
                    </p>
                  </div>
                  {def.isWarlord && <span className="text-xs font-semibold text-[var(--amber)]">WARLORD</span>}
                </div>
                <div className="mt-2 flex flex-wrap gap-1">
                  {unitFlags(live).map((flag) => (
                    <span key={flag} className="rounded-full bg-[var(--panel-2)] px-2 py-1 text-[11px] text-[var(--muted)]">
                      {flag}
                    </span>
                  ))}
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {TOGGLES.map((toggle) => (
                    <button
                      key={toggle.field}
                      type="button"
                      onClick={() => dispatch({ type: 'toggleUnit', unitId: def.id, field: toggle.field })}
                      className={`rounded-xl px-3 py-2 text-sm ${
                        live[toggle.field] ? 'bg-[var(--amber)] text-black' : 'bg-[var(--panel-2)]'
                      }`}
                    >
                      {toggle.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() =>
                      dispatch({
                        type: 'setDeployment',
                        unitId: def.id,
                        status: live.deploymentStatus === 'in_reserves' ? 'on_battlefield' : 'in_reserves',
                      })
                    }
                    className={`rounded-xl px-3 py-2 text-sm ${
                      live.deploymentStatus === 'in_reserves' ? 'bg-[var(--amber)] text-black' : 'bg-[var(--panel-2)]'
                    }`}
                  >
                    In Reserves
                  </button>
                </div>
                <label className="mt-3 block text-xs text-[var(--muted)]">
                  Deployment
                  <select
                    className="mt-1 w-full rounded-xl border border-[var(--line)] bg-[var(--panel-2)] px-3 py-2 text-sm text-[var(--text)]"
                    value={live.deploymentStatus}
                    onChange={(event) =>
                      dispatch({
                        type: 'setDeployment',
                        unitId: def.id,
                        status: event.target.value as DeploymentStatus,
                      })
                    }
                  >
                    <option value="unplaced">Unplaced</option>
                    <option value="on_battlefield">On battlefield</option>
                    <option value="in_reserves">In reserves</option>
                    <option value="embarked">Embarked</option>
                  </select>
                </label>
                <ul className="mt-3 space-y-2">
                  {abilities.map((ability) => (
                    <li key={ability.id}>
                      <div className="text-sm font-medium text-[var(--amber)]">{ability.name}</div>
                      <div className="text-xs leading-5 text-[var(--muted)]">{ability.summary}</div>
                    </li>
                  ))}
                </ul>
              </article>
            )
          })}
        </div>
      </aside>
    </div>
  )
}

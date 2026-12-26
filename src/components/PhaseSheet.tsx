import { PHASE_STEPS, PRE_GAME_STEP_IDS, TURN_STEP_IDS } from '../data/steps'
import type { GameState, StepId, TurnSlot } from '../types/game'

interface Props {
  open: boolean
  state: GameState
  onClose: () => void
  onJump: (target: { stage: 'pre_game' | 'battle'; stepId: StepId; battleRound?: number; turnSlot?: TurnSlot | null }) => void
}

export function PhaseSheet({ open, state, onClose, onJump }: Props) {
  if (!open) return null

  return (
    <div className="fixed inset-0 z-30 bg-black/60" onClick={onClose}>
      <aside
        className="absolute inset-x-0 bottom-0 max-h-[86dvh] overflow-y-auto rounded-t-3xl border-t border-[var(--line)] bg-[var(--bg)] px-4 pb-8 pt-4"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-lg font-semibold">Jump to step</h2>
          <button type="button" onClick={onClose} className="rounded-full border border-[var(--line)] px-3 py-1 text-sm">
            Close
          </button>
        </div>
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Pre-Game</h3>
        <div className="mt-2 grid gap-2">
          {PRE_GAME_STEP_IDS.map((id) => {
            const step = PHASE_STEPS.find((item) => item.id === id)!
            return (
              <button
                key={id}
                type="button"
                onClick={() => onJump({ stage: 'pre_game', stepId: id })}
                className="rounded-xl bg-[var(--panel)] px-3 py-3 text-left text-sm"
              >
                {step.name}
              </button>
            )
          })}
        </div>
        {[1, 2, 3, 4, 5].map((round) => (
          <div key={round} className="mt-4">
            <h3 className="text-xs font-semibold uppercase tracking-wide text-[var(--muted)]">Battle Round {round}</h3>
            <div className="mt-2 grid gap-2">
              <button
                type="button"
                onClick={() => onJump({ stage: 'battle', stepId: 'battle_round.start', battleRound: round, turnSlot: null })}
                className="rounded-xl bg-[var(--panel)] px-3 py-3 text-left text-sm"
              >
                Start of Battle Round
              </button>
              {(['first', 'second'] as TurnSlot[]).map((slot) => (
                <div key={slot} className="rounded-xl border border-[var(--line)] p-2">
                  <p className="px-1 pb-2 text-xs text-[var(--muted)]">{slot === 'first' ? 'First player turn' : 'Second player turn'}</p>
                  <div className="grid gap-1">
                    {TURN_STEP_IDS.map((id) => {
                      const step = PHASE_STEPS.find((item) => item.id === id)!
                      const current =
                        state.battleRound === round && state.turnSlot === slot && state.currentStepId === id
                      return (
                        <button
                          key={`${slot}-${id}`}
                          type="button"
                          onClick={() => onJump({ stage: 'battle', stepId: id, battleRound: round, turnSlot: slot })}
                          className={`rounded-lg px-3 py-2 text-left text-sm ${current ? 'bg-[var(--amber)] text-black' : 'bg-[var(--panel)]'}`}
                        >
                          {step.name}
                        </button>
                      )
                    })}
                  </div>
                </div>
              ))}
              <button
                type="button"
                onClick={() => onJump({ stage: 'battle', stepId: 'battle_round.end', battleRound: round, turnSlot: null })}
                className="rounded-xl bg-[var(--panel)] px-3 py-3 text-left text-sm"
              >
                End of Battle Round
              </button>
            </div>
          </div>
        ))}
      </aside>
    </div>
  )
}

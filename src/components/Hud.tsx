import { progressFor, turnBanner } from '../lib/flow'
import type { GameState } from '../types/game'

interface Props {
  state: GameState
  onAdjust: (field: 'yourCp' | 'opponentCp' | 'yourVp' | 'opponentVp', delta: number) => void
  onReset: () => void
}

function Counter({
  label,
  value,
  onMinus,
  onPlus,
}: {
  label: string
  value: number
  onMinus: () => void
  onPlus: () => void
}) {
  return (
    <div className="rounded-xl bg-[var(--panel-2)] px-2 py-2">
      <div className="text-[10px] font-semibold uppercase tracking-wide text-[var(--muted)]">{label}</div>
      <div className="mt-1 flex items-center justify-between gap-1">
        <button type="button" onClick={onMinus} className="h-9 w-9 rounded-lg bg-[var(--panel)] text-lg">
          −
        </button>
        <span className="min-w-6 text-center text-lg font-semibold">{value}</span>
        <button type="button" onClick={onPlus} className="h-9 w-9 rounded-lg bg-[var(--panel)] text-lg">
          +
        </button>
      </div>
    </div>
  )
}

export function Hud({ state, onAdjust, onReset }: Props) {
  const banner = turnBanner(state)
  const progress = progressFor(state)
  const bannerClass =
    banner.tone === 'you'
      ? 'bg-[rgba(52,211,153,0.16)] text-[var(--you)]'
      : banner.tone === 'opponent'
        ? 'bg-[rgba(251,113,133,0.16)] text-[var(--opp)]'
        : 'bg-[rgba(224,177,90,0.14)] text-[var(--amber)]'

  return (
    <header className="sticky top-0 z-20 border-b border-[var(--line)] bg-[rgba(11,15,20,0.94)] px-3 pb-3 pt-3 backdrop-blur">
      <div className="flex items-center justify-between gap-2">
        <div className="rounded-full border border-[var(--line)] px-3 py-1 text-xs font-semibold uppercase tracking-wide text-[var(--amber)]">
          {state.stage === 'pre_game' ? 'Pre-Game' : `Battle Round ${state.battleRound}`}
        </div>
        <button
          type="button"
          onClick={onReset}
          className="rounded-full border border-[var(--line)] px-3 py-1 text-xs font-semibold text-[var(--muted)]"
        >
          New Game
        </button>
      </div>
      <div className={`mt-2 rounded-xl px-3 py-2 text-center text-sm font-bold tracking-[0.16em] ${bannerClass}`}>
        {banner.text}
      </div>
      <div className="mt-2 grid grid-cols-4 gap-2">
        <Counter label="Your CP" value={state.yourCp} onMinus={() => onAdjust('yourCp', -1)} onPlus={() => onAdjust('yourCp', 1)} />
        <Counter
          label="Opp CP"
          value={state.opponentCp}
          onMinus={() => onAdjust('opponentCp', -1)}
          onPlus={() => onAdjust('opponentCp', 1)}
        />
        <Counter label="Your VP" value={state.yourVp} onMinus={() => onAdjust('yourVp', -1)} onPlus={() => onAdjust('yourVp', 1)} />
        <Counter
          label="Opp VP"
          value={state.opponentVp}
          onMinus={() => onAdjust('opponentVp', -1)}
          onPlus={() => onAdjust('opponentVp', 1)}
        />
      </div>
      <div className="mt-2">
        <div className="mb-1 flex justify-between text-[11px] text-[var(--muted)]">
          <span>{progress.label}</span>
          <span>{Math.round(progress.value)}%</span>
        </div>
        <div className="h-1.5 overflow-hidden rounded-full bg-[var(--panel-2)]">
          <div className="h-full rounded-full bg-[var(--amber)]" style={{ width: `${Math.min(100, progress.value)}%` }} />
        </div>
      </div>
    </header>
  )
}

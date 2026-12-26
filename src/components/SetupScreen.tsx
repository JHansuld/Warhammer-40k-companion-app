import { useState } from 'react'
import { ROSTERS, rosterPoints } from '../data/rosters'
import type { PlayerId, RosterId } from '../types/game'

interface Props {
  onStart: (rosterId: RosterId, jumpToBattle: boolean, firstTurn: PlayerId) => void
}

export function SetupScreen({ onStart }: Props) {
  const [rosterId, setRosterId] = useState<RosterId>('space-marines')
  const [jumpToBattle, setJumpToBattle] = useState(false)
  const [firstTurn, setFirstTurn] = useState<PlayerId>('you')

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 pb-8 pt-8">
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--amber)]">11th Edition</p>
      <h1 className="mt-2 text-3xl font-semibold leading-tight">Turn & Trigger Companion</h1>
      <p className="mt-3 text-sm leading-6 text-[var(--muted)]">
        A tabletop guide that walks pre-game setup, deployment, and Battle Rounds 1–5, then surfaces the
        abilities and Stratagems that apply at the current sub-step.
      </p>

      <section className="mt-6 space-y-3">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-[var(--muted)]">Starter army</h2>
        {(Object.values(ROSTERS) as Array<(typeof ROSTERS)[RosterId]>).map((roster) => {
          const selected = roster.id === rosterId
          return (
            <button
              key={roster.id}
              type="button"
              onClick={() => setRosterId(roster.id)}
              className={`w-full rounded-2xl border px-4 py-4 text-left ${
                selected
                  ? 'border-[var(--amber)] bg-[rgba(224,177,90,0.12)]'
                  : 'border-[var(--line)] bg-[var(--panel)]'
              }`}
            >
              <div className="flex items-center justify-between gap-3">
                <span className="text-lg font-semibold">{roster.name}</span>
                <span className="text-sm text-[var(--amber)]">{rosterPoints(roster)} pts</span>
              </div>
              <p className="mt-1 text-sm text-[var(--muted)]">{roster.blurb}</p>
            </button>
          )
        })}
      </section>

      <section className="mt-6 rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4">
        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            className="mt-1 h-5 w-5 accent-[var(--amber)]"
            checked={jumpToBattle}
            onChange={(event) => setJumpToBattle(event.target.checked)}
          />
          <span>
            <span className="block font-medium">Jump straight to Battle Round 1</span>
            <span className="mt-1 block text-sm text-[var(--muted)]">
              Skip pre-game if the table is already set. Deep Strike units start in Reserves.
            </span>
          </span>
        </label>
        {jumpToBattle && (
          <div className="mt-4 grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setFirstTurn('you')}
              className={`rounded-xl px-3 py-3 text-sm font-semibold ${
                firstTurn === 'you' ? 'bg-[var(--you)] text-black' : 'bg-[var(--panel-2)]'
              }`}
            >
              You go first
            </button>
            <button
              type="button"
              onClick={() => setFirstTurn('opponent')}
              className={`rounded-xl px-3 py-3 text-sm font-semibold ${
                firstTurn === 'opponent' ? 'bg-[var(--opp)] text-black' : 'bg-[var(--panel-2)]'
              }`}
            >
              Opponent first
            </button>
          </div>
        )}
      </section>

      <button
        type="button"
        onClick={() => onStart(rosterId, jumpToBattle, firstTurn)}
        className="mt-6 min-h-14 rounded-2xl bg-[var(--amber)] px-4 text-base font-semibold text-black"
      >
        {jumpToBattle ? 'Start Battle Round 1' : 'Start Pre-Game'}
      </button>

      <p className="mt-6 text-xs leading-5 text-[var(--muted)]">
        Unofficial table aid. Summaries are beginner reminders, not a substitute for the official rules.
        Game state stays on this device.
      </p>
    </main>
  )
}

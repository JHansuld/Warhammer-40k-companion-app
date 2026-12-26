interface Props {
  canGoBack: boolean
  onPrev: () => void
  onNext: () => void
  onUnits: () => void
  onJump: () => void
  onCustom: () => void
  nextLabel: string
}

export function BottomNav({ canGoBack, onPrev, onNext, onUnits, onJump, onCustom, nextLabel }: Props) {
  return (
    <nav className="fixed inset-x-0 bottom-0 z-20 border-t border-[var(--line)] bg-[rgba(11,15,20,0.96)] px-3 pt-2 backdrop-blur" style={{ paddingBottom: 'calc(0.6rem + env(safe-area-inset-bottom))' }}>
      <div className="mx-auto grid max-w-md grid-cols-5 gap-2">
        <button
          type="button"
          onClick={onPrev}
          disabled={!canGoBack}
          className="min-h-12 rounded-xl bg-[var(--panel)] text-sm font-semibold disabled:opacity-30"
        >
          Prev
        </button>
        <button type="button" onClick={onUnits} className="min-h-12 rounded-xl bg-[var(--panel)] text-sm font-semibold">
          Units
        </button>
        <button type="button" onClick={onJump} className="min-h-12 rounded-xl bg-[var(--panel)] text-sm font-semibold">
          Jump
        </button>
        <button type="button" onClick={onCustom} className="min-h-12 rounded-xl bg-[var(--panel)] text-sm font-semibold">
          Custom
        </button>
        <button type="button" onClick={onNext} className="min-h-12 rounded-xl bg-[var(--amber)] text-sm font-semibold text-black">
          {nextLabel}
        </button>
      </div>
    </nav>
  )
}

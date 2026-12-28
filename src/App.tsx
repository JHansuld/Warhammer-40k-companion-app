import { useState } from 'react'
import { ArmyBoardMenu } from './components/ArmyBoardMenu'
import { BottomNav } from './components/BottomNav'
import { CustomTriggerSheet } from './components/CustomTriggerSheet'
import { Hud } from './components/Hud'
import { PhaseSheet } from './components/PhaseSheet'
import { CombatScreen } from './components/CombatScreen'
import { SetupScreen } from './components/SetupScreen'
import { StepActions } from './components/StepActions'
import { TriggerList } from './components/TriggerList'
import { UnitsDrawer } from './components/UnitsDrawer'
import { currentStep, previousCursor } from './lib/flow'
import { isArmyBoardTrigger, isMovementStep, surfaceCustomTriggers, surfaceTriggers } from './lib/triggers'
import { useGame } from './state/useGame'
import type { WeaponType } from './types/game'

export default function App() {
  const { state, dispatch, roster } = useGame()
  const [unitsOpen, setUnitsOpen] = useState(false)
  const [jumpOpen, setJumpOpen] = useState(false)
  const [customOpen, setCustomOpen] = useState(false)
  const [combat, setCombat] = useState<{ unitId: string; weaponType: WeaponType } | null>(null)

  if (state.stage === 'setup' || !roster) {
    return (
      <SetupScreen
        onStart={(rosterId, jumpToBattle, firstTurn) =>
          dispatch({ type: 'start', rosterId, jumpToBattle, firstTurn })
        }
      />
    )
  }

  if (state.stage === 'complete') {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-md flex-col px-4 py-10">
        <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--amber)]">Battle complete</p>
        <h1 className="mt-2 text-3xl font-semibold">Five rounds resolved</h1>
        <p className="mt-3 text-sm text-[var(--muted)]">
          You {state.yourVp} VP · Opponent {state.opponentVp} VP
        </p>
        <button
          type="button"
          onClick={() => dispatch({ type: 'reset' })}
          className="mt-6 min-h-14 rounded-2xl bg-[var(--amber)] font-semibold text-black"
        >
          New Game
        </button>
      </main>
    )
  }

  const step = currentStep(state)
  const triggers = surfaceTriggers(state)
  const custom = surfaceCustomTriggers(state)
  const armyBoardTriggers = triggers.filter((item) => isArmyBoardTrigger(item.trigger))
  const unitTriggers = triggers.filter((item) => !isArmyBoardTrigger(item.trigger))
  const movementStep = isMovementStep(state.currentStepId)
  const bottomTriggers = movementStep ? [] : unitTriggers

  return (
    <div className="mx-auto min-h-dvh w-full max-w-md">
      <Hud
        state={state}
        onAdjust={(field, delta) => dispatch({ type: 'adjust', field, delta })}
        onReset={() => {
          if (window.confirm('Reset this game and return to setup?')) dispatch({ type: 'reset' })
        }}
      />
      <main className="safe-bottom px-3 pt-3">
        <ArmyBoardMenu
          key={state.currentStepId}
          state={state}
          triggers={armyBoardTriggers}
          onUse={(triggerId, unitId) => dispatch({ type: 'useTrigger', triggerId, unitId })}
        />
        <section className="rounded-2xl border border-[var(--line)] bg-[var(--panel)] p-4">
          <p className="text-xs font-semibold uppercase tracking-wide text-[var(--amber)]">{step.phase}</p>
          <h1 className="mt-1 text-2xl font-semibold leading-tight">{step.name}</h1>
          <h2 className="mt-3 text-sm font-semibold text-[var(--muted)]">What happens here</h2>
          <p className="mt-1 text-sm leading-6">
            {state.currentStepId === 'movement.reinforcements' && state.battleRound === 1
              ? 'Battle Round 1: Strategic Reserves and Deep Strike units cannot arrive during Reinforcements unless a unit has a specific Turn 1 exception.'
              : step.explainer}
          </p>
          <ul className="mt-3 space-y-1 text-sm text-[var(--muted)]">
            {(state.currentStepId === 'movement.reinforcements' && state.battleRound === 1
              ? [
                  'Do not bring Strategic Reserves or Deep Strike units on in Battle Round 1.',
                  'Skip to End of Movement unless a unit has a Turn 1 exception.',
                ]
              : step.checklist
            ).map((item) => (
              <li key={item}>• {item}</li>
            ))}
          </ul>
          <div className="mt-4">
            <StepActions
              state={state}
              roster={roster}
              dispatch={dispatch}
              unitTriggers={movementStep ? unitTriggers : []}
              onOpenCombat={(unitId, weaponType) => setCombat({ unitId, weaponType })}
              onSkipPhase={() => dispatch({ type: 'next' })}
            />
          </div>
        </section>
        <TriggerList
          state={state}
          triggers={bottomTriggers}
          custom={custom}
          onUse={(triggerId, unitId) => dispatch({ type: 'useTrigger', triggerId, unitId })}
          onRemoveCustom={(id) => dispatch({ type: 'removeCustom', id })}
        />
      </main>
      <BottomNav
        canGoBack={previousCursor(state) !== null}
        onPrev={() => dispatch({ type: 'prev' })}
        onNext={() => dispatch({ type: 'next' })}
        onUnits={() => setUnitsOpen(true)}
        onJump={() => setJumpOpen(true)}
        onCustom={() => {
          setCustomOpen(true)
        }}
        nextLabel="Next"
      />
      <UnitsDrawer
        open={unitsOpen}
        state={state}
        roster={roster}
        dispatch={dispatch}
        onClose={() => setUnitsOpen(false)}
      />
      <PhaseSheet
        open={jumpOpen}
        state={state}
        onClose={() => setJumpOpen(false)}
        onJump={(target) => {
          dispatch({ type: 'jump', ...target })
          setJumpOpen(false)
        }}
      />
      {combat && (
        <CombatScreen
          state={state}
          roster={roster}
          unitId={combat.unitId}
          weaponType={combat.weaponType}
          dispatch={dispatch}
          onClose={() => setCombat(null)}
        />
      )}
      <CustomTriggerSheet
        key={customOpen ? state.currentStepId : 'custom-closed'}
        open={customOpen}
        currentStepId={state.currentStepId}
        onClose={() => setCustomOpen(false)}
        onAdd={(trigger) => dispatch({ type: 'addCustom', trigger })}
      />
    </div>
  )
}

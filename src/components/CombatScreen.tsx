import { useMemo, useState } from 'react'
import {
  diceToRoll,
  hasKeyword,
  modifiedSkill,
  parseFixed,
  woundTarget,
} from '../lib/combat'
import type { GameDispatch } from '../state/useGame'
import type { GameState, RosterDefinition, WeaponProfile, WeaponType } from '../types/game'

interface Props {
  state: GameState
  roster: RosterDefinition
  unitId: string
  weaponType: WeaponType
  dispatch: GameDispatch
  onClose: () => void
}

function Stepper({
  label,
  value,
  min,
  max,
  onChange,
}: {
  label: string
  value: number
  min: number
  max: number
  onChange: (value: number) => void
}) {
  return (
    <div className="rounded-2xl bg-[var(--panel-2)] p-3">
      <div className="text-sm text-[var(--muted)]">{label}</div>
      <div className="mt-2 flex items-center gap-2">
        <button
          type="button"
          className="h-12 w-12 rounded-xl bg-[var(--panel)] text-2xl"
          onClick={() => onChange(Math.max(min, value - 1))}
        >
          −
        </button>
        <input
          className="h-12 min-w-0 flex-1 rounded-xl border border-[var(--line)] bg-[var(--panel)] text-center text-xl font-semibold"
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(event) => {
            const next = Number(event.target.value)
            if (Number.isFinite(next)) onChange(Math.min(max, Math.max(min, next)))
          }}
        />
        <button
          type="button"
          className="h-12 w-12 rounded-xl bg-[var(--panel)] text-2xl"
          onClick={() => onChange(Math.min(max, value + 1))}
        >
          +
        </button>
      </div>
    </div>
  )
}

export function CombatScreen({ state, roster, unitId, weaponType, dispatch, onClose }: Props) {
  const unit = roster.units.find((item) => item.id === unitId)
  const live = state.units.find((item) => item.unitId === unitId)
  const weapons = unit?.weapons.filter((weapon) => weapon.type === weaponType) ?? []
  const [weaponId, setWeaponId] = useState<string | null>(null)
  const weapon = weapons.find((item) => item.id === weaponId) ?? null

  if (!unit || !live) return null

  return (
    <div className="fixed inset-0 z-40 overflow-y-auto bg-[var(--bg)]">
      <div className="mx-auto min-h-dvh w-full max-w-md px-3 pb-8 pt-4">
        {!weapon ? (
          <WeaponSelect
            unitName={unit.name}
            weapons={weapons}
            used={live.weaponsUsedThisPhase}
            weaponType={weaponType}
            onPick={setWeaponId}
            onDone={() => {
              dispatch({ type: 'finishUnit', unitId })
              onClose()
            }}
            onBack={onClose}
          />
        ) : (
          <AttackWizard
            key={weapon.id}
            weapon={weapon}
            squadSize={unit.defense.models}
            ranged={weaponType === 'ranged'}
            onFinished={() => {
              dispatch({ type: 'markWeaponUsed', unitId, weaponId: weapon.id })
              setWeaponId(null)
            }}
            onBack={() => setWeaponId(null)}
          />
        )}
      </div>
    </div>
  )
}

function WeaponSelect({
  unitName,
  weapons,
  used,
  weaponType,
  onPick,
  onDone,
  onBack,
}: {
  unitName: string
  weapons: WeaponProfile[]
  used: string[]
  weaponType: WeaponType
  onPick: (id: string) => void
  onDone: () => void
  onBack: () => void
}) {
  return (
    <div>
      <button type="button" onClick={onBack} className="text-sm text-[var(--muted)]">
        Back to phase
      </button>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[var(--amber)]">Combat</p>
      <h1 className="mt-1 text-2xl font-semibold">{unitName}</h1>
      <p className="mt-2 text-sm text-[var(--muted)]">
        Choose a {weaponType === 'ranged' ? 'ranged' : 'melee'} weapon. Fired weapons stay marked for this activation.
      </p>
      <div className="mt-4 space-y-2">
        {weapons.length === 0 && (
          <p className="rounded-xl bg-[var(--panel)] px-3 py-3 text-sm text-[var(--muted)]">
            This unit has no {weaponType} weapons.
          </p>
        )}
        {weapons.map((weapon) => {
          const fired = used.includes(weapon.id)
          return (
            <button
              key={weapon.id}
              type="button"
              onClick={() => onPick(weapon.id)}
              className={`w-full rounded-2xl border px-4 py-3 text-left ${
                fired ? 'border-[var(--line)] bg-[var(--panel)] opacity-70' : 'border-[var(--amber)] bg-[rgba(224,177,90,0.08)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold">{weapon.name}</span>
                <span className="text-xs text-[var(--amber)]">{fired ? 'Used' : 'Ready'}</span>
              </div>
              <p className="mt-1 text-xs text-[var(--muted)]">
                A {weapon.attacks} · {weapon.skill ? `${weapon.skill}+` : 'Auto'} · S {weapon.strength} · AP {weapon.ap} · D{' '}
                {weapon.damage}
              </p>
              {weapon.keywords.length > 0 && (
                <p className="mt-1 text-xs text-[var(--muted)]">{weapon.keywords.join(' · ')}</p>
              )}
            </button>
          )
        })}
      </div>
      <button
        type="button"
        onClick={onDone}
        className="mt-5 min-h-14 w-full rounded-2xl bg-[var(--amber)] font-semibold text-black"
      >
        Done with Unit
      </button>
    </div>
  )
}

function AttackWizard({
  weapon,
  squadSize,
  ranged,
  onFinished,
  onBack,
}: {
  weapon: WeaponProfile
  squadSize: number
  ranged: boolean
  onFinished: () => void
  onBack: () => void
}) {
  const torrent = hasKeyword(weapon, 'torrent')
  const variableAttacks = parseFixed(weapon.attacks) === null
  const [step, setStep] = useState(1)
  const [models, setModels] = useState(squadSize)
  const [rolledAttacks, setRolledAttacks] = useState(parseFixed(weapon.attacks) ?? 1)
  const [rapidFire, setRapidFire] = useState(false)
  const [blast, setBlast] = useState(false)
  const [targetModels, setTargetModels] = useState(5)
  const [cover, setCover] = useState(false)
  const [stealth, setStealth] = useState(false)
  const [plusOne, setPlusOne] = useState(false)
  const [hits, setHits] = useState(0)
  const [toughness, setToughness] = useState(4)
  const [wounds, setWounds] = useState(0)
  const [failedSaves, setFailedSaves] = useState(0)
  const [damageRolls, setDamageRolls] = useState<number[]>([])

  const dice = diceToRoll({
    weapon,
    modelsAttacking: models,
    rolledAttacks,
    rapidFire,
    blast,
    targetModels,
  })
  const skill = weapon.skill ? modifiedSkill(weapon.skill, { cover, stealth, plusOne }) : null
  const woundOn = woundTarget(weapon.strength, toughness)
  const flatDamage = parseFixed(weapon.damage)
  const totalDamage = useMemo(() => {
    if (flatDamage !== null) return failedSaves * flatDamage
    return damageRolls.slice(0, failedSaves).reduce((sum, value) => sum + value, 0)
  }, [damageRolls, failedSaves, flatDamage])

  const goHits = () => {
    if (torrent) setHits(dice)
    setStep(2)
  }

  return (
    <div>
      <button type="button" onClick={onBack} className="text-sm text-[var(--muted)]">
        Back to weapons
      </button>
      <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-[var(--amber)]">
        Step {step} of 5
      </p>
      <h1 className="mt-1 text-2xl font-semibold">{weapon.name}</h1>
      <p className="mt-1 text-sm text-[var(--muted)]">
        A {weapon.attacks} · {ranged ? 'BS' : 'WS'} {weapon.skill ? `${weapon.skill}+` : 'Torrent'} · S {weapon.strength} · AP{' '}
        {weapon.ap} · D {weapon.damage}
      </p>

      {step === 1 && (
        <div className="mt-4 space-y-3">
          <Stepper label="Models attacking" value={models} min={1} max={Math.max(squadSize, 20)} onChange={setModels} />
          {variableAttacks && (
            <Stepper
              label={`Attacks rolled (${weapon.attacks}) — enter the total attacks per model`}
              value={rolledAttacks}
              min={0}
              max={24}
              onChange={setRolledAttacks}
            />
          )}
          {hasKeyword(weapon, 'rapid fire') && (
            <Toggle label="Rapid Fire — target within half range" on={rapidFire} onToggle={() => setRapidFire((value) => !value)} />
          )}
          {hasKeyword(weapon, 'blast') && (
            <>
              <Toggle label="Blast — add attacks for target size" on={blast} onToggle={() => setBlast((value) => !value)} />
              {blast && (
                <Stepper label="Models in the target unit" value={targetModels} min={1} max={20} onChange={setTargetModels} />
              )}
            </>
          )}
          {torrent && <p className="text-sm text-[var(--amber)]">Torrent: these attacks hit automatically.</p>}
          <div className="rounded-2xl bg-[rgba(224,177,90,0.14)] px-4 py-4 text-center">
            <div className="text-xs uppercase tracking-wide text-[var(--amber)]">Dice to roll</div>
            <div className="mt-1 text-4xl font-semibold">{dice}</div>
          </div>
          <button type="button" onClick={goHits} className="min-h-14 w-full rounded-2xl bg-[var(--amber)] font-semibold text-black">
            Next: Hit Roll
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="mt-4 space-y-3">
          {torrent || !skill ? (
            <p className="rounded-2xl bg-[var(--panel)] px-4 py-4 text-sm">
              Torrent weapons hit automatically. All {dice} attacks hit.
            </p>
          ) : (
            <>
              <div className="rounded-2xl bg-[rgba(224,177,90,0.14)] px-4 py-4 text-center">
                <div className="text-xs uppercase tracking-wide text-[var(--amber)]">{ranged ? 'Target BS' : 'Target WS'}</div>
                <div className="mt-1 text-4xl font-semibold">{skill}+</div>
              </div>
              {ranged && (
                <div className="grid grid-cols-1 gap-2">
                  <Toggle label="Cover: −1 BS" on={cover} onToggle={() => setCover((value) => !value)} />
                  <Toggle label="Stealth: −1 to hit" on={stealth} onToggle={() => setStealth((value) => !value)} />
                  <Toggle label="+1 to hit" on={plusOne} onToggle={() => setPlusOne((value) => !value)} />
                </div>
              )}
              <Stepper label={`Hits — dice that rolled ${skill}+`} value={hits} min={0} max={dice} onChange={setHits} />
            </>
          )}
          <Nav onBack={() => setStep(1)} onNext={() => setStep(3)} nextLabel="Next: Wound Roll" />
        </div>
      )}

      {step === 3 && (
        <div className="mt-4 space-y-3">
          <p className="text-sm">Roll {hits} dice — one for each hit.</p>
          <Stepper label="Opponent Toughness (T)" value={toughness} min={2} max={14} onChange={setToughness} />
          <div className="flex flex-wrap gap-2">
            {[3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((value) => (
              <button
                key={value}
                type="button"
                onClick={() => setToughness(value)}
                className={`h-11 min-w-11 rounded-xl px-3 text-sm font-semibold ${
                  toughness === value ? 'bg-[var(--amber)] text-black' : 'bg-[var(--panel-2)]'
                }`}
              >
                T{value}
              </button>
            ))}
          </div>
          <div className="rounded-2xl bg-[rgba(224,177,90,0.14)] px-4 py-4 text-center">
            <div className="text-xs uppercase tracking-wide text-[var(--amber)]">
              S {weapon.strength} vs T {toughness}
            </div>
            <div className="mt-1 text-4xl font-semibold">{woundOn}+</div>
          </div>
          <Stepper label={`Wounds — dice that rolled ${woundOn}+`} value={wounds} min={0} max={hits} onChange={setWounds} />
          <Nav onBack={() => setStep(2)} onNext={() => setStep(4)} nextLabel="Next: Saves" />
        </div>
      )}

      {step === 4 && (
        <div className="mt-4 space-y-3">
          <div className="rounded-2xl bg-[rgba(224,177,90,0.14)] px-4 py-4 text-center">
            <div className="text-xs uppercase tracking-wide text-[var(--amber)]">Armour Penetration</div>
            <div className="mt-1 text-4xl font-semibold">AP {weapon.ap}</div>
            <p className="mt-2 text-sm text-[var(--muted)]">Opponent rolls {wounds} saves and applies AP {weapon.ap}.</p>
          </div>
          <Stepper label="Failed saves that went through" value={failedSaves} min={0} max={wounds} onChange={setFailedSaves} />
          <Nav onBack={() => setStep(3)} onNext={() => setStep(5)} nextLabel="Next: Damage" />
        </div>
      )}

      {step === 5 && (
        <div className="mt-4 space-y-3">
          {flatDamage !== null ? (
            <div className="rounded-2xl bg-[var(--panel)] px-4 py-4 text-center">
              <div className="text-sm text-[var(--muted)]">
                {failedSaves} failed saves × {flatDamage} damage
              </div>
              <div className="mt-1 text-4xl font-semibold">{totalDamage}</div>
            </div>
          ) : (
            <div className="space-y-2">
              <p className="text-sm">Damage is {weapon.damage}. Enter the damage for each failed save.</p>
              {Array.from({ length: failedSaves }, (_, index) => (
                <Stepper
                  key={index}
                  label={`Damage from save ${index + 1}`}
                  value={damageRolls[index] ?? 1}
                  min={1}
                  max={12}
                  onChange={(value) =>
                    setDamageRolls((current) => {
                      const next = [...current]
                      next[index] = value
                      return next
                    })
                  }
                />
              ))}
              <div className="rounded-2xl bg-[var(--panel)] px-4 py-3 text-center text-2xl font-semibold">{totalDamage} damage</div>
            </div>
          )}
          <div className="rounded-2xl border border-[var(--opp)] bg-[rgba(251,113,133,0.12)] px-4 py-4 text-center text-base font-semibold">
            Damage from each die does not spill over to another model.
          </div>
          <Nav onBack={() => setStep(4)} onNext={onFinished} nextLabel="Finish weapon" />
        </div>
      )}
    </div>
  )
}

function Toggle({ label, on, onToggle }: { label: string; on: boolean; onToggle: () => void }) {
  return (
    <button
      type="button"
      onClick={onToggle}
      className={`w-full rounded-xl px-3 py-3 text-left text-sm font-medium ${on ? 'bg-[var(--amber)] text-black' : 'bg-[var(--panel-2)]'}`}
    >
      {label}
    </button>
  )
}

function Nav({ onBack, onNext, nextLabel }: { onBack: () => void; onNext: () => void; nextLabel: string }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      <button type="button" onClick={onBack} className="min-h-12 rounded-xl bg-[var(--panel-2)] font-semibold">
        Back
      </button>
      <button type="button" onClick={onNext} className="min-h-12 rounded-xl bg-[var(--amber)] font-semibold text-black">
        {nextLabel}
      </button>
    </div>
  )
}

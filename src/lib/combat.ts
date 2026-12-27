import type { WeaponProfile } from '../types/game'

export function parseFixed(value: string): number | null {
  return /^\d+$/.test(value) ? Number(value) : null
}

export function rapidFireValue(weapon: WeaponProfile): number {
  const keyword = weapon.keywords.find((item) => item.toLowerCase().startsWith('rapid fire'))
  if (!keyword) return 0
  const amount = Number(keyword.replace(/[^0-9]/g, ''))
  return Number.isFinite(amount) ? amount : 0
}

export function blastValue(weapon: WeaponProfile): number {
  const keyword = weapon.keywords.find((item) => item.toLowerCase().startsWith('blast'))
  if (!keyword) return 0
  const amount = Number(keyword.replace(/[^0-9]/g, ''))
  return Number.isFinite(amount) && amount > 0 ? amount : 1
}

export function hasKeyword(weapon: WeaponProfile, name: string): boolean {
  return weapon.keywords.some((item) => item.toLowerCase().includes(name.toLowerCase()))
}

export function woundTarget(strength: number, toughness: number): number {
  if (strength >= toughness * 2) return 2
  if (strength > toughness) return 3
  if (strength === toughness) return 4
  if (strength * 2 <= toughness) return 6
  return 5
}

export function modifiedSkill(base: number, modifiers: { cover: boolean; stealth: boolean; plusOne: boolean }): number {
  let skill = base
  if (modifiers.cover) skill += 1
  if (modifiers.stealth) skill += 1
  if (modifiers.plusOne) skill -= 1
  return Math.min(6, Math.max(2, skill))
}

export function diceToRoll(options: {
  weapon: WeaponProfile
  modelsAttacking: number
  rolledAttacks: number
  rapidFire: boolean
  blast: boolean
  targetModels: number
}): number {
  const fixed = parseFixed(options.weapon.attacks)
  const baseAttacks = fixed ?? Math.max(0, options.rolledAttacks)
  const rapid = options.rapidFire ? rapidFireValue(options.weapon) : 0
  const blast = options.blast ? blastValue(options.weapon) * Math.floor(options.targetModels / 5) : 0
  return Math.max(0, (baseAttacks + rapid + blast) * Math.max(0, options.modelsAttacking))
}

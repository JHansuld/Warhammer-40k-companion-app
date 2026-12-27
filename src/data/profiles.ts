import type { DefenseProfile, WeaponProfile } from '../types/game'

export interface UnitCombatProfile {
  defense: DefenseProfile
  weapons: WeaponProfile[]
}

const ranged = (
  id: string,
  name: string,
  attacks: string,
  skill: number | null,
  strength: number,
  ap: number,
  damage: string,
  keywords: string[] = [],
): WeaponProfile => ({ id, name, type: 'ranged', attacks, skill, strength, ap, damage, keywords })

const melee = (
  id: string,
  name: string,
  attacks: string,
  skill: number,
  strength: number,
  ap: number,
  damage: string,
  keywords: string[] = [],
): WeaponProfile => ({ id, name, type: 'melee', attacks, skill, strength, ap, damage, keywords })

export const UNIT_PROFILES: Record<string, UnitCombatProfile> = {
  'sm-captain': {
    defense: { toughness: 5, save: 3, invuln: 4, wounds: 5, models: 1 },
    weapons: [
      ranged('mc-bolter', 'Master-crafted Bolter', '2', 2, 5, -1, '2', ['Rapid Fire 1', 'Assault']),
      ranged('heavy-bolt-pistol', 'Heavy Bolt Pistol', '1', 2, 5, -1, '1', ['Close-Quarters']),
      melee('mc-power-weapon', 'Master-crafted Power Weapon', '6', 2, 6, -2, '2'),
    ],
  },
  intercessors: {
    defense: { toughness: 5, save: 3, wounds: 2, models: 5 },
    weapons: [
      ranged('bolt-rifle', 'Bolt Rifle', '2', 3, 5, -1, '1', ['Assault', 'Rapid Fire 1']),
      ranged('bolt-pistol', 'Bolt Pistol', '1', 3, 5, -1, '1', ['Close-Quarters']),
      melee('knives-fists', 'Knives and Fists', '3', 3, 5, 0, '1'),
    ],
  },
  scouts: {
    defense: { toughness: 4, save: 4, wounds: 2, models: 5 },
    weapons: [
      ranged('boltgun', 'Boltgun', '1', 3, 5, -1, '1', ['Rapid Fire 1']),
      ranged('bolt-pistol', 'Bolt Pistol', '1', 3, 5, -1, '1', ['Close-Quarters']),
      melee('combat-knife', 'Combat Knife', '3', 3, 4, -1, '1'),
    ],
  },
  'sm-terminators': {
    defense: { toughness: 6, save: 2, invuln: 4, wounds: 3, models: 5 },
    weapons: [
      ranged('storm-bolter', 'Storm Bolter', '2', 3, 5, -1, '1', ['Rapid Fire 2']),
      melee('power-fist', 'Power Fist', '3', 3, 8, -2, '2'),
    ],
  },
  'sm-impulsor': {
    defense: { toughness: 9, save: 3, wounds: 11, models: 1 },
    weapons: [
      ranged('storm-bolters', 'Storm Bolters', '4', 3, 5, -1, '1', ['Rapid Fire 4']),
      melee('armoured-hull', 'Armoured Hull', '3', 4, 6, 0, '1'),
    ],
  },
  'ork-warboss': {
    defense: { toughness: 6, save: 4, invuln: 5, wounds: 6, models: 1 },
    weapons: [
      ranged('kustom-shoota', 'Kustom Shoota', '4', 5, 4, 0, '1', ['Rapid Fire 2', 'Lethal Hits']),
      melee('kustom-choppa', 'Kustom Choppa', '6', 2, 7, -2, '2', ['Cleave 2']),
    ],
  },
  boyz: {
    defense: { toughness: 5, save: 5, wounds: 2, models: 10 },
    weapons: [
      ranged('shoota', 'Shoota', '2', 5, 4, 0, '1', ['Rapid Fire 1', 'Lethal Hits']),
      ranged('slugga', 'Slugga', '1', 5, 4, 0, '1', ['Close-Quarters', 'Lethal Hits']),
      melee('choppa', 'Choppa', '3', 3, 5, -1, '1'),
    ],
  },
  kommandos: {
    defense: { toughness: 5, save: 5, wounds: 2, models: 10 },
    weapons: [
      ranged('slugga', 'Slugga', '1', 5, 4, 0, '1', ['Close-Quarters', 'Lethal Hits']),
      melee('choppa', 'Choppa', '3', 3, 5, -1, '1'),
    ],
  },
  'ork-deffkoptas': {
    defense: { toughness: 6, save: 4, invuln: 6, wounds: 4, models: 3 },
    weapons: [
      ranged('rokkit-busta', 'Rokkit Launcha', '2', 5, 10, -2, '3', ['Lethal Hits']),
      ranged('slugga', 'Slugga', '1', 5, 4, 0, '1', ['Close-Quarters', 'Lethal Hits']),
      melee('spinnin-blades', 'Spinnin’ Blades', '4', 3, 5, -1, '1', ['Cleave 1']),
      melee('choppa', 'Choppa', '3', 4, 5, -1, '1'),
    ],
  },
  trukk: {
    defense: { toughness: 8, save: 4, invuln: 6, wounds: 10, models: 1 },
    weapons: [
      ranged('dual-big-shoota', 'Dual Big Shoota', '6', 5, 5, 0, '1', ['Rapid Fire 4', 'Lethal Hits']),
      melee('spiked-ram', 'Spiked Ram', '3', 3, 6, 0, '1', ['Cleave 1']),
    ],
  },
}

export function profileForUnit(unitId: string): UnitCombatProfile {
  if (UNIT_PROFILES[unitId]) return UNIT_PROFILES[unitId]
  if (unitId.startsWith('sm-intercessors')) return UNIT_PROFILES.intercessors
  if (unitId.startsWith('sm-scouts')) return UNIT_PROFILES.scouts
  if (unitId.startsWith('ork-boyz')) return UNIT_PROFILES.boyz
  if (unitId.startsWith('ork-kommandos')) return UNIT_PROFILES.kommandos
  if (unitId.startsWith('ork-trukk')) return UNIT_PROFILES.trukk
  throw new Error(`Missing combat profile for ${unitId}`)
}

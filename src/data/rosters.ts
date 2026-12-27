import type { RosterDefinition, RosterId, UnitDefinition } from '../types/game'
import { profileForUnit } from './profiles'

type UnitDraft = Omit<UnitDefinition, 'defense' | 'weapons'>
type RosterDraft = Omit<RosterDefinition, 'units'> & { units: UnitDraft[] }

export const ROSTERS: Record<RosterId, RosterDraft> = {
  'space-marines': {
    id: 'space-marines',
    name: 'Space Marines',
    faction: 'Adeptus Astartes',
    blurb: 'Armageddon strike force — Captain, Intercessors, Scouts, Terminators, and an Impulsor.',
    points: 765,
    defaultDetachments: ['Gladius Task Force'],
    abilities: [
      {
        id: 'leader',
        name: 'Leader',
        summary: 'Can attach to a Bodyguard unit during Muster.',
        rulesText: 'This Leader can join a legal Bodyguard unit and form an Attached unit.',
      },
      {
        id: 'strategic-commander',
        name: 'Strategic Commander',
        summary: 'Warlord gains +1 CP at the start of each Battle Round if not destroyed.',
        rulesText: 'If this model is your Warlord and is not destroyed, gain 1 CP at the start of the Battle Round.',
      },
      {
        id: 'rites-of-battle',
        name: 'Rites of Battle',
        summary: 'Once per Battle Round, reduce a Stratagem’s CP cost by 1.',
        rulesText: 'Once per Battle Round, reduce the CP cost of one Stratagem that targets this unit by 1.',
      },
      {
        id: 'infiltrators',
        name: 'Infiltrators',
        summary: 'Deploy more than 8" from the enemy zone and enemy units.',
        rulesText: 'This unit can deploy anywhere more than 8" from the opponent’s deployment zone and all enemy units.',
      },
      {
        id: 'scouts-6',
        name: 'Scouts 6"',
        summary: 'Pre-battle Scout move of 6", ending more than 8" from enemies.',
        rulesText: 'In Resolve Pre-Battle Rules, this unit can Scout 6" or set up from Reserves into its deployment zone.',
      },
      {
        id: 'guerilla-tactics',
        name: 'Guerilla Tactics',
        summary: 'Can slip away after a Fight Phase if unengaged.',
        rulesText: 'If unengaged at the end of a Fight Phase, this Scout Squad can reposition with Guerilla Tactics.',
      },
      {
        id: 'objective-secured',
        name: 'Objective Secured',
        summary: 'Sticky objectives at the end of your Command Phase.',
        rulesText: 'If this unit controls an objective at the end of your Command Phase, the objective stays yours until the enemy takes it.',
      },
      {
        id: 'target-elimination',
        name: 'Target Elimination',
        summary: 'Better shooting near objectives.',
        rulesText: 'This unit’s shooting improves when it or its target is near an objective.',
      },
      {
        id: 'deep-strike',
        name: 'Deep Strike',
        summary: 'Can arrive from Reserves more than 8" from enemies.',
        rulesText: 'This unit can be set up from Reserves anywhere more than 8" from enemy units.',
      },
      {
        id: 'teleport-homer',
        name: 'Teleport Homer',
        summary: 'Terminators can arrive near a placed Homer.',
        rulesText: 'Place a Teleport Homer, then Deep Strike the Terminators near it, still more than 8" from enemies.',
      },
      {
        id: 'transport',
        name: 'Transport',
        summary: 'Can carry Infantry. Dedicated Transports must start with a passenger.',
        rulesText: 'This Transport can embark units up to its capacity during Declare Battle Formations.',
      },
      {
        id: 'smoke',
        name: 'Smoke',
        summary: 'Legal target for the Smokescreen Stratagem.',
        rulesText: 'This unit has the SMOKE keyword and can be targeted by Smokescreen.',
        defensePhases: ['shooting'],
      },
      {
        id: 'stealth',
        name: 'Stealth',
        summary: 'Ranged attacks against this unit have -1 to hit.',
        rulesText: 'Each time a ranged attack targets this unit, subtract 1 from the hit roll.',
        defensePhases: ['shooting'],
      },
      {
        id: 'firing-deck',
        name: 'Firing Deck',
        summary: 'Embarked passengers can shoot from the Impulsor.',
        rulesText: 'When this Transport shoots, embarked models can fire a limited number of ranged weapons.',
      },
    ],
    units: [
      {
        id: 'sm-captain',
        name: 'Captain',
        points: 95,
        models: 1,
        keywords: ['CHARACTER', 'INFANTRY', 'IMPERIUM', 'ADEPTUS ASTARTES', 'WARLORD'],
        abilityIds: ['leader', 'strategic-commander', 'rites-of-battle'],
        isWarlord: true,
        canLead: true,
      },
      {
        id: 'sm-intercessors-1',
        name: 'Intercessor Squad',
        points: 85,
        models: 5,
        keywords: ['INFANTRY', 'BATTLELINE', 'IMPERIUM', 'ADEPTUS ASTARTES', 'GRENADES'],
        abilityIds: ['objective-secured', 'target-elimination'],
        canBeLed: true,
      },
      {
        id: 'sm-intercessors-2',
        name: 'Intercessor Squad (2)',
        points: 85,
        models: 5,
        keywords: ['INFANTRY', 'BATTLELINE', 'IMPERIUM', 'ADEPTUS ASTARTES', 'GRENADES'],
        abilityIds: ['objective-secured', 'target-elimination'],
        canBeLed: true,
      },
      {
        id: 'sm-intercessors-3',
        name: 'Intercessor Squad (3)',
        points: 85,
        models: 5,
        keywords: ['INFANTRY', 'BATTLELINE', 'IMPERIUM', 'ADEPTUS ASTARTES', 'GRENADES'],
        abilityIds: ['objective-secured', 'target-elimination'],
        canBeLed: true,
      },
      {
        id: 'sm-scouts-1',
        name: 'Scout Squad',
        points: 75,
        models: 5,
        keywords: ['INFANTRY', 'IMPERIUM', 'ADEPTUS ASTARTES', 'PHOBOS', 'SCOUT SQUAD'],
        abilityIds: ['infiltrators', 'scouts-6', 'guerilla-tactics', 'stealth'],
        infiltrators: true,
        scoutsInches: 6,
      },
      {
        id: 'sm-scouts-2',
        name: 'Scout Squad (2)',
        points: 75,
        models: 5,
        keywords: ['INFANTRY', 'IMPERIUM', 'ADEPTUS ASTARTES', 'PHOBOS', 'SCOUT SQUAD'],
        abilityIds: ['infiltrators', 'scouts-6', 'guerilla-tactics', 'stealth'],
        infiltrators: true,
        scoutsInches: 6,
      },
      {
        id: 'sm-terminators',
        name: 'Terminator Squad',
        points: 185,
        models: 5,
        keywords: ['INFANTRY', 'TERMINATOR', 'IMPERIUM', 'ADEPTUS ASTARTES'],
        abilityIds: ['deep-strike', 'teleport-homer'],
        deepStrike: true,
      },
      {
        id: 'sm-impulsor',
        name: 'Impulsor',
        points: 80,
        models: 1,
        keywords: ['VEHICLE', 'TRANSPORT', 'DEDICATED TRANSPORT', 'SMOKE', 'IMPERIUM', 'ADEPTUS ASTARTES'],
        abilityIds: ['transport', 'smoke', 'firing-deck'],
        isTransport: true,
        dedicatedTransport: true,
        transportCapacity: 6,
        smoke: true,
      },
    ],
  },
  orks: {
    id: 'orks',
    name: 'Orks',
    faction: 'Orks',
    blurb: 'Armageddon scrap-mob — Warboss, Boyz, Kommandos, Deffkoptas, and Trukks.',
    points: 795,
    defaultDetachments: ['War Horde'],
    abilities: [
      {
        id: 'leader',
        name: 'Leader',
        summary: 'Can attach to a Boyz mob during Muster.',
        rulesText: 'This Leader can join a legal Bodyguard unit and form an Attached unit.',
      },
      {
        id: 'strategic-commander',
        name: 'Strategic Commander',
        summary: 'Warlord gains +1 CP at the start of each Battle Round if not destroyed.',
        rulesText: 'If this model is your Warlord and is not destroyed, gain 1 CP at the start of the Battle Round.',
      },
      {
        id: 'waaagh',
        name: 'Waaagh!',
        summary: 'Once per battle, rile up the army at the start of your Command Phase.',
        rulesText: 'Once per battle, call a Waaagh! to give Orks units a 5+ invulnerable save, Assault, and Advance-and-Charge.',
      },
      {
        id: 'infiltrators',
        name: 'Infiltrators',
        summary: 'Deploy more than 8" from the enemy zone and enemy units.',
        rulesText: 'This unit can deploy anywhere more than 8" from the opponent’s deployment zone and all enemy units.',
      },
      {
        id: 'distraction-grot',
        name: 'Distraction Grot',
        summary: 'Mark an enemy within 12" so they are easier to spot.',
        rulesText: 'In your Movement Phase, increase one nearby enemy’s detection range by 3" until the end of the turn.',
        defensePhases: ['movement', 'shooting'],
      },
      {
        id: 'stealth',
        name: 'Stealth',
        summary: 'Ranged attacks against this unit have -1 to hit.',
        rulesText: 'Each time a ranged attack targets this unit, subtract 1 from the hit roll.',
        defensePhases: ['shooting'],
      },
      {
        id: 'get-da-good-bitz',
        name: 'Get Da Good Bitz',
        summary: 'Once per battle, Boyz shoot with +1 to hit.',
        rulesText: 'Once per battle, when this unit shoots, its ranged attacks gain +1 to hit.',
      },
      {
        id: 'deep-strike',
        name: 'Deep Strike',
        summary: 'Can arrive from Reserves more than 8" from enemies.',
        rulesText: 'This unit can be set up from Reserves anywhere more than 8" from enemy units.',
      },
      {
        id: 'deff-from-above',
        name: 'Deff From Above',
        summary: '+1 to hit if this unit arrived from Reserves this turn.',
        rulesText: 'If this unit made an Ingress move this turn, its ranged attacks have +1 to hit.',
      },
      {
        id: 'transport',
        name: 'Transport',
        summary: 'Can carry Ork Infantry.',
        rulesText: 'This Transport can embark units up to its capacity during Declare Battle Formations.',
      },
      {
        id: 'grot-riggers',
        name: 'Grot Riggers',
        summary: 'Patch a few wounds on the Trukk before it moves.',
        rulesText: 'In your Command Phase or at the start of Movement, Grot Riggers can restore lost wounds.',
      },
    ],
    units: [
      {
        id: 'ork-warboss',
        name: 'Warboss',
        points: 100,
        models: 1,
        keywords: ['CHARACTER', 'INFANTRY', 'ORKS', 'WARBOSS', 'WARLORD'],
        abilityIds: ['leader', 'strategic-commander', 'waaagh'],
        isWarlord: true,
        canLead: true,
      },
      {
        id: 'ork-boyz-1',
        name: 'Boyz',
        points: 80,
        models: 10,
        keywords: ['INFANTRY', 'BATTLELINE', 'ORKS', 'BOYZ'],
        abilityIds: ['get-da-good-bitz'],
        canBeLed: true,
      },
      {
        id: 'ork-boyz-2',
        name: 'Boyz (2)',
        points: 80,
        models: 10,
        keywords: ['INFANTRY', 'BATTLELINE', 'ORKS', 'BOYZ'],
        abilityIds: ['get-da-good-bitz'],
        canBeLed: true,
      },
      {
        id: 'ork-boyz-3',
        name: 'Boyz (3)',
        points: 80,
        models: 10,
        keywords: ['INFANTRY', 'BATTLELINE', 'ORKS', 'BOYZ'],
        abilityIds: ['get-da-good-bitz'],
        canBeLed: true,
      },
      {
        id: 'ork-kommandos-1',
        name: 'Kommandos',
        points: 115,
        models: 10,
        keywords: ['INFANTRY', 'ORKS', 'KOMMANDOS'],
        abilityIds: ['infiltrators', 'distraction-grot', 'stealth'],
        infiltrators: true,
      },
      {
        id: 'ork-kommandos-2',
        name: 'Kommandos (2)',
        points: 115,
        models: 10,
        keywords: ['INFANTRY', 'ORKS', 'KOMMANDOS'],
        abilityIds: ['infiltrators', 'distraction-grot', 'stealth'],
        infiltrators: true,
      },
      {
        id: 'ork-deffkoptas',
        name: 'Deffkoptas',
        points: 85,
        models: 3,
        keywords: ['MOUNTED', 'FLY', 'ORKS', 'DEFFKOPTAS'],
        abilityIds: ['deep-strike', 'deff-from-above'],
        deepStrike: true,
      },
      {
        id: 'ork-trukk-1',
        name: 'Trukk',
        points: 70,
        models: 1,
        keywords: ['VEHICLE', 'TRANSPORT', 'DEDICATED TRANSPORT', 'ORKS'],
        abilityIds: ['transport', 'grot-riggers'],
        isTransport: true,
        dedicatedTransport: true,
        transportCapacity: 12,
      },
      {
        id: 'ork-trukk-2',
        name: 'Trukk (2)',
        points: 70,
        models: 1,
        keywords: ['VEHICLE', 'TRANSPORT', 'DEDICATED TRANSPORT', 'ORKS'],
        abilityIds: ['transport', 'grot-riggers'],
        isTransport: true,
        dedicatedTransport: true,
        transportCapacity: 12,
      },
    ],
  },
}

function attachProfiles(unit: UnitDraft): UnitDefinition {
  const profile = profileForUnit(unit.id)
  return { ...unit, defense: profile.defense, weapons: profile.weapons }
}

function withDefensePhases(roster: RosterDraft): RosterDefinition {
  return {
    ...roster,
    abilities: roster.abilities.map((ability) => {
      if (ability.defensePhases) return ability
      if (ability.id === 'smoke') return { ...ability, defensePhases: ['shooting'] }
      if (ability.id === 'objective-secured') return { ...ability, defensePhases: ['command'] }
      if (ability.id === 'guerilla-tactics') return { ...ability, defensePhases: ['fight'] }
      if (ability.id === 'grot-riggers') return { ...ability, defensePhases: ['command', 'movement'] }
      if (ability.id === 'deep-strike' || ability.id === 'infiltrators') {
        return { ...ability, defensePhases: ['movement'] }
      }
      return ability
    }),
    units: roster.units.map(attachProfiles),
  }
}

export function getRoster(id: RosterId): RosterDefinition {
  return withDefensePhases(ROSTERS[id])
}

export function rosterPoints(roster: { units: Array<{ points: number }> }): number {
  return roster.units.reduce((sum, unit) => sum + unit.points, 0)
}

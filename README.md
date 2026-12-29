# Turn & Trigger Companion

Mobile-first tabletop companion for Warhammer 40,000 11th Edition. It walks pre-game setup and Battle Rounds 1–5, then surfaces phase-specific abilities, Stratagems, and reminders.

Live app: https://turn-companion.apps.grok.bot

GitHub Pages: https://jhansuld.github.io/Warhammer-40k-companion-app/

## Features

- Pre-game and deployment, then Battle Rounds 1–5 with 11th Edition phase sub-steps
- Space Marines and Orks starter rosters
- Sticky HUD for turn, CP, VP, and phase progress
- Step, turn, and unit-state-aware triggers and Core Stratagems
- Custom reminders, saved with the rest of the game in `localStorage`
- Battle Round 1 reinforcements skip, Shooting and Fight attack wizard, and enemy-turn defense cards
- Lethal Hits and Lethal Wounds in the attack wizard

Unofficial table aid. Summaries are beginner reminders, not a substitute for the official rules.

## Run locally

```bash
npm install
npm run dev
npm run typecheck
npm run build
```

See [CHANGELOG.md](CHANGELOG.md) for version history.

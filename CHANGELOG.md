# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [v0.4.1] - 2026-12-29

### Added

- GitHub Pages hosting for browser testing at https://jhansuld.github.io/Warhammer-40k-companion-app/.
- GitHub Actions workflow that builds the Vite app on every push to `main` and deploys `dist` to GitHub Pages.

### Changed

- Production builds can use the Pages subpath `/Warhammer-40k-companion-app/` via `VITE_BASE`, while the root Grok Build deploy stays on `/`.

## [v0.4.0] - 2026-12-28

### Added

- Lethal Hits in the 5-step Weapon Attack Wizard for both Shooting and Fight: critical hits skip the Wound roll and are added straight to Saves.
- Lethal Wounds in the same wizard: critical wounds skip the Save roll and are added straight to Damage.
- Shared caps so Hits + Lethal Hits cannot exceed the attack dice, and Wounds + Lethal Wounds cannot exceed the normal hits rolled to wound.
- Save-step breakdown when Lethal Hits are present, such as `4 saves to roll (2 wounds + 2 Lethal Hits)`.
- Damage-step breakdown when Lethal Wounds are present, such as `1 failed save + 1 Lethal Wound = 2 damaging hits`, including flat and variable damage.

## [v0.3.0] - 2026-12-28

### Added

- Movement unit-specific abilities shown directly under each affected unit card, with a compact name and summary that can expand.
- Collapsible top dropdown on every step for army-wide and board-wide Stratagems and abilities, with a count badge and CP spend / unit targeting inside the menu.

### Changed

- Unit-specific Movement abilities and army/board-wide items no longer appear in the bottom triggers list, so they are not duplicated.

## [v0.2.0] - 2026-12-27

### Added

- Battle Round 1 reinforcements restriction, with Skip to End of Movement unless a unit has a Turn 1 exception.
- 5-step Shooting (BS) and Fight (WS) attack wizard: models attacking, hit modifiers, Strength vs Toughness, AP and saves, and damage with a no-spillover reminder.
- Skip Shooting Phase and Skip Fight Phase.
- Weapon profiles and defensive stats for every starter Space Marines and Orks unit.
- Enemy-turn defensive unit cards in place of Mark as acted.

## [v0.1.0] - 2026-12-26

### Added

- Pre-game and deployment flow, then Battle Rounds 1–5 with the 11th Edition phase sub-steps.
- Space Marines and Orks starter rosters.
- Sticky HUD for turn, CP, VP, and phase progress.
- Triggers and Core Stratagems filtered by step, turn owner, and unit state.
- Custom reminders.
- localStorage save and resume.

## v1.0 - Better Tombs

### New

- Dying with items or experience creates a tomb that keeps everything you were carrying.
- Two tombstone models, picked at random.
- Intruder protection: only the owner can open the tomb for a configurable time (up to 15 min).
- Curse for anyone who tries to open a protected tomb: mobs spawn and they get a negative effect. Configurable level (off, easy, normal, hard, extreme), entity (zombie, husk, skeleton, vex) and effect (slowness, weakness, blindness, darkness, poison, nausea).
- Tomb limit per player (1 to 8, or unlimited). Going over it removes the oldest tomb.
- Soul Fragment: on death you may get a recovery compass with your tomb's coordinates that teleports you to it. The chance depends on your level and consumes levels.
- Optional teleport confirmation and optional effects.
- Optional announcement of death coordinates to all players.
- Operators can optionally bypass protection.
- Settings menu with `/tombs:settings`: system settings (operators), personal settings and changelog.
- Dying in the End void generates an end stone platform under the tomb.
- Languages: es_ES, es_MX, en_US and en_GB.

## v1.1 - Epic Tombstones

### New

- Locator Bar support: your tomb shows up as a waypoint with a skull icon.
- Action bar HUD showing the distance to your tomb and the remaining protection time (it also tells you if it is in another dimension or no longer protected).
- New settings menu, rebuilt as a single form with sections (system, personal and news). It now opens with `/ets:settings`.
- New settings: toggle protection, toggle the curse, show the HUD and show the tomb on the locator bar.
- Soul Remnant is now its own item (`et:soul_remnant`) with its own texture, instead of the recovery compass. If the tomb no longer exists, it is consumed and you get a message.
- Message when the intruder curse is triggered.

### Changed

- The project goes from BetterTombs to **Epic Tombstones**, with a new logo.
- Tombs now only pick up the items of the player who died, not those of other players nearby.
- Better effects and sounds when you die and when you recover a tomb (soul circle).
- When you recover a tomb, the items go to you.
- New defaults: unlimited tombs and 10 minutes of protection.
- Setting ranges: max tombs from 2 to 10 and protection duration from 5 to 20 minutes.
- The curse is now turned off with its toggle instead of the "None" level.
- General code cleanup; it should also fix the tomb creation bug.

### Removed

- The personal settings for teleport confirmation and showing effects.

### Important

- Tombs from v1.0.0 are not compatible: the way they are stored changed.

## v1.1.1 - Bug Fixes

### Changed

- The Soul Remnant (`et:soul_remnant`) is now the **Soul Pearl** (`et:soul_pearl`), with a new texture.
- Pearl chance and cost reworked. The chance rises with your level until it hits 100% at a reference level, and the cost is a percentage of your level:
   - Low: 100% chance at level 60, costs 25% of your level (level 60 = -15).
   - Medium: 100% at level 50, costs 50% (level 50 = -25).
   - High: 100% at level 40, costs 90% (level 40 = -36).
- The `/ets:settings` menu now opens straight on the news section.

### Fixed

- The owner-name lore is now cleaned up correctly when you recover a tomb: it is removed from the items that come out of the structure, not from your inventory afterwards.
- The item no longer shows up unnamed: it is now called **Soul Pearl**.
- Mobs and other entities next to the tomb are removed without touching items or players.
- 1 extra experience point is saved in the tomb.

### Important

- Soul Remnants from v1.1.0 stop existing because the item id changed.

## v1.1.2 - Bug Fixes

### Fixed

- Fixed a bug where, after taking damage without dying, the lore with your name stayed stuck on your items permanently and broke their stacking. It is now cleaned up 1 second after the hit.
- Item marking on damage no longer depends on remaining health or the totem, so it also doesn't fail when dying with a totem or when a hit takes your health down at once.

### Changed

- The license goes from MIT to **Creative Commons Attribution 4.0 (CC BY 4.0)**.

## v1.1.3 - Tomb Management

### New

- New section in `/ets:settings`, operators only: **Tombs**. It lists every saved tomb in the world (owner, dimension and coordinates).
- Picking a tomb shows its data (owner, location, saved XP, whether it has items and remaining protection time) and lets the operator **teleport** to it or **open** it.
- Console log when a tomb is created, when it is recovered and when an operator opens another player's tomb.

### Changed

- The "Settings saved" message was removed when closing the menu.
- Cleanup of the tomb recovery code.

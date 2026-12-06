# Changelog

## v2.0 - Reworked

### New

- **Floating text** above every tomb: owner, time since death, cause of death and remaining protection.
- **Soul Ledger**: you get one when you respawn if you have a tomb. Right-click it to open the tomb tracker.
- **Tracker** in `/ets`: follow your most recent, nearest or a specific tomb, see its location and saved experience (levels and points), and use a one-time teleport if you earned it.
- **Claiming**: right-click a tomb to open it and get your experience back; it disappears a few minutes later. Sneak and right-click to take everything at once.
- **Floating marker**: points the way to your tracked tomb, only you can see it, and hides when you get close.
- **Soul Rod and Soul Scythe**: open someone else's protected tomb.
- **Reworked curse**: four levels with armed mobs and four types (Reanimated, Mummified, Water Condemned, Swamp Curse).
- More settings: tomb limit behavior, experience kept on death, teleport mode, announcements and tomb indicator (floating marker or locator bar).
- **All tombs** section for operators, with a teleport button.

### Changed

- The menu opens with `/ets` (for example `/ets tracker`).
- Times now include seconds, like `2m 50s`.
- Tombs only update while their area is loaded, so many tombs no longer cause lag.
- License changed from CC BY 4.0 to MIT.

### Removed

- The **Soul Pearl**, replaced by the Soul Ledger and the tracker teleport.

### Fixed

- No tomb is created when `keepInventory` is already on.

### Important

- Tombs from v1.x are not compatible. Recover them before updating.

## v1.1.3 - Tomb Management

### New

- New **Tombs** section in `/ets:settings`, for operators only. It lists every saved tomb in the world with its owner, dimension and coordinates.
- Picking a tomb shows its owner, location, saved experience, whether it has items and its remaining protection, and lets the operator **teleport** to it or **open** it.
- Console log when a tomb is created, when it is recovered and when an operator opens another player's tomb.

### Changed

- Closing the menu no longer shows a "Settings saved" message.
- Cleaner tomb recovery code.

## v1.1.2 - Bug Fixes

### Changed

- The license changes from MIT to **Creative Commons Attribution 4.0 (CC BY 4.0)**.

### Fixed

- Taking damage without dying no longer leaves your name stuck in your items' lore, which broke their stacking. It is now cleaned up 1 second after the hit.
- Marking items on damage no longer depends on your remaining health or a totem, so it works when you die with a totem or lose all your health in one hit.

## v1.1.1 - Bug Fixes

### Changed

- The Soul Remnant (`et:soul_remnant`) becomes the **Soul Pearl** (`et:soul_pearl`), with a new texture.
- Reworked Pearl chance and cost. The chance rises with your level until it reaches 100% at a reference level, and the cost is a percentage of your level:
   - Low: 100% at level 60, costs 25% of your level (level 60 loses 15).
   - Medium: 100% at level 50, costs 50% (level 50 loses 25).
   - High: 100% at level 40, costs 90% (level 40 loses 36).
- `/ets:settings` now opens on the news section.

### Fixed

- The owner-name lore is removed from the items as they come out of the tomb, instead of from your inventory afterwards.
- The Pearl no longer shows up unnamed: it is called **Soul Pearl**.
- Only mobs and other entities next to the tomb are removed; items and players are left alone.
- The tomb saves 1 extra experience point.

### Important

- Soul Remnants from v1.1.0 stop existing because the item id changed.

## v1.1 - Epic Tombstones

### New

- **Locator Bar** support: your tomb shows up as a waypoint with a skull icon.
- Action bar HUD with the distance to your tomb and its remaining protection. It also tells you when the tomb is in another dimension or no longer protected.
- New settings menu: a single form with system, personal and news sections, opened with `/ets:settings`.
- New settings: toggle protection, toggle the curse, show the HUD and show the tomb on the Locator Bar.
- The Soul Remnant is now its own item (`et:soul_remnant`) with its own texture, instead of a recovery compass. If its tomb no longer exists, it is consumed and you get a message.
- A message tells you when the intruder curse is triggered.

### Changed

- **BetterTombs** is now **Epic Tombstones**, with a new logo.
- Tombs only pick up the items of the player who died, not those of other players nearby.
- Better effects and sounds when you die and when you recover a tomb (soul circle).
- Recovered items go straight to you.
- New defaults: unlimited tombs and 10 minutes of protection.
- New ranges: 2 to 10 max tombs and 5 to 20 minutes of protection.
- The curse is turned off with its toggle instead of the "None" level.

### Removed

- The personal settings for teleport confirmation and effects.

### Fixed

- General code cleanup, which should also fix the tomb creation bug.

### Important

- Tombs from v1.0 are not compatible because the way they are stored changed.

## v1.0 - Better Tombs

### New

- Dying with items or experience creates a tomb that keeps everything you were carrying.
- Two tombstone models, picked at random.
- Intruder protection: only the owner can open the tomb for a configurable time (up to 15 minutes).
- Intruder curse: anyone who tries to open a protected tomb gets a negative effect and mobs spawn around them. You can set the level (off, easy, normal, hard, extreme), the mob (zombie, husk, skeleton, vex) and the effect (slowness, weakness, blindness, darkness, poison, nausea).
- Tomb limit per player (1 to 8, or unlimited). Going over it removes the oldest tomb.
- Soul Fragment: when you die you may get a recovery compass with your tomb's coordinates that teleports you to it. The chance depends on your level, and using it costs levels.
- Optional teleport confirmation and effects.
- Optional announcement of your death coordinates to all players.
- Operators can optionally bypass protection.
- Settings menu with `/tombs:settings`: system settings (operators), personal settings and changelog.
- Dying in the End void creates an end stone platform under the tomb.
- Languages: es_ES, es_MX, en_US and en_GB.

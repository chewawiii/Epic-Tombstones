# Epic Tombstones

**Epic Tombstones** is a Minecraft Bedrock add-on that creates a tomb when a player dies. The tomb keeps your items and experience until you come back for them, and it can be protected so other players can't loot it.

Current version: **v2.0 - Reworked**

## Features

- A tomb appears where you die, holding your items and experience. Dying with only experience leaves an experience-only tomb.
- Floating text on every tomb with the owner, cause of death and remaining protection time.
- Protection: for a configurable time, only the owner can open their tomb.
- Curses for intruders, with 4 difficulties and 4 types (Reanimated, Mummified, Water Condemned, Swamp Curse).
- **Soul Ledger**, you get it when you respawn and it opens the tomb tracker.
- Tomb tracker with a floating marker that only you can see, or a locator bar waypoint.
- One-use teleport to your tomb, earned on death with Low, Medium or High chance.
- **Soul Rod** and **Soul Scythe**, open protected tombs without triggering the curse.
- Tomb limit per player, with options to destroy the oldest tomb, drop its contents or skip the new one.
- Intruder alerts when someone tries to open your tomb.
- **All Tombs** section for operators, with a teleport button.
- Platforms under the tomb when you die over water, lava or the End void.
- Languages: English (en_US, en_GB) and Spanish (es_MX, es_ES).

## How it works

1. When you die, a tombstone appears with your items and experience.
2. Right-click it to open it and get your experience back. The tomb disappears a few minutes later.
3. Sneak and right-click to take everything at once. Armor goes straight to your empty armor slots.
4. While the tomb is protected, other players can't open it. Trying to do so can trigger the curse.

Tombs only update while their chunk is loaded, so having many tombs in the world doesn't cause lag.

## Command

```mcfunction
/ets
```

Opens the Epic Tombstones menu. You can jump straight to a section:

```mcfunction
/ets news
/ets preferences
/ets tracker
/ets settings
/ets graves
```

`settings` and `graves` are for operators only. The full command name is `/epic_tombstones:ets`.

## Settings

**Personal (every player)**

- Intruder alerts
- Teleport chance tier (Low, Medium, High)
- Tomb indicator (off, floating marker, locator bar)
- Which tomb to track (most recent, nearest or a specific one)

**World (operators)**

- Announcements (nobody, owner only, everyone)
- Tombs per player and what happens at the limit
- Experience kept on death (0 to 100%)
- Time a tomb stays after it's opened (1 to 10 minutes)
- Teleport mode (off, by chance, always)
- Protection on or off, and its duration (10 to 60 minutes)
- Curse on or off, difficulty, type and effect
- Whether operators bypass protection and curses

## Items

| Item        | Recipe                                              | Use                                            |
| ----------- | --------------------------------------------------- | ---------------------------------------------- |
| Soul Ledger | Given on respawn                                    | Opens the tomb tracker                         |
| Soul Rod    | Stick + Echo Shard (shapeless)                      | Opens a protected tomb, consumed on use        |
| Soul Scythe | 3 Amethyst Shards on top, 2 Soul Rods as the handle | Opens protected tombs, loses durability on use |

## Installation

1. Download the `.mcaddon` file and open it, or import both packs (Behavior Pack and Resource Pack) manually.
2. Enable both packs in your world.
3. Requires Minecraft Bedrock **1.26.60** or newer.

## Compatibility

- Tombs from v1.x are **not compatible** with v2.0. Recover your tombs before updating.
- The Soul Pearl was removed in v2.0.
- If the world already has `keepInventory` on, no tombs are created.

See [CHANGELOG.md](CHANGELOG.md) for the full version history.

## Credits

Made by **SquaredCreations x DungeonsEstudio**.

## License

This project is licensed under the [MIT License](LICENSE).

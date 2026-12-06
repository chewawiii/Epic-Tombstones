/**
 * Todas las suscripciones a eventos: arranque (componentes y comando /ets), carga del mundo,
 * golpe mortal (keepInventory de 1 tick), muerte, reaparición, clic en tumba y romper tumba.
 */
import { CommandPermissionLevel, CustomCommandParamType, Player, system, world } from "@minecraft/server";
import { TOMB_TYPES } from "./data/config.js";
import { Config } from "./data/store.js";
import { Tombs } from "./data/tombs.js";
import { FORM_SECTIONS, SECTION_NAMES, showMainForm } from "./form/form.js";
import { SoulBook } from "./items/soul_book.js";
import { Curse, TombAccess } from "./tomb/access.js";
import { TombActions, TombEffects } from "./tomb/actions.js";
import { createTombOnDeath } from "./tomb/creation.js";
import { TombTexts } from "./tomb/texts.js";
import { TombTick } from "./tomb/tick.js";

system.beforeEvents.startup.subscribe(({ blockComponentRegistry, itemComponentRegistry, customCommandRegistry }) => {
	blockComponentRegistry.registerCustomComponent("epic_tombstones:tick", TombTick);
	itemComponentRegistry.registerCustomComponent("epic_tombstones:soul_book", SoulBook.component);

	customCommandRegistry.registerEnum("epic_tombstones:section", SECTION_NAMES);
	customCommandRegistry.registerCommand(
		{
			name: "epic_tombstones:ets",
			description: "command.ets.description",
			permissionLevel: CommandPermissionLevel.Any,
			cheatsRequired: false,
			optionalParameters: [{ type: CustomCommandParamType.Enum, name: "epic_tombstones:section" }],
		},
		(origin, section) => {
			if (!origin.sourceEntity) return;
			system.run(() => showMainForm(origin.sourceEntity, FORM_SECTIONS[section]?.index));
		},
	);
});

world.afterEvents.worldLoad.subscribe(() => {
	Tombs.load();
	Curse.clearMobs();
	TombTexts.reset();
});

world.afterEvents.playerLeave.subscribe(({ playerId }) => Config.forget(playerId));

world.afterEvents.blockContainerClosed.subscribe(({ block }) => {
	if (Tombs.getType(block) !== TOMB_TYPES.gravestone) return;
	TombTexts.update(Tombs.getTombId(block), block);
});

const processing = new Set();
let forcedKeepInventory = false;

function isKeepInventoryForced() {
	return forcedKeepInventory;
}

world.beforeEvents.entityHurt.subscribe(
	(event) => {
		const { hurtEntity: player, damage, damageSource } = event;
		if (damage < player.getComponent("health").currentValue) return;
		if (processing.has(player.id)) return;
		processing.add(player.id);
		event.cancel = true;
		system.run(() => {
			try {
				forceKeepInventory();
				const cause = damageSource.cause === "projectile" ? "entityAttack" : damageSource.cause;
				const damagingEntity = damageSource.damagingEntity;
				player.applyDamage(damage, {
					cause,
					damagingEntity: damagingEntity?.isValid ? damagingEntity : undefined,
				});
			} catch (e) {
				console.warn(e);
			} finally {
				processing.delete(player.id);
			}
		});
	},
	{ entityFilter: { type: "minecraft:player" } },
);

function forceKeepInventory() {
	if (world.gameRules.keepInventory) return;
	world.gameRules.keepInventory = true;
	forcedKeepInventory = true;
	system.runTimeout(() => {
		world.gameRules.keepInventory = false;
		forcedKeepInventory = false;
	}, 1);
}

world.afterEvents.entityDie.subscribe(({ deadEntity, damageSource }) => {
	if (!(deadEntity instanceof Player)) return;
	if (world.gameRules.keepInventory && !isKeepInventoryForced()) return;
	createTombOnDeath(deadEntity, damageSource);
});

world.afterEvents.playerSpawn.subscribe(({ player, initialSpawn }) => {
	if (initialSpawn) return;
	SoulBook.giveIfNeeded(player);
});

world.beforeEvents.playerInteractWithBlock.subscribe((event) => {
	const { block, player, isFirstEvent } = event;
	if (!Tombs.isTombstoneBlock(block)) return;

	const found = Tombs.fromBlock(block);
	if (!found) {
		if (!Tombs.getType(block)) event.cancel = true;
		return;
	}
	const { tombId, tomb, type } = found;

	const access = TombAccess.check(player, tomb);
	const collectAll = type === TOMB_TYPES.xpOnly || player.isSneaking;
	if (collectAll || TombAccess.isBlocked(access)) event.cancel = true;
	if (!isFirstEvent) return;

	system.run(() => {
		TombAccess.apply(player, access, tomb, () => {
			if (!tomb.claimedBy) TombEffects.open(block);
			TombActions.giveXp(player, tomb.xpSaved);
			if (collectAll) TombActions.collect(player, block, tombId, tomb);
			else TombActions.claim(player, block, tombId, tomb);
			TombEffects.vanish(block);
		});
	});
});

world.beforeEvents.playerBreakBlock.subscribe((event) => {
	const { block, player } = event;
	const found = Tombs.fromBlock(block);
	if (!found) return;
	const { tombId, tomb } = found;

	const access = TombAccess.check(player, tomb);
	if (TombAccess.isBlocked(access)) event.cancel = true;

	system.run(() => {
		TombAccess.apply(player, access, tomb, () => {
			TombEffects.open(block);
			TombActions.spawnXp(block.dimension, block.center(), tomb.xpSaved + 1);
			TombActions.forget(tombId);
		});
	});
});

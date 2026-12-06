/**
 * Lo que se hace con una tumba y sus efectos de partículas y sonido.
 * TombActions: collect, claim, giveContents, giveXp, teleport, destroy, destroyAndDrop, forget.
 * TombEffects: open, vanish, soulCircle.
 */
import { MolangVariableMap, system, world } from "@minecraft/server";
import { ARMOR_SLOTS, MAX_XP_PER_ADD, MAX_XP_PER_ORB } from "../data/config.js";
import { Config } from "../data/store.js";
import { Tombs } from "../data/tombs.js";
import { Utils } from "../utils.js";
import { TombTexts } from "./texts.js";

const TELEPORT_DELAY_TICKS = 40;

export class TombActions {
	static forget(tombId) {
		Tombs.deleteTomb(tombId);
		TombTexts.hide(tombId);
	}

	static destroy(tombId, block) {
		if (block) TombEffects.vanish(block);
		block?.getComponent("inventory")?.container?.clearAll();
		block?.setType("minecraft:air");
		TombActions.forget(tombId);
	}

	static destroyAndDrop(tombId, block, tomb) {
		const { x, y, z } = block.location;
		block.dimension.runCommand(`setblock ${x} ${y} ${z} air destroy`);
		TombActions.spawnXp(block.dimension, { x: x + 0.5, y, z: z + 0.5 }, tomb.xpSaved);
		TombActions.forget(tombId);
	}

	static giveContents(block, player) {
		const container = block.getComponent("inventory")?.container;
		const equippable = player.getComponent("equippable");

		for (let i = 0; container && i < container.size; i++) {
			const item = container.getItem(i);
			if (!item) continue;

			const suffix = Object.keys(ARMOR_SLOTS).find((key) => item.typeId.endsWith(key));
			const slot = i < 4 ? ARMOR_SLOTS[suffix] : undefined;

			if (slot && !equippable.getEquipment(slot)) equippable.setEquipment(slot, item);
			else block.dimension.spawnItem(item, player.location);
		}
		container?.clearAll();
		block.setType("minecraft:air");
	}

	static spawnXp(dimension, location, amount) {
		try {
			while (amount > 0) {
				const orb = Math.min(amount, MAX_XP_PER_ORB);
				dimension.spawnXp(location, orb);
				amount -= orb;
			}
		} catch (e) {
			console.warn(`[Epic-Tombstones] spawnXp error: ${e}`);
		}
	}

	static giveXp(player, amount) {
		try {
			while (amount > 0) {
				const part = Math.min(amount, MAX_XP_PER_ADD);
				player.addExperience(part);
				amount -= part;
			}
		} catch (e) {
			console.warn(`[Epic-Tombstones] giveXp error: ${e}`);
		}
	}

	static teleport(player, tomb, onArrive = undefined) {
		const { x, y, z } = tomb.location;
		const dimension = world.getDimension(tomb.dimension);
		player.addEffect("blindness", 20 * 3, { showParticles: false });
		system.runTimeout(() => {
			if (!player.isValid) return;
			player.dimension.playSound("mob.endermen.portal", tomb.location, { pitch: 0.8, volume: 1 });
			player.teleport({ x: x + 0.5, y: y + 1, z: z + 0.5 }, { dimension });
			onArrive?.();
		}, TELEPORT_DELAY_TICKS);
	}

	static collect(player, block, tombId, tomb) {
		TombActions.forget(tombId);
		TombActions.giveContents(block, player);
		if (tomb.claimedBy) return;
		if (player.id === tomb.ownerId) return player.sendMessage(Utils.translate("message.tomb.recovered"));
		Utils.announce("message.tomb.looted", tomb.ownerId, [player.name, tomb.ownerName], [player.name]);
	}

	static claim(player, block, tombId, tomb) {
		if (tomb.claimedBy) return;
		const duration = Config.get().claimedDurationTicks;
		Tombs.updateTomb(tombId, {
			xpSaved: 0,
			claimedBy: player.name,
			deleteAt: system.currentTick + duration,
		});
		TombTexts.update(tombId, block);

		const time = Utils.formatTicks(duration);
		if (player.id === tomb.ownerId) {
			return player.sendMessage(Utils.translate("message.tomb.claimed.owner", [time]));
		}
		const coords = Utils.coords(tomb.location);
		Utils.announce(
			"message.tomb.claimed",
			tomb.ownerId,
			[tomb.ownerName, player.name, ...coords, time],
			[player.name, ...coords, time],
		);
	}
}

export class TombEffects {
	static open(block) {
		const location = block.center();
		block.dimension.spawnParticle("minecraft:totem_particle", location);
		block.dimension.playSound("respawn_anchor.set_spawn", location, { volume: 1.5, pitch: 0.8 });
	}

	static vanish(block) {
		const center = block.center();
		const points = 8;
		try {
			for (let i = 0; i < points; i++) {
				const angle = (i / points) * Math.PI * 2;
				const molang = new MolangVariableMap();
				molang.setVector3("variable.direction", {
					x: Math.cos(angle) * 0.3,
					y: 1,
					z: Math.sin(angle) * 0.3,
				});
				block.dimension.spawnParticle("minecraft:sculk_soul_particle", center, molang);
			}
			block.dimension.spawnParticle("minecraft:campfire_tall_smoke_particle", center);
			block.dimension.playSound("break.sculk", center, { volume: 2, pitch: 0.8 });
		} catch (e) {
			console.warn(`[Epic-Tombstones] vanish particle error: ${e}`);
		}
	}

	static soulCircle(dimension, location) {
		const radius = 1.5;
		const points = 16;
		const center = { x: location.x + 0.5, y: location.y + 0.3, z: location.z + 0.5 };
		dimension.playSound("mob.wither.death", center, { volume: 2, pitch: 1.2 });
		for (let i = 0; i < points; i++) {
			const angle = (i / points) * Math.PI * 2;
			const cos = Math.cos(angle);
			const sin = Math.sin(angle);

			const molang = new MolangVariableMap();
			molang.setVector3("direction", { x: -cos, y: 0, z: -sin });
			dimension.spawnParticle(
				"minecraft:soul_particle",
				{ x: center.x + cos * radius, y: center.y, z: center.z + sin * radius },
				molang,
			);
		}
		system.runTimeout(() => {
			dimension.spawnParticle("minecraft:campfire_tall_smoke_particle", {
				x: center.x,
				y: center.y + 0.5,
				z: center.z,
			});
		}, 20);
	}
}

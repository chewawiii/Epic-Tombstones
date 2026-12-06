/**
 * Quién puede abrir una tumba y la maldición para los intrusos.
 * TombAccess: isProtected, check, isBlocked, apply. Curse: apply, clearMobs.
 */
import { EquipmentSlot, system, world } from "@minecraft/server";
import { BYPASS_ITEMS, CURSE_EFFECTS, CURSE_MOB_TAG, CURSE_TIERS, CURSE_TYPES, RANGED_MOBS, SOUL_ROD, SOUL_SCYTHE_COST } from "../data/config.js";
import { Config } from "../data/store.js";
import { Utils } from "../utils.js";

export class TombAccess {
	static isProtected(tomb) {
		return tomb.protectEnd !== undefined && system.currentTick < tomb.protectEnd;
	}

	static check(player, tomb) {
		if (tomb.claimedBy) return "allowed";

		const config = Config.get();

		const hasProtection = tomb.protectEnd !== undefined;
		const isProtected = TombAccess.isProtected(tomb);
		const isOwner = tomb.ownerId === player.id;
		const canBypass = config.operatorBypassProtection && Utils.isOperator(player);
		const canBypassCurses = config.operatorBypassCurse && Utils.isOperator(player);
		const hasCurse = config.activateCurses && !canBypassCurses;

		if (isOwner || (hasProtection && !isProtected) || (isProtected && canBypass)) return "allowed";
		if (!isProtected && !hasCurse) return "allowed";

		const mainHand = player.getComponent("equippable").getEquipment(EquipmentSlot.Mainhand);
		const hasKeyItem = mainHand && BYPASS_ITEMS.includes(mainHand.typeId);
		if (hasKeyItem) return "key";
		if (!isProtected) return "trapped";

		return hasCurse ? "cursed" : "protected";
	}

	static isBlocked(access) {
		return access === "cursed" || access === "protected";
	}

	static apply(player, access, tomb, onTake) {
		if (access === "allowed") return onTake();
		if (access === "key") {
			useKeyItem(player);
			onTake();
			if (!TombAccess.isProtected(tomb)) return;
			return Utils.announce(
				"message.tomb.protected.break",
				tomb.ownerId,
				[player.name, tomb.ownerName],
				[player.name],
			);
		}

		const isCursed = (access === "cursed" || access === "trapped") && Curse.apply(player, tomb);
		if (isCursed) player.sendMessage(Utils.translate("message.tomb.cursed"));
		if (access === "trapped") return onTake();

		notifyOwner(player, tomb);
		if (!isCursed) player.sendMessage(Utils.translate("message.tomb.protected"));
	}
}

function useKeyItem(player) {
	const equippable = player.getComponent("equippable");
	const item = equippable.getEquipment(EquipmentSlot.Mainhand);
	if (!item) return;

	if (item.typeId === SOUL_ROD) {
		if (item.amount === 1) return equippable.setEquipment(EquipmentSlot.Mainhand, undefined);
		item.amount--;
		return equippable.setEquipment(EquipmentSlot.Mainhand, item);
	}

	const durability = item.getComponent("durability");
	const damage = durability.damage + SOUL_SCYTHE_COST;
	if (damage >= durability.maxDurability) {
		equippable.setEquipment(EquipmentSlot.Mainhand, undefined);
		return player.playSound("random.break");
	}
	durability.damage = damage;
	equippable.setEquipment(EquipmentSlot.Mainhand, item);
}

function notifyOwner(player, tomb) {
	const owner = Utils.getPlayer(tomb.ownerId);
	if (!owner || !Config.get(owner).notifyOnIntrusion) return;
	owner.sendMessage(
		Utils.translate("message.tomb.intruder", [player.name, ...Utils.place(tomb.dimension, tomb.location)]),
	);
}

const cooldowns = new Map();

export class Curse {
	static apply(player, tomb) {
		const config = Config.get();
		const tier = CURSE_TIERS[config.curseTier];
		const now = system.currentTick;
		if ((cooldowns.get(player.id) ?? 0) > now) return false;
		cooldowns.set(player.id, now + tier.cooldownTicks);

		applyEffect(player, config, tier);
		spawnMobs(config, tier, tomb);
		return true;
	}

	static clearMobs() {
		for (const id of ["overworld", "nether", "the_end"]) {
			for (const mob of world.getDimension(id).getEntities({ tags: [CURSE_MOB_TAG] })) mob.remove();
		}
	}
}

function applyEffect(player, config, tier) {
	const effect =
		config.curseEffect === "random"
			? CURSE_EFFECTS[Math.floor(Math.random() * CURSE_EFFECTS.length)]
			: config.curseEffect;
	player.addEffect(effect, tier.effectDurationTicks, { amplifier: tier.effectAmplifier });
}

function spawnMobs(config, tier, tomb) {
	const entities = CURSE_TYPES[config.curseType];
	const dimension = world.getDimension(tomb.dimension);
	const location = { x: tomb.location.x + 0.5, y: tomb.location.y + 1, z: tomb.location.z + 0.5 };
	const lifetime = tier.effectDurationTicks * 3;
	let spawned = 0;
	const id = system.runInterval(() => {
		if (spawned++ >= tier.mobCount) return system.clearRun(id);
		const typeId = entities[Math.floor(Math.random() * entities.length)];
		try {
			const mob = dimension.spawnEntity(typeId, location);
			mob.addTag(CURSE_MOB_TAG);
			equipMob(mob, tier);
			addMobEffects(mob, tier, lifetime);
			system.runTimeout(() => {
				if (mob.isValid) mob.remove();
			}, lifetime);
		} catch (e) {
			console.warn(`[Epic-Tombstones] curse spawn error: ${e}`);
		}
	}, 20);
}

function equipMob(mob, tier) {
	mob.runCommand(`replaceitem entity @s slot.armor.head 0 ${tier.helmet}`);
	if (RANGED_MOBS.includes(mob.typeId)) return;
	const item = tier.items[Math.floor(Math.random() * tier.items.length)];
	mob.runCommand(`replaceitem entity @s slot.weapon.mainhand 0 ${item}`);
}

function addMobEffects(mob, tier, duration) {
	if (!tier.mobEffect || Math.random() * 100 >= tier.mobEffectProbability) return;
	const effects = [...tier.mobEffect].sort(() => Math.random() - 0.5).slice(0, tier.mobEffectCount);
	for (const effect of effects) {
		mob.addEffect(effect, duration, { amplifier: tier.mobEffectAmplifier, showParticles: false });
	}
}

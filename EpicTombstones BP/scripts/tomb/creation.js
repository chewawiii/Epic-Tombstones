/**
 * Crea la tumba al morir y aplica el límite de tumbas por jugador.
 * createTombOnDeath, TombLimits: blocksNewTomb, trimOldest, notify.
 */
import { BlockVolume, Player, system } from "@minecraft/server";
import { EQUIPMENT_SLOTS, EXCLUDE_BLOCKS, SOUL_BOOK, TELEPORT_TIERS, TOMBSTONE_BLOCKS, TOMB_TYPES, TOMB_TYPE_STATE } from "../data/config.js";
import { Config } from "../data/store.js";
import { Tombs } from "../data/tombs.js";
import { TombEffects } from "./actions.js";
import { TombTexts } from "./texts.js";
import { Utils } from "../utils.js";

export function createTombOnDeath(player, damageSource) {
	const config = Config.get();
	const xp = Math.floor((player.getTotalXp() * config.xpRetentionPercent) / 100);

	const items = getItems(player);
	if (items.length === 0 && xp <= 0) return;

	if (TombLimits.blocksNewTomb(player, config)) {
		TombLimits.notify(player, config, player.dimension.id, player.location);
		return fallBack(player, items);
	}

	const { dimension } = player;
	const location = getValidLocation(player);
	if (!location) return fallBack(player, items);
	createPlatform(dimension, location, damageSource.cause);

	const block = placeBlock(dimension, location, items.length);
	if (!block) return fallBack(player, items);
	if (!transferItems(block, items)) return fallBack(player, items, block);

	const teleport = resolveTeleport(player, config.teleportMode, xp);
	const now = system.currentTick;
	const protectEnd = config.activateProtection ? now + config.protectionDurationTicks : undefined;
	const killer =
		damageSource.damagingEntity instanceof Player
			? damageSource.damagingEntity.name
			: damageSource.damagingEntity?.typeId;

	const tomb = {
		ownerId: player.id,
		ownerName: player.name,
		xpSaved: teleport.remainingXp,
		createdAt: now,
		protectEnd,
		dimension: dimension.id,
		location,
		teleportAvailable: teleport.available,
		deathCause: damageSource.cause,
		killer,
	};

	block
		.getComponent("dynamic_properties")
		?.set(
			"tombData",
			JSON.stringify({ ownerName: player.name, createdAt: now, protectEnd, deathCause: damageSource.cause, killer }),
		);

	const tombId = Tombs.createTomb(tomb, block);
	if (!tombId) return fallBack(player, items, block);

	TombTexts.show(tombId, dimension, tomb, block);
	TombEffects.soulCircle(dimension, location);
	TombLimits.trimOldest(player, config);
	announceDeath(player, location);
	clearPlayer(player);
}

function getItems(player) {
	const items = [];
	const equippable = player.getComponent("equippable");
	for (const slot of EQUIPMENT_SLOTS) {
		const item = equippable.getEquipment(slot);
		if (item) items.push(item);
	}
	const container = player.getComponent("inventory").container;
	for (let i = 0; i < container.size; i++) {
		const item = container.getItem(i);
		if (item) items.push(item);
	}
	return items.filter((item) => item.typeId !== SOUL_BOOK);
}

function getValidLocation(player) {
	const { dimension, location } = player;
	const isOverworld = dimension.id.includes("overworld");
	const baseY = isOverworld ? (location.y < -64 ? -60 : location.y) : location.y < 0 ? 5 : location.y;

	let block = dimension.getBlock({ x: location.x, y: baseY, z: location.z });

	while (block?.typeId.includes("lava") || block?.typeId.includes("water")) {
		block = block.above();
	}
	if (!block) return undefined;

	const candidates = [block, block.north(), block.south(), block.east(), block.west()];
	const validBlock = candidates.find(
		(candidate) => candidate && !EXCLUDE_BLOCKS.some((name) => candidate.typeId.includes(name)),
	);

	return validBlock ? { ...validBlock.location } : undefined;
}

function createPlatform(dimension, location, cause) {
	try {
		const dimName = Utils.dimensionName(dimension.id);
		const blockId =
			dimName === "overworld" ? "minecraft:stone" : dimName === "nether" ? "minecraft:netherrack" : "minecraft:end_stone";
		const below = { ...location, y: location.y - 1 };
		const blockBelow = dimension.getBlock(below);
		const isEndVoid = dimName === "the_end" && cause === "void";
		const isLava = blockBelow?.typeId.includes("lava");
		const isWater = blockBelow?.typeId.includes("water");

		if (isWater) return dimension.setBlockType(below, "minecraft:blue_ice");
		if (!isEndVoid && !isLava) return;

		const volume = new BlockVolume(
			{ x: location.x - 1, y: location.y - 1, z: location.z - 1 },
			{ x: location.x + 1, y: location.y - 1, z: location.z + 1 },
		);
		dimension.fillBlocks(volume, blockId);
	} catch (e) {
		console.warn(`[Epic-Tombstones] createPlatform error: ${e}`);
	}
}

function placeBlock(dimension, location, itemCount) {
	const block = dimension.getBlock(location);
	if (!block) return undefined;
	const blockId = TOMBSTONE_BLOCKS[Math.floor(Math.random() * TOMBSTONE_BLOCKS.length)];
	block.setType(blockId);
	if (block.typeId !== blockId) return undefined;

	const type = itemCount === 0 ? TOMB_TYPES.xpOnly : TOMB_TYPES.gravestone;
	block.setPermutation(block.permutation.withState(TOMB_TYPE_STATE, type));
	return block;
}

function transferItems(block, items) {
	try {
		const container = block.getComponent("inventory").container;
		for (const item of items) container.addItem(item);
		return true;
	} catch (e) {
		console.warn(`[Epic-Tombstones] transferItems error: ${e}`);
		return false;
	}
}

function resolveTeleport(player, mode, xp) {
	const fallback = { available: false, remainingXp: xp };
	if (mode === "off") return fallback;

	const tier = mode === "always" ? TELEPORT_TIERS.always : TELEPORT_TIERS[Config.get(player).teleportTier];
	if (player.level < tier.minimumLevel) return fallback;
	if (Math.random() * 100 >= tier.chancePercent) return fallback;

	const xpCost = Math.floor((xp * tier.xpCostPercent) / 100);
	return { available: true, remainingXp: xp - xpCost };
}

function clearPlayer(player) {
	player.getComponent("inventory").container.clearAll();
	const equippable = player.getComponent("equippable");
	for (const slot of EQUIPMENT_SLOTS) equippable.setEquipment(slot, undefined);
	player.resetLevel();
}

function fallBack(player, items, block = undefined) {
	block?.setType("minecraft:air");
	for (const item of items) player.dimension.spawnItem(item, player.location);

	const amount = Math.min(player.level * 15, 202);
	if (amount > 0) player.dimension.spawnXp(player.location, amount);
	clearPlayer(player);
}

function announceDeath(player, location) {
	const place = Utils.place(player.dimension.id, location);
	Utils.announce("message.death.announce", player.id, [player.name, ...place], place);
}

export class TombLimits {
	static blocksNewTomb(player, config) {
		const max = config.maxTombsPerPlayer;
		const isAtLimit = max > 0 && Tombs.getTombsByOwner(player.id).length >= max;
		return isAtLimit && config.onLimitReached === "dropNew";
	}

	static notify(player, config, dimensionId, location) {
		if (!config.notifyOnLimitReached) return;
		player.sendMessage(
			Utils.translate(`message.limit.reached.${config.onLimitReached}`, Utils.place(dimensionId, location)),
		);
	}

	static trimOldest(player, config) {
		const max = config.maxTombsPerPlayer;
		if (max <= 0 || config.onLimitReached === "dropNew") return;

		const removal = config.onLimitReached === "dropOldest" ? "drop" : "destroy";
		const owned = Tombs.getTombsByOwner(player.id);
		while (owned.length > max) {
			const oldest = owned.shift();
			Tombs.updateTomb(oldest.tombId, { removal });
			TombTexts.hide(oldest.tombId);
			TombLimits.notify(player, config, oldest.dimension, oldest.location);
		}
	}
}

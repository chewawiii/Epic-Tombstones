/**
 * Datos fijos del addon: claves guardadas, opciones y valores por defecto, niveles de teletransporte
 * y maldición, IDs de bloques e ítems, ranuras de equipo y causas de muerte.
 */
import { EquipmentSlot } from "@minecraft/server";

export const CONFIG_KEY = "epic_tombstones:config";
export const TOMBS_KEY = "epic_tombstones:tombs";

export const CONFIG_OPTIONS = {
	announcementMode: ["off", "player", "world"],

	onLimitReached: ["destroyOldest", "dropOldest", "dropNew"],

	teleportMode: ["off", "chance", "always"],
	teleportTier: ["low", "medium", "high"],

	curseTier: ["easy", "normal", "hard", "extreme"],
	curseType: ["reanimated", "mummified", "water_condemned", "swamp_curse"],

	hudMode: ["off", "marker", "locator"],
};

export const SYSTEM_DEFAULTS = {
	announcementMode: "world",

	maxTombsPerPlayer: 0,
	onLimitReached: "dropNew",
	notifyOnLimitReached: true,

	xpRetentionPercent: 100,
	claimedDurationTicks: 5 * 60 * 20,

	activateProtection: true,
	protectionDurationTicks: 20 * 60 * 20,
	operatorBypassProtection: false,

	teleportMode: "chance",

	activateCurses: true,
	curseTier: "normal",
	curseType: "mummified",
	curseEffect: "random",
	operatorBypassCurse: false,
};

export const PLAYER_DEFAULTS = {
	notifyOnIntrusion: true,
	teleportTier: "medium",
	trackingMode: "recent",
	hudMode: "marker",
};

export const TELEPORT_TIERS = {
	low: {
		chancePercent: 30,
		minimumLevel: 3,
		xpCostPercent: 20,
	},
	medium: {
		chancePercent: 60,
		minimumLevel: 6,
		xpCostPercent: 50,
	},
	high: {
		chancePercent: 90,
		minimumLevel: 10,
		xpCostPercent: 80,
	},
	always: {
		chancePercent: 100,
		minimumLevel: 0,
		xpCostPercent: 15,
	},
};

export const CURSE_TIERS = {
	easy: {
		mobCount: 2,
		effectDurationTicks: 5 * 20,
		effectAmplifier: 0,
		cooldownTicks: 7 * 1200,
		helmet: "minecraft:leather_helmet",
		items: ["minecraft:stick"],
	},
	normal: {
		mobCount: 4,
		effectDurationTicks: 10 * 20,
		effectAmplifier: 1,
		cooldownTicks: 5 * 1200,
		helmet: "minecraft:copper_helmet",
		items: [
			"minecraft:wooden_sword",
			"minecraft:wooden_axe",
			"minecraft:stone_sword",
			"minecraft:stone_axe",
		],
		mobEffect: ["absorption", "resistance"],
		mobEffectAmplifier: 0,
		mobEffectProbability: 20,
		mobEffectCount: 1,
	},
	hard: {
		mobCount: 6,
		effectDurationTicks: 15 * 20,
		effectAmplifier: 1,
		cooldownTicks: 3 * 1200,
		helmet: "minecraft:iron_helmet",
		items: [
			"minecraft:copper_sword",
			"minecraft:copper_axe",
			"minecraft:iron_sword",
			"minecraft:iron_axe",
		],
		mobEffect: ["absorption", "resistance", "speed"],
		mobEffectAmplifier: 0,
		mobEffectProbability: 40,
		mobEffectCount: 1,
	},
	extreme: {
		mobCount: 8,
		effectDurationTicks: 20 * 20,
		effectAmplifier: 2,
		cooldownTicks: 1 * 1200,
		helmet: "minecraft:diamond_helmet",
		items: [
			"minecraft:iron_sword",
			"minecraft:iron_axe",
			"minecraft:diamond_sword",
			"minecraft:diamond_axe",
		],
		mobEffect: ["absorption", "resistance", "speed", "strength"],
		mobEffectAmplifier: 1,
		mobEffectProbability: 60,
		mobEffectCount: 2,
	},
};

export const CURSE_TYPES = {
	reanimated: ["minecraft:zombie", "minecraft:skeleton"],
	mummified: ["minecraft:husk", "minecraft:parched"],
	water_condemned: ["minecraft:drowned", "minecraft:stray"],
	swamp_curse: ["minecraft:bogged", "minecraft:husk"],
};

export const CURSE_EFFECTS = ["weakness", "slowness", "poison", "hunger", "mining_fatigue", "nausea"];

export const TOMBSTONE_BLOCKS = ["epic_tombstones:tombstone_1", "epic_tombstones:tombstone_2"];
export const TOMB_TYPE_STATE = "epic_tombstones:type";
export const TOMB_TYPES = { gravestone: "gravestone", xpOnly: "xp_only" };
export const EXCLUDE_BLOCKS = ["bedrock", "tombstone", "chest"];

export const SOUL_ROD = "epic_tombstones:soul_rod";
export const SOUL_SCYTHE = "epic_tombstones:soul_scythe";
export const SOUL_SCYTHE_COST = 25;
export const BYPASS_ITEMS = [SOUL_ROD, SOUL_SCYTHE];
export const SOUL_BOOK = "epic_tombstones:soul_book";

export const EQUIPMENT_SLOTS = [
	EquipmentSlot.Head,
	EquipmentSlot.Chest,
	EquipmentSlot.Legs,
	EquipmentSlot.Feet,
	EquipmentSlot.Offhand,
];

export const ARMOR_SLOTS = {
	_helmet: EquipmentSlot.Head,
	_chestplate: EquipmentSlot.Chest,
	_leggings: EquipmentSlot.Legs,
	_boots: EquipmentSlot.Feet,
};

export const MAX_XP_PER_ORB = 12000;
export const MAX_XP_PER_ADD = 16000000;

export const CURSE_MOB_TAG = "epicts";
export const RANGED_MOBS = [
	"minecraft:skeleton",
	"minecraft:parched",
	"minecraft:stray",
	"minecraft:bogged",
];

export const KNOWN_CAUSES = [
	"fall",
	"fire",
	"fireTick",
	"lava",
	"drowning",
	"void",
	"suffocation",
	"starve",
	"blockExplosion",
	"entityExplosion",
	"lightning",
	"wither",
	"freezing",
	"magic",
	"projectile",
];

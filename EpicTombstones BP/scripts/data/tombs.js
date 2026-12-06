/**
 * Registro de tumbas guardado en el mundo y consultas sobre él.
 * Tombs: createTomb, getTomb, updateTomb, deleteTomb, fromBlock, findAt, getTombsByOwner, getNearest.
 */
import { world } from "@minecraft/server";
import { TOMBS_KEY, TOMB_TYPES, TOMB_TYPE_STATE } from "./config.js";

let tombs = {};

export class Tombs {
	static load() {
		try {
			tombs = JSON.parse(world.getDynamicProperty(TOMBS_KEY) || "{}");
		} catch {
			tombs = {};
		}
	}

	static getTombId(block) {
		return block.getComponent("dynamic_properties")?.get("tombId");
	}

	static isTombstoneBlock(block) {
		return block?.typeId.includes("tombstone") ?? false;
	}

	static getType(block) {
		const type = block?.permutation?.getState(TOMB_TYPE_STATE);
		return Object.values(TOMB_TYPES).includes(type) ? type : undefined;
	}

	static fromBlock(block) {
		const type = Tombs.getType(block);
		if (!type) return undefined;
		const tombId = Tombs.getTombId(block);
		const tomb = Tombs.getTomb(tombId);
		return tomb ? { tombId, tomb, type } : undefined;
	}

	static findAt(dimensionId, { x, y, z }) {
		for (const [tombId, tomb] of Object.entries(tombs)) {
			const loc = tomb.location;
			if (tomb.dimension === dimensionId && loc.x === x && loc.y === y && loc.z === z) return { tombId, ...tomb };
		}
		return undefined;
	}

	static createTomb(data, block) {
		try {
			const tombId = generateId((id) => id in tombs);
			persist({ ...tombs, [tombId]: data });
			block.getComponent("dynamic_properties")?.set("tombId", tombId);
			return tombId;
		} catch {
			return undefined;
		}
	}

	static getTomb(tombId) {
		return tombs[tombId] ? { ...tombs[tombId] } : undefined;
	}

	static updateTomb(tombId, changes) {
		if (!tombs[tombId]) return false;
		persist({ ...tombs, [tombId]: { ...tombs[tombId], ...changes } });
		return true;
	}

	static deleteTomb(tombId) {
		const { [tombId]: _, ...rest } = tombs;
		persist(rest);
	}

	static getAllTombs() {
		return Object.entries(tombs)
			.filter(([, tomb]) => !tomb.removal)
			.map(([tombId, tomb]) => ({ tombId, ...tomb }));
	}

	static getTombsByOwner(ownerId) {
		return Tombs.getAllTombs()
			.filter((tomb) => tomb.ownerId === ownerId)
			.sort((a, b) => a.createdAt - b.createdAt);
	}

	static getDistance(player, tomb) {
		const { x, y, z } = tomb.location;
		return Math.hypot(x + 0.5 - player.location.x, y - player.location.y, z + 0.5 - player.location.z);
	}

	static getNearest(player, list) {
		return list
			.filter((tomb) => tomb.dimension === player.dimension.id)
			.sort((a, b) => Tombs.getDistance(player, a) - Tombs.getDistance(player, b))[0];
	}
}

function persist(data) {
	world.setDynamicProperty(TOMBS_KEY, JSON.stringify(data));
	tombs = data;
}

function generateId(isTaken) {
	let id;
	do {
		id = String(Math.floor(100000 + Math.random() * 900000));
	} while (isTaken(id));
	return id;
}

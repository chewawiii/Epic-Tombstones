/**
 * Utilidades compartidas.
 * Utils: isOperator, translate, formatTicks, xpToLevels, coords, place, announce, getPlayer.
 */
import { PlayerPermissionLevel, world } from "@minecraft/server";
import { Config } from "./data/store.js";

export class Utils {
	static isOperator(player) {
		return player.playerPermissionLevel === PlayerPermissionLevel.Operator;
	}

	static translate(text, args = []) {
		return { rawtext: [args.length ? { translate: text, with: args } : { translate: text }] };
	}

	static formatTicks(ticks) {
		const total = Math.max(0, Math.floor(ticks / 20));
		const parts = [
			[Math.floor(total / 3600), "h"],
			[Math.floor((total % 3600) / 60), "m"],
			[total % 60, "s"],
		];
		const first = parts.findIndex(([value]) => value > 0);
		if (first === -1) return "0s";
		let last = parts.length - 1;
		while (parts[last][0] === 0) last--;
		return parts
			.slice(first, last + 1)
			.map(([value, unit]) => `${value}${unit}`)
			.join(" ");
	}

	static xpForLevel(level) {
		if (level <= 16) return level * level + 6 * level;
		if (level <= 31) return 2.5 * level * level - 40.5 * level + 360;
		return 4.5 * level * level - 162.5 * level + 2220;
	}

	static xpToNextLevel(level) {
		if (level <= 15) return 2 * level + 7;
		if (level <= 30) return 5 * level - 38;
		return 9 * level - 158;
	}

	static xpToLevels(total) {
		total = Math.max(0, Math.floor(total));
		let level =
			total <= 352
				? Math.sqrt(total + 9) - 3
				: total <= 1507
					? 81 / 10 + Math.sqrt((2 / 5) * (total - 7839 / 40))
					: 325 / 18 + Math.sqrt((2 / 9) * (total - 54215 / 72));
		level = Math.floor(level);
		while (level > 0 && Utils.xpForLevel(level) > total) level--;
		while (Utils.xpForLevel(level + 1) <= total) level++;
		return { levels: level, points: total - Utils.xpForLevel(level) };
	}

	static dimensionName(dimensionId) {
		return dimensionId.split(":")[1] ?? dimensionId;
	}

	static coords({ x, y, z }) {
		return [x, y, z].map((value) => String(Math.floor(value)));
	}

	static place(dimensionId, location) {
		return [Utils.dimensionName(dimensionId), ...Utils.coords(location)];
	}

	static announce(key, ownerId, worldArgs, ownerArgs) {
		const mode = Config.get().announcementMode;
		if (mode === "off") return;
		if (mode === "world") return world.sendMessage(Utils.translate(`${key}.world`, worldArgs));
		Utils.getPlayer(ownerId)?.sendMessage(Utils.translate(`${key}.player`, ownerArgs));
	}

	static getPlayer(playerId) {
		return world.getAllPlayers().find((p) => p.id === playerId);
	}
}

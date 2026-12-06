/**
 * Configuración guardada del mundo y de cada jugador, con caché.
 * Config: get, set, forget.
 */
import { world } from "@minecraft/server";
import { CONFIG_KEY, PLAYER_DEFAULTS, SYSTEM_DEFAULTS } from "./config.js";

export class Config {
	static _cache = new Map();

	static get(player = undefined) {
		if (!player) return load(world, SYSTEM_DEFAULTS, "world");
		return load(player, PLAYER_DEFAULTS, player.id);
	}

	static set(data, player = undefined) {
		if (!player) return save(world, data, SYSTEM_DEFAULTS, "world");
		save(player, data, PLAYER_DEFAULTS, player.id);
	}

	static forget(playerId) {
		Config._cache.delete(playerId);
	}
}

function load(target, defaults, cacheKey) {
	const cached = Config._cache.get(cacheKey);
	if (cached) return { ...cached };

	const raw = target.getDynamicProperty(CONFIG_KEY);
	const saved = raw ? JSON.parse(raw) : {};

	const data = {
		...defaults,
		...saved,
	};

	Config._cache.set(cacheKey, data);
	return { ...data };
}

function save(target, changes, defaults, cacheKey) {
	const current = load(target, defaults, cacheKey);

	const data = {
		...current,
		...changes,
	};
	target.setDynamicProperty(CONFIG_KEY, JSON.stringify(data));
	Config._cache.set(cacheKey, data);
}

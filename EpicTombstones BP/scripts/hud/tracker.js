/**
 * Indicador de la tumba que sigue el jugador: marcador flotante fijo sobre la tumba o punto en la locator bar.
 */
import { LocationWaypoint, TextPrimitive, system, world } from "@minecraft/server";
import { Config } from "../data/store.js";
import { Tombs } from "../data/tombs.js";
import { Utils } from "../utils.js";

const MARKER_TICKS = 1;
const LOCATOR_TICKS = 10;
const HIDE_DISTANCE = 15;
const RENDER_DISTANCE = 25600;
const MARKER_HEIGHT = 2.5;
const ICON_SCALE = 1;
const LABEL_SCALE = 1;
const ICON_OFFSET = 0.35;
const KEEP_SIZE_FROM = 8;
const TRANSPARENT = { red: 0, green: 0, blue: 0, alpha: 0 };

const FRAMES = [
	"textures/locator_dot_3.png",
	"textures/locator_dot_2.png",
	"textures/locator_dot_1.png",
];
const RED = { red: 0.666667, green: 0, blue: 0.666667, alpha: 1 };

const waypoints = new Map();
const markers = new Map();
let frame = 0;

function getTarget(player, mode) {
	const tombs = Tombs.getTombsByOwner(player.id);
	const tomb =
		mode === "recent"
			? tombs.at(-1)
			: mode === "nearest"
				? Tombs.getNearest(player, tombs)
				: tombs.find((t) => t.tombId === mode);
	return tomb && tomb.dimension === player.dimension.id ? tomb : undefined;
}

system.runInterval(() => {
	const seen = new Set();
	for (const player of world.getAllPlayers()) {
		const { hudMode, trackingMode } = Config.get(player);
		if (hudMode !== "marker") continue;
		const tomb = getTarget(player, trackingMode);
		if (!tomb) continue;
		if (updateMarker(player, tomb)) seen.add(player.id);
	}
	for (const [playerId, entry] of markers) {
		if (seen.has(playerId)) continue;
		removeMarker(entry);
		markers.delete(playerId);
	}
}, MARKER_TICKS);

function updateMarker(player, tomb) {
	const loc = {
		x: tomb.location.x + 0.5,
		y: tomb.location.y + MARKER_HEIGHT,
		z: tomb.location.z + 0.5,
	};
	const head = player.getHeadLocation();
	const dist = Math.hypot(loc.x - head.x, loc.y - head.y, loc.z - head.z);
	if (dist <= HIDE_DISTANCE) return false;
	const content = Utils.translate("hud.marker", [String(Math.round(dist))]);
	const text = JSON.stringify(content);
	const size = sizeFor(dist);
	const entry = markers.get(player.id);
	try {
		if (!entry) {
			const icon = createText(player, iconLocation(loc, size), "\u{E104}");
			icon.scale = ICON_SCALE * size;
			icon.backgroundColorOverride = TRANSPARENT;
			const label = createText(player, loc, { rawtext: [content] });
			label.scale = LABEL_SCALE * size;
			label.backgroundColorOverride = TRANSPARENT;
			world.primitiveShapesManager.addText(icon);
			world.primitiveShapesManager.addText(label);
			markers.set(player.id, { icon, label, text, tombId: tomb.tombId, size });
			return true;
		}
		if (entry.tombId !== tomb.tombId || Math.abs(size - entry.size) > entry.size * 0.1) {
			entry.icon.scale = ICON_SCALE * size;
			entry.label.scale = LABEL_SCALE * size;
			entry.icon.setLocation(iconLocation(loc, size));
			entry.label.setLocation(loc);
			entry.tombId = tomb.tombId;
			entry.size = size;
		}
		if (entry.text !== text) {
			entry.label.setText({ rawtext: [content] });
			entry.text = text;
		}
	} catch {
		removeMarker(entry);
		markers.delete(player.id);
	}
	return true;
}

function createText(player, loc, content) {
	const text = new TextPrimitive({ dimension: player.dimension, ...loc }, content);
	text.visibleTo = [player];
	text.depthTest = false;
	text.maximumRenderDistance = RENDER_DISTANCE;
	return text;
}

function sizeFor(dist) {
	return Math.max(1, dist / KEEP_SIZE_FROM);
}

function iconLocation(loc, size) {
	return { x: loc.x, y: loc.y + ICON_OFFSET * size, z: loc.z };
}

function removeMarker(entry) {
	for (const text of [entry?.icon, entry?.label]) {
		try {
			text?.remove();
		} catch {}
	}
}

system.runInterval(() => {
	frame = (frame + 1) % FRAMES.length;
	for (const player of world.getAllPlayers()) {
		const { hudMode, trackingMode } = Config.get(player);
		updateLocator(player, hudMode === "locator" ? getTarget(player, trackingMode) : undefined);
	}
}, LOCATOR_TICKS);

world.afterEvents.playerLeave.subscribe(({ playerId }) => waypoints.delete(playerId));

function getTextureSelector() {
	return {
		textureBoundsList: [
			{ lowerBound: 0, texture: { path: FRAMES[frame], iconWidth: 1, iconHeight: 1 } },
		],
	};
}

function updateLocator(player, tomb) {
	const waypoint = waypoints.get(player.id);
	if (!tomb) {
		if (waypoint) {
			waypoint.remove();
			waypoints.delete(player.id);
		}
		return;
	}

	const location = {
		dimension: player.dimension,
		x: tomb.location.x + 0.5,
		y: tomb.location.y + 1,
		z: tomb.location.z + 0.5,
	};
	if (waypoint) {
		waypoint.setDimensionLocation(location);
		waypoint.textureSelector = getTextureSelector();
		return;
	}

	const created = new LocationWaypoint(location, getTextureSelector(), RED);
	player.locatorBar.removeAllWaypoints();
	player.locatorBar.addWaypoint(created);
	waypoints.set(player.id, created);
}

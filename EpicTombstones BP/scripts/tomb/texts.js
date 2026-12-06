/**
 * Texto flotante encima de cada tumba.
 * TombTexts: show, update, render, hide, reset.
 */
import { TextPrimitive, system, world } from "@minecraft/server";
import { KNOWN_CAUSES, TOMB_TYPES } from "../data/config.js";
import { Tombs } from "../data/tombs.js";
import { Utils } from "../utils.js";

const BACKGROUND = { red: 0, green: 0, blue: 0, alpha: 0.1 };

export class TombTexts {
	static _texts = new Map();

	static show(tombId, dimension, tomb, block = undefined) {
		const loc = { x: tomb.location.x + 0.5, y: tomb.location.y + 1.75, z: tomb.location.z + 0.5 };
		const content = buildText(tomb, block);
		const text = new TextPrimitive(loc, content);
		text.maximumRenderDistance = 15;
		text.backgroundColorOverride = BACKGROUND;
		world.primitiveShapesManager.addText(text, dimension);
		TombTexts._texts.set(tombId, { text, last: JSON.stringify(content) });
	}

	static hide(tombId) {
		TombTexts._texts.get(tombId)?.text.remove();
		TombTexts._texts.delete(tombId);
	}

	static update(tombId, block = undefined) {
		const entry = TombTexts._texts.get(tombId);
		const tomb = Tombs.getTomb(tombId);
		if (!entry || !tomb) return;
		const content = buildText(tomb, block);
		const json = JSON.stringify(content);
		if (json === entry.last) return;
		entry.text.setText(content);
		entry.last = json;
	}

	static render(tombId, tomb, block) {
		if (TombTexts._texts.has(tombId)) TombTexts.update(tombId, block);
		else TombTexts.show(tombId, block.dimension, tomb, block);
	}

	static reset() {
		world.primitiveShapesManager.removeAll();
		TombTexts._texts.clear();
	}
}

function buildText(tomb, block) {
	const now = system.currentTick;
	const left = tomb.protectEnd - now;

	const container = block?.getComponent("inventory")?.container;
	const itemsLine =
		container &&
		Tombs.getType(block) === TOMB_TYPES.gravestone &&
		Utils.translate(
			container.emptySlotsCount < container.size ? "text.tomb.items.has" : "text.tomb.items.empty",
		);

	const lines = tomb.claimedBy
		? [
				{ text: "\u{E104}" },
				Utils.translate("text.tomb.owner", [tomb.ownerName]),
				Utils.translate("text.tomb.deletes", [Utils.formatTicks(tomb.deleteAt - now)]),
				Utils.translate("text.tomb.claimed", [tomb.claimedBy]),
				itemsLine,
			]
		: [
				{ text: "\u{E104}" },
				Utils.translate("text.tomb.owner", [tomb.ownerName]),
				Utils.translate("text.tomb.created", [Utils.formatTicks(now - tomb.createdAt)]),
				getDeathMessage(tomb),
				tomb.protectEnd !== undefined &&
					(left > 0
						? Utils.translate("text.tomb.protection.left", [Utils.formatTicks(left)])
						: Utils.translate("text.tomb.protection.expired")),
			];
	return { rawtext: lines.filter(Boolean).flatMap((line) => [{ text: "\n" }, line]) };
}

function getDeathMessage(tomb) {
	if (tomb.killer) {
		const killer = tomb.killer.includes(":")
			? { translate: `entity.${tomb.killer.split(":")[1]}.name` }
			: { text: tomb.killer };
		return { translate: "text.tomb.killedBy", with: { rawtext: [killer] } };
	}
	const cause = KNOWN_CAUSES.includes(tomb.deathCause) ? tomb.deathCause : "unknown";
	return tomb.deathCause && { translate: `text.tomb.cause.${cause}` };
}

/**
 * Registro de almas, se da al reaparecer y abre el rastreador con clic derecho.
 * SoulBook: component, giveIfNeeded, has.
 */
import { EquipmentSlot, ItemStack, system } from "@minecraft/server";
import { SOUL_BOOK } from "../data/config.js";
import { Tombs } from "../data/tombs.js";
import { FORM_SECTIONS, showMainForm } from "../form/form.js";

export class SoulBook {
	static component = {
		onUse({ source }) {
			system.run(() => showMainForm(source, FORM_SECTIONS.tracker.index));
		},
	};

	static giveIfNeeded(player) {
		if (Tombs.getTombsByOwner(player.id).length === 0) return;
		if (SoulBook.has(player)) return;

		const leftover = player.getComponent("inventory").container.addItem(new ItemStack(SOUL_BOOK, 1));
		if (leftover) player.dimension.spawnItem(leftover, player.location);
	}

	static has(player) {
		const container = player.getComponent("inventory").container;
		for (let i = 0; i < container.size; i++) {
			if (container.getItem(i)?.typeId === SOUL_BOOK) return true;
		}
		return player.getComponent("equippable")?.getEquipment(EquipmentSlot.Offhand)?.typeId === SOUL_BOOK;
	}
}

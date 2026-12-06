/**
 * Componente de bloque epic_tombstones:tick, solo corre con el chunk cargado.
 * TombTick: onTick (borra tumbas marcadas o caducadas y actualiza el texto), onBreak.
 */
import { system } from "@minecraft/server";
import { Tombs } from "../data/tombs.js";
import { TombActions } from "./actions.js";
import { TombTexts } from "./texts.js";

export const TombTick = {
	onTick({ block }) {
		const tombId = Tombs.getTombId(block);
		if (!tombId) return;
		const tomb = Tombs.getTomb(tombId);
		if (!tomb) return TombTexts.hide(tombId);

		if (tomb.removal === "drop") return TombActions.destroyAndDrop(tombId, block, tomb);
		if (tomb.removal === "destroy") return TombActions.destroy(tombId, block);

		if (tomb.deleteAt !== undefined && system.currentTick >= tomb.deleteAt) {
			return TombActions.destroy(tombId, block);
		}

		TombTexts.render(tombId, tomb, block);
	},

	onBreak({ block, dimension }) {
		const tomb = Tombs.findAt(dimension.id, block.location);
		if (tomb) TombActions.forget(tomb.tombId);
	},
};

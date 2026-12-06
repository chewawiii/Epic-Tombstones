/**
 * Secciones del menú para cada jugador.
 * addPreferencesSection, addTrackerSection.
 */
import { system } from "@minecraft/server";
import { CONFIG_OPTIONS } from "../data/config.js";
import { Config } from "../data/store.js";
import { Tombs } from "../data/tombs.js";
import { Helpers } from "./helpers.js";
import { TombActions } from "../tomb/actions.js";
import { Utils } from "../utils.js";

export function addPreferencesSection(player, form, visible) {
	const config = Config.get(player);

	const notify = Helpers.getBooleanValue(config.notifyOnIntrusion);
	form.toggle(Utils.translate("form.notifyOnIntrusion"), notify, {
		visible,
		description: Helpers.getToggleDescription(notify, "form.notifyOnIntrusion.description"),
	});
	form.spacer({ visible });

	const teleport = Helpers.getDropdownValue(
		config.teleportTier,
		CONFIG_OPTIONS.teleportTier,
		"form.teleportTier",
	);
	const teleportVisible = Helpers.getVisibleValue(
		[visible],
		() => visible.getData() && Config.get().teleportMode === "chance",
	);
	form.dropdown(Utils.translate("form.teleportTier"), teleport.index, teleport.options, {
		visible: teleportVisible,
		description: Helpers.getDropdownDescription(
			teleport.index,
			CONFIG_OPTIONS.teleportTier,
			"form.teleportTier.description",
		),
	});
	form.spacer({ visible: teleportVisible });

	const hud = Helpers.getDropdownValue(config.hudMode, CONFIG_OPTIONS.hudMode, "form.hudMode");
	form.dropdown(Utils.translate("form.hudMode"), hud.index, hud.options, {
		visible,
		description: Utils.translate("form.hudMode.description"),
	});

	return () => {
		Config.set(
			{
				notifyOnIntrusion: notify.getData(),
				teleportTier: CONFIG_OPTIONS.teleportTier[teleport.index.getData()],
				hudMode: CONFIG_OPTIONS.hudMode[hud.index.getData()],
			},
			player,
		);
	};
}

export function addTrackerSection(player, form, visible) {
	const config = Config.get(player);
	const tombs = Tombs.getTombsByOwner(player.id);

	const values = ["recent", "nearest", ...tombs.map((tomb) => tomb.tombId)];
	const targets = [tombs.at(-1), Tombs.getNearest(player, tombs), ...tombs];
	const index = Helpers.getNumberValue(Math.max(values.indexOf(config.trackingMode), 0));

	form.dropdown(
		Utils.translate("form.trackingMode"),
		index,
		values.map((value, i) => ({
			label:
				i < 2 ? Utils.translate(`form.trackingMode.${value}`) : Helpers.getTombLabel(tombs[i - 2]),
			value: i,
		})),
		{ visible },
	);
	form.spacer({ visible });
	Helpers.addSwitchLabels(
		form,
		index,
		targets.map((tomb) => Helpers.getTombInfo(player, tomb)),
		visible,
	);

	const canTeleport = Helpers.getVisibleValue(
		[visible, index],
		() => visible.getData() && targets[index.getData()]?.teleportAvailable === true,
	);
	form.spacer({ visible: canTeleport });
	form.button(
		Utils.translate("form.tracker.teleport"),
		() => {
			teleportToTomb(player, targets[index.getData()]);
			form.close();
		},
		{ visible: canTeleport },
	);

	return () => {
		Config.set({ trackingMode: values[index.getData()] }, player);
	};
}

function teleportToTomb(player, tomb) {
	if (!tomb || !Tombs.getTomb(tomb.tombId)?.teleportAvailable) return;
	system.run(() => {
		Tombs.updateTomb(tomb.tombId, { teleportAvailable: false });
		TombActions.teleport(player, tomb, () => player.sendMessage(Utils.translate("message.tomb.teleported")));
	});
}

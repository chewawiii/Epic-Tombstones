/**
 * Secciones del menú para operadores.
 * addSettingsSection (ajustes del mundo), addGravesSection (todas las tumbas).
 */
import { system } from "@minecraft/server";
import { CONFIG_OPTIONS, CURSE_EFFECTS } from "../data/config.js";
import { Config } from "../data/store.js";
import { Tombs } from "../data/tombs.js";
import { Helpers } from "./helpers.js";
import { TombActions } from "../tomb/actions.js";
import { Utils } from "../utils.js";

export function addSettingsSection(form, visible) {
	const config = Config.get();

	const announcement = Helpers.getDropdownValue(
		config.announcementMode,
		CONFIG_OPTIONS.announcementMode,
		"form.announcementMode",
	);
	form.dropdown(Utils.translate("form.announcementMode"), announcement.index, announcement.options, {
		visible,
		description: Utils.translate("form.announcementMode.description"),
	});
	form.spacer({ visible });

	const maxTombs = Helpers.getNumberValue(config.maxTombsPerPlayer);
	const tombsVisible = Helpers.getVisibleValue(
		[visible, maxTombs],
		() => visible.getData() && maxTombs.getData() > 0,
	);
	form.slider(Utils.translate("form.maxTombsPerPlayer"), maxTombs, 0, 10, {
		visible,
		description: Helpers.getDescriptionValue(maxTombs, (value) =>
			value === 0 ? "form.maxTombsPerPlayer.unlimited" : "form.maxTombsPerPlayer.description",
		),
	});
	const limit = Helpers.getDropdownValue(
		config.onLimitReached,
		CONFIG_OPTIONS.onLimitReached,
		"form.onLimitReached",
	);
	form.dropdown(Utils.translate("form.onLimitReached"), limit.index, limit.options, {
		visible: tombsVisible,
		description: Utils.translate("form.onLimitReached.description"),
	});
	const notifyOnLimit = Helpers.getBooleanValue(config.notifyOnLimitReached);
	form.toggle(Utils.translate("form.notifyOnLimitReached"), notifyOnLimit, {
		visible: tombsVisible,
		description: Utils.translate("form.notifyOnLimitReached.description"),
	});
	form.spacer({ visible });

	const xp = Helpers.getNumberValue(config.xpRetentionPercent);
	form.slider(Utils.translate("form.xpRetention"), xp, 0, 100, {
		visible,
		description: Utils.translate("form.xpRetention.description"),
	});
	form.spacer({ visible });

	const savedClaimed = Math.round(config.claimedDurationTicks / 20 / 60);
	const claimedDuration = Helpers.getNumberValue(Math.min(10, Math.max(1, savedClaimed)));
	form.slider(Utils.translate("form.claimedDuration"), claimedDuration, 1, 10, {
		visible,
		description: Utils.translate("form.claimedDuration.description"),
	});
	form.spacer({ visible });

	const teleportMode = Helpers.getDropdownValue(
		config.teleportMode,
		CONFIG_OPTIONS.teleportMode,
		"form.teleportMode",
	);
	form.dropdown(Utils.translate("form.teleportMode"), teleportMode.index, teleportMode.options, {
		visible,
		description: Helpers.getDropdownDescription(
			teleportMode.index,
			CONFIG_OPTIONS.teleportMode,
			"form.teleportMode.description",
		),
	});
	form.spacer({ visible });

	const protection = Helpers.getBooleanValue(config.activateProtection);
	form.toggle(Utils.translate("form.activateProtection"), protection, {
		visible,
		description: Helpers.getToggleDescription(protection, "form.activateProtection.description"),
	});
	const savedMinutes = Math.round(config.protectionDurationTicks / 20 / 60);
	const protectionMinutes = Helpers.getNumberValue(Math.min(60, Math.max(10, savedMinutes)));
	const durationVisible = Helpers.getVisibleValue(
		[visible, protection],
		() => visible.getData() && protection.getData(),
	);
	form.slider(Utils.translate("form.protectionDurationMinutes"), protectionMinutes, 10, 60, {
		visible: durationVisible,
		description: Utils.translate("form.protectionDurationMinutes.description"),
	});
	const byPass = Helpers.getBooleanValue(config.operatorBypassProtection);
	form.toggle(Utils.translate("form.operatorBypassProtection"), byPass, {
		visible: durationVisible,
		description: Helpers.getToggleDescription(byPass, "form.operatorBypassProtection.description"),
	});
	form.spacer({ visible: visible });

	const curse = Helpers.getBooleanValue(config.activateCurses);
	form.toggle(Utils.translate("form.activateCurses"), curse, {
		visible,
		description: Helpers.getDescriptionFrom(
			[curse, protection],
			() =>
				`form.activateCurses.description.${curse.getData() ? "on" : "off"}.${protection.getData() ? "on" : "off"}`,
		),
	});
	const visibleCurse = Helpers.getVisibleValue(
		[visible, curse],
		() => visible.getData() && curse.getData(),
	);
	const tier = Helpers.getDropdownValue(config.curseTier, CONFIG_OPTIONS.curseTier, "form.curseTier");
	form.dropdown(Utils.translate("form.curseTier"), tier.index, tier.options, {
		visible: visibleCurse,
		description: Helpers.getDropdownDescription(
			tier.index,
			CONFIG_OPTIONS.curseTier,
			"form.curseTier.description",
		),
	});
	const curseType = Helpers.getDropdownValue(
		config.curseType,
		CONFIG_OPTIONS.curseType,
		"form.curseType",
	);
	form.dropdown(Utils.translate("form.curseType"), curseType.index, curseType.options, {
		visible: visibleCurse,
		description: Helpers.getDropdownDescription(
			curseType.index,
			CONFIG_OPTIONS.curseType,
			"form.curseType.description",
		),
	});
	const effectOptions = ["random", ...CURSE_EFFECTS];
	const curseEffect = Helpers.getDropdownValue(config.curseEffect, effectOptions, "form.curseEffect");
	form.dropdown(Utils.translate("form.curseEffect"), curseEffect.index, curseEffect.options, {
		visible: visibleCurse,
		description: Utils.translate("form.curseEffect.description"),
	});
	const curseBypass = Helpers.getBooleanValue(config.operatorBypassCurse);
	form.toggle(Utils.translate("form.operatorBypassCurse"), curseBypass, {
		visible: visibleCurse,
		description: Helpers.getToggleDescription(curseBypass, "form.operatorBypassCurse.description"),
	});

	return () => {
		Config.set({
			announcementMode: CONFIG_OPTIONS.announcementMode[announcement.index.getData()],
			maxTombsPerPlayer: maxTombs.getData(),
			onLimitReached: CONFIG_OPTIONS.onLimitReached[limit.index.getData()],
			notifyOnLimitReached: notifyOnLimit.getData(),
			xpRetentionPercent: xp.getData(),
			claimedDurationTicks: claimedDuration.getData() * 60 * 20,
			teleportMode: CONFIG_OPTIONS.teleportMode[teleportMode.index.getData()],
			activateProtection: protection.getData(),
			protectionDurationTicks: protectionMinutes.getData() * 60 * 20,
			operatorBypassProtection: byPass.getData(),
			activateCurses: curse.getData(),
			curseTier: CONFIG_OPTIONS.curseTier[tier.index.getData()],
			curseType: CONFIG_OPTIONS.curseType[curseType.index.getData()],
			curseEffect: effectOptions[curseEffect.index.getData()],
			operatorBypassCurse: curseBypass.getData(),
		});
	};
}

export function addGravesSection(player, form, visible) {
	const owners = getOwners();
	if (owners.length === 0) {
		form.label(Utils.translate("form.graves.noTombs"), { visible });
		return;
	}

	const selected = Helpers.getNumberValue(0);
	form.dropdown(
		Utils.translate("form.graves.player"),
		selected,
		owners.map((owner, i) => ({ label: { text: `${owner.name} (${owner.tombs.length})` }, value: i })),
		{ visible },
	);

	owners.forEach((owner, i) => {
		const ownerVisible = Helpers.getVisibleValue(
			[visible, selected],
			() => visible.getData() && selected.getData() === i,
		);
		const index = Helpers.getNumberValue(0);

		if (owner.tombs.length > 1) {
			form.dropdown(
				Utils.translate("form.graves.tomb"),
				index,
				owner.tombs.map((tomb, j) => ({ label: Helpers.getTombLabel(tomb), value: j })),
				{ visible: ownerVisible },
			);
			form.spacer({ visible: ownerVisible });
		}

		Helpers.addSwitchLabels(
			form,
			index,
			owner.tombs.map((tomb) => Helpers.getTombInfo(player, tomb)),
			ownerVisible,
		);
		form.spacer({ visible: ownerVisible });
		form.button(
			Utils.translate("form.graves.teleport"),
			() => system.run(() => TombActions.teleport(player, owner.tombs[index.getData()])),
			{ visible: ownerVisible },
		);
	});
}

function getOwners() {
	const ownerIds = new Set(Tombs.getAllTombs().map((tomb) => tomb.ownerId));
	return [...ownerIds]
		.map((ownerId) => {
			const tombs = Tombs.getTombsByOwner(ownerId);
			return { name: tombs[0]?.ownerName, tombs };
		})
		.filter((owner) => owner.tombs.length > 0)
		.sort((a, b) => a.name.localeCompare(b.name));
}

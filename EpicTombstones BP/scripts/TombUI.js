import { CommandPermissionLevel, Player, PlayerPermissionLevel, system, world } from "@minecraft/server";

import { CustomForm, ObservableBoolean, ObservableNumber } from "@minecraft/server-ui";

import { TombManager } from "./TombManager.js";

import {
	PREFIX,
	CURSE_EFFECTS_TYPES,
	CURSE_ENTITIES_TYPES,
	CURSE_LEVELS,
	ITEM_RATE,
} from "./TombConfig.js";

import { translate } from "./TombIndex.js";
import { openTombById } from "./TombRecovery.js";

system.beforeEvents.startup.subscribe(({ customCommandRegistry }) => {
	customCommandRegistry.registerCommand(
		{
			name: "ets:settings",
			description: "Open epic tombstones settings menu",
			permissionLevel: CommandPermissionLevel.Any,
			cheatsRequired: false,
		},
		(origin) => {
			if (!origin.sourceEntity) return;

			system.run(() => {
				tombsForm(origin.sourceEntity);
			});
		},
	);
});

function booleanValue(value) {
	return new ObservableBoolean(value, {
		clientWritable: true,
	});
}

function numberValue(value) {
	return new ObservableNumber(value, {
		clientWritable: true,
	});
}

function dropdownValue(values, currentValue, translatePrefix) {
	return {
		index: numberValue(values.indexOf(currentValue)),

		options: values.map((value, index) => ({
			label: translate(`${translatePrefix}.${value}`),
			value: index,
		})),
	};
}

function isOperator(player) {
	return player.playerPermissionLevel === PlayerPermissionLevel.Operator;
}

function tombsForm(player) {
	const form = new CustomForm(player, translate("form.title"));

	const operator = isOperator(player);

	const sectionOptions = [];

	if (operator) {
		sectionOptions.push({
			label: translate("form.section.system"),
			value: 0,
		});
	}

	sectionOptions.push({
		label: translate("form.section.player"),
		value: operator ? 1 : 0,
	});

	if (operator) {
		sectionOptions.push({
			label: "Tombs",
			value: 2,
		});
	}

	sectionOptions.push({
		label: translate("form.section.changelog"),
		value: operator ? 3 : 1,
	});

	const defaultSection = operator ? 3 : 1;

	const activeSection = numberValue(defaultSection);

	const systemOpen = booleanValue(false);
	const playerOpen = booleanValue(false);
	const tombsOpen = booleanValue(false);
	const changelogOpen = booleanValue(true);

	activeSection.subscribe((value) => {
		systemOpen.setData(operator && value === 0);

		playerOpen.setData(operator ? value === 1 : value === 0);

		tombsOpen.setData(operator && value === 2);

		changelogOpen.setData(operator ? value === 3 : value === 1);
	});

	form.dropdown(translate("form.section.dropdown"), activeSection, sectionOptions);

	form.spacer();

	const saves = [];

	if (operator) {
		const save = systemForm(player, form, systemOpen);

		saves.push(save);
	}

	saves.push(playerForm(player, form, playerOpen));

	if (operator) {
		tombsSection(player, form, tombsOpen);
	}

	changelogForm(form, changelogOpen);

	form.show().then(() => {
		for (const save of saves) {
			save();
		}
	});
}

function systemForm(player, form, open) {
	const config = TombManager.getSystemConfig();

	const saves = [];

	(function generalSection() {
		const announceDeath = booleanValue(config.announceDeath);

		const maxTombs = numberValue(config.maxTombsPerPlayer);

		form.toggle(translate("form.annDeath.toggle"), announceDeath, {
			visible: open,
		});

		form.slider(translate("form.maxTombs.slider"), maxTombs, 2, 10, {
			description: translate("form.maxTombs.tooltip"),

			visible: open,
		});

		saves.push(() => {
			config.announceDeath = announceDeath.getData();

			config.maxTombsPerPlayer = maxTombs.getData();
		});
	})();

	(function protectionSection() {
		const activateProte = booleanValue(config.activateProtection);

		const protectionVisible = booleanValue(config.activateProtection && open.getData());

		open.subscribe((value) => {
			protectionVisible.setData(value && activateProte.getData());
		});

		activateProte.subscribe((value) => {
			protectionVisible.setData(value && open.getData());
		});

		const protectionDuration = numberValue(config.protectionDuration);

		const bypassProtection = booleanValue(config.operatorBypassProtection);

		form.spacer({
			visible: open,
		});

		form.toggle(translate("form.protection.toggle"), activateProte, {
			visible: open,
		});

		form.slider(translate("form.duration.slider"), protectionDuration, 5, 20, {
			description: translate("form.duration.tooltip"),

			visible: protectionVisible,
		});

		form.toggle(translate("form.bypass.toggle"), bypassProtection, {
			visible: protectionVisible,
		});

		saves.push(() => {
			config.activateProtection = activateProte.getData();

			config.protectionDuration = protectionDuration.getData();

			config.operatorBypassProtection = bypassProtection.getData();
		});
	})();

	(function curseSection() {
		const activateIntruderCurse = booleanValue(config.activateIntruderCurse);

		const curseVisible = booleanValue(config.activateIntruderCurse && open.getData());

		open.subscribe((value) => {
			curseVisible.setData(value && activateIntruderCurse.getData());
		});

		activateIntruderCurse.subscribe((value) => {
			curseVisible.setData(value && open.getData());
		});

		const curseLevel = dropdownValue(CURSE_LEVELS, config.intruderCurseLevel, "form.curseLevel");

		const curseEntities = dropdownValue(
			CURSE_ENTITIES_TYPES,
			config.intruderCurseEntityType,
			"form.entity",
		);

		const curseEffects = dropdownValue(
			CURSE_EFFECTS_TYPES,
			config.intruderCurseEffectType,
			"form.effect",
		);

		form.spacer({
			visible: open,
		});

		form.toggle(translate("form.curse.toggle"), activateIntruderCurse, {
			visible: open,
		});

		form.dropdown(translate("form.curseLevel.dropdown"), curseLevel.index, curseLevel.options, {
			visible: curseVisible,
		});

		form.dropdown(translate("form.curseEntity.dropdown"), curseEntities.index, curseEntities.options, {
			visible: curseVisible,
		});

		form.dropdown(translate("form.curseEffect.dropdown"), curseEffects.index, curseEffects.options, {
			visible: curseVisible,
		});

		saves.push(() => {
			config.activateIntruderCurse = activateIntruderCurse.getData();

			config.intruderCurseLevel = CURSE_LEVELS[curseLevel.index.getData()];

			config.intruderCurseEntityType = CURSE_ENTITIES_TYPES[curseEntities.index.getData()];

			config.intruderCurseEffectType = CURSE_EFFECTS_TYPES[curseEffects.index.getData()];
		});
	})();

	return () => {
		for (const save of saves) {
			save();
		}

		world.setDynamicProperty(PREFIX, JSON.stringify(config));
	};
}

function playerForm(player, form, open) {
	const config = TombManager.getPlayerConfig(player);

	const itemChance = dropdownValue(ITEM_RATE, config.itemChanceRate, "form.itemChance");

	const showHud = booleanValue(config.showHud);

	const showLocatorBar = booleanValue(config.showLocatorBar);

	form.dropdown(translate("form.itemChance.dropdown"), itemChance.index, itemChance.options, {
		visible: open,
	});

	form.toggle(translate("form.hud.toggle"), showHud, {
		visible: open,
	});

	form.toggle(translate("form.locatorbar.toggle"), showLocatorBar, {
		visible: open,
	});

	return () => {
		config.itemChanceRate = ITEM_RATE[itemChance.index.getData()];

		config.showHud = showHud.getData();

		config.showLocatorBar = showLocatorBar.getData();

		player.setDynamicProperty(PREFIX, JSON.stringify(config));
	};
}

function tombsSection(player, form, open) {
	form.label("Manage all saved tombs.", {
		visible: open,
	});

	form.button(
		"Manage Tombs",
		() => {
			system.run(() => {
				form.close();
				showTombsForm(player);
			});
		},
		{
			visible: open,
		},
	);
}

function getAllTombs() {
	const tombs = [];

	for (const tombId of world.getDynamicPropertyIds()) {
		const raw = world.getDynamicProperty(tombId);

		if (typeof raw !== "string") {
			continue;
		}

		let tomb;

		try {
			tomb = JSON.parse(raw);
		} catch {
			continue;
		}

		if (!tomb?.ownerName) {
			continue;
		}

		if (tomb.savedXp === undefined) {
			continue;
		}

		if (tomb.protectEnd === undefined) {
			continue;
		}

		const separator = tombId.indexOf(":");

		if (separator === -1) {
			continue;
		}

		const dimensionName = tombId.slice(0, separator);

		const rawLocation = tombId.slice(separator + 1);

		const coords = rawLocation.split("_").map(Number);

		if (coords.length !== 3 || coords.some((value) => Number.isNaN(value))) {
			continue;
		}

		const [x, y, z] = coords;

		tombs.push({
			tombId,
			dimensionName,
			x,
			y,
			z,
			...tomb,
		});
	}

	return tombs;
}

function showTombsForm(player) {
	if (!isOperator(player)) {
		return;
	}

	const tombs = getAllTombs();

	const form = new CustomForm(player, "Manage Tombs");

	if (tombs.length === 0) {
		form.label("No saved tombs.");

		form.spacer();

		form.button("Back", () => {
			system.run(() => {
				tombsForm(player);
			});
		});

		form.show();
		return;
	}

	form.label(`Saved Tombs: ${tombs.length}`);

	form.spacer();

	for (const tomb of tombs) {
		form.button(`${tomb.ownerName}\n${tomb.dimensionName}: ${tomb.x}, ${tomb.y}, ${tomb.z}`, () => {
			system.run(() => {
				form.close();
				showTombForm(player, tomb);
			});
		});
	}

	form.spacer();

	form.button("Back", () => {
		system.run(() => {
			form.close();
			tombsForm(player);
		});
	});

	form.show();
}

function showTombForm(player, tomb) {
	if (!isOperator(player)) {
		return;
	}

	const raw = world.getDynamicProperty(tomb.tombId);

	if (typeof raw !== "string") {
		system.run(() => {
			form.close();
			showTombsForm(player);
		});

		return;
	}

	let data;

	try {
		data = JSON.parse(raw);
	} catch {
		system.run(() => {
			form.close();
			showTombsForm(player);
		});

		return;
	}

	const remainingTicks = Math.max((data.protectEnd ?? 0) - system.currentTick, 0);

	const remainingSeconds = Math.ceil(remainingTicks / 20);

	const minutes = Math.floor(remainingSeconds / 60);

	const seconds = remainingSeconds % 60;

	const protection = remainingTicks > 0 ? `${minutes}m ${seconds}s` : "Expired";

	const form = new CustomForm(player, `${data.ownerName}'s Tomb`);

	form.label(
		`Owner: ${data.ownerName}\n` +
			`Dimension: ${tomb.dimensionName}\n` +
			`Location: ${tomb.x}, ${tomb.y}, ${tomb.z}\n` +
			`XP: ${data.savedXp ?? 0}\n` +
			`Items: ${data.structureId ? "Yes" : "No"}\n` +
			`Protection: ${protection}`,
	);

	form.spacer();

	form.button("Teleport", () => {
		system.run(() => {
			teleportToTomb(player, tomb);
		});
	});

	form.button("Open", () => {
		system.run(() => {
			form.close();
			openTombById(player, tomb.tombId);
		});
	});

	form.spacer();

	form.button("Back", () => {
		system.run(() => {
			form.close();
			showTombsForm(player);
		});
	});

	form.show();
}

function teleportToTomb(player, tomb) {
	const dimension = world.getDimension(tomb.dimensionName);

	player.teleport(
		{
			x: tomb.x + 0.5,
			y: tomb.y + 1,
			z: tomb.z + 0.5,
		},
		{
			dimension,
		},
	);
}

function changelogForm(form, open) {
	form.label(translate("form.changelog.label"), {
		visible: open,
	});
}

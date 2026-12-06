/**
 * Ayudas para armar los menús: valores observables, descripciones y datos de tumbas.
 * Helpers.
 */
import { system } from "@minecraft/server";
import { ObservableBoolean, ObservableNumber, ObservableUIRawMessage } from "@minecraft/server-ui";
import { Tombs } from "../data/tombs.js";
import { Utils } from "../utils.js";

export class Helpers {
	static getBooleanValue(value) {
		return new ObservableBoolean(value, { clientWritable: true });
	}

	static getNumberValue(value) {
		return new ObservableNumber(value, { clientWritable: true });
	}

	static getDropdownValue(selected, options, tag) {
		return {
			index: Helpers.getNumberValue(Math.max(options.indexOf(selected), 0)),
			options: options.map((option, index) => ({
				label: Utils.translate(`${tag}.${option}`),
				value: index,
			})),
		};
	}

	static getVisibleValue(sources, condition) {
		const visible = Helpers.getBooleanValue(condition());
		const update = () => visible.setData(condition());

		for (const source of sources) source.subscribe(update);

		return visible;
	}

	static addSwitchLabels(form, index, texts, visible) {
		texts.forEach((text, i) => {
			const shown = Helpers.getVisibleValue(
				[visible, index],
				() => visible.getData() && index.getData() === i,
			);
			form.label(text, { visible: shown });
		});
	}

	static getDescriptionFrom(sources, getKey) {
		const getText = () => Utils.translate(getKey());
		const description = new ObservableUIRawMessage(getText());
		for (const source of sources) source.subscribe(() => description.setData(getText()));
		return description;
	}

	static getDescriptionValue(source, getKey) {
		return Helpers.getDescriptionFrom([source], () => getKey(source.getData()));
	}

	static getDropdownDescription(index, options, tag) {
		return Helpers.getDescriptionValue(index, (value) => `${tag}.${options[value]}`);
	}

	static getToggleDescription(toggle, tag) {
		return Helpers.getDescriptionValue(toggle, (value) => `${tag}.${value ? "on" : "off"}`);
	}

	static getTombLabel(tomb) {
		return Utils.translate("form.tracker.option", [
			Utils.formatTicks(system.currentTick - tomb.createdAt),
			...Utils.coords(tomb.location),
			Utils.dimensionName(tomb.dimension),
		]);
	}

	static getTombInfo(player, tomb) {
		if (!tomb) return Utils.translate("form.tracker.noTombs");

		const left = tomb.protectEnd - system.currentTick;
		const sameDimension = player.dimension.id === tomb.dimension;

		const lines = [
			Utils.translate("form.tracker.id", [tomb.tombId]),
			Utils.translate("form.tracker.dimension", [Utils.dimensionName(tomb.dimension)]),
			Utils.translate("form.tracker.coordinates", Utils.coords(tomb.location)),
			Utils.translate("form.tracker.protection", [left > 0 ? Utils.formatTicks(left) : "-"]),
			Utils.translate("form.tracker.distance", [
				sameDimension ? String(Math.floor(Tombs.getDistance(player, tomb))) : "-",
			]),
			getXpLine(tomb.xpSaved),
		];
		return { rawtext: lines.flatMap((line, i) => (i ? [{ text: "\n" }, line] : [line])) };
	}
}

function getXpLine(xp) {
	const { levels, points } = Utils.xpToLevels(xp ?? 0);
	return Utils.translate("form.tomb.xp", [String(levels), String(points)]);
}

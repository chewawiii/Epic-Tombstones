/**
 * Menú principal de /ets y sus secciones.
 * showMainForm, FORM_SECTIONS, SECTION_NAMES.
 */
import { CustomForm } from "@minecraft/server-ui";
import { addGravesSection, addSettingsSection } from "./admin.js";
import { Helpers } from "./helpers.js";
import { addPreferencesSection, addTrackerSection } from "./player.js";
import { Utils } from "../utils.js";

export const FORM_SECTIONS = {
	title: Utils.translate("form.title"),
	section: Utils.translate("form.section"),
	new: Utils.translate("form.news"),
	news: { label: Utils.translate("form.section.news"), index: 0 },
	preferences: { label: Utils.translate("form.section.preferences"), index: 1 },
	tracker: { label: Utils.translate("form.section.tracker"), index: 2 },
	settings: { label: Utils.translate("form.section.settings"), index: 3, op: true },
	graves: { label: Utils.translate("form.section.graves"), index: 4, op: true },
};

export const SECTION_NAMES = Object.keys(FORM_SECTIONS).filter((key) => FORM_SECTIONS[key].index !== undefined);

export function showMainForm(player, initial = 0) {
	const form = new CustomForm(player, FORM_SECTIONS.title).closeButton();
	const available = Object.values(FORM_SECTIONS)
		.filter((section) => section.index !== undefined && (!section.op || Utils.isOperator(player)))
		.map((section) => ({ label: section.label, value: section.index }));

	const initialSection = available.some((section) => section.value === initial)
		? initial
		: available[0].value;
	const active = Helpers.getNumberValue(initialSection);
	const visibility = new Map(
		available.map((s) => [
			s.value,
			Helpers.getVisibleValue([active], () => active.getData() === s.value),
		]),
	);

	form.dropdown(FORM_SECTIONS.section, active, available);
	form.spacer();

	const saves = [];

	form.label(FORM_SECTIONS.new, { visible: visibility.get(FORM_SECTIONS.news.index) });

	saves.push(addPreferencesSection(player, form, visibility.get(FORM_SECTIONS.preferences.index)));

	saves.push(addTrackerSection(player, form, visibility.get(FORM_SECTIONS.tracker.index)));

	if (Utils.isOperator(player)) {
		saves.push(addSettingsSection(form, visibility.get(FORM_SECTIONS.settings.index)));
		addGravesSection(player, form, visibility.get(FORM_SECTIONS.graves.index));
	}

	form
		.show()
		.then(() => saves.forEach((save) => save()))
		.catch((e) => console.warn(e));
}

import { Strings } from "../../data/strings.js";
import { Theme } from "../../utils/theme.js";
import { TopBarView } from "./view.js";

export const TopBar = {
	init,
	setActiveTab
};

const TAB_IDS = /** @type {const} */ (["main", "schedule", "catalog"]);

/** @type {((tab: string) => void) | null} */
let changeTabHandler = null;

/**
 * @param {HTMLElement} container
 * @param {(tab: string) => void} onTabChange
 * @param {string} [initialTab="main"]
 */
function init(container, onTabChange, initialTab = "main") {

	changeTabHandler = onTabChange;

	const tabs = TAB_IDS.map((id) => ({
		id,
		label: Strings.localize(Strings.data.tabs[id])
	}));

	const currentTheme = Theme.getTheme();

	TopBarView.init(
		container,
		tabs,
		Strings.languages,
		Strings.localize(Strings.data.theme[currentTheme]),
		handleSelectTab,
		handleToggleTheme,
		(selectedLang) => Strings.setLang(selectedLang)
	);

	setActiveTab(initialTab);
}

function handleToggleTheme() {

	const nextTheme = Theme.toggle();

	TopBarView.setThemeLabel(
		Strings.localize(Strings.data.theme[nextTheme])
	);
}

/**
 * @param {string} tab
 */
function handleSelectTab(tab) {

	setActiveTab(tab);

	if (changeTabHandler) changeTabHandler(tab);
}

/**
 * @param {string} tab
 */
function setActiveTab(tab) {

	TopBarView.setActiveTab(tab);
}
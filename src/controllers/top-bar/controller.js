import { I18n } from '../../utils/i18n.js';
import { Theme } from '../../utils/theme.js';
import { TopBarView } from './view.js';

export const TopBar = {
	init,
	setActiveTab
};

const TAB_IDS = ['main', 'schedule', 'catalog'];

/** @type {((tab: string) => void) | null} */
let changeTabHandler = null;

let activeLang = 'en';

/**
 * @param {HTMLElement} container
 * @param {string} lang
 * @param {(tab: string) => void} onTabChange
 * @param {string} [initialTab='main']
 */
function init(container, lang, onTabChange, initialTab = 'main') {
	activeLang = lang;
	changeTabHandler = onTabChange;

	const tabs = TAB_IDS.map((id) => ({
		id,
		label: I18n.t(`tabs.${id}`, lang)
	}));

	const currentTheme = Theme.getTheme();

	TopBarView.init(
		container,
		tabs,
		I18n.languages,
		lang,
		I18n.t(`theme.${currentTheme}`, lang),
		handleSelectTab,
		handleToggleTheme,
		(selectedLang) => I18n.setLang(selectedLang)
	);

	setActiveTab(initialTab);
}

function handleToggleTheme() {
	const nextTheme = Theme.toggle();
	TopBarView.setThemeLabel(I18n.t(`theme.${nextTheme}`, activeLang));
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
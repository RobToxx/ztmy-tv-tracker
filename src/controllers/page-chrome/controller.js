import { Strings } from "../../data/strings.js";
import { Theme } from "../../utils/theme.js";
import { PageChromeView } from "./view.js";

export const PageChrome = {
	initHeader,
	initFooter
};

/**
 * @typedef {{
 *   version: string,
 *   xUrl?: string,
 *   githubUrl?: string
 * }} HeaderConfig
 */

/**
 * @param {HTMLElement} target
 * @param {HeaderConfig} config
 */
function initHeader(target, config) {

	const currentTheme = Theme.getTheme();

	PageChromeView.initHeader(
		target,
		config,
		Strings.languages,
		currentTheme,
		Strings.localize(Strings.theme[currentTheme]),
		handleToggleTheme,
		(selectedLang) => Strings.setLang(selectedLang)
	);
}

/**
 * @typedef {{
 *   counterUrl?: string
 * }} FooterConfig
 */

/**
 * @param {HTMLElement} target
 * @param {FooterConfig} [config]
 */
function initFooter(target, config = {}) {

	PageChromeView.initFooter(target, config);
}

function handleToggleTheme() {

	const nextTheme = Theme.toggle();

	PageChromeView.setTheme(
		nextTheme,
		Strings.localize(Strings.theme[nextTheme])
	);
}
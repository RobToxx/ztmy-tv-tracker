import { deepFreeze } from "../utils/freeze.js";
import rawStrings from "../../data/strings.json" with { type: "json" };

const STORAGE_KEY = "ztmy-tracker-lang";
const DEFAULT_LANG = "en";

export const Strings = deepFreeze({
	lang: getLang(),
	languages: rawStrings.languages,
	data: rawStrings.strings,
	setLang,
	localize
});

document.documentElement.lang = Strings.lang;

/**
 * @param {LocalizedText?} localizedText
 * @param {Record<string, string | number>} [params]
 * @returns {string}
 */
function localize(localizedText, params) {

	if (!localizedText) return "";

	let text = localizedText[Strings.lang];

	if (!text) {
		text = localizedText[DEFAULT_LANG];
	}

	if (!params) return text;

	return text.replace(/\{(\w+)\}/g, (_, token) =>
		Object.hasOwn(params, token)? String(params[token]) : `{${token}}`
	);
}

/**
 * @param {string | null | undefined} lang
 * @returns {boolean}
 */
function isSupported(lang) {

	return typeof lang === "string" 
		&& Object.hasOwn(rawStrings.languages, lang);
}

/**
 * @returns {string}
 */
function getLang() {

	const saved = localStorage.getItem(STORAGE_KEY);

	if (saved && isSupported(saved)) {
		return saved;
	}

	const preferred = navigator.languages ?? [navigator.language];

	for (const locale of preferred) {

		if (!locale) continue;

		const normalized = locale.toLowerCase();

		if (isSupported(normalized)) return normalized;

		const base = normalized.split("-")[0];

		if (isSupported(base)) return base;
	}

	return DEFAULT_LANG;
}

/**
 * @param {string} lang
 */
function setLang(lang) {

	if (!isSupported(lang) || lang === Strings.lang) return;

	localStorage.setItem(STORAGE_KEY, lang);
	location.reload();
}
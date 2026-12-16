import { deepFreeze } from "../utils/freeze.js";
import { fetchJson } from "../utils/json.js";

const STORAGE_KEY = "ztmy-tracker-lang";
const DEFAULT_LANG = "en";

export const Strings = {
	get lang() { return currentLang; },
	get languages() { return data.languages },
	get data() { return data.strings },
	init,
	setLang,
	localize
};

/** @type {StringsData} */
let data = deepFreeze({
	languages: { [DEFAULT_LANG]: "English" },
	strings: {}
});

let currentLang = DEFAULT_LANG;

/**
* @param {string | URL} url
 */
async function init(url) {

	/** @type {StringsData} */
	const raw = await fetchJson(url);

	data = {
		languages: raw.languages ?? data.languages,
		strings: raw.strings ?? {}
	};

	currentLang = getLang();

	document.documentElement.lang = currentLang;
}

/**
 * @param {LocalizedText?} localizedText
 * @param {Record<string, string | number>} [params]
 * @returns {string}
 */
function localize(localizedText, params) {

	if (!localizedText) return "";

	let text = localizedText[currentLang];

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
		&& Object.hasOwn(data.languages, lang);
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

	if (!isSupported(lang) || lang === currentLang) return;

	localStorage.setItem(STORAGE_KEY, lang);
	location.reload();
}
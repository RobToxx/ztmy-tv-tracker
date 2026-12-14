const STORAGE_KEY = 'ztmy-tracker-lang';
const DEFAULT_LANG = 'en';
const DEFAULT_URL = new URL('../../data/i18n.json', import.meta.url);

/**
 * @typedef {{
 *   languages: Record<string, string>,
 *   strings: Record<string, unknown>
 * }} I18nPayload
 */

/** @type {I18nPayload} */
let payload = {
	languages: { [DEFAULT_LANG]: 'English' },
	strings: {}
};

export const I18n = {
	get languages() { return payload.languages; },
	init,
	isSupported,
	getLang,
	setLang,
	pick,
	t
};

/**
* @param {string | URL} [url=DEFAULT_URL]
 */
async function init(url = DEFAULT_URL) {

	const res = await fetch(url, { cache: 'no-cache' });
	
	if (!res.ok) {
		throw new Error(`Failed to load i18n dictionary (${res.status})`);
	}

	const data = /** @type {Partial<I18nPayload>} */ (await res.json());
	payload = {
		languages: data.languages ?? { [DEFAULT_LANG]: 'English' },
		strings: data.strings ?? {}
	};
}

/**
 * @param {string | null | undefined} lang
 * @returns {boolean}
 */
function isSupported(lang) {
	return typeof lang === 'string' && Object.hasOwn(payload.languages, lang);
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

		const base = normalized.split('-')[0];
		if (isSupported(base)) return base;
	}

	return DEFAULT_LANG;
}

/**
 * @param {string} lang
 */
function setLang(lang) {
	if (!isSupported(lang)) return;
	localStorage.setItem(STORAGE_KEY, lang);
	location.reload();
}

/**
 * @template T
 * @param {Record<string, T> | undefined} map
 * @param {string} lang
 * @returns {T | undefined}
 */
function pick(map, lang) {
	if (!map) return undefined;
	if (Object.hasOwn(map, lang)) return map[lang];
	if (Object.hasOwn(map, DEFAULT_LANG)) return map[DEFAULT_LANG];

	const values = Object.values(map);
	return values.length > 0 ? values[0] : undefined;
}

/**
 * @param {string} keyPath
 * @param {string} [lang=getLang()]
 * @param {Record<string, string | number>} [params]
 * @returns {string}
 */
function t(keyPath, lang = getLang(), params) {
	/** @type {unknown} */
	let cursor = payload.strings;

	for (const segment of keyPath.split('.')) {
		if (cursor && typeof cursor === 'object' && Object.hasOwn(cursor, segment)) {
			cursor = /** @type {Record<string, unknown>} */ (cursor)[segment];
		} else {
			return keyPath;
		}
	}

	if (!cursor || typeof cursor !== 'object') return keyPath;

	const raw = pick(/** @type {Record<string, string>} */ (cursor), lang);
	if (typeof raw !== 'string') return keyPath;

	if (!params) return raw;

	return raw.replace(/\{(\w+)\}/g, (_, token) =>
		Object.hasOwn(params, token) ? String(params[token]) : `{${token}}`
	);
}
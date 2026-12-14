import { Format } from '../../utils/format.js';
import { I18n } from '../../utils/i18n.js';

export const NowPlayingView = {
	init,
	renderTrack,
	renderBar
};

/**
 * @type {{
 *   root: HTMLElement,
 *   titleBtn: HTMLButtonElement,
 *   source: HTMLElement,
 *   category: HTMLElement,
 *   window: HTMLElement,
 *   progress: HTMLProgressElement,
 *   elapsed: HTMLElement,
 *   remaining: HTMLElement,
 *   duration: HTMLElement
 * } | null}
 */
let view = null;

/** @type {Intl.DateTimeFormat | null} */
let timeFormatter = null;

let activeLang = 'en';

/**
 * @param {HTMLElement} container
 * @param {() => void} onSelectTrack
 * @param {string | null | undefined} [stationId]
 * @param {string} [lang='en']
 * @param {string} [timeZone=Format.getSystemTimeZone()]
 */
function init(container, onSelectTrack, stationId, lang = 'en', timeZone = Format.getSystemTimeZone()) {

	activeLang = lang;
	timeFormatter = Format.createTimeFormatter(timeZone, lang);

	const embedSrc = stationId? `https://www.youtube.com/embed/${encodeURIComponent(stationId)}` : '';

	const root = document.createElement('section');
	root.className = 'feature-now-playing';
	root.innerHTML = `
		<h2>${I18n.t('nowPlaying.heading', activeLang)}</h2>
		<div class="np-player-wrapper">
			<iframe
				class="np-station-player"
				src="${embedSrc}"
				title="ZTMY TV Station"
				allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
				allowfullscreen
			></iframe>
		</div>
		<div data-role="category" class="np-category"></div>
		<button type="button" data-role="title" class="np-title">-</button>
		<div data-role="source" class="np-source"></div>
		<div data-role="window" class="np-window"></div>
		<progress data-role="progress" value="0" max="100"></progress>
		<div class="np-timers">
			<span data-role="elapsed">00:00</span>
			<span data-role="remaining">-00:00</span>
			<span data-role="duration">00:00</span>
		</div>
	`;

	const titleBtn = /** @type {HTMLButtonElement} */ (root.querySelector('[data-role="title"]'));
	titleBtn.addEventListener('click', onSelectTrack);

	container.appendChild(root);

	view = {
		root,
		titleBtn,
		source: /** @type {HTMLElement} */ (root.querySelector('[data-role="source"]')),
		category: /** @type {HTMLElement} */ (root.querySelector('[data-role="category"]')),
		window: /** @type {HTMLElement} */ (root.querySelector('[data-role="window"]')),
		progress: /** @type {HTMLProgressElement} */ (root.querySelector('[data-role="progress"]')),
		elapsed: /** @type {HTMLElement} */ (root.querySelector('[data-role="elapsed"]')),
		remaining: /** @type {HTMLElement} */ (root.querySelector('[data-role="remaining"]')),
		duration: /** @type {HTMLElement} */ (root.querySelector('[data-role="duration"]'))
	};
}

/**
 * @param {Record<string, string>} titles
 * @param {Record<string, { name: string, description?: string }>} sourceI18n
 * @param {string} category
 * @param {number} startedAt
 * @param {number} endedAt
 * @param {number} length
 */
function renderTrack(titles, sourceI18n, category, startedAt, endedAt, length) {
	if (!view || !timeFormatter) return;

	const sourceEntry = I18n.pick(sourceI18n, activeLang);

	view.titleBtn.textContent = I18n.pick(titles, activeLang) ?? '-';
	view.source.textContent = sourceEntry ? sourceEntry.name : '';
	view.category.textContent = category;
	view.window.textContent = `${timeFormatter.format(startedAt)} – ${timeFormatter.format(endedAt)}`;
	view.duration.textContent = Format.duration(length);
}

/**
 * @param {number} elapsed
 * @param {number} length
 */
function renderBar(elapsed, length) {
	if (!view) return;

	const percent = length > 0 ? Math.min(100, Math.max(0, (elapsed / length) * 100)) : 0;
	const remaining = Math.max(0, length - elapsed);

	view.progress.value = percent;
	view.elapsed.textContent = Format.duration(elapsed);
	view.remaining.textContent = `-${Format.duration(remaining)}`;
}
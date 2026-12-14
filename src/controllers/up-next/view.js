import { Format } from '../../utils/format.js';
import { I18n } from '../../utils/i18n.js';

export const UpNextView = {
	init,
	renderList
};

/**
 * @type {{
 *   root: HTMLElement,
 *   list: HTMLOListElement
 * } | null}
 */
let view = null;

/** @type {Intl.DateTimeFormat | null} */
let timeFormatter = null;

/** @type {((trackId: string) => void) | null} */
let selectTrackHandler = null;

let activeLang = 'en';

/**
 * @param {HTMLElement} container
 * @param {number} count
 * @param {(trackId: string) => void} onSelectTrack
 * @param {string} [lang='en']
 * @param {string} [timeZone=Format.getSystemTimeZone()]
 */
function init(container, count, onSelectTrack, lang = 'en', timeZone = Format.getSystemTimeZone()) {
	activeLang = lang;
	selectTrackHandler = onSelectTrack;
	timeFormatter = Format.createTimeFormatter(timeZone, lang);

	const root = document.createElement('section');
	root.className = 'feature-up-next';
	root.innerHTML = `
		<h2>${I18n.t('upNext.heading', activeLang, { count })}</h2>
		<ol data-role="list" class="up-next-list"></ol>
	`;

	container.appendChild(root);

	view = {
		root,
		list: /** @type {HTMLOListElement} */ (root.querySelector('[data-role="list"]'))
	};
}

/**
 * @param {UpNextItem[]} items
 */
function renderList(items) {
	if (!view || !timeFormatter) return;

	const nodes = items.map((item) => createItem(item));
	view.list.replaceChildren(...nodes);
}

/**
 * @param {UpNextItem} item
 */
function createItem(item) {
	const li = document.createElement('li');
	li.className = 'up-next-item';

	const btn = document.createElement('button');
	btn.type = 'button';
	btn.className = 'up-next-btn';

	const thumbBox = document.createElement('div');
	thumbBox.className = 'up-next-thumb';
	if (item.youtubeId) {
		const img = document.createElement('img');
		img.src = `https://i.ytimg.com/vi/${encodeURIComponent(item.youtubeId)}/mqdefault.jpg`;
		img.alt = '';
		img.loading = 'lazy';
		thumbBox.appendChild(img);
	}

	const timeSpan = document.createElement('span');
	timeSpan.className = 'up-next-time';
	timeSpan.textContent = timeFormatter ? timeFormatter.format(item.startedAt) : '';

	const infoSpan = document.createElement('span');
	infoSpan.className = 'up-next-info';

	const titleSpan = document.createElement('span');
	titleSpan.className = 'up-next-title';
	titleSpan.textContent = I18n.pick(item.title, activeLang) ?? '-';

	const sourceI18n = I18n.pick(item.source?.i18n, activeLang);
	const sourceSpan = document.createElement('span');
	sourceSpan.className = 'up-next-source';
	sourceSpan.textContent = sourceI18n ? sourceI18n.name : '';

	infoSpan.append(titleSpan, sourceSpan);

	const durationSpan = document.createElement('span');
	durationSpan.className = 'up-next-duration';
	durationSpan.textContent = `(${Format.duration(item.length)})`;

	btn.append(thumbBox, timeSpan, infoSpan, durationSpan);
	btn.addEventListener('click', () => {
		if (selectTrackHandler) selectTrackHandler(item.trackId);
	});

	li.appendChild(btn);
	return li;
}
import { Format } from '../../utils/format.js';
import { I18n } from '../../utils/i18n.js';

export const AboutTrackView = {
	init,
	render,
	renderNextPlay,
	hide
};

/**
 * @type {{
 *   root: HTMLElement,
 *   title: HTMLElement,
 *   altTitle: HTMLElement,
 *   category: HTMLElement,
 *   duration: HTMLElement,
 *   nextPlay: HTMLElement,
 *   sourceName: HTMLElement,
 *   sourceMeta: HTMLElement,
 *   sourceDesc: HTMLElement,
 *   playerBox: HTMLElement,
 *   player: HTMLIFrameElement
 * } | null}
 */
let view = null;

/** @type {Intl.DateTimeFormat | null} */
let dateFormatter = null;

/** @type {Intl.DateTimeFormat | null} */
let timeFormatter = null;

let activeLang = 'en';

/**
 * @param {HTMLElement} container
 * @param {() => void} onClose
 * @param {string} [lang='en']
 * @param {string} [timeZone=Format.getSystemTimeZone()]
 */
function init(container, onClose, lang = 'en', timeZone = Format.getSystemTimeZone()) {
	activeLang = lang;
	dateFormatter = Format.createDateFormatter(timeZone, lang);
	timeFormatter = Format.createTimeFormatter(timeZone, lang);

	const root = document.createElement('aside');
	root.className = 'feature-about-track';
	root.hidden = true;
	root.innerHTML = `
		<header class="about-track-header">
			<h2>${I18n.t('aboutTrack.heading', activeLang)}</h2>
			<button type="button" data-role="close" class="about-track-close" aria-label="${I18n.t('aboutTrack.closeAria', activeLang)}">×</button>
		</header>
		<div class="about-track-body">
			<div data-role="category" class="about-track-category"></div>
			<h3 data-role="title" class="about-track-title">-</h3>
			<div data-role="alt-title" class="about-track-alt-title"></div>
			<div data-role="player-box" class="about-track-player-box" hidden>
				<iframe
					data-role="player"
					class="about-track-player"
					title="Track preview"
					allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
					allowfullscreen
				></iframe>
			</div>
			<dl class="about-track-meta">
				<dt>${I18n.t('aboutTrack.duration', activeLang)}</dt>
				<dd data-role="duration">00:00</dd>
				<dt>${I18n.t('aboutTrack.nextOnStation', activeLang)}</dt>
				<dd data-role="next-play">-</dd>
			</dl>
			<section class="about-track-source">
				<h4 data-role="source-name"></h4>
				<div data-role="source-meta" class="about-track-source-meta"></div>
				<p data-role="source-desc" class="about-track-source-desc" hidden></p>
			</section>
		</div>
	`;

	const closeBtn = /** @type {HTMLButtonElement} */ (root.querySelector('[data-role="close"]'));
	closeBtn.addEventListener('click', onClose);

	container.appendChild(root);

	view = {
		root,
		title: /** @type {HTMLElement} */ (root.querySelector('[data-role="title"]')),
		altTitle: /** @type {HTMLElement} */ (root.querySelector('[data-role="alt-title"]')),
		category: /** @type {HTMLElement} */ (root.querySelector('[data-role="category"]')),
		duration: /** @type {HTMLElement} */ (root.querySelector('[data-role="duration"]')),
		nextPlay: /** @type {HTMLElement} */ (root.querySelector('[data-role="next-play"]')),
		sourceName: /** @type {HTMLElement} */ (root.querySelector('[data-role="source-name"]')),
		sourceMeta: /** @type {HTMLElement} */ (root.querySelector('[data-role="source-meta"]')),
		sourceDesc: /** @type {HTMLElement} */ (root.querySelector('[data-role="source-desc"]')),
		playerBox: /** @type {HTMLElement} */ (root.querySelector('[data-role="player-box"]')),
		player: /** @type {HTMLIFrameElement} */ (root.querySelector('[data-role="player"]'))
	};
}

/**
 * @param {string} trackId
 * @param {Track} track
 * @param {Source | undefined} source
 * @param {number | null} nextPlayAt
 */
function render(trackId, track, source, nextPlayAt) {
	if (!view) return;

	const primaryTitle = I18n.pick(track.title, activeLang) ?? trackId;
	const secondaryTitle = Object.entries(track.title).find(
		([code, text]) => code !== activeLang && text !== primaryTitle
	)?.[1];

	view.title.textContent = primaryTitle;
	view.altTitle.textContent = secondaryTitle ?? '';
	view.category.textContent = track.category;
	view.duration.textContent = Format.duration(track.length);

	renderNextPlay(nextPlayAt);

	if (source) {
		const sourceI18n = I18n.pick(source.i18n, activeLang);
		view.sourceName.textContent = sourceI18n ? sourceI18n.name : track.sourceId;
		view.sourceMeta.textContent = `${source.type} · ${source.year}`;

		if (sourceI18n?.description) {
			view.sourceDesc.textContent = sourceI18n.description;
			view.sourceDesc.hidden = false;
		} else {
			view.sourceDesc.textContent = '';
			view.sourceDesc.hidden = true;
		}
	} else {
		view.sourceName.textContent = '';
		view.sourceMeta.textContent = '';
		view.sourceDesc.hidden = true;
	}

	if (track.youtubeId) {
		view.player.src = `https://www.youtube.com/embed/${encodeURIComponent(track.youtubeId)}`;
		view.playerBox.hidden = false;
	} else {
		view.player.removeAttribute('src');
		view.playerBox.hidden = true;
	}

	view.root.hidden = false;
}

/**
 * @param {number | null} nextPlayAt
 */
function renderNextPlay(nextPlayAt) {
	if (!view || !dateFormatter || !timeFormatter) return;

	view.nextPlay.textContent = nextPlayAt !== null
		? `${dateFormatter.format(nextPlayAt)} ${timeFormatter.format(nextPlayAt)}`
		: I18n.t('aboutTrack.notScheduled', activeLang);
}

function hide() {
	if (!view) return;
	view.player.removeAttribute('src');
	view.root.hidden = true;
}
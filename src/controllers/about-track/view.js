import { Strings } from "../../data/strings.js";
import { Format } from "../../utils/format.js";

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

/**
 * @param {HTMLElement} container
 * @param {() => void} onClose
 * @param {string} [timeZone=Format.getSystemTimeZone()]
 */
function init(container, onClose, timeZone = Format.getSystemTimeZone()) {

	dateFormatter = Format.createDateFormatter(timeZone, Strings.lang);
	timeFormatter = Format.createTimeFormatter(timeZone, Strings.lang);

	const root = document.createElement("aside");

	root.className = "feature-about-track";
	root.hidden = true;
	root.innerHTML = `
		<header class="about-track-header">
			<h2>${Strings.localize(Strings.data.aboutTrack.heading)}</h2>
			<button 
				type="button" 
				data-role="close" 
				class="about-track-close" 
				aria-label="${Strings.localize(Strings.data.aboutTrack.closeAria)}"
			>×</button>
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
				<dt>${Strings.localize(Strings.data.aboutTrack.duration)}</dt>
				<dd data-role="duration">00:00</dd>
				<dt>${Strings.localize(Strings.data.aboutTrack.nextOnStation)}</dt>
				<dd data-role="next-play">-</dd>
			</dl>
			<section class="about-track-source">
				<h4 data-role="source-name"></h4>
				<div data-role="source-meta" class="about-track-source-meta"></div>
				<p data-role="source-desc" class="about-track-source-desc" hidden></p>
			</section>
		</div>
	`;

	const closeBtn = /** @type {HTMLButtonElement} */ (root.querySelector("[data-role='close']"));
	
	closeBtn.addEventListener("click", onClose);

	container.appendChild(root);

	view = {
		root,
		title: /** @type {HTMLElement} */ (root.querySelector("[data-role='title']")),
		altTitle: /** @type {HTMLElement} */ (root.querySelector("[data-role='alt-title']")),
		category: /** @type {HTMLElement} */ (root.querySelector("[data-role='category']")),
		duration: /** @type {HTMLElement} */ (root.querySelector("[data-role='duration']")),
		nextPlay: /** @type {HTMLElement} */ (root.querySelector("[data-role='next-play']")),
		sourceName: /** @type {HTMLElement} */ (root.querySelector("[data-role='source-name']")),
		sourceMeta: /** @type {HTMLElement} */ (root.querySelector("[data-role='source-meta']")),
		sourceDesc: /** @type {HTMLElement} */ (root.querySelector("[data-role='source-desc']")),
		playerBox: /** @type {HTMLElement} */ (root.querySelector("[data-role='player-box']")),
		player: /** @type {HTMLIFrameElement} */ (root.querySelector("[data-role='player']"))
	};
}

/**
 * @param {string} trackId
 * @param {Track} track
 * @param {Source | null} source
 * @param {number | null} nextPlayAt
 */
function render(trackId, track, source, nextPlayAt) {

	if (!view) return;

	const primaryTitle = Strings.localize(track.title) ?? trackId;

	const secondaryTitle = Object.entries(track.title).find(
		([code, text]) => code !== Strings.lang && text !== primaryTitle
	)?.[1];

	view.title.textContent = primaryTitle;
	view.altTitle.textContent = secondaryTitle ?? "";
	view.category.textContent = Strings.localize(Strings.data.enums[track.category]);
	view.duration.textContent = Format.duration(track.length);

	renderNextPlay(nextPlayAt);

	if (source) {

		view.sourceName.textContent = Strings.localize(source.name);
		view.sourceMeta.textContent = `${Strings.localize(Strings.data.enums[source.type])} · ${source.year}`;

		if (source.description) {

			view.sourceDesc.textContent = Strings.localize(source.description);
			view.sourceDesc.hidden = false;

		} else {

			view.sourceDesc.textContent = "";
			view.sourceDesc.hidden = true;
		}
	} else {

		view.sourceName.textContent = "";
		view.sourceMeta.textContent = "";
		view.sourceDesc.hidden = true;
	}

	if (track.youtubeId) {

		view.player.src = `https://www.youtube.com/embed/${encodeURIComponent(track.youtubeId)}`;
		view.playerBox.hidden = false;

	} else {

		view.player.removeAttribute("src");
		view.playerBox.hidden = true;
	}

	view.root.hidden = false;
}

/**
 * @param {number | null} nextPlayAt
 */
function renderNextPlay(nextPlayAt) {

	if (!view || !dateFormatter || !timeFormatter) return;

	view.nextPlay.textContent = nextPlayAt !== null? 
		`${dateFormatter.format(nextPlayAt)} ${timeFormatter.format(nextPlayAt)}`
		: Strings.localize(Strings.data.aboutTrack.notScheduled);
}

function hide() {

	if (!view) return;

	view.player.removeAttribute("src");
	view.root.hidden = true;
}
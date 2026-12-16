import { Strings } from "../../data/strings.js";
import { Format } from "../../utils/format.js";

export const ClockView = {
	init,
	renderDate,
	renderTime
};

/**
 * @type {{
 *   root: HTMLElement,
 *   date: HTMLElement,
 *   time: HTMLElement
 * } | null}
 */
let view = null;

/** @type {Intl.DateTimeFormat | null} */
let dateFormatter = null;

/** @type {Intl.DateTimeFormat | null} */
let timeFormatter = null;

/**
 * @param {HTMLElement} container
 * @param {string} [timeZone=Format.getSystemTimeZone()]
 */
function init(container, timeZone = Format.getSystemTimeZone()) {

	dateFormatter = Format.createDateFormatter(timeZone, Strings.lang);
	timeFormatter = Format.createTimeFormatter(timeZone, Strings.lang);

	const root = document.createElement("section");

	root.className = "feature-clock";
	root.innerHTML = `
		<div class="clock-date" data-role="date"></div>
		<div class="clock-time">
			<strong data-role="time"></strong>
			<span>(${timeZone})</span>
		</div>
	`;

	container.appendChild(root);

	view = {
		root,
		date: /** @type {HTMLElement} */ (root.querySelector("[data-role='date']")),
		time: /** @type {HTMLElement} */ (root.querySelector("[data-role='time']"))
	};
}

/**
 * @param {number} timestamp
 */
function renderDate(timestamp) {

	if (!view || !dateFormatter) return;

	view.date.textContent = dateFormatter.format(timestamp);
}

/**
 * @param {number} timestamp
 */
function renderTime(timestamp) {

	if (!view || !timeFormatter) return;
	
	view.time.textContent = timeFormatter.format(timestamp);
}
import { ClockView } from './view.js';

export const Clock = {
	init,
	run
};

let nextDateUpdate = 0;

/**
 * @param {HTMLElement} container
 * @param {string} [lang='en']
 */
function init(container, lang = 'en') {
	nextDateUpdate = 0;
	ClockView.init(container, lang);
}

/**
 * @param {number} now
 */
function run(now) {
	if (now >= nextDateUpdate) {
		const nextMidnight = new Date(now);
		nextMidnight.setHours(24, 0, 0, 0);
		nextDateUpdate = nextMidnight.getTime();

		ClockView.renderDate(now);
	}

	ClockView.renderTime(now);
}
import { ClockView } from "./view.js";

export const Clock = {
	init,
	run
};

let nextDateUpdate = 0;

/**
 * @param {HTMLElement} container
 */
function init(container) {
	
	nextDateUpdate = 0;

	ClockView.init(container);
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
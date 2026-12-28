import { AboutTrack } from "../about-track/controller.js";
import { DayScheduleBuilder } from "./builder.js";
import { DayScheduleView } from "./view.js";

export const DaySchedule = {
	init,
	onShow,
	run,
	setDay
};

let dayStart = 0;
let dayEnd = 0;
let nextUpdateAt = 0;
let activeIndex = -1;
let isTracking = false;
let isFollowing = true;

/** @type {DayScheduleItem[]} */
let cachedItems = [];

/**
 * @param {HTMLElement} container
 * @param {number} [dayTimestamp=Date.now()]
 */
function init(container, dayTimestamp = Date.now()) {

	DayScheduleView.init(
		container,
		() => shiftDay(-1),
		() => shiftDay(1),
		(dateValue) => selectDateString(dateValue),
		(trackId) => AboutTrack.open(trackId),
		() => {
			isFollowing = true;
			DayScheduleView.scrollToActive(true);
		},
		(following) => {
			isFollowing = following;
		}
	);

	setDay(dayTimestamp);
}

/**
 * @param {number} dayTimestamp
 */
function setDay(dayTimestamp) {

	const start = new Date(dayTimestamp);

	start.setHours(0, 0, 0, 0);

	const end = new Date(start);

	end.setDate(end.getDate() + 1);

	dayStart = start.getTime();
	dayEnd = end.getTime();

	nextUpdateAt = 0;
	activeIndex = -1;
	isFollowing = true;

	const earliest = DayScheduleBuilder.getEarliestStart();
	const hasRecords = dayEnd > earliest;

	isTracking = hasRecords && Date.now() < dayEnd;
	cachedItems = hasRecords? DayScheduleBuilder.build(dayStart, dayEnd) : [];

	DayScheduleView.renderDay(dayStart, cachedItems, hasRecords);

	run(Date.now(), true);
}

/**
 * @param {number} deltaDays
 */
function shiftDay(deltaDays) {

	const target = new Date(dayStart);

	target.setDate(target.getDate() + deltaDays);
	setDay(target.getTime());
}

/**
 * @param {string} dateStr
 */
function selectDateString(dateStr) {

	const parts = dateStr.split("-").map(Number);

	if (parts.length !== 3 || parts.some(Number.isNaN)) return;

	const localDate = new Date(parts[0], parts[1] - 1, parts[2], 0, 0, 0, 0);

	setDay(localDate.getTime());
}

function onShow() {

	if (isFollowing) {
		DayScheduleView.scrollToActive(false);
	}
}

/**
 * @param {number} now
 * @param {boolean} [instantScroll=false]
 */
function run(now, instantScroll = false) {

	if (!isTracking || now < dayStart) return;

	if (now >= dayEnd) {

		if (isFollowing) {

			setDay(now);

			return;
		}

		isTracking = false;

		if (activeIndex !== -1) {

			activeIndex = -1;
			DayScheduleView.setActiveIndex(-1, false, false);
		}

		return;
	}

	if (now < nextUpdateAt) return;

	let foundIndex = -1;
	let nextBoundary = dayEnd;

	for (let i = 0; i < cachedItems.length; i++) {

		const item = cachedItems[i];

		if (item.kind !== "track") continue;

		if (now >= item.startedAt && now < item.endedAt) {

			foundIndex = i;
			nextBoundary = item.endedAt;

			break;
		}

		if (item.startedAt > now) {

			nextBoundary = item.startedAt;

			break;
		}
	}

	nextUpdateAt = nextBoundary;

	if (foundIndex !== activeIndex) {

		activeIndex = foundIndex;
		DayScheduleView.setActiveIndex(activeIndex, isFollowing, !instantScroll);
	}
}
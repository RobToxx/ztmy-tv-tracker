import { Strings } from "../../data/strings.js";
import { Format } from "../../utils/format.js";

export const DayScheduleView = {
	init,
	renderDay,
	setActiveIndex,
	scrollToActive
};

/**
 * @type {{
 *   root: HTMLElement,
 *   dayLabel: HTMLElement,
 *   dateInput: HTMLInputElement,
 *   emptyMsg: HTMLElement,
 *   list: HTMLOListElement,
 *   jumpBtn: HTMLButtonElement,
 *   rows: HTMLLIElement[]
 * } | null}
 */
let view = null;

/** @type {Intl.DateTimeFormat | null} */
let dateFormatter = null;

/** @type {Intl.DateTimeFormat | null} */
let timeFormatter = null;

/** @type {((trackId: string) => void) | null} */
let selectTrackHandler = null;

/** @type {((following: boolean) => void) | null} */
let followChangeHandler = null;

let currentActiveRow = -1;
let isProgrammaticScroll = false;
let scrollRaf = 0;

/**
 * @param {HTMLElement} container
 * @param {() => void} onPrevDay
 * @param {() => void} onNextDay
 * @param {(dateValue: string) => void} onPickDate
 * @param {(trackId: string) => void} onSelectTrack
 * @param {() => void} onJumpToActive
 * @param {(following: boolean) => void} onFollowChange
 * @param {string} [timeZone=Format.getSystemTimeZone()]
 */
function init(
	container,
	onPrevDay,
	onNextDay,
	onPickDate,
	onSelectTrack,
	onJumpToActive,
	onFollowChange,
	timeZone = Format.getSystemTimeZone()
) {

	selectTrackHandler = onSelectTrack;
	followChangeHandler = onFollowChange;

	dateFormatter = Format.createDateFormatter(timeZone, Strings.lang);
	timeFormatter = Format.createTimeFormatter(timeZone, Strings.lang);

	currentActiveRow = -1;
	isProgrammaticScroll = false;

	const root = document.createElement("section");

	root.className = "feature-day-schedule";
	root.innerHTML = `
		<header class="day-schedule-header">
			<div class="day-schedule-top">
				<h2>${Strings.localize(Strings.daySchedule.heading)}</h2>
				<div class="day-schedule-nav">
					<button 
						type="button" 
						data-role="prev-day" 
						aria-label="${Strings.localize(Strings.daySchedule.prevDayAria)}"
					>&lt;</button>
					<input 
						type="date" 
						data-role="date-picker" 
						aria-label="${Strings.localize(Strings.daySchedule.selectDateAria)}" />
					<button 
						type="button" 
						data-role="next-day" 
						aria-label="${Strings.localize(Strings.daySchedule.nextDayAria)}"
					>&gt;</button>
				</div>
			</div>
			<div data-role="day-label" class="day-schedule-date"></div>
		</header>
		<p 
			data-role="empty" 
			class="day-schedule-empty" 
			hidden
		>${Strings.localize(Strings.daySchedule.empty)}</p>
		<div class="day-schedule-list-wrap">
			<ol data-role="list" class="day-schedule-list"></ol>
			<button 
				type="button" 
				data-role="jump-active" 
				class="day-schedule-jump" 
				hidden
			></button>
		</div>
	`;

	const prevBtn = /** @type {HTMLButtonElement} */ (root.querySelector("[data-role='prev-day']"));
	const nextBtn = /** @type {HTMLButtonElement} */ (root.querySelector("[data-role='next-day']"));
	const dateInput = /** @type {HTMLInputElement} */ (root.querySelector("[data-role='date-picker']"));
	const list = /** @type {HTMLOListElement} */ (root.querySelector("[data-role='list']"));
	const jumpBtn = /** @type {HTMLButtonElement} */ (root.querySelector("[data-role='jump-active']"));

	prevBtn.addEventListener("click", onPrevDay);
	nextBtn.addEventListener("click", onNextDay);
	dateInput.addEventListener("change", () => {
		if (dateInput.value) onPickDate(dateInput.value);
	});

	jumpBtn.addEventListener("click", onJumpToActive);

	const markUserScroll = () => {
		isProgrammaticScroll = false;
	};

	list.addEventListener("wheel", markUserScroll, { passive: true });
	list.addEventListener("touchstart", markUserScroll, { passive: true });
	list.addEventListener("pointerdown", markUserScroll, { passive: true });

	list.addEventListener("scroll", () => {

		if (!isProgrammaticScroll && followChangeHandler) {
			followChangeHandler(false);
		}

		scheduleJumpButtonUpdate();
	}, { passive: true });

	container.appendChild(root);

	view = {
		root,
		dayLabel: /** @type {HTMLElement} */ (root.querySelector("[data-role='day-label']")),
		dateInput,
		emptyMsg: /** @type {HTMLElement} */ (root.querySelector("[data-role='empty']")),
		list,
		jumpBtn,
		rows: []
	};
}

/**
 * @param {number} dayStart
 * @param {DayScheduleItem[]} items
 * @param {boolean} hasRecords
 */
function renderDay(dayStart, items, hasRecords) {

	if (!view || !dateFormatter || !timeFormatter) return;

	view.dayLabel.textContent = dateFormatter.format(dayStart);
	view.dateInput.value = formatIsoDate(dayStart);

	currentActiveRow = -1;
	view.jumpBtn.hidden = true;

	if (!hasRecords || !items.length) {

		view.emptyMsg.hidden = false;
		view.list.hidden = true;
		view.rows = [];
		view.list.replaceChildren();

		return;
	}

	view.emptyMsg.hidden = true;
	view.list.hidden = false;

	const rows = items.map((item) =>
		item.kind === "change"? createChangeRow(item) : createTrackRow(item)
	);

	view.rows = rows;

	view.list.replaceChildren(...rows);
}

/**
 * @param {number} index
 * @param {boolean} [shouldScroll=false]
 * @param {boolean} [smooth=true]
 */
function setActiveIndex(index, shouldScroll = false, smooth = true) {

	if (!view) return;

	if (currentActiveRow >= 0 && currentActiveRow < view.rows.length) {

		view.rows[currentActiveRow].classList.remove("is-active");
		view.rows[currentActiveRow].removeAttribute("aria-current");
	}

	currentActiveRow = index;

	if (index >= 0 && index < view.rows.length) {

		view.rows[index].classList.add("is-active");
		view.rows[index].setAttribute("aria-current", "true");

		if (shouldScroll) {
			scrollToActive(smooth);
		}
	}

	updateJumpButton();
}

/**
 * @param {boolean} [smooth=true]
 */
function scrollToActive(smooth = true) {

	if (!view || currentActiveRow < 0 || currentActiveRow >= view.rows.length) return;

	const list = view.list;
	const row = view.rows[currentActiveRow];
	const targetTop = row.offsetTop - (list.clientHeight - row.offsetHeight) / 2;

	isProgrammaticScroll = true;

	list.scrollTo({
		top: Math.max(0, targetTop),
		behavior: smooth? "smooth" : "auto"
	});

	updateJumpButton();
}

function scheduleJumpButtonUpdate() {

	if (scrollRaf) return;

	scrollRaf = requestAnimationFrame(() => {

		scrollRaf = 0;
		updateJumpButton();
	});
}

function updateJumpButton() {

	if (!view) return;

	const btn = view.jumpBtn;

	if (currentActiveRow < 0 || currentActiveRow >= view.rows.length || view.list.hidden) {

		btn.hidden = true;

		return;
	}

	const listRect = view.list.getBoundingClientRect();
	const rowRect = view.rows[currentActiveRow].getBoundingClientRect();

	if (rowRect.bottom <= listRect.top) {

		btn.hidden = false;
		btn.dataset.position = "top";
		btn.textContent = "↑";
		btn.setAttribute("aria-label", "Jump to current track");
	}
	else if (rowRect.top >= listRect.bottom) {

		btn.hidden = false;
		btn.dataset.position = "bottom";
		btn.textContent = "↓";
		btn.setAttribute("aria-label", "Jump to current track");
	}
	else {

		btn.hidden = true;
	}
}

/**
 * @param {number} timestamp
 */
function formatIsoDate(timestamp) {

	const d = new Date(timestamp);
	const yyyy = d.getFullYear();
	const mm = String(d.getMonth() + 1).padStart(2, "0");
	const dd = String(d.getDate()).padStart(2, "0");

	return `${yyyy}-${mm}-${dd}`;
}

/**
 * @param {DayScheduleChangeItem} item
 */
function createChangeRow(item) {

	const li = document.createElement("li");

	li.className = "day-schedule-change";

	const timeSpan = document.createElement("span");

	timeSpan.className = "day-schedule-change-time";
	timeSpan.textContent = timeFormatter? timeFormatter.format(item.changedAt) : "";

	const labelSpan = document.createElement("span");

	labelSpan.className = "day-schedule-change-label";
	labelSpan.textContent = Strings.localize(Strings.daySchedule.playlistUpdated);

	li.append(timeSpan, labelSpan);

	if (item.note) {

		const noteSpan = document.createElement("span");

		noteSpan.className = "day-schedule-change-note";
		noteSpan.textContent = Strings.localize(item.note);

		li.append(noteSpan);
	}

	return li;
}

/**
 * @param {DayScheduleTrackItem} item
 */
function createTrackRow(item) {

	const li = document.createElement("li");

	li.className = "day-schedule-item";

	const btn = document.createElement("button");

	btn.type = "button";
	btn.className = "day-schedule-btn";

	const indicator = document.createElement("span");

	indicator.className = "day-schedule-indicator";
	indicator.setAttribute("aria-hidden", "true");

	const timeSpan = document.createElement("span");

	timeSpan.className = "day-schedule-time";
	timeSpan.textContent = timeFormatter? timeFormatter.format(item.startedAt) : "";

	const titleSpan = document.createElement("span");

	titleSpan.className = "day-schedule-title";
	titleSpan.textContent = Strings.localize(item.title);

	const durationSpan = document.createElement("span");

	durationSpan.className = "day-schedule-duration";
	durationSpan.textContent = `(${Format.duration(item.length)})`;

	btn.append(indicator, timeSpan, titleSpan, durationSpan);

	btn.addEventListener("click", () => {
		if (selectTrackHandler) selectTrackHandler(item.trackId);
	});

	li.appendChild(btn);

	return li;
}
import { Format } from '../../utils/format.js';
import { I18n } from '../../utils/i18n.js';

export const DayScheduleView = {
	init,
	renderDay,
	setActiveIndex
};

/**
 * @type {{
 *   root: HTMLElement,
 *   dayLabel: HTMLElement,
 *   dateInput: HTMLInputElement,
 *   emptyMsg: HTMLElement,
 *   list: HTMLOListElement,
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

let activeLang = 'en';
let currentActiveRow = -1;

/**
 * @param {HTMLElement} container
 * @param {() => void} onPrevDay
 * @param {() => void} onNextDay
 * @param {(dateValue: string) => void} onPickDate
 * @param {(trackId: string) => void} onSelectTrack
 * @param {string} [lang='en']
 * @param {string} [timeZone=Format.getSystemTimeZone()]
 */
function init(container, onPrevDay, onNextDay, onPickDate, onSelectTrack, lang = 'en', timeZone = Format.getSystemTimeZone()) {
	activeLang = lang;
	selectTrackHandler = onSelectTrack;
	dateFormatter = Format.createDateFormatter(timeZone, lang);
	timeFormatter = Format.createTimeFormatter(timeZone, lang);
	currentActiveRow = -1;

	const root = document.createElement('section');
	root.className = 'feature-day-schedule';
	root.innerHTML = `
		<header class="day-schedule-header">
			<div class="day-schedule-top">
				<h2>${I18n.t('daySchedule.heading', activeLang)}</h2>
				<div class="day-schedule-nav">
					<button type="button" data-role="prev-day" aria-label="${I18n.t('daySchedule.prevDayAria', activeLang)}">&lt;</button>
					<input type="date" data-role="date-picker" aria-label="${I18n.t('daySchedule.selectDateAria', activeLang)}" />
					<button type="button" data-role="next-day" aria-label="${I18n.t('daySchedule.nextDayAria', activeLang)}">&gt;</button>
				</div>
			</div>
			<div data-role="day-label" class="day-schedule-date"></div>
		</header>
		<p data-role="empty" class="day-schedule-empty" hidden>${I18n.t('daySchedule.empty', activeLang)}</p>
		<ol data-role="list" class="day-schedule-list"></ol>
	`;

	const prevBtn = /** @type {HTMLButtonElement} */ (root.querySelector('[data-role="prev-day"]'));
	const nextBtn = /** @type {HTMLButtonElement} */ (root.querySelector('[data-role="next-day"]'));
	const dateInput = /** @type {HTMLInputElement} */ (root.querySelector('[data-role="date-picker"]'));

	prevBtn.addEventListener('click', onPrevDay);
	nextBtn.addEventListener('click', onNextDay);
	dateInput.addEventListener('change', () => {
		if (dateInput.value) onPickDate(dateInput.value);
	});

	container.appendChild(root);

	view = {
		root,
		dayLabel: /** @type {HTMLElement} */ (root.querySelector('[data-role="day-label"]')),
		dateInput,
		emptyMsg: /** @type {HTMLElement} */ (root.querySelector('[data-role="empty"]')),
		list: /** @type {HTMLOListElement} */ (root.querySelector('[data-role="list"]')),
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
		item.kind === 'change' ? createChangeRow(item) : createTrackRow(item)
	);

	view.rows = rows;
	view.list.replaceChildren(...rows);
}

/**
 * @param {number} index
 */
function setActiveIndex(index) {
	if (!view) return;

	if (currentActiveRow >= 0 && currentActiveRow < view.rows.length) {
		view.rows[currentActiveRow].classList.remove('is-active');
		view.rows[currentActiveRow].removeAttribute('aria-current');
	}

	currentActiveRow = index;

	if (index >= 0 && index < view.rows.length) {
		view.rows[index].classList.add('is-active');
		view.rows[index].setAttribute('aria-current', 'true');
	}
}

/**
 * @param {number} timestamp
 */
function formatIsoDate(timestamp) {
	const d = new Date(timestamp);
	const yyyy = d.getFullYear();
	const mm = String(d.getMonth() + 1).padStart(2, '0');
	const dd = String(d.getDate()).padStart(2, '0');
	return `${yyyy}-${mm}-${dd}`;
}

/**
 * @param {DayScheduleChangeItem} item
 */
function createChangeRow(item) {
	const li = document.createElement('li');
	li.className = 'day-schedule-change';

	const timeSpan = document.createElement('span');
	timeSpan.className = 'day-schedule-change-time';
	timeSpan.textContent = timeFormatter ? timeFormatter.format(item.changedAt) : '';

	const labelSpan = document.createElement('span');
	labelSpan.className = 'day-schedule-change-label';
	labelSpan.textContent = I18n.t('daySchedule.playlistUpdated', activeLang);

	li.append(timeSpan, labelSpan);

	if (item.note) {
		const noteSpan = document.createElement('span');
		noteSpan.className = 'day-schedule-change-note';
		noteSpan.textContent = item.note;
		li.append(noteSpan);
	}

	return li;
}

/**
 * @param {DayScheduleTrackItem} item
 */
function createTrackRow(item) {
	const li = document.createElement('li');
	li.className = 'day-schedule-item';

	const btn = document.createElement('button');
	btn.type = 'button';
	btn.className = 'day-schedule-btn';

	const indicator = document.createElement('span');
	indicator.className = 'day-schedule-indicator';
	indicator.setAttribute('aria-hidden', 'true');

	const timeSpan = document.createElement('span');
	timeSpan.className = 'day-schedule-time';
	timeSpan.textContent = timeFormatter ? timeFormatter.format(item.startedAt) : '';

	const titleSpan = document.createElement('span');
	titleSpan.className = 'day-schedule-title';
	titleSpan.textContent = I18n.pick(item.title, activeLang) ?? '-';

	const durationSpan = document.createElement('span');
	durationSpan.className = 'day-schedule-duration';
	durationSpan.textContent = `(${Format.duration(item.length)})`;

	btn.append(indicator, timeSpan, titleSpan, durationSpan);
	btn.addEventListener('click', () => {
		if (selectTrackHandler) selectTrackHandler(item.trackId);
	});

	li.appendChild(btn);
	return li;
}
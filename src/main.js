import { Data } from './data/data.js';
import { I18n } from './utils/i18n.js';
import { TopBar } from './controllers/top-bar/controller.js';
import { Clock } from './controllers/clock/controller.js';
import { NowPlaying } from './controllers/now-playing/controller.js';
import { UpNext } from './controllers/up-next/controller.js';
import { DaySchedule } from './controllers/day-schedule/controller.js';
import { CurrentCatalog } from './controllers/current-catalog/controller.js';
import { AboutTrack } from './controllers/about-track/controller.js';
import { Theme } from './utils/theme.js';
import { PageChromeView } from './controllers/page-chrome/view.js';

const TICK_MS = 1000;

export const Main = {
	init
};

let activeTab = 'main';

/** @type {Record<string, HTMLElement> | null} */
let panels = null;

async function init() {

	const app = /** @type {HTMLElement | null} */ (document.querySelector('#app'));

	if (!app) return;

	Theme.init();

	try {
		await Promise.all([Data.init(), I18n.init()]);

		const lang = I18n.getLang();

		document.documentElement.lang = lang;

		PageChromeView.initHeader(app, lang);
		PageChromeView.initFooter(app, lang);

		if (!Data.playlist || !Data.timetable.length || Data.timetableLength <= 0 || Number.isNaN(Data.startTime)) {
			return;
		}

		const leftCol = document.createElement('div');
		leftCol.className = 'layout-left';

		const rightCol = document.createElement('div');
		rightCol.className = 'layout-right';

		const mainPanel = document.createElement('div');
		const schedulePanel = document.createElement('div');
		const catalogPanel = document.createElement('div');

		panels = {
			main: mainPanel,
			schedule: schedulePanel,
			catalog: catalogPanel
		};

		TopBar.init(rightCol, lang, setActiveTab, activeTab);
		rightCol.append(mainPanel, schedulePanel, catalogPanel);
		app.append(leftCol, rightCol);

		Clock.init(leftCol, lang);
		NowPlaying.init(leftCol, lang);
		UpNext.init(mainPanel, 10, lang);
		DaySchedule.init(schedulePanel, Date.now(), lang);
		CurrentCatalog.init(catalogPanel, lang);
		AboutTrack.init(app, lang);

		setActiveTab(activeTab);

		runAll(Date.now());
		setInterval(() => runAll(Date.now()), TICK_MS);

	} catch (err) {

		console.error('Error when initializing the tracker: ', err);
		renderError(app, 'Failed to load tracker data. Please reload the page.');
	}
}

/**
 * @param {string} tab
 */
function setActiveTab(tab) {
	activeTab = tab;
	if (!panels) return;

	for (const [id, panel] of Object.entries(panels)) {
		panel.hidden = id !== tab;
	}

	const now = Date.now();
	if (tab === 'main') UpNext.run(now);
	if (tab === 'schedule') DaySchedule.run(now);
}

/**
 * @param {HTMLElement} container
 * @param {string} message
 */
function renderError(container, message) {
	const section = document.createElement('section');
	section.className = 'tracker-error';
	section.setAttribute('role', 'alert');
	section.textContent = message;
	container.replaceChildren(section);
}

/**
 * @param {number} now
 */
function runAll(now) {
	
	Clock.run(now);
	NowPlaying.run(now);
	AboutTrack.run(now);

	if (activeTab === 'main') {
		UpNext.run(now);
	} else if (activeTab === 'schedule') {
		DaySchedule.run(now);
	}
}

init();
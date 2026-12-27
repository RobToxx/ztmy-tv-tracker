import { TabContainer } from "./controllers/tab-container/controller.js";
import { Clock } from "./controllers/clock/controller.js";
import { NowPlaying } from "./controllers/now-playing/controller.js";
import { UpNext } from "./controllers/up-next/controller.js";
import { DaySchedule } from "./controllers/day-schedule/controller.js";
import { CurrentCatalog } from "./controllers/current-catalog/controller.js";
import { AboutTrack } from "./controllers/about-track/controller.js";
import { Theme } from "./utils/theme.js";
import { PageChromeView } from "./controllers/page-chrome/view.js";

const APP_VERSION = "v0.2.7";

const TICK_MS = 1000;

async function init() {

	/** @type {HTMLElement | null} */
	const app = document.querySelector("#app");

	if (!app) return;

	/** @type {HTMLElement | null} */
	const leftColumn = app.querySelector(".layout-left");
	/** @type {HTMLElement | null} */
	const rightColumn = app.querySelector(".layout-right");

	if (!leftColumn || !rightColumn) {
		
		renderError(app, "Missing required layout containers in document.");
		return;
	}

	Theme.init();


	PageChromeView.initHeader(app, APP_VERSION);
	PageChromeView.initFooter(app);

	Clock.init(leftColumn);
	NowPlaying.init(leftColumn);

	TabContainer.init(rightColumn, [
		{
			id: "main",
			label: Strings.localize(Strings.tabs.main),
			init: (panel) => UpNext.init(panel, 10),
			run: (now) => UpNext.run(now)
		},
		{
			id: "schedule",
			label: Strings.localize(Strings.tabs.schedule),
			init: (panel) => DaySchedule.init(panel, Date.now()),
			run: (now) => DaySchedule.run(now)
		},
		{
			id: "catalog",
			label: Strings.localize(Strings.tabs.catalog),
			init: (panel) => CurrentCatalog.init(panel)
		}
	]);

	AboutTrack.init(app);

	runAll(Date.now());

	setInterval(() => runAll(Date.now()), TICK_MS);
}

/**
 * @param {HTMLElement} container
 * @param {string} message
 */
function renderError(container, message) {

	const section = document.createElement("section");

	section.className = "tracker-error";
	section.setAttribute("role", "alert");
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
	TabContainer.run(now);
}

init();
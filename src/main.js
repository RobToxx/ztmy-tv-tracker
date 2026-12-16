import { TopBar } from "./controllers/top-bar/controller.js";
import { Clock } from "./controllers/clock/controller.js";
import { NowPlaying } from "./controllers/now-playing/controller.js";
import { UpNext } from "./controllers/up-next/controller.js";
import { DaySchedule } from "./controllers/day-schedule/controller.js";
import { CurrentCatalog } from "./controllers/current-catalog/controller.js";
import { AboutTrack } from "./controllers/about-track/controller.js";
import { Theme } from "./utils/theme.js";
import { PageChromeView } from "./controllers/page-chrome/view.js";
import { Catalog } from "./data/catalog.js";
import { Playlist } from "./data/playlist.js";
import { Timetable } from "./scheduling/timetable.js";
import { Strings } from "./data/strings.js";

const APP_VERSION = "v0.1.1-preview";

const CATALOG_URL = new URL("../data/catalog.json", import.meta.url);
const PLAYLISTS_URL = new URL("../data/playlists.json", import.meta.url);
const STRINGS_URL = new URL("../data/strings.json", import.meta.url);

const TICK_MS = 1000;

let activeTab = "main";

/** @type {Record<string, HTMLElement> | null} */
let panels = null;

async function init() {

	/** @type {HTMLElement | null} */
	const app = document.querySelector("#app");

	if (!app) return;

	/** @type {HTMLElement | null} */
	const leftColumn = app.querySelector(".layout-left")
	/** @type {HTMLElement | null} */
	const rightColumn = app.querySelector(".layout-right")

	/** @type {HTMLElement | null} */
	const mainPanel = app.querySelector("[data-panel='main']");
	/** @type {HTMLElement | null} */
	const schedulePanel = app.querySelector("[data-panel='schedule']")
	/** @type {HTMLElement | null} */
	const catalogPanel = app.querySelector("[data-panel='catalog']")

	if (!leftColumn || !rightColumn || !mainPanel || !schedulePanel || !catalogPanel) {
		renderError(app, "Missing required layout containers in document.");
		return;
	}

	panels = {
		main: mainPanel,
		schedule: schedulePanel,
		catalog: catalogPanel
	};

	Theme.init();

	try {
		await Promise.all([
			Catalog.init(CATALOG_URL), 
			Playlist.init(PLAYLISTS_URL), 
			Strings.init(STRINGS_URL)
		]);

		Timetable.init(Playlist.instance, Catalog.instance);

		PageChromeView.initHeader(app, APP_VERSION);
		PageChromeView.initFooter(app);

		TopBar.init(rightColumn, setActiveTab, activeTab);

		rightColumn.append(mainPanel, schedulePanel, catalogPanel);
		app.append(leftColumn, rightColumn);

		Clock.init(leftColumn);
		NowPlaying.init(leftColumn);
		UpNext.init(mainPanel, 10);
		DaySchedule.init(schedulePanel, Date.now());
		CurrentCatalog.init(catalogPanel);
		AboutTrack.init(app);

		setActiveTab(activeTab);

		runAll(Date.now());

		setInterval(() => runAll(Date.now()), TICK_MS);

	} catch (err) {

		console.error("Error when initializing the tracker: ", err);
		renderError(app, "Failed to load tracker data. Please reload the page.");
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
	
	if (tab === "main") UpNext.run(now);
	if (tab === "schedule") DaySchedule.run(now);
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

	if (activeTab === "main") {

		UpNext.run(now);

	} else if (activeTab === "schedule") {

		DaySchedule.run(now);
	}
}

init();
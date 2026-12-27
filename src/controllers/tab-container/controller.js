import { TabContainerView } from "./view.js";

export const TabContainer = {
	init,
	run
};

/**
 * @typedef {{
 *   id: string,
 *   label: string,
 *   init: (container: HTMLElement) => void,
 *   run?: (now: number) => void
 * }} TabDefinition
 */

/** @type {Map<string, (now: number) => void>} */
let tabRunners = new Map();

let activeTabId = "";

/**
 * @param {HTMLElement} container
 * @param {TabDefinition[]} tabs
 */
function init(container, tabs) {

	tabRunners = new Map();
	activeTabId = tabs[0]?.id ?? "";

	const panels = TabContainerView.init(container, tabs, handleSelectTab);

	for (const tab of tabs) {

		const panel = panels.get(tab.id);

		if (panel) tab.init(panel);
		if (tab.run) tabRunners.set(tab.id, tab.run);
	}

	if (activeTabId) {
		TabContainerView.setActiveTab(activeTabId);
	}
}

/**
 * @param {string} tabId
 */
function handleSelectTab(tabId) {

	activeTabId = tabId;

	TabContainerView.setActiveTab(tabId);
	run(Date.now());
}

/**
 * @param {number} now
 */
function run(now) {

	const runner = tabRunners.get(activeTabId);

	if (runner) runner(now);
}
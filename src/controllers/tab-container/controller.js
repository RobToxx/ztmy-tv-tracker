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
 *   run?: (now: number) => void,
 * 	 onShow?: () => void,
 * }} TabDefinition
 */

/** @type {Map<string, TabDefinition} */
let tabMap = new Map();

let activeTabId = "";

/**
 * @param {HTMLElement} container
 * @param {TabDefinition[]} tabs
 */
function init(container, tabs) {

	tabMap = new Map();
	activeTabId = tabs[0]?.id ?? "";

	const panels = TabContainerView.init(container, tabs, handleSelectTab);

	for (const tab of tabs) {

		const panel = panels.get(tab.id);

		if (panel) tab.init(panel);
		if (tab.run) tabMap.set(tab.id, tab);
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

	tabMap.get(activeTabId)?.onShow?.();
	run(Date.now());
}

/**
 * @param {number} now
 */
function run(now) {

	const runner = tabMap.get(activeTabId)?.run;

	if (runner) runner(now);
}
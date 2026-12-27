export const TabContainerView = {
	init,
	setActiveTab
};

/**
 * @type {{
 *   root: HTMLElement,
 *   buttons: HTMLButtonElement[],
 *   panels: Map<string, HTMLElement>
 * } | null}
 */
let view = null;

/**
 * @param {HTMLElement} container
 * @param {{ id: string, label: string }[]} tabs
 * @param {(tabId: string) => void} onSelectTab
 * @returns {Map<string, HTMLElement>}
 */
function init(container, tabs, onSelectTab) {

	const root = document.createElement("header");

	root.className = "tab-container-bar";

	const nav = document.createElement("nav");

	nav.className = "tab-container-nav";

	/** @type {HTMLButtonElement[]} */
	const buttons = [];

	/** @type {Map<string, HTMLElement>} */
	const panels = new Map();

	const fragment = document.createDocumentFragment();

	fragment.appendChild(root);

	for (const { id, label } of tabs) {

		const btn = document.createElement("button");

		btn.type = "button";
		btn.className = "tab-container-tab";
		btn.dataset.tab = id;
		btn.textContent = label;

		btn.addEventListener("click", () => onSelectTab(id));
		nav.appendChild(btn);
		buttons.push(btn);

		const panel = document.createElement("div");

		panel.className = "tab-panel";
		panel.dataset.panel = id;
		panel.hidden = true;

		panels.set(id, panel);
		fragment.appendChild(panel);
	}

	root.appendChild(nav);
	container.appendChild(fragment);

	view = { root, buttons, panels };

	return panels;
}

/**
 * @param {string} activeTab
 */
function setActiveTab(activeTab) {

	if (!view) return;

	for (const btn of view.buttons) {

		const isSelected = btn.dataset.tab === activeTab;

		btn.classList.toggle("is-active", isSelected);
		btn.setAttribute("aria-pressed", String(isSelected));
	}

	for (const [id, panel] of view.panels) {
		panel.hidden = id !== activeTab;
	}
}
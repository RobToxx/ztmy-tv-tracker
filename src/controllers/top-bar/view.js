import { Strings } from "../../data/strings.js";

export const TopBarView = {
	init,
	setActiveTab,
	setThemeLabel
};

/**
 * @type {{
 *   root: HTMLElement,
 *   buttons: HTMLButtonElement[],
 *   themeBtn: HTMLButtonElement
 * } | null}
 */
let view = null;

/**
 * @param {HTMLElement} container
 * @param {{ id: string, label: string }[]} tabs
 * @param {LocalizedText} languages
 * @param {string} initialThemeLabel
 * @param {(tabId: string) => void} onSelectTab
 * @param {() => void} onToggleTheme
 * @param {(langCode: string) => void} onSelectLang
 */
function init(container, tabs, languages, initialThemeLabel, onSelectTab, onToggleTheme, onSelectLang) {

	const root = document.createElement("header");

	root.className = "top-bar";

	const nav = document.createElement("nav");

	nav.className = "top-bar-nav";

	const buttons = tabs.map(({ id, label }) => {

		const btn = document.createElement("button");

		btn.type = "button";
		btn.className = "top-bar-tab";
		btn.dataset.tab = id;
		btn.textContent = label;

		btn.addEventListener("click", () => onSelectTab(id));
		nav.appendChild(btn);

		return btn;
	});

	const controls = document.createElement("div");

	controls.className = "top-bar-controls";

	const themeBtn = document.createElement("button");

	themeBtn.type = "button";
	themeBtn.className = "top-bar-theme";
	themeBtn.textContent = initialThemeLabel;

	themeBtn.setAttribute("aria-label", Strings.localize(Strings.data.topBar.themeAria));
	themeBtn.addEventListener("click", onToggleTheme);

	const langSelect = document.createElement("select");

	langSelect.className = "top-bar-lang";
	langSelect.setAttribute("aria-label", Strings.localize(Strings.data.topBar.languageAria));

	for (const [code, label] of Object.entries(languages)) {

		const option = document.createElement("option");

		option.value = code;
		option.textContent = label;

		langSelect.appendChild(option);
	}

	langSelect.value = Strings.lang;

	langSelect.addEventListener("change", () => onSelectLang(langSelect.value));

	controls.append(themeBtn, langSelect);
	root.append(nav, controls);

	container.appendChild(root);

	view = { root, buttons, themeBtn };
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
}

/**
 * @param {string} label
 */
function setThemeLabel(label) {

	if (!view) return;

	view.themeBtn.textContent = label;
}
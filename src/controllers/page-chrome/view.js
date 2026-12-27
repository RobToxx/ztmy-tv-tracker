import { Strings } from "../../data/strings.js";

export const PageChromeView = {
	initHeader,
	initFooter,
	setTheme
};

const ICONS = {
	x: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>`,
	github: `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>`,
	sun: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>`,
	moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>`
};

/** @type {HTMLButtonElement | null} */
let themeBtn = null;

/**
 * @param {HTMLElement} target
 * @param {{ version: string, xUrl?: string, githubUrl?: string }} config
 * @param {LocalizedText} languages
 * @param {string} initialTheme
 * @param {string} initialThemeLabel
 * @param {() => void} onToggleTheme
 * @param {(langCode: string) => void} onSelectLang
 */
function initHeader(target, config, languages, initialTheme, initialThemeLabel, onToggleTheme, onSelectLang) {

	const title = Strings.localize(Strings.site.title);

	document.title = `${title} (${config.version})`;

	const header = document.createElement("header");

	header.className = "site-header";

	const brand = document.createElement("div");

	brand.className = "site-brand";

	const h1 = document.createElement("h1");

	h1.textContent = title;

	const version = document.createElement("span");

	version.className = "site-version";
	version.textContent = config.version;

	brand.append(h1, version);

	const controls = document.createElement("div");

	controls.className = "site-header-controls";

	const links = document.createElement("div");

	links.className = "site-header-links";

	if (config.githubUrl) {
		links.appendChild(
			createHeaderLink(config.githubUrl, ICONS.github, "GitHub", "site-header-link")
		);
	}

	if (config.xUrl) {
		links.appendChild(
			createHeaderLink(config.xUrl, ICONS.x, "X", "site-header-link")
		);
	}

	themeBtn = document.createElement("button");

	themeBtn.type = "button";
	themeBtn.className = "site-header-theme";

	setTheme(initialTheme, initialThemeLabel);
	themeBtn.addEventListener("click", onToggleTheme);

	const langSelect = document.createElement("select");

	langSelect.className = "site-header-lang";
	langSelect.setAttribute("aria-label", Strings.localize(Strings.header.languageAria));

	for (const [code, label] of Object.entries(languages)) {

		const option = document.createElement("option");

		option.value = code;
		option.textContent = label;

		langSelect.appendChild(option);
	}

	langSelect.value = Strings.lang;

	langSelect.addEventListener("change", () => onSelectLang(langSelect.value));

	const settings = document.createElement("div");

	settings.className = "site-header-settings";
	settings.append(langSelect, themeBtn);

	controls.append(links, settings);
	header.append(brand, controls);
	target.before(header);
}

/**
 * @param {string} theme
 * @param {string} label
 */
function setTheme(theme, label) {

	if (!themeBtn) return;

	themeBtn.innerHTML = theme === "dark"? ICONS.moon : ICONS.sun;
	themeBtn.title = label;
	themeBtn.setAttribute("aria-label", `${Strings.localize(Strings.header.themeAria)} (${label})`);
}

/**
 * @param {string} href
 * @param {string} iconSvg
 * @param {string} label
 * @param {string} className
 */
function createHeaderLink(href, iconSvg, label, className) {

	const link = document.createElement("a");

	link.className = className;
	link.href = href;
	link.title = label;
	link.setAttribute("aria-label", label);
	link.innerHTML = iconSvg;
	link.target = "_blank";
	link.rel = "noopener noreferrer";

	return link;
}

/**
 * @param {HTMLElement} target
 * @param {{ counterUrl?: string }} [config]
 */
function initFooter(target, config = {}) {

	const footer = document.createElement("footer");

	footer.className = "site-footer";

	const p = document.createElement("p");

	p.textContent = Strings.localize(Strings.site.disclaimer);

	footer.appendChild(p);

	if (config.counterUrl) {

		const counter = document.createElement("img");

		counter.className = "site-counter";
		counter.src = config.counterUrl;
		counter.alt = Strings.localize(Strings.site.visitorCounterAlt);
		counter.loading = "lazy";
		counter.addEventListener("error", () => {
			counter.hidden = true;
		});

		footer.appendChild(counter);
	}

	target.after(footer);
}
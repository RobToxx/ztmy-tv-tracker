import { Strings } from "../../data/strings.js";

export const PageChromeView = {
	initHeader,
	initFooter
};

/**
 * @param {HTMLElement} target
 * @param {string} appVersion
 */
function initHeader(target, appVersion) {
	
	const title = Strings.localize(Strings.data.site.title);

	document.title = `${title} (${appVersion})`;

	const header = document.createElement("header");

	header.className = "site-header";

	const h1 = document.createElement("h1");

	h1.textContent = title;

	const version = document.createElement("span");

	version.className = "site-version";
	version.textContent = appVersion;

	header.append(h1, version);
	target.before(header);
}

/**
 * @param {HTMLElement} target
 */
function initFooter(target) {

	const footer = document.createElement("footer");
	footer.className = "site-footer";

	const p = document.createElement("p");
	p.textContent = Strings.localize(Strings.data.site.disclaimer);

	footer.appendChild(p);
	target.after(footer);
}
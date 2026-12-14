import { I18n } from '../../utils/i18n.js';

export const PageChromeView = {
	initHeader,
	initFooter
};

const APP_VERSION = 'v0.1.0-preview';

/**
 * @param {HTMLElement} target
 * @param {string} [lang='en']
 */
function initHeader(target, lang = 'en') {
    
	const title = I18n.t('site.title', lang);
	document.title = `${title} (${APP_VERSION})`;

	const header = document.createElement('header');
	header.className = 'site-header';

	const h1 = document.createElement('h1');
	h1.textContent = title;

	const version = document.createElement('span');
	version.className = 'site-version';
	version.textContent = APP_VERSION;

	header.append(h1, version);
	target.before(header);
}

/**
 * @param {HTMLElement} target
 * @param {string} [lang='en']
 */
function initFooter(target, lang = 'en') {
	const footer = document.createElement('footer');
	footer.className = 'site-footer';

	const p = document.createElement('p');
	p.textContent = I18n.t('site.disclaimer', lang);

	footer.appendChild(p);
	target.after(footer);
}
const STORAGE_KEY = 'ztmy-tracker-theme';

export const Theme = {
	init,
	getTheme,
	setTheme,
	toggle
};

/**
 * @returns {'light' | 'dark'}
 */
function getTheme() {
	const saved = localStorage.getItem(STORAGE_KEY);
	if (saved === 'light' || saved === 'dark') {
		return saved;
	}

	return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * @param {'light' | 'dark'} theme
 */
function setTheme(theme) {
	localStorage.setItem(STORAGE_KEY, theme);
	document.documentElement.dataset.theme = theme;
}

/**
 * @returns {'light' | 'dark'}
 */
function toggle() {
	const next = getTheme() === 'dark' ? 'light' : 'dark';
	setTheme(next);
	return next;
}

/**
 * @returns {'light' | 'dark'}
 */
function init() {
	const current = getTheme();
	document.documentElement.dataset.theme = current;
	return current;
}
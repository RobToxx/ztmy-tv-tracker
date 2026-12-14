export const Format = {
	duration: formatDuration,
	getSystemTimeZone,
	createTimeFormatter,
	createDateFormatter
};

function getSystemTimeZone() {
	return /**'Asia/Tokyo'*/ Intl.DateTimeFormat().resolvedOptions().timeZone;
}

/**
 * @param {string} timeZone
 * @param {string} [locale]
 */
function createTimeFormatter(timeZone, locale) {
	return new Intl.DateTimeFormat(locale, {
		hour: '2-digit',
		minute: '2-digit',
		second: '2-digit',
		timeZone
	});
}

/**
 * @param {string} timeZone
 * @param {string} [locale]
 */
function createDateFormatter(timeZone, locale) {
	return new Intl.DateTimeFormat(locale, {
		weekday: 'long',
		year: 'numeric',
		month: 'long',
		day: 'numeric',
		timeZone
	});
}

/**
 * @param {number} seconds
 */
function formatDuration(seconds) {
	const total = Math.max(0, Math.floor(seconds));
	const hrs = Math.floor(total / 3600);
	const mins = Math.floor((total % 3600) / 60);
	const secs = total % 60;

	const mm = String(mins).padStart(2, '0');
	const ss = String(secs).padStart(2, '0');

	return hrs > 0 ? `${hrs}:${mm}:${ss}` : `${mm}:${ss}`;
}
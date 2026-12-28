import { UpdateNoticeView } from "./view.js";

export const UpdateNotice = {
	init,
	run,
	show,
	hide
};

const BUILD_ID = "__BUILD_ID__";
const CHECK_INTERVAL = 15 * 60 * 1000;
const SHA_PATTERN = /^[0-9a-f]{7}$/i;

let nextCheckAt = 0;
let isChecking = false;
let isVisible = false;

/** @type {string | null} */
let detectedId = null;

/** @type {string | null} */
let dismissedId = null;

/**
 * @param {HTMLElement} container
 */
function init(container) {

	nextCheckAt = Date.now() + CHECK_INTERVAL;
	isChecking = false;
	isVisible = false;
	detectedId = null;
	dismissedId = null;

	UpdateNoticeView.init(
		container,
		() => location.reload(),
		() => dismiss()
	);

	document.addEventListener("visibilitychange", () => {
		if (document.visibilityState === "visible") {
			nextCheckAt = Math.min(nextCheckAt, Date.now());
		}
	});
}

/**
 * @param {number} now
 */
function run(now) {

	if (!SHA_PATTERN.test(BUILD_ID) || isChecking || now < nextCheckAt) return;

	nextCheckAt = now + CHECK_INTERVAL;
	checkForUpdate();
}

async function checkForUpdate() {

	isChecking = true;

	try {

		const res = await fetch(`./version?t=${Date.now()}`, { cache: "no-store" });

		if (!res.ok) return;

		const remoteId = (await res.text()).trim();

		if (!SHA_PATTERN.test(remoteId)) return;

		if (remoteId !== BUILD_ID && remoteId !== dismissedId) {

			detectedId = remoteId;
			show();
		}
	}
	catch {}
	finally {
		isChecking = false;
	}
}

function show() {

	if (isVisible) return;

	isVisible = true;
	UpdateNoticeView.setVisible(true);
}

function hide() {

	if (!isVisible) return;

	isVisible = false;
	UpdateNoticeView.setVisible(false);
}

function dismiss() {

	dismissedId = detectedId;
	hide();
}
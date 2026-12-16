import { Catalog } from "../../data/catalog.js";
import { Playlist } from "../../data/playlist.js";
import { Playback } from "../../scheduling/playback.js";
import { Timetable } from "../../scheduling/timetable.js";
import { AboutTrackView } from "./view.js";

export const AboutTrack = {
	init,
	run,
	open,
	close
};

/** @type {string | null} */
let activeTrackId = null;
let nextOccurrenceUpdate = 0;

/**
 * @param {HTMLElement} container
 */
function init(container) {
	
	activeTrackId = null;
	nextOccurrenceUpdate = 0;

	AboutTrackView.init(container, close);
}

/**
 * @param {number} now
 */
function run(now) {

	if (!activeTrackId || now < nextOccurrenceUpdate) return;

	const nextPlayAt = findNextPlayAt(activeTrackId, now);

	nextOccurrenceUpdate = nextPlayAt ?? Infinity;
	AboutTrackView.renderNextPlay(nextPlayAt);
}

/**
 * @param {string} trackId
 * @param {number} [now=Date.now()]
 */
function open(trackId, now = Date.now()) {

	const track = Catalog.instance.tracks[trackId];

	if (!track) return;

	const source = track.sourceId? Catalog.instance.sources[track.sourceId] : null;
	const nextPlayAt = findNextPlayAt(trackId, now);

	activeTrackId = trackId;
	nextOccurrenceUpdate = nextPlayAt ?? Infinity;

	AboutTrackView.render(trackId, track, source, nextPlayAt);
}

function close() {

	activeTrackId = null;
	nextOccurrenceUpdate = 0;

	AboutTrackView.hide();
}

/**
 * @param {string} trackId
 * @param {number} now
 * @returns {number | null}
 */
function findNextPlayAt(trackId, now) {

	const len = Timetable.instance.length;

	if (!len || Timetable.length <= 0) return null;

	const { cycleStart, cycleElapsed } = Playback.getCycleAt(
		Timetable.length,
		Playlist.startTime,
		now
	);

	const currentIndex = Playback.getTimetableIndexAt(Timetable.instance, cycleElapsed);

	if (currentIndex === -1) return null;

	for (let i = 1; i <= len; i++) {

		const rawIndex = currentIndex + i;
		const entry = Timetable.instance[rawIndex % len];

		if (entry.trackId === trackId) {
			
			const cycleOffset = rawIndex >= len? Timetable.length : 0;
			return cycleStart + (cycleOffset + entry.startOffset) * 1000;
		}
	}

	return null;
}
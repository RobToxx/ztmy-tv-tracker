import { Data } from '../../data/data.js';
import { Playback } from '../../scheduling/playback.js';
import { AboutTrackView } from './view.js';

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
 * @param {string} [lang='en']
 */
function init(container, lang = 'en') {
	activeTrackId = null;
	nextOccurrenceUpdate = 0;

	AboutTrackView.init(container, close, lang);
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

	const track = Data.catalog.tracks[trackId];

	if (!track) return;

	const source = Data.catalog.sources[track.sourceId];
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

	const len = Data.timetable.length;

	if (!len || Data.timetableLength <= 0) return null;

	const { cycleStart, cycleElapsed } = Playback.getCycleAt(
		Data.timetableLength,
		Data.startTime,
		now
	);

	const currentIndex = Playback.getTimetableIndexAt(Data.timetable, cycleElapsed);

	if (currentIndex === -1) return null;

	for (let i = 1; i <= len; i++) {

		const rawIndex = currentIndex + i;
		const entry = Data.timetable[rawIndex % len];

		if (entry.trackId === trackId) {
			
			const cycleOffset = rawIndex >= len ? Data.timetableLength : 0;
			return cycleStart + (cycleOffset + entry.startOffset) * 1000;
		}
	}

	return null;
}
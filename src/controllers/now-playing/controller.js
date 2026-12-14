import { Data } from '../../data/data.js';
import { Playback } from '../../scheduling/playback.js';
import { AboutTrack } from '../about-track/controller.js';
import { NowPlayingView } from './view.js';

export const NowPlaying = {
	init,
	run
};

let nextTrackUpdate = 0;
let trackStartedAt = 0;
let trackEndedAt = 0;
let trackLength = 0;
/** @type {string | null} */
let currentTrackId = null;

/**
 * @param {HTMLElement} container
 * @param {string} [lang='en']
 */
function init(container, lang = 'en') {
	nextTrackUpdate = 0;
	trackStartedAt = 0;
	trackEndedAt = 0;
	trackLength = 0;
	currentTrackId = null;

	NowPlayingView.init(
		container, () => {
			if (currentTrackId) AboutTrack.open(currentTrackId);
		},
		Data.playlist?.stationId,
		lang
	);
}

/**
 * @param {number} now
 */
function run(now) {
	if (now >= nextTrackUpdate) {
		updateTrack(now);
	}

	const trackElapsed = Math.min(
		trackLength,
		Math.max(0, (now - trackStartedAt) / 1000)
	);

	NowPlayingView.renderBar(trackElapsed, trackLength);
}

/**
 * @param {number} now
 */
function updateTrack(now) {
	const { cycleStart, cycleElapsed } = Playback.getCycleAt(
		Data.timetableLength,
		Data.startTime,
		now
	);

	const timetableIndex = Playback.getTimetableIndexAt(
		Data.timetable,
		cycleElapsed
	);

	if (timetableIndex === -1) return;

	const entry = Data.timetable[timetableIndex];
	const track = Data.catalog.tracks[entry.trackId];
	const source = track ? Data.catalog.sources[track.sourceId] : undefined;

	currentTrackId = entry.trackId;
	trackStartedAt = cycleStart + entry.startOffset * 1000;
	trackEndedAt = cycleStart + entry.endOffset * 1000;
	trackLength = entry.length;
	nextTrackUpdate = trackEndedAt;

	NowPlayingView.renderTrack(
		track?.title ?? {},
		source?.i18n ?? {},
		track?.category ?? '',
		trackStartedAt,
		trackEndedAt,
		trackLength
	);
}
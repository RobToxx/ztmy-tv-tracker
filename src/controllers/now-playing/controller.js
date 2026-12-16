import { Catalog } from "../../data/catalog.js";
import { Playlist } from "../../data/playlist.js";
import { Playback } from "../../scheduling/playback.js";
import { Timetable } from "../../scheduling/timetable.js";
import { AboutTrack } from "../about-track/controller.js";
import { NowPlayingView } from "./view.js";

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
 */
function init(container) {

	nextTrackUpdate = 0;
	trackStartedAt = 0;
	trackEndedAt = 0;
	trackLength = 0;
	currentTrackId = null;

	NowPlayingView.init(
		container, () => {
			if (currentTrackId) AboutTrack.open(currentTrackId);
		},
		Playlist.instance?.stationId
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
		Timetable.length,
		Playlist.startTime,
		now
	);

	const timetableIndex = Playback.getTimetableIndexAt(
		Timetable.instance,
		cycleElapsed
	);

	if (timetableIndex === -1) return;

	const entry = Timetable.instance[timetableIndex];
	const track = Catalog.instance.tracks[entry.trackId];
	const source = track.sourceId? Catalog.instance.sources[track.sourceId] : null;

	currentTrackId = entry.trackId;
	trackStartedAt = cycleStart + entry.startOffset * 1000;
	trackEndedAt = cycleStart + entry.endOffset * 1000;
	trackLength = entry.length;
	nextTrackUpdate = trackEndedAt;

	NowPlayingView.renderTrack(
		track.title,
		source?.name,
		track.category,
		trackStartedAt,
		trackEndedAt,
		trackLength
	);
}
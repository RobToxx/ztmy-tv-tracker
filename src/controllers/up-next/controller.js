import { Catalog } from "../../data/catalog.js";
import { Playlist } from "../../data/playlist.js";
import { Playback } from "../../scheduling/playback.js";
import { Timetable } from "../../scheduling/timetable.js";
import { AboutTrack } from "../about-track/controller.js";
import { UpNextView } from "./view.js";

export const UpNext = {
	init,
	run
};

const DEFAULT_COUNT = 5;

let nextUpdateAt = 0;
let trackCount = DEFAULT_COUNT;

/**
 * @param {HTMLElement} container
 * @param {number} [count=DEFAULT_COUNT]
 */
function init(container, count = DEFAULT_COUNT) {

	nextUpdateAt = 0;
	trackCount = count;

	UpNextView.init(container, count, (trackId) => AboutTrack.open(trackId));
}

/**
 * @param {number} now
 */
function run(now) {

	if (now < nextUpdateAt) return;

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

	const currentEntry = Timetable.instance[timetableIndex];
	const nextEntries = Playback.getNextTracks(Timetable.instance, timetableIndex, trackCount);

	nextUpdateAt = cycleStart + currentEntry.endOffset * 1000;

	/** @type {UpNextItem[]} */
	const items = [];
	let cursorAt = nextUpdateAt;

	for (const entry of nextEntries) {
		
		const track = Catalog.instance.tracks[entry.trackId];
		const source = track?.sourceId? Catalog.instance.sources[track.sourceId] : undefined;

		items.push({
			trackId: entry.trackId,
			title: track?.title ?? {},
			source,
			youtubeId: track?.youtubeId,
			startedAt: cursorAt,
			length: entry.length
		});

		cursorAt += entry.length * 1000;
	}

	UpNextView.renderList(items);
}
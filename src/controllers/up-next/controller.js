import { Data } from '../../data/data.js';
import { Playback } from '../../scheduling/playback.js';
import { AboutTrack } from '../about-track/controller.js';
import { UpNextView } from './view.js';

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
 * @param {string} [lang='en']
 */
function init(container, count = DEFAULT_COUNT, lang = 'en') {
	nextUpdateAt = 0;
	trackCount = count;

	UpNextView.init(container, count, (trackId) => AboutTrack.open(trackId), lang);
}

/**
 * @param {number} now
 */
function run(now) {
	if (now < nextUpdateAt) return;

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

	const currentEntry = Data.timetable[timetableIndex];
	const nextEntries = Playback.getNextTracks(Data.timetable, timetableIndex, trackCount);

	nextUpdateAt = cycleStart + currentEntry.endOffset * 1000;

	/** @type {UpNextItem[]} */
	const items = [];
	let cursorAt = nextUpdateAt;

	for (const entry of nextEntries) {
		const track = Data.catalog.tracks[entry.trackId];
		const source = track?.sourceId ? Data.catalog.sources[track.sourceId] : undefined;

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
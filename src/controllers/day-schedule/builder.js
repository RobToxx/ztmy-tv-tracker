import { Data } from '../../data/data.js';
import { Playlist } from '../../data/playlist.js';
import { Timetable } from '../../scheduling/timetable.js';
import { Playback } from '../../scheduling/playback.js';

export const DayScheduleBuilder = {
	build,
	getEarliestStart
};

/**
 * @returns {number}
 */
function getEarliestStart() {
	let earliest = Infinity;

	for (const p of Data.playlistHistory.playlists) {
		const ts = Date.parse(p.startedAt);
		if (!Number.isNaN(ts) && ts < earliest) {
			earliest = ts;
		}
	}

	return earliest;
}

/**
 * @param {number} dayStart
 * @param {number} dayEnd
 * @returns {DayScheduleItem[]}
 */
function build(dayStart, dayEnd) {
	/** @type {DayScheduleItem[]} */
	const items = [];

	const playlists = [...Data.playlistHistory.playlists].sort(
		(a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt)
	);

	for (let i = 0; i < playlists.length; i++) {
		const playlist = playlists[i];
		const playlistStart = Date.parse(playlist.startedAt);
		const playlistEnd = i + 1 < playlists.length
			? Date.parse(playlists[i + 1].startedAt)
			: Infinity;

		const segStart = Math.max(dayStart, playlistStart);
		const segEnd = Math.min(dayEnd, playlistEnd);

		if (segStart >= segEnd) continue;

		if (playlistStart >= dayStart && playlistStart < dayEnd) {
			items.push({
				kind: 'change',
				changedAt: playlistStart,
				note: playlist.note
			});
		}

		const nominalLength = Playlist.calculateLength(playlist, Data.catalog);
		if (nominalLength <= 0) continue;

		const [timetable, effectiveLength] = Timetable.compute(playlist, nominalLength);
		if (!timetable.length || effectiveLength <= 0) continue;

		let { cycleStart, cycleElapsed } = Playback.getCycleAt(
			effectiveLength,
			playlistStart,
			segStart
		);

		let idx = Playback.getTimetableIndexAt(timetable, cycleElapsed);
		if (idx === -1) continue;

		while (true) {
			const entry = timetable[idx];
			const trackStart = cycleStart + entry.startOffset * 1000;
			const trackEnd = cycleStart + entry.endOffset * 1000;

			if (trackStart >= segEnd) break;

			const track = Data.catalog.tracks[entry.trackId];

			items.push({
				kind: 'track',
				trackId: entry.trackId,
				title: track?.title ?? {},
				startedAt: trackStart,
				endedAt: trackEnd,
				length: entry.length
			});

			idx++;
			if (idx >= timetable.length) {
				idx = 0;
				cycleStart += effectiveLength * 1000;
			}
		}
	}

	return items;
}
import { Data } from "../data/data.js";

export const Timetable = {
	compute
}

/**
 * @param {Playlist} playlist 
 * @param {number} playlistLength
 * @returns {[Timetable, number]}
 */
function compute(playlist, playlistLength) {

	const effectiveLength = playlist.measuredLength ?? playlistLength;
	const delayFactor = effectiveLength / playlistLength;

	let currentOffset = 0;

	const timetable = playlist.tracks.map((trackId, i) => {

		const length = (Data.catalog.tracks[trackId]?.length ?? 0) * delayFactor;

		const startOffset = currentOffset;
		currentOffset += length

		const endOffset = i === playlist.tracks.length - 1? effectiveLength : currentOffset;

		return { trackId, length, startOffset, endOffset };
	});

	return [timetable, effectiveLength];
}
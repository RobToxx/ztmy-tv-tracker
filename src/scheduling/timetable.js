import { Catalog } from "../data/catalog.js";
import { Playlist } from "../data/playlist.js";
import { deepFreeze } from "../utils/freeze.js";

export const Timetable = {
	get instance() { return timetable },
	get length() { return length },
	init,
	compute
}

/** @type {Timetable} */
let timetable = deepFreeze([]);
let length = 0;

/**
 * @param {Playlist} playlist 
 * @param {Catalog} catalog
 */
function init(playlist, catalog) {

	const rawLength = Playlist.calculateLength(playlist, catalog);

	[timetable, length] = deepFreeze(
		compute(playlist, rawLength, catalog)
	);
}

/**
 * @param {Playlist} playlist 
 * @param {number} playlistLength
 * @param {Catalog} catalog
 * @returns {[Timetable, number]}
 */
function compute(playlist, playlistLength, catalog) {

	const effectiveLength = playlist.measuredLength ?? playlistLength;
	const delayFactor = effectiveLength / playlistLength;

	let currentOffset = 0;

	const timetable = playlist.tracks.map((trackId, i) => {

		const length = (catalog.tracks[trackId]?.length ?? 0) * delayFactor;

		const startOffset = currentOffset;
		currentOffset += length

		const endOffset = i === playlist.tracks.length - 1? effectiveLength : currentOffset;

		return { trackId, length, startOffset, endOffset };
	});

	return [timetable, effectiveLength];
}
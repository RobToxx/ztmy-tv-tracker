import { Catalog } from "../data/catalog.js";
import { Playlist } from "../data/playlist.js";
import { deepFreeze } from "../utils/freeze.js";

export const Timetable = deepFreeze({
	...init(),
	compute
});


function init() {

	const playlist = Playlist.current;
	const rawLength = Playlist.calculateLength(playlist, Catalog);

	const [current, length] = compute(playlist, rawLength, Catalog);

	return { current, length }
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
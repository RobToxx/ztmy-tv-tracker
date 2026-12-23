import { deepFreeze } from "../utils/freeze.js";
import rawHistory from "../../data/playlists.json" with { type: "json" };

export const Playlist = deepFreeze({
	...init(),
	calculateLength
});


function init() {

	/** @type {Playlist[]} */
	const history = [...rawHistory.playlists].sort(
		(a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt)
	);

	const current = history[history.length - 1];

	const startTime = Date.parse(current.startedAt);

	return {
		history,
		current,
		startTime
	};
}

/**
 * @param {Playlist} playlist 
 * @param {Catalog} catalog 
 */
function calculateLength(playlist, catalog) {

	return playlist.tracks.reduce(
		(acc, id) => acc + (catalog.tracks[id]?.length ?? 0), 
		0
	);
}
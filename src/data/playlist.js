import { deepFreeze } from "../utils/freeze.js";
import { fetchJson } from "../utils/json.js";

export const Playlist = {
	get history() { return history },
	get instance() { return instance },
	get startTime() { return startTime },
	init,
	calculateLength
}

/** @type{Playlist[]} */
let history = deepFreeze([]);
/** @type{Playlist} */
let instance = { startedAt: "", tracks: [""] };
let startTime = 0;

/**
* @param {string | URL} url
 */
async function init(url) {

	/** @type{PlaylistHistory} */
	const rawHistory = await fetchJson(url);

	rawHistory.playlists.sort(
		(a, b) => Date.parse(a.startedAt) - Date.parse(b.startedAt)
	);

	history = deepFreeze(
		rawHistory.playlists
	);

	instance = deepFreeze(
		[...history].reverse()[0]
	);

	startTime = Date.parse(instance.startedAt);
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
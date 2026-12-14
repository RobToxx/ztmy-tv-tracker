import { Load } from "./load.js";
import { Playlist } from "./playlist.js";
import { Timetable } from "../scheduling/timetable.js";

export let Data = {
	get catalog() { return state.catalog },
	get playlistHistory() { return state.playlistHistory },
	get timetable() { return state.timetable },
	get playlist() { return state.playlistHistory?.playlists[0] },
	get timetableLength() { return state.timetableLength },
	get startTime() { return state.startTime },
	init
}

/**
 * @type {{
 *   catalog: Catalog,
 *   playlistHistory: PlaylistHistory,
 *   timetable: Timetable,
 *   timetableLength: number,
 *   startTime: number
 * }}
 */
const state = {
	catalog: deepFreeze({ tracks: {}, sources: {} }),
	playlistHistory: deepFreeze({ playlists: [] }),
	timetable: deepFreeze([]),
	timetableLength: 0,
	startTime: 0,
};

async function init() {
	
	const [catalog, playlistHistory] = await Promise.all([
		Load.loadCatalog(),
		Load.loadPlaylistHistory()
	]);

	state.catalog = deepFreeze(catalog);
	state.playlistHistory = deepFreeze(playlistHistory);

	state.startTime = Date.parse(Data.playlist.startedAt);

	const playlistLength = Playlist.calculateLength(Data.playlist, catalog);

	[state.timetable, state.timetableLength] = deepFreeze(
		Timetable.compute(Data.playlist, playlistLength)
	)
}

/**
 * @template T
 * @param {T} value
 */
function deepFreeze(value) {

	if (value === null || typeof value !== 'object') {

		return value;
	}

	Object.freeze(value);

	for (const v of Object.values(value)) {

		deepFreeze(v);
	}

	return value;
}
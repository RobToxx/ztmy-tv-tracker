export const Playlist = {
	calculateLength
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
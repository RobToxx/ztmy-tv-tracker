const PLAYLISTS_URL = new URL('../../data/playlists.json', import.meta.url);
const CATALOG_URL = new URL('../../data/catalog.json', import.meta.url);

export const Load = {
	loadCatalog,
	loadPlaylistHistory
};

/**
 * @returns {Promise<Catalog>}
 */
function loadCatalog() {
	return fetchJson(CATALOG_URL);
}

/**
 * @returns {Promise<PlaylistHistory>}
 */
function loadPlaylistHistory() {
	return fetchJson(PLAYLISTS_URL);
}

/**
 * @template T
 * @param {string | URL} url
 * @param {RequestInit} [options]
 * @returns {Promise<T>}
 */
async function fetchJson(url, options = {}) {
	const response = await fetch(url, {
		cache: 'no-cache',
		...options
	});

	if (!response.ok) {
		throw new Error(`[HTTP][${response.status}] Error when loading ${url}`);
	}

	return response.json();
}
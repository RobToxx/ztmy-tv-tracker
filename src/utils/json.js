/**
 * @template T
 * @param {string | URL} url
 * @param {RequestInit} [options]
 * @returns {Promise<T>}
 */
export async function fetchJson(url, options = {}) {
	
	const response = await fetch(url, {
		cache: "no-cache",
		...options
	});

	if (!response.ok) {
		throw new Error(`[HTTP][${response.status}] Error when loading ${url}`);
	}

	return response.json();
}
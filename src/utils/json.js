/**
 * @template T
 * @param {string | URL} url
 * @param {RequestInit} [options]
 * @param {number} [retries=2]
 * @param {number} [delayMs=300]
 * @returns {Promise<T>}
 */
export async function fetchJson(url, options = {}, retries = 2, delayMs = 300) {

	for (let attempt = 0; attempt <= retries; attempt++) {

		const response = await fetch(url, options).catch((err) => {

			if (attempt === retries) throw err;

			return null;
		});

		if (!response) {

			await delay(delayMs * (attempt + 1));

			continue;
		}

		if (response.ok) {

			return response.json();
		}

		if (response.status >= 500 && attempt < retries) {

			await delay(delayMs * (attempt + 1));

			continue;
		}

		throw new Error(`[HTTP][${response.status}] Error when loading ${url}`);
	}

	throw new Error(`[FETCH] Exhausted retries when loading ${url}`);
}

/**
 * @param {number} ms
 * @returns {Promise<void>}
 */
function delay(ms) {

	return new Promise(
		(resolve) => setTimeout(resolve, ms)
	);
}

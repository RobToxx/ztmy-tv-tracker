import { deepFreeze } from "../utils/freeze.js";
import { fetchJson } from "../utils/json.js";

export const Catalog = {
	get instance() { return catalog },
	init
}

/** @type {Catalog} */
let catalog = deepFreeze({ tracks: {}, sources: {} });

/**
* @param {string | URL} url
 */
async function init(url) {

	const rawCatalog = await fetchJson(url);

	for (const source of Object.values(rawCatalog.sources)) {

		if (!source.description) continue;

		for (const [lang, lines] of Object.entries(source.description)) {
			
			if (Array.isArray(lines)) {
				
				source.description[lang] = lines.join("\n");
			}
		}
	}

	catalog = deepFreeze(
		rawCatalog
	);
}


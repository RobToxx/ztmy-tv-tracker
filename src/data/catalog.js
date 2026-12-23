import { deepFreeze } from "../utils/freeze.js";
import rawCatalog from "../../data/catalog.json" with { type: "json" };

export const Catalog = deepFreeze({
	...init()
});

/**
 * @returns {Catalog}
 */
function init() {

	/** @type {Record<string, Track>} */
	const tracks = {};

	for (const [id, track] of Object.entries(rawCatalog.tracks)) {

		tracks[id] = {
			...track,
			category: /** @type {TrackCategory} */ (track.category)
		}
	}

	/** @type {Record<string, Source>} */
	const sources = {};

	for (const [id, source] of Object.entries(rawCatalog.sources)) {

		if (!source.description) { 

			sources[id] = {
				...source,
				type: /** @type {SourceType} */ (source.type),
				description: undefined
			};

			continue;
		}

		/** @type {LocalizedText} */
		const description = { en: "" };

		for (const [lang, lines] of Object.entries(source.description)) {

			description[lang] = Array.isArray(lines)? lines.join("\n") : lines;
		}

		sources[id] = {
			...source,
			type: /** @type {SourceType} */ (source.type),
			description
		};
	}

	return { tracks, sources};
}


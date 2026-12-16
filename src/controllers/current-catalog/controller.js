import { Catalog } from "../../data/catalog.js";
import { Playlist } from "../../data/playlist.js";
import { Strings } from "../../data/strings.js";
import { AboutTrack } from "../about-track/controller.js";
import { CurrentCatalogView } from "./view.js";

export const CurrentCatalog = {
	init
};

const GROUP_MV = "group:mv";
const GROUP_OTHER = "group:other";

/** @type {string[]} */
let availableTrackIds = [];

/** @type {[string, string][]} */
let availableBuckets = [];

let selectedBucket = "";
let searchQuery = "";
let isCategoriesOpen = false;

/**
 * @param {HTMLElement} container
 */
function init(container) {

	selectedBucket = "";
	searchQuery = "";
	isCategoriesOpen = false;

	const uniqueIds = new Set(Playlist.instance?.tracks ?? []);

	availableTrackIds = [];

	/** @type {Map<string, string>} */
	const sourceBuckets = new Map();

	let hasStandaloneMv = false;
	let hasStandaloneOther = false;

	for (const trackId of uniqueIds) {

		const track = Catalog.instance.tracks[trackId];

		if (!track) continue;

		availableTrackIds.push(trackId);

		const source = track.sourceId? Catalog.instance.sources[track.sourceId] : undefined;

		if (source && track.sourceId) {

			if (!sourceBuckets.has(track.sourceId)) {
				
				const sourceName = Strings.localize(source.name);

				sourceBuckets.set(track.sourceId, sourceName);
			}
		} else if (isMvCategory(track.category)) {

			hasStandaloneMv = true;

		} else {

			hasStandaloneOther = true;
		}
	}

	availableBuckets = [];

	for (const [sourceId, label] of sourceBuckets) {
		availableBuckets.push([`source:${sourceId}`, label]);
	}

	if (hasStandaloneMv) {
		availableBuckets.push([GROUP_MV, Strings.localize(Strings.data.currentCatalog.mv)]);
	}

	if (hasStandaloneOther) {
		availableBuckets.push([GROUP_OTHER, Strings.localize(Strings.data.currentCatalog.other)]);
	}

	CurrentCatalogView.init(
		container,
		handleSearch,
		handleToggleCategories,
		handleSelectCategory,
		handleSelectTrack
	);

	CurrentCatalogView.renderCategories(availableBuckets, selectedBucket);
	
	applyFilters();
}

/**
 * @param {string} category
 */
function isMvCategory(category) {
	return category.trim().toLowerCase() === "mv";
}

/**
 * @param {Track} track
 * @param {Source | undefined} source
 */
function getTrackBucket(track, source) {

	if (source && track.sourceId) {
		return `source:${track.sourceId}`;
	}

	return isMvCategory(track.category)? GROUP_MV : GROUP_OTHER;
}

/**
 * @param {string} query
 */
function handleSearch(query) {

	searchQuery = query.trim().toLowerCase();

	if (isCategoriesOpen) {

		isCategoriesOpen = false;
		CurrentCatalogView.setCategoriesMode(false);
	}

	applyFilters();
}

function handleToggleCategories() {

	isCategoriesOpen = !isCategoriesOpen;
	CurrentCatalogView.setCategoriesMode(isCategoriesOpen);
}

/**
 * @param {string} bucketKey
 */
function handleSelectCategory(bucketKey) {

	selectedBucket = bucketKey;
	isCategoriesOpen = false;

	CurrentCatalogView.renderCategories(availableBuckets, selectedBucket);
	CurrentCatalogView.setCategoriesMode(false);

	applyFilters();
}

/**
 * @param {string} trackId
 */
function handleSelectTrack(trackId) {
	AboutTrack.open(trackId);
}

function applyFilters() {

	/** @type {string[]} */
	const filteredIds = [];
	/** @type {Track[]} */
	const filteredTracks = [];
	/** @type {(Source | undefined)[]} */
	const filteredSources = [];

	for (const trackId of availableTrackIds) {

		const track = Catalog.instance.tracks[trackId];
		const source = track.sourceId? Catalog.instance.sources[track.sourceId] : undefined;

		if (selectedBucket && getTrackBucket(track, source) !== selectedBucket) continue;
		if (searchQuery && !matchesQuery(track, source, searchQuery)) continue;

		filteredIds.push(trackId);
		filteredTracks.push(track);
		filteredSources.push(source);
	}

	const activeLabel = availableBuckets.find(([key]) => key === selectedBucket)?.[1] ?? "";

	CurrentCatalogView.renderFilterBadge(activeLabel);
	CurrentCatalogView.renderList(filteredIds, filteredTracks, filteredSources);
}

/**
 * @param {Track} track
 * @param {Source | undefined} source
 * @param {string} query
 */
function matchesQuery(track, source, query) {

	for (const title of Object.values(track.title)) {
		if (title.toLowerCase().includes(query)) return true;
	}

	if (source) {

		const name = source.name;

		for (const entry of Object.values(name)) {
			
			if (entry.toLowerCase().includes(query)) return true;
		}
	}

	return false;
}
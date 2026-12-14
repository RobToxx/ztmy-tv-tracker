import { Format } from '../../utils/format.js';
import { I18n } from '../../utils/i18n.js';

export const CurrentCatalogView = {
	init,
	setCategoriesMode,
	renderCategories,
	renderFilterBadge,
	renderList
};

/**
 * @type {{
 *   root: HTMLElement,
 *   toggleBtn: HTMLButtonElement,
 *   searchInput: HTMLInputElement,
 *   filterBadge: HTMLElement,
 *   list: HTMLUListElement,
 *   categoryGrid: HTMLElement
 * } | null}
 */
let view = null;

/** @type {((trackId: string) => void) | null} */
let selectTrackHandler = null;

/** @type {((category: string) => void) | null} */
let selectCategoryHandler = null;

let activeLang = 'en';

/**
 * @param {HTMLElement} container
 * @param {(query: string) => void} onSearch
 * @param {() => void} onToggleCategories
 * @param {(category: string) => void} onSelectCategory
 * @param {(trackId: string) => void} onSelectTrack
 * @param {string} [lang='en']
 */
function init(container, onSearch, onToggleCategories, onSelectCategory, onSelectTrack, lang = 'en') {
	activeLang = lang;

	selectTrackHandler = onSelectTrack;
	selectCategoryHandler = onSelectCategory;

	const placeholder = I18n.t('currentCatalog.searchPlaceholder', activeLang);

	const root = document.createElement('section');
	root.className = 'feature-current-catalog';
	root.innerHTML = `
		<header class="catalog-header">
			<h2>${I18n.t('currentCatalog.heading', activeLang)}</h2>
			<div class="catalog-controls">
				<input type="search" data-role="search" class="catalog-search" placeholder="${placeholder}" aria-label="${placeholder}" />
				<button type="button" data-role="toggle-categories" class="catalog-categories-btn" aria-pressed="false">${I18n.t('currentCatalog.categoriesBtn', activeLang)}</button>
			</div>
			<div data-role="filter-badge" class="catalog-filter-badge" hidden></div>
		</header>
		<ul data-role="list" class="catalog-list"></ul>
		<div data-role="category-grid" class="catalog-category-grid" hidden></div>
	`;

	const searchInput = /** @type {HTMLInputElement} */ (root.querySelector('[data-role="search"]'));
	const toggleBtn = /** @type {HTMLButtonElement} */ (root.querySelector('[data-role="toggle-categories"]'));

	searchInput.addEventListener('input', () => onSearch(searchInput.value));
	toggleBtn.addEventListener('click', onToggleCategories);

	container.appendChild(root);

	view = {
		root,
		toggleBtn,
		searchInput,
		filterBadge: /** @type {HTMLElement} */ (root.querySelector('[data-role="filter-badge"]')),
		list: /** @type {HTMLUListElement} */ (root.querySelector('[data-role="list"]')),
		categoryGrid: /** @type {HTMLElement} */ (root.querySelector('[data-role="category-grid"]'))
	};
}

/**
 * @param {boolean} isOpen
 */
function setCategoriesMode(isOpen) {
	if (!view) return;

	view.list.hidden = isOpen;
	view.categoryGrid.hidden = !isOpen;
	view.toggleBtn.setAttribute('aria-pressed', String(isOpen));
	view.toggleBtn.classList.toggle('is-active', isOpen);
}

/**
 * @param {[string, string][]} buckets
 * @param {string} selectedBucket
 */
function renderCategories(buckets, selectedBucket) {
	if (!view) return;

	const allCard = createCategorySquare(I18n.t('currentCatalog.all', activeLang), '', selectedBucket === '');
	const cards = buckets.map(([key, label]) =>
		createCategorySquare(label, key, selectedBucket === key)
	);

	view.categoryGrid.replaceChildren(allCard, ...cards);
}

/**
 * @param {string} label
 * @param {string} value
 * @param {boolean} isSelected
 */
function createCategorySquare(label, value, isSelected) {
	const btn = document.createElement('button');
	btn.type = 'button';
	btn.className = 'catalog-category-square';
	if (isSelected) btn.classList.add('is-selected');
	btn.textContent = label;

	btn.addEventListener('click', () => {
		if (selectCategoryHandler) selectCategoryHandler(value);
	});

	return btn;
}

/**
 * @param {string} selectedCategory
 */
function renderFilterBadge(selectedCategory) {
	if (!view) return;

	if (!selectedCategory) {
		view.filterBadge.hidden = true;
		view.filterBadge.replaceChildren();
		return;
	}

	const text = document.createElement('span');
	text.textContent = selectedCategory;

	const clearBtn = document.createElement('button');
	clearBtn.type = 'button';
	clearBtn.textContent = '×';
	clearBtn.setAttribute('aria-label', I18n.t('currentCatalog.clearFilterAria', activeLang));
	clearBtn.addEventListener('click', () => {
		if (selectCategoryHandler) selectCategoryHandler('');
	});

	view.filterBadge.replaceChildren(text, clearBtn);
	view.filterBadge.hidden = false;
}

/**
 * @param {string[]} trackIds
 * @param {Track[]} tracks
 * @param {(Source | undefined)[]} sources
 */
function renderList(trackIds, tracks, sources) {
	if (!view) return;

	const rows = [];

	for (let i = 0; i < trackIds.length; i++) {
		rows.push(createTrackRow(trackIds[i], tracks[i], sources[i]));
	}

	view.list.replaceChildren(...rows);
}

/**
 * @param {string} trackId
 * @param {Track} track
 * @param {Source | undefined} source
 */
function createTrackRow(trackId, track, source) {
	const li = document.createElement('li');
	li.className = 'catalog-item';

	const btn = document.createElement('button');
	btn.type = 'button';
	btn.className = 'catalog-item-btn';

	const thumbBox = document.createElement('div');
	thumbBox.className = 'catalog-item-thumb';
	if (track.youtubeId) {
		const img = document.createElement('img');
		img.src = `https://i.ytimg.com/vi/${encodeURIComponent(track.youtubeId)}/mqdefault.jpg`;
		img.alt = '';
		img.loading = 'lazy';
		thumbBox.appendChild(img);
	}

	const titleSpan = document.createElement('span');
	const titleText = I18n.pick(track.title, activeLang) ?? '-';
	titleSpan.className = 'catalog-item-title';
	titleSpan.textContent = titleText;

	const sourceI18n = I18n.pick(source?.i18n, activeLang);
	const sourceSpan = document.createElement('span');
	sourceSpan.className = 'catalog-item-source';
	sourceSpan.textContent = sourceI18n ? sourceI18n.name : '';

	const durationSpan = document.createElement('span');
	durationSpan.className = 'catalog-item-duration';
	durationSpan.textContent = Format.duration(track.length);

	btn.append(thumbBox, titleSpan, sourceSpan, durationSpan);
	btn.addEventListener('click', () => {
		if (selectTrackHandler) selectTrackHandler(trackId);
	});

	li.appendChild(btn);

	return li;
}
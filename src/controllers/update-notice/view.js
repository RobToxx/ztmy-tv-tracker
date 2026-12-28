import { Strings } from "../../data/strings.js";

export const UpdateNoticeView = {
	init,
	setVisible
};

/**
 * @type {{
 *   root: HTMLElement,
 *   reloadBtn: HTMLButtonElement,
 *   dismissBtn: HTMLButtonElement
 * } | null}
 */
let view = null;

/**
 * @param {HTMLElement} container
 * @param {() => void} onReload
 * @param {() => void} onDismiss
 */
function init(container, onReload, onDismiss) {

	const root = document.createElement("aside");

	root.className = "feature-update-notice";
	root.setAttribute("role", "status");
	root.setAttribute("aria-live", "polite");
	root.hidden = true;
	root.innerHTML = `
		<span class="update-notice-text">${Strings.localize(Strings.updateNotice.message)}</span>
		<div class="update-notice-actions">
			<button type="button" data-role="reload" class="update-notice-reload">
				${Strings.localize(Strings.updateNotice.reload)}
			</button>
			<button
				type="button"
				data-role="dismiss"
				class="update-notice-dismiss"
				aria-label="${Strings.localize(Strings.updateNotice.dismissAria)}"
			>&times;</button>
		</div>
	`;

	const reloadBtn = /** @type {HTMLButtonElement} */ (root.querySelector("[data-role='reload']"));
	const dismissBtn = /** @type {HTMLButtonElement} */ (root.querySelector("[data-role='dismiss']"));

	reloadBtn.addEventListener("click", onReload);
	dismissBtn.addEventListener("click", onDismiss);

	container.appendChild(root);

	view = {
		root,
		reloadBtn,
		dismissBtn
	};
}

/**
 * @param {boolean} visible
 */
function setVisible(visible) {

	if (!view) return;

	view.root.hidden = !visible;
}
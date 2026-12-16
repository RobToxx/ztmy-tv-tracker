/**
 * @template T
 * @param {T} value
 */
export function deepFreeze(value) {

	if (value === null || typeof value !== "object") {

		return value;
	}

	Object.freeze(value);

	for (const v of Object.values(value)) {

		deepFreeze(v);
	}

	return value;
}
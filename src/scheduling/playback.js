export const Playback = {
	getCycleAt,
	getTimetableIndexAt,
	getNextTracks
}

/**
 * @param {number} timetableLength 
 * @param {number} startTime 
 * @param {number} now
 */
function getCycleAt(timetableLength, startTime, now) {

	const elapsedTime = Math.max(0, (now - startTime) / 1000);

	const cycleIndex = Math.floor(elapsedTime / timetableLength);
	const cycleElapsed = elapsedTime - cycleIndex * timetableLength;
	const cycleStart = startTime + cycleIndex*timetableLength * 1000;

	return { cycleIndex, cycleStart, cycleElapsed };
}

/**
 * @param {Timetable} timetable
 * @param {number} elapsedTime
 */
function getTimetableIndexAt(timetable, elapsedTime) {

	return timetable.findIndex(
		(t) => elapsedTime >= t.startOffset && elapsedTime < t.endOffset
	);
}

/**
 * @param {Timetable} timetable 
 * @param {number} index 
 * @param {number} count 
 */
export function getNextTracks(timetable, index, count) {

	if (index < 0 || index >= timetable.length || count <= 0) {

		return [];
	}

	const result = [];

	for (let i = 1; i <= count; i++) {

		result.push(
			timetable[(index+i) % timetable.length]
		);
	}

	return result;
}
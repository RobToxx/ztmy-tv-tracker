interface DayScheduleTrackItem {
	kind: 'track';
	trackId: string;
	title: Record<string, string>;
	startedAt: number;
	endedAt: number;
	length: number;
}

interface DayScheduleChangeItem {
	kind: 'change';
	changedAt: number;
	note?: string;
}

type DayScheduleItem = DayScheduleTrackItem | DayScheduleChangeItem;
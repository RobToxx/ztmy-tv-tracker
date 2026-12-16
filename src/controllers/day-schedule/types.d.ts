interface DayScheduleTrackItem {
	kind: "track";
	trackId: string;
	title: LocalizedText;
	startedAt: number;
	endedAt: number;
	length: number;
}

interface DayScheduleChangeItem {
	kind: "change";
	changedAt: number;
	note?: LocalizedText;
}

type DayScheduleItem = DayScheduleTrackItem | DayScheduleChangeItem;
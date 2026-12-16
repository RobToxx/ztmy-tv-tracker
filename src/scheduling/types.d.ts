type Timetable = TimetableEntry[];

interface TimetableEntry {
	trackId: string;
	length: number;
	startOffset: number;
	endOffset: number;
}
interface UpNextItem {
	trackId: string;
	title: LocalizedText;
	source?: Source;
	youtubeId?: string | null;
	startedAt: number;
	length: number;
}
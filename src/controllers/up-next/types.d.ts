interface UpNextItem {
	trackId: string;
	title: Record<string, string>;
	source?: Source;
	youtubeId?: string | null;
	startedAt: number;
	length: number;
}
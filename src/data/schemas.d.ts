interface Catalog {
	tracks: Record<string, Track>;
	sources: Record<string, Source>;
}

interface Track {
	length: number;
	category: string;
	sourceId: string;
	youtubeId?: string;
	title: Record<string, string>;
}

interface Source {
	type: string;
	year: number;
	i18n: Record<string, { 
		name: string, 
		description?: string 
	}>;
}

interface PlaylistHistory {
	playlists: Playlist[];
}

interface Playlist {
	stationId?: string | null;
	startedAt: string;
	measuredLength?: number;
	note?: string;
	tracks: string[];
}
type LocalizedText = {
	en: string;
	[lang: string]: string
}

type TrackCategory = "live" | "concert" | "mv" | "special" | "audio";
type SourceType = "concert" | "broadcast" | "series" | "special";

interface Catalog {
	tracks: Record<string, Track>;
	sources: Record<string, Source>;
}

interface Track {
	length: number;
	category: TrackCategory;
	sourceId: string?;
	youtubeId: string?;
	title: LocalizedText;
}

interface Source {
	type: SourceType;
	year: number;
	name: LocalizedText, 
	description?: LocalizedText 
}

interface PlaylistHistory {
	playlists: Playlist[];
}

interface Playlist {
	stationId?: string | null;
	startedAt: string;
	measuredLength?: number;
	note?: LocalizedText;
	tracks: string[];
}

interface StringsData {
	languages: LocalizedText;
	strings: Record<string, Record<string, LocalizedText>>;
}
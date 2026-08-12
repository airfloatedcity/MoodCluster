export const GENRES = [
  'Classical', 'Country', 'Folk', 'Gospel', 'Jazz', 'Latin', 'Lofi',
  'Metal', 'Pop', 'R&B', 'Rap', 'Rock', 'Video Game Music',
] as const;

export type Genre = (typeof GENRES)[number];
export type Frequency = 'Sometimes' | 'Often' | 'Very often';
export type TherapeuticFeedback = 'Improved' | 'No clear effect' | 'Felt worse';

export interface Track {
  id: string;
  name: string;
  artist: string;
  genre: Genre;
  cluster: number;
  year: number;
  popularity: number;
  valence: number;
  energy: number;
  danceability: number;
  acousticness: number;
  instrumentalness: number;
  liveness: number;
  loudness: number;
  speechiness: number;
}

export interface GenreSummary {
  name: Genre;
  trackCount: number;
  cluster: number;
  clusterCounts: Record<string, number>;
  averages: Pick<Track, 'valence' | 'energy' | 'danceability' | 'acousticness' | 'instrumentalness' | 'liveness' | 'loudness' | 'speechiness'>;
  representativeTracks: Track[];
}

export interface ClusterPoint {
  cluster: number;
  genre: Genre;
  x: number;
  y: number;
  name: string;
}

export interface ResearchSummary {
  trackCount: number;
  clusterCount: number;
  genreCount: number;
  yearRange: [number, number];
  source: string;
  features: string[];
  method: string;
  privacy: string;
  disclaimer: string;
}

export interface DataBundle {
  tracks: Track[];
  genres: GenreSummary[];
  clusterSample: ClusterPoint[];
  research: ResearchSummary;
}

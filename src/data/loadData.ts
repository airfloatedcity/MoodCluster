import type { ClusterPoint, DataBundle, GenreSummary, ResearchSummary, Track } from './types';

const json = async <T,>(path: string): Promise<T> => {
  const response = await fetch(`${import.meta.env.BASE_URL}data/${path}`);
  if (!response.ok) throw new Error(`Could not load ${path}`);
  return response.json() as Promise<T>;
};

export const loadData = async (): Promise<DataBundle> => {
  const [tracks, genres, clusterSample, research] = await Promise.all([
    json<Track[]>('tracks.json'),
    json<GenreSummary[]>('genres.json'),
    json<ClusterPoint[]>('cluster-sample.json'),
    json<ResearchSummary>('research-summary.json'),
  ]);
  return { tracks, genres, clusterSample, research };
};

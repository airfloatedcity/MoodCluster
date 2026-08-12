import { GENRES, type Frequency, type Genre, type TherapeuticFeedback, type Track } from '../data/types';

export interface Preferences {
  genres: Genre[];
  frequency: Record<Genre, Frequency>;
  feedback: Record<Genre, TherapeuticFeedback>;
  seed: number;
}

export type RecommendationStrategy = 'Reinforce' | 'Explore';

export interface Recommendation extends Track {
  reason: string;
  strategy: RecommendationStrategy;
}

export const frequencyWeight: Record<Frequency, number> = {
  Sometimes: 1,
  Often: 2,
  'Very often': 3,
};

export function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const stableTrackOrder = (track: Track, seed: number): number => hashString(`${track.id}:${seed}`);

const nextTrack = (
  tracks: Track[],
  genre: Genre,
  seed: number,
  used: Set<string>,
): Track | undefined => tracks
  .filter((track) => track.genre === genre && !used.has(track.id))
  .sort((a, b) => stableTrackOrder(a, seed) - stableTrackOrder(b, seed))[0];

const frequencyPhrase: Record<Frequency, string> = {
  Sometimes: 'a genre you sometimes choose',
  Often: 'a genre you often return to',
  'Very often': 'one of your most-played genres',
};

export function generatePlaylist(tracks: Track[], prefs: Preferences, count = 10): Recommendation[] {
  if (!prefs.genres.length || count <= 0) return [];

  const improved = prefs.genres
    .filter((genre) => prefs.feedback[genre] === 'Improved')
    .sort((a, b) => frequencyWeight[prefs.frequency[b]] - frequencyWeight[prefs.frequency[a]]);
  const reinforcementSchedule = improved.flatMap((genre) =>
    Array.from({ length: frequencyWeight[prefs.frequency[genre]] }, () => genre),
  );
  const worsened = new Set(prefs.genres.filter((genre) => prefs.feedback[genre] === 'Felt worse'));
  const needsExploration = prefs.genres.some((genre) => prefs.feedback[genre] === 'No clear effect') || improved.length === 0;
  const explorationGenres = GENRES.filter((genre) => !prefs.genres.includes(genre) && !worsened.has(genre));

  const results: Recommendation[] = [];
  const used = new Set<string>();
  let explorationIndex = 0;

  const add = (genre: Genre, strategy: RecommendationStrategy) => {
    const track = nextTrack(tracks, genre, prefs.seed + results.length, used);
    if (!track) return;
    used.add(track.id);
    results.push({
      ...track,
      strategy,
      reason: strategy === 'Reinforce'
        ? `Prioritised because ${genre} is ${frequencyPhrase[prefs.frequency[genre]]} and you reported an improvement.`
        : `Introduces ${genre} after your history indicated that another direction was worth exploring.`,
    });
  };

  while (results.length < count) {
    const before = results.length;

    for (const genre of reinforcementSchedule) {
      if (results.length >= count) break;
      add(genre, 'Reinforce');
    }

    if (needsExploration && results.length < count && explorationGenres.length) {
      const genre = explorationGenres[explorationIndex % explorationGenres.length];
      explorationIndex += 1;
      add(genre, 'Explore');
    }

    if (results.length === before) break;
  }

  return results;
}

export function spotifyTrackUrl(track: Pick<Track, 'id' | 'name' | 'artist'>): string {
  return track.id
    ? `https://open.spotify.com/track/${encodeURIComponent(track.id)}`
    : `https://open.spotify.com/search/${encodeURIComponent(`${track.name} ${track.artist}`)}`;
}

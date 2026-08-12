import type { Frequency, Genre, Mood, Track } from '../data/types';

export interface Preferences {
  genres: Genre[];
  frequency: Record<Genre, Frequency>;
  mood: Mood;
  seed: number;
}

export interface Recommendation extends Track {
  reason: string;
  isFamiliar: boolean;
}

const frequencyWeight: Record<Frequency, number> = { Sometimes: 1, Often: 2, 'Very often': 3 };
const moodRatio: Record<Mood, { familiar: number; diverse: number }> = {
  Good: { familiar: 0.8, diverse: 0.2 },
  Neutral: { familiar: 0.6, diverse: 0.4 },
  Low: { familiar: 0.3, diverse: 0.7 },
};

/** Stable integer hash for deterministic mixes with an explicit alternate seed. */
export function hashString(value: string): number {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

const score = (track: Track, prefs: Preferences, index: number): number => {
  const familiar = prefs.genres.includes(track.genre);
  const preference = familiar ? frequencyWeight[prefs.frequency[track.genre]] * 0.22 : 0;
  const popularity = track.popularity / 100 * 0.16;
  const mood = familiar ? moodRatio[prefs.mood].familiar : moodRatio[prefs.mood].diverse;
  const novelty = (track.year - 1921) / 99 * 0.08;
  const stableNoise = (hashString(`${track.id}:${prefs.seed}:${index}`) % 1000) / 1000 * 0.06;
  return preference + popularity + mood + novelty + stableNoise;
};

const reasonFor = (track: Track, prefs: Preferences, familiar: boolean, diverseCount: number): string => {
  if (familiar) {
    return `Matches your recent ${track.genre} listening; marked as ${prefs.frequency[track.genre]}.`;
  }
  if (diverseCount > 0) return `Added from ${track.genre} to increase genre diversity.`;
  return `An exploration pick from ${track.genre}.`;
};

export function generatePlaylist(tracks: Track[], prefs: Preferences, count = 10): Recommendation[] {
  if (!prefs.genres.length) return [];
  const ratio = moodRatio[prefs.mood];
  const familiarTarget = Math.round(count * ratio.familiar);
  const uniqueGenreTarget = Math.max(
    prefs.genres.length,
    prefs.mood === 'Good' ? 5 : prefs.mood === 'Neutral' ? 5 : 6,
  );
  const pool = tracks
    .map((track, index) => ({ track, index, familiar: prefs.genres.includes(track.genre) }))
    .sort((a, b) => score(b.track, prefs, b.index) - score(a.track, prefs, a.index));
  const chosen: Recommendation[] = [];
  const artists = new Set<string>();
  const genreCounts = new Map<Genre, number>();
  const genresSeen = new Set<Genre>();
  let familiarCount = 0;
  let diverseCount = 0;

  const canTake = (candidate: { track: Track; familiar: boolean }) => {
    if (artists.has(candidate.track.artist)) return false;
    if ((genreCounts.get(candidate.track.genre) ?? 0) >= 2) return false;
    if (genresSeen.size < uniqueGenreTarget && genresSeen.has(candidate.track.genre)) return false;
    if (genresSeen.size >= uniqueGenreTarget && !genresSeen.has(candidate.track.genre)) return false;
    if (candidate.familiar && familiarCount >= familiarTarget) return false;
    if (!candidate.familiar && diverseCount >= count - familiarTarget) return false;
    return true;
  };

  for (const candidate of pool) {
    if (!canTake(candidate)) continue;
    const { track, familiar } = candidate;
    chosen.push({ ...track, isFamiliar: familiar, reason: reasonFor(track, prefs, familiar, diverseCount) });
    artists.add(track.artist);
    genreCounts.set(track.genre, (genreCounts.get(track.genre) ?? 0) + 1);
    genresSeen.add(track.genre);
    if (familiar) familiarCount += 1;
    else diverseCount += 1;
    if (chosen.length === count) break;
  }

  // If a strict ratio cannot fill the list (for example a tiny fixture in a test),
  // fill from the remaining ranked pool while retaining artist/genre caps.
  if (chosen.length < count) {
    for (const candidate of pool) {
      if (chosen.length === count) break;
      const { track, familiar } = candidate;
      if (artists.has(track.artist) || (genreCounts.get(track.genre) ?? 0) >= 2) continue;
      if (genresSeen.size < uniqueGenreTarget && genresSeen.has(track.genre)) continue;
      chosen.push({ ...track, isFamiliar: familiar, reason: reasonFor(track, prefs, familiar, diverseCount) });
      artists.add(track.artist);
      genreCounts.set(track.genre, (genreCounts.get(track.genre) ?? 0) + 1);
      genresSeen.add(track.genre);
      if (!familiar) diverseCount += 1;
    }
  }
  return chosen;
}

export function spotifySearchUrl(track: Pick<Track, 'name' | 'artist'>): string {
  return `https://open.spotify.com/search/${encodeURIComponent(`${track.name} ${track.artist}`)}`;
}

export { moodRatio, frequencyWeight };

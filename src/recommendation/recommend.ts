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
    return prefs.frequency[track.genre] === 'Very often'
      ? `A strong ${track.genre} match for one of your most-played genres.`
      : prefs.frequency[track.genre] === 'Often'
        ? `A familiar ${track.genre} pick based on what you listen to often.`
        : `A ${track.genre} pick from a genre you return to sometimes.`;
  }
  if (diverseCount > 0) return `${track.genre} adds another direction to your mix.`;
  return `A first step beyond your recent genres, from ${track.genre}.`;
};

export function generatePlaylist(tracks: Track[], prefs: Preferences, count = 10): Recommendation[] {
  if (!prefs.genres.length || count <= 0) return [];
  const ratio = moodRatio[prefs.mood];
  const familiarTarget = Math.round(count * ratio.familiar);
  const diverseTarget = count - familiarTarget;
  const minimumGenreTarget = prefs.mood === 'Good' ? 3 : prefs.mood === 'Neutral' ? 4 : 5;
  const pool = tracks
    .map((track, index) => ({ track, index, familiar: prefs.genres.includes(track.genre) }))
    .sort((a, b) => score(b.track, prefs, b.index) - score(a.track, prefs, a.index));

  type Candidate = (typeof pool)[number];
  const chosen: Recommendation[] = [];
  const artists = new Set<string>();
  const names = new Set<string>();
  const genreCounts = new Map<Genre, number>();
  const genresSeen = new Set<Genre>();
  let familiarCount = 0;
  let diverseCount = 0;

  let lastGenre: Genre | undefined;

  const canTake = (
    candidate: Candidate,
    options: { expectedFamiliar?: boolean; requireNewGenre: boolean; respectQuota: boolean; avoidAdjacent: boolean },
  ) => {
    const { track, familiar } = candidate;
    if (options.expectedFamiliar !== undefined && familiar !== options.expectedFamiliar) return false;
    if (artists.has(track.artist) || names.has(track.name)) return false;
    if ((genreCounts.get(track.genre) ?? 0) >= 2) return false;
    if (options.requireNewGenre && genresSeen.has(track.genre)) return false;
    if (options.avoidAdjacent && lastGenre === track.genre) return false;
    if (options.respectQuota) {
      if (familiar && familiarCount >= familiarTarget) return false;
      if (!familiar && diverseCount >= diverseTarget) return false;
    }
    return true;
  };

  const findCandidate = (expectedFamiliar?: boolean, allowAdjacentFallback = false): Candidate | undefined => {
    const preferNewGenre = genresSeen.size < minimumGenreTarget;
    // Ratio is the first pass. Coverage is a preference inside that pass, never a
    // reason to take a different familiarity bucket. Strict adjacency strategies
    // are always exhausted before the emergency same-genre fallback is considered.
    const strategies = [
      { requireNewGenre: preferNewGenre, respectQuota: true, avoidAdjacent: true },
      { requireNewGenre: false, respectQuota: true, avoidAdjacent: true },
      { requireNewGenre: false, respectQuota: false, avoidAdjacent: true },
    ];
    if (allowAdjacentFallback) {
      strategies.push(
        { requireNewGenre: preferNewGenre, respectQuota: true, avoidAdjacent: false },
        { requireNewGenre: false, respectQuota: true, avoidAdjacent: false },
        { requireNewGenre: false, respectQuota: false, avoidAdjacent: false },
      );
    }
    for (const strategy of strategies) {
      const candidate = pool.find((item) => canTake(item, { ...strategy, expectedFamiliar }));
      if (candidate) return candidate;
    }
    return undefined;
  };

  const append = (candidate: Candidate) => {
    const { track, familiar } = candidate;
    chosen.push({ ...track, isFamiliar: familiar, reason: reasonFor(track, prefs, familiar, diverseCount) });
    artists.add(track.artist);
    names.add(track.name);
    genreCounts.set(track.genre, (genreCounts.get(track.genre) ?? 0) + 1);
    genresSeen.add(track.genre);
    lastGenre = track.genre;
    if (familiar) familiarCount += 1;
    else diverseCount += 1;
  };

  // Interleave the two buckets whenever the highest-priority bucket would repeat
  // the previous genre. This preserves the target ratio without producing a
  // visible same-genre seam in an otherwise valid pool.
  while (chosen.length < count) {
    const familiarCandidate = familiarCount < familiarTarget ? findCandidate(true) : undefined;
    const diverseCandidate = diverseCount < diverseTarget ? findCandidate(false) : undefined;
    const candidate = familiarCandidate ?? diverseCandidate ?? findCandidate() ?? findCandidate(undefined, true);
    if (!candidate) break;
    append(candidate);
  }

  return chosen;
}

export function spotifyTrackUrl(track: Pick<Track, 'id' | 'name' | 'artist'>): string {
  return track.id
    ? `https://open.spotify.com/track/${encodeURIComponent(track.id)}`
    : `https://open.spotify.com/search/${encodeURIComponent(`${track.name} ${track.artist}`)}`;
}

export { moodRatio, frequencyWeight };

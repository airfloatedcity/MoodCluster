# MoodCluster

MoodCluster is a free, open-source music discovery experience. Explore how
170,653 tracks form 16 acoustic clusters, then create an explainable 10-track
playlist from your recent genres, listening frequency and current mood.

The website combines two transparent layers:

- an offline K-means study built from six acoustic features;
- a browser-based, genre-first ranking that balances familiar tracks and
  discovery without accounts, surveys or listening-history profiles.

## Data scopes

- **Full study dataset:** 170,653 unique tracks. Genre counts, cluster counts
  and acoustic-feature averages use this complete population.
- **Acoustic map sample:** 608 tracks, used only to keep the scatter plot
  readable in the browser. It does not determine the totals or recommendations.
- **Recommendation pool:** 2,470 tracks (190 per genre), selected offline with
  complete Spotify IDs, titles and artist names for fast browser ranking.

## Run locally

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite. For a production build:

```bash
pnpm build
```

## How recommendations work

The browser ranks the 2,470-track recommendation pool using genre preference,
listening frequency, popularity, release-year novelty and the selected mood
balance. Good, Neutral and Low target familiar/discovery splits of 80/20,
60/40 and 30/70. The playlist keeps one track per artist, no more than two per
genre, avoids adjacent tracks from the same genre and uses a stable seed so the
same choices produce the same result. “Try a different mix” changes that seed.

The documented coverage minimums are 3 genres for Good, 4 for Neutral and 5
for Low. Because a genre can appear no more than twice in a 10-track playlist,
every complete result covers at least 5 genres in practice.

Clusters and acoustic features explain the research map; they are not used as
a hidden similarity score in the playlist ranking.

## Repository contents

- `src/` — application interface, charts and playlist ranking.
- `public/data/` — the compact release data bundle used by the website.
- `.github/workflows/deploy.yml` — GitHub Pages deployment workflow.

## Open-source and data licensing

The original source code is available under the MIT License; see
[`LICENSE`](LICENSE). The data bundle is not covered by the code license. Its
source, attribution, transformations and usage boundaries are documented in
[`DATASET.md`](DATASET.md) and `public/data/NOTICE.txt`.

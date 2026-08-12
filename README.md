# MoodCluster

MoodCluster is the open-source web prototype for the research project
*Personalised Music Recommendation Based on a User's Historical Music-Therapy
Preferences*. It turns the study's acoustic clustering and historical-feedback
rules into an interactive playlist experience.

## Research model

The prototype follows the research report's two-stage method:

1. Eight acoustic features—danceability, energy, loudness, acousticness,
   instrumentalness, liveness, speechiness and valence—are Z-score
   standardised and organised with K-means. The study selects `k = 16` using
   elbow analysis and a silhouette coefficient of `0.62`.
2. Recommendation responds to the listener's own history:
   - **Improved:** reinforce frequently played genres with positive feedback.
   - **Felt worse:** stop and avoid the matching genre.
   - **No clear effect:** explore genres that are infrequent or not yet tried.

The public interface does not use mood ratios, fixed genre coverage targets or
artist quotas. Every recommended track states which research rule selected it.

## Data scopes

- **Processed music collection:** 170,653 tracks used for cluster and genre
  summaries.
- **Acoustic map sample:** 608 tracks used only to keep the scatter plot
  readable.
- **Interactive recommendation pool:** 2,470 tracks prepared from the processed
  music collection for fast browser-side generation.
- **Historical-feedback input:** entered directly by the visitor in the public
  prototype; row-level survey responses are not redistributed by this website.

## Run locally

```bash
pnpm install
pnpm dev
```

For a production build:

```bash
pnpm build
```

## Repository contents

- `src/` — application interface, charts and research-aligned recommender.
- `public/data/` — static music data used by the website.
- `.github/workflows/deploy.yml` — GitHub Pages deployment workflow.

## Open source and data rights

Original source code is available under the MIT License; see [`LICENSE`](LICENSE).
The data bundle is not covered by the code license. Dataset attribution,
transformations and reuse boundaries are documented in [`DATASET.md`](DATASET.md)
and `public/data/NOTICE.txt`.

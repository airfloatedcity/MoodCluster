# MoodCluster

MoodCluster is an English-first research demonstration for exploring acoustic
music clusters and building a transparent 10-track playlist in the browser.
It is a static React, TypeScript and Vite application.

## Run locally

```bash
pnpm install
pnpm dev
```

Open the local URL printed by Vite. For a production build:

```bash
pnpm build
```

## Repository contents

- `src/` — application interface, charts and playlist ranking.
- `public/data/` — the compact release data bundle used by the demo.
- `.github/workflows/deploy.yml` — optional GitHub Pages deployment workflow.

## Licensing

The original source code is available under the MIT License; see
[`LICENSE`](LICENSE). The data bundle is not covered by the code license. Its
source, attribution, transformations and usage boundaries are documented in
[`DATASET.md`](DATASET.md) and `public/data/NOTICE.txt`.

# Data and attribution

This release contains a compact, static music-data bundle under `public/data/`
for the MoodCluster website. It contains no audio files, user accounts,
row-level survey responses or Spotify API credentials.

## Upstream dataset

- **Dataset:** *Spotify Dataset 1921–2020, 160k+ Tracks*
- **Creator:** Yamac Eren Ay
- **Source:** [Kaggle dataset page](https://www.kaggle.com/yamaerenay/spotify-dataset-19212020-160k-tracks)
- **Upstream collection:** Spotify Web API, as described by the dataset card
- **Dataset license:** Community Data License Agreement — Sharing, Version 1.0
  ([CDLA-Sharing-1.0](https://cdla.dev/sharing-1-0/), SPDX identifier
  `CDLA-Sharing-1.0`)

The dataset attribution and license are separate from the MIT License for this
repository's original source code. The data license must be preserved when the
data or enhanced data is published or redistributed.

## Changes in this release

The original track records were normalized into a small browser bundle. The
bundle contains a selected subset of track metadata, acoustic summaries,
cluster coordinates and recommendation fields. Cluster and genre fields are
project-derived additions; the files are therefore treated as enhanced data
and are not presented as an unmodified copy of the upstream dataset.

The published files have different, explicit scopes:

- `genres.json` contains counts and aggregate acoustic features calculated
  from all 170,653 unique study tracks.
- `cluster-sample.json` contains 608 tracks used only for the scatter plot.
- `tracks.json` contains a 2,470-track recommendation pool with Spotify IDs,
  titles, artists and the eight acoustic features used by the research method.

The research also analyses the Kaggle project *Mental Health & Music
Relationship Analysis & EDA* by Melissa Monfared. Row-level responses from
that dataset are not redistributed in this release. The public prototype asks
visitors to enter their own listening frequency and outcome for the current
recommendation flow.

The full upstream files are not part of this release. If you create or
redistribute a data derivative, retain upstream attribution, link to the
unmodified data agreement and clearly identify your changes.

## Spotify and third-party rights

Spotify, Spotify identifiers, audio features and related marks may be subject
to Spotify's terms and the rights of their respective owners. This project
does not include recordings, artwork or in-site playback, and the external
Spotify links are provided only as navigation references. This notice does
not grant rights to Spotify content or trademarks beyond the applicable
upstream permissions.

The release is an educational research project. Users are responsible
for checking the upstream license, platform terms and applicable law before
reusing the data or publishing a new derivative.

import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { AcousticRadarChart, ClusterScatterChart, GenreCountChart } from './charts/Charts';
import { loadData } from './data/loadData';
import { GENRES, type DataBundle, type Frequency, type Genre, type Mood } from './data/types';
import { generatePlaylist, spotifySearchUrl, type Recommendation } from './recommendation/recommend';
import './styles/global.css';

const navItems = [
  ['Home', '#home'], ['Research', '#research'], ['Clusters', '#clusters'], ['Recommendation', '#recommendation'], ['Methodology', '#methodology'],
] as const;

const defaultFrequency = (): Record<Genre, Frequency> => Object.fromEntries(GENRES.map((genre) => [genre, 'Often'])) as Record<Genre, Frequency>;

function LoadingState() {
  return <main className="loading-screen" aria-live="polite"><div className="loading-mark" aria-hidden="true"><i /><i /><i /></div><p className="eyebrow">Preparing your listening map</p><p>Loading the sound patterns behind MoodCluster.</p></main>;
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return <main className="loading-screen"><p className="eyebrow">The listening map is taking a pause</p><h1>We could not load the music map.</h1><p>Please try again and we will rebuild the experience for you.</p><button className="button button-primary" onClick={onRetry}>Try again</button></main>;
}

function Header({ mobileOpen, setMobileOpen }: { mobileOpen: boolean; setMobileOpen: (value: boolean) => void }) {
  return <header className="site-header"><nav className="container nav" aria-label="Primary navigation">
    <a className="brand" href="#home" onClick={() => setMobileOpen(false)}><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>MoodCluster</a>
    <button className="mobile-menu" type="button" aria-expanded={mobileOpen} aria-controls="primary-links" onClick={() => setMobileOpen(!mobileOpen)}>Menu</button>
    <div className={`nav-links ${mobileOpen ? 'is-open' : ''}`} id="primary-links">
      {navItems.map(([label, href]) => <a href={href} key={href} onClick={() => setMobileOpen(false)}>{label}</a>)}
      <a className="nav-cta" href="#recommendation" onClick={() => setMobileOpen(false)}>Try the Recommender</a>
    </div>
  </nav></header>;
}

function Hero({ research }: { research: DataBundle['research'] }) {
  return <>
    <section className="hero section" id="home"><div className="container hero-grid">
      <div>
        <p className="eyebrow">A smarter way to find your next listen</p>
        <h1>Listen beyond<br /><em>the label.</em></h1>
        <p className="hero-lead">Discover the sound patterns behind your favourite genres, then build a 10-track mix that feels personal from the very first song.</p>
        <div className="hero-actions"><a className="button button-primary" href="#recommendation">Get my playlist <span aria-hidden="true">↗</span></a><a className="button button-link" href="#research">Explore the research <span aria-hidden="true">↓</span></a></div>
        <p className="hero-note"><span className="status-dot" /> Built from real acoustic music data</p>
      </div>
      <div className="hero-visual" aria-label="Abstract map of acoustic music clusters" role="img">
        <div className="hero-visual-label">AUDIO FEATURE SPACE / 16 CLUSTERS</div>
        <div className="cluster-map"><span className="map-orbit orbit-one" /><span className="map-orbit orbit-two" /><span className="map-orbit orbit-three" />{Array.from({ length: 38 }, (_, index) => <i key={index} style={{ '--x': `${18 + ((index * 37) % 68)}%`, '--y': `${12 + ((index * 53) % 72)}%`, '--s': `${3 + (index % 4)}px`, '--d': `${index * 0.08}s` } as CSSProperties} />)}<b className="map-center">K</b></div>
        <div className="hero-visual-footer"><span>energy</span><span>valence</span><span>danceability</span></div>
      </div>
    </div></section>
    <section className="facts container" aria-label="Verified dataset facts"><div><strong>{research.trackCount.toLocaleString()}</strong><span>tracks in the research map</span></div><div><strong>{research.clusterCount}</strong><span>acoustic clusters</span></div><div><strong>100%</strong><span>browser-based experience</span></div></section>
  </>;
}

function ResearchSection() {
  const steps = [['INPUT', 'Spotify tracks'], ['01', 'Acoustic features'], ['02', 'K-means clustering'], ['03', 'Human-readable genres'], ['OUTPUT', 'Mood-aware recommendation']];
  return <section className="section" id="research"><div className="container"><SectionHeading number="01" title="A six-feature map for music discovery."><p>Every track enters the same acoustic space. K-means finds recurring sound patterns, then MoodCluster turns those patterns into a visual map and a mix you can actually use.</p></SectionHeading><div className="research-flow" aria-label="Research flow">{steps.map(([number, label], index) => <div className="flow-step" key={label}><span className="flow-number">{number}</span><strong>{label}</strong>{index < steps.length - 1 && <span className="flow-arrow" aria-hidden="true">→</span>}</div>)}</div><AlgorithmPanel /><div className="evidence-note"><span className="note-mark" aria-hidden="true">i</span><p><strong>Read the map with confidence:</strong> counts and averages come from the source rows; genre names are human-readable lenses over the underlying acoustic clusters.</p></div></div></section>;
}

function AlgorithmPanel() {
  return <div className="algorithm-panel"><div className="algorithm-header"><div><p className="eyebrow">Model architecture</p><h3>From feature space to a personal mix.</h3></div><span className="data-tag">Precomputed model · K = 16</span></div><div className="algorithm-stages"><article><span className="algorithm-index">01</span><strong>Feature matrix</strong><p>Six normalized audio signals describe each track.</p><div className="feature-pills"><span>valence</span><span>energy</span><span>danceability</span><span>acousticness</span><span>instrumentalness</span><span>speechiness</span></div></article><span className="algorithm-connector" aria-hidden="true">→</span><article><span className="algorithm-index">02</span><strong>K-means clustering</strong><p>Tracks are assigned to the nearest centroid in acoustic space.</p><div className="algorithm-stat"><b>16</b><span>acoustic clusters</span></div></article><span className="algorithm-connector" aria-hidden="true">→</span><article><span className="algorithm-index">03</span><strong>Genre-based ranking</strong><p>Your genres, listening rhythm, mood balance and freshness shape the final order.</p><div className="algorithm-score"><span>score</span><b>=</b><span>genre fit + rhythm + balance + novelty</span></div></article></div><p className="algorithm-footnote">Clusters and acoustic features remain visible research evidence. The browser recommender uses genre-based ranking over the prepared song library, keeping every choice fast, explainable and consistent.</p></div>;
}

function SectionHeading({ number, title, children }: { number: string; title: string; children: ReactNode }) {
  return <div className="section-heading"><div><p className="eyebrow">{number} / {number === '04' ? 'How it works' : number === '03' ? 'Recommendation' : number === '02' ? 'Cluster explorer' : 'Research'}</p><h2>{title}</h2></div><div className="section-heading-copy">{children}</div></div>;
}

function ClusterExplorer({ data }: { data: DataBundle }) {
  const [selected, setSelected] = useState<Genre>('Classical');
  const selectedSummary = data.genres.find((genre) => genre.name === selected) ?? data.genres[0];
  const dominantCount = selectedSummary.clusterCounts[String(selectedSummary.cluster)] ?? 0;
  const dominantShare = selectedSummary.trackCount ? Math.round((dominantCount / selectedSummary.trackCount) * 100) : 0;
  const featureCopy = `${selected} contributes ${selectedSummary.trackCount.toLocaleString()} valid source rows. Its average acoustic profile is shown below; Cluster ${String(selectedSummary.cluster).padStart(2, '0')} is the most common cluster for this lens (${dominantShare}% of rows).`;
  return <section className="section" id="clusters"><div className="container"><SectionHeading number="02" title="Explore the evidence behind a genre lens."><p>Choose a lens to inspect its source count, dominant acoustic cluster, feature profile and representative tracks. The numbers are calculated from the validated dataset, while the scatter is a compact preview of the full feature space.</p></SectionHeading><div className="explorer">
    <aside className="genre-sidebar"><div className="sidebar-heading"><p className="eyebrow">13 genre lenses</p><span>{selectedSummary.trackCount.toLocaleString()} source rows</span></div><div className="genre-list" role="listbox" aria-label="Select a genre">{data.genres.map((genre) => <button key={genre.name} className={genre.name === selected ? 'genre-button is-selected' : 'genre-button'} type="button" role="option" aria-selected={genre.name === selected} onClick={() => setSelected(genre.name)}><span className="genre-swatch" style={{ background: genreColor(genre.name) }} />{genre.name}<span className="genre-count">{genre.trackCount.toLocaleString()}</span></button>)}</div></aside>
    <div className="cluster-content" aria-live="polite"><div className="cluster-title"><div><p className="eyebrow">Dominant cluster {String(selectedSummary.cluster).padStart(2, '0')} · {dominantShare}% of {selected} rows</p><h3>{selected}</h3></div><span className="data-tag">Source-backed</span></div><div className="cluster-metrics"><Metric value={selectedSummary.trackCount.toLocaleString()} label="source rows" /><Metric value={selectedSummary.averages.valence.toFixed(2)} label="avg. valence" /><Metric value={selectedSummary.averages.energy.toFixed(2)} label="avg. energy" /><Metric value={selectedSummary.averages.danceability.toFixed(2)} label="avg. danceability" /></div><div className="data-integrity-note"><span aria-hidden="true">✓</span><p><strong>What you are seeing:</strong> counts and averages use all {data.research.trackCount.toLocaleString()} valid rows; the feature-space plot is a {data.clusterSample.length}-point stratified preview for fast exploration.</p></div><div className="chart-grid"><div className="chart-panel"><div className="chart-header"><h4>Genre distribution</h4><span className="micro">all valid rows · n={data.research.trackCount.toLocaleString()}</span></div><GenreCountChart genres={data.genres} selected={selected} /><p className="chart-summary">{featureCopy}</p></div><div className="chart-panel"><div className="chart-header"><h4>Acoustic feature profile</h4><span className="micro">six normalized features</span></div><AcousticRadarChart genre={selectedSummary} /><p className="chart-summary">Valence {selectedSummary.averages.valence.toFixed(2)} · Energy {selectedSummary.averages.energy.toFixed(2)} · Danceability {selectedSummary.averages.danceability.toFixed(2)} · acousticness {selectedSummary.averages.acousticness.toFixed(2)}.</p></div></div><div className="scatter-panel"><div className="chart-header"><div><h4>Cluster sample in feature space</h4><p className="micro">Stratified preview / energy × valence</p></div><span className="data-tag small">{data.clusterSample.length} points</span></div><ClusterScatterChart points={data.clusterSample} selected={selected} /></div><div className="representative"><div className="chart-header"><h4>Source examples</h4><span className="micro">closest acoustic matches from {selected}</span></div><div className="track-cards">{selectedSummary.representativeTracks.map((track) => <article className="mini-track" key={track.id}><span className="mini-track-number">{String(track.year).slice(-2)}</span><div><strong>{track.name}</strong><span>{track.artist}</span></div><span className="mini-track-arrow" aria-hidden="true">↗</span></article>)}</div></div></div>
  </div></div></section>;
}

function Metric({ value, label }: { value: string; label: string }) { return <div className="metric"><strong>{value}</strong><span>{label}</span></div>; }

function RecommendationSection({ data }: { data: DataBundle }) {
  const [step, setStep] = useState(1);
  const [selectedGenres, setSelectedGenres] = useState<Genre[]>([]);
  const [frequency, setFrequency] = useState<Record<Genre, Frequency>>(defaultFrequency);
  const [mood, setMood] = useState<Mood>('Good');
  const [seed, setSeed] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<Recommendation[] | null>(null);

  const prefs = useMemo(() => ({ genres: selectedGenres, frequency, mood, seed }), [selectedGenres, frequency, mood, seed]);
  const chooseGenre = (genre: Genre) => setSelectedGenres((current) => current.includes(genre) ? current.filter((item) => item !== genre) : current.length < 4 ? [...current, genre] : current);
  const goToStep = (next: number) => { setStep(next); document.getElementById('recommendation')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const makeMix = (nextSeed = seed) => { setIsGenerating(true); setResults(null); const nextPrefs = { ...prefs, seed: nextSeed }; window.setTimeout(() => { setResults(generatePlaylist(data.tracks, nextPrefs)); setIsGenerating(false); }, 500); };
  const reset = () => { setResults(null); setIsGenerating(false); setStep(1); };

  return <section className="section recommendation-section" id="recommendation"><div className="container"><SectionHeading number="03" title="Build a mix that sounds like you."><p>Choose a few styles, set how close you want to stay to them, and get a 10-track playlist with a reason behind every pick.</p></SectionHeading><div className="recommend-shell"><div className="stepper" aria-label="Recommendation progress">{['Recent genres', 'Listening frequency', 'Current mood'].map((label, index) => <button key={label} className={step === index + 1 ? 'step-label is-active' : 'step-label'} type="button" onClick={() => index === 0 || selectedGenres.length ? setStep(index + 1) : undefined}><span>0{index + 1}</span>{label}</button>)}</div>{!results && !isGenerating && <>
    {step === 1 && <div className="rec-step"><StepIntro title="Start with what’s in your rotation." copy="Choose up to four styles to anchor the mix." /><div className="genre-picker">{GENRES.map((genre) => <button key={genre} className={selectedGenres.includes(genre) ? 'genre-pick is-selected' : 'genre-pick'} type="button" aria-pressed={selectedGenres.includes(genre)} onClick={() => chooseGenre(genre)}><span className="genre-swatch" style={{ background: genreColor(genre) }} />{genre}</button>)}</div><div className="selection-footer"><span className="micro">{selectedGenres.length} of 4 selected</span><button className="button button-primary" type="button" disabled={!selectedGenres.length} onClick={() => goToStep(2)}>Set frequency <span aria-hidden="true">→</span></button></div></div>}
    {step === 2 && <div className="rec-step"><StepIntro title="Set your listening rhythm." copy="Tell us which styles should feel closest to home." /><div className="frequency-list">{selectedGenres.map((genre) => <fieldset className="frequency-row" key={genre}><legend>{genre}</legend><div className="segmented">{(['Sometimes', 'Often', 'Very often'] as Frequency[]).map((option) => <label key={option} className={frequency[genre] === option ? 'segment is-selected' : 'segment'}><input type="radio" name={`frequency-${genre}`} value={option} checked={frequency[genre] === option} onChange={() => setFrequency((current) => ({ ...current, [genre]: option }))} />{option}</label>)}</div></fieldset>)}</div><div className="step-actions"><button className="button button-secondary" type="button" onClick={() => goToStep(1)}>← Back</button><button className="button button-primary" type="button" onClick={() => goToStep(3)}>Choose mood <span aria-hidden="true">→</span></button></div></div>}
    {step === 3 && <div className="rec-step"><StepIntro title="Choose your discovery level." copy="Keep it close, find a balance, or roam wider." /><div className="mood-grid" role="radiogroup" aria-label="Current mood">{([['Good', 'Stay close to your rotation.', 'Target: 80% familiar / 20% discovery'], ['Neutral', 'Keep familiar anchors, add new colour.', 'Target: 60% familiar / 40% discovery'], ['Low', 'Open the mix to wider territory.', 'Target: 30% familiar / 70% discovery']] as const).map(([value, description, ratio]) => <label key={value} className={mood === value ? 'mood-card is-selected' : 'mood-card'}><input type="radio" name="mood" value={value} checked={mood === value} onChange={() => setMood(value)} /><span className="mood-name">{value}</span><span className="mood-description">{description}</span><span className="mood-ratio">{ratio}</span></label>)}</div><div className="constraints"><Constraint title="No repeat artists" copy="One track per artist keeps the mix fresh." /><Constraint title="Balanced genres" copy="Aim for the documented 3 / 4 / 5-genre coverage." /><Constraint title="Mood sets range" copy="The target comes first; results show the actual balance." /><Constraint title="Stable ranking" copy="The same choices follow the same logic." /></div><div className="step-actions"><button className="button button-secondary" type="button" onClick={() => goToStep(2)}>← Back</button><button className="button button-primary" type="button" onClick={() => makeMix()}>Generate 10-song mix <span aria-hidden="true">↗</span></button></div></div>}
  </>}{isGenerating && <div className="generating" aria-live="polite"><div className="generating-mark" aria-hidden="true"><i /><i /><i /></div><h3>Finding the right balance…</h3><p>Shaping your mix around familiarity, discovery and artist variety.</p></div>}{results && <Results results={results} mood={mood} onEdit={reset} onAnother={() => { const nextSeed = seed + 1; setSeed(nextSeed); makeMix(nextSeed); }} />}</div></div></section>;
}

function StepIntro({ title, copy }: { title: string; copy: string }) { return <div className="step-intro"><p className="eyebrow">Build your mix</p><h3>{title}</h3><p>{copy}</p></div>; }
function Constraint({ title, copy }: { title: string; copy: string }) { return <div><strong>{title}</strong><span>{copy}</span></div>; }

function Results({ results, mood, onEdit, onAnother }: { results: Recommendation[]; mood: Mood; onEdit: () => void; onAnother: () => void }) {
  const genreCount = new Set(results.map((track) => track.genre)).size;
  const familiarCount = results.filter((track) => track.isFamiliar).length;
  const discoveryCount = results.length - familiarCount;
  const title = mood === 'Good' ? 'A familiar orbit' : mood === 'Neutral' ? 'The balanced field' : 'A wider horizon';
  return <div className="results" aria-live="polite"><div className="results-header"><div><p className="eyebrow">Your mix</p><h3>{title}</h3><p>{results.length} tracks · {familiarCount}/{discoveryCount} familiar/discovery · {genreCount} genres represented</p></div><div className="result-actions"><button className="button button-secondary" type="button" onClick={onEdit}>Edit my preferences</button><button className="button button-primary" type="button" onClick={onAnother}>Generate another mix <span aria-hidden="true">↗</span></button></div></div><div className="playlist" aria-label="Generated playlist">{results.map((track, index) => <article className="playlist-row" key={`${track.id}-${index}`}><span className="playlist-number">{String(index + 1).padStart(2, '0')}</span><div className="playlist-track"><strong>{track.name}</strong><span>{track.artist}</span></div><span className="playlist-genre" style={{ color: genreColor(track.genre) }}>{track.genre}</span><span className="playlist-year">{track.year}</span><p className="playlist-reason">{track.reason}</p><a className="spotify-link" href={spotifySearchUrl(track)} target="_blank" rel="noopener noreferrer">Open in Spotify <span aria-hidden="true">↗</span></a></article>)}</div><p className="micro results-note">Open any track in Spotify to listen or save it.</p></div>;
}

function MethodologySection({ research }: { research: DataBundle['research'] }) {
  return <section className="section" id="methodology"><div className="container"><SectionHeading number="04" title="The science behind your mix."><p>A precomputed acoustic map meets a transparent genre-based ranking layer. The result is a playlist you can explore, not a black box.</p></SectionHeading><div className="method-grid"><article><p className="eyebrow">01 / Acoustic map</p><h3>Clusters built from sound.</h3><ul><li>Six normalized features describe the texture of every track: valence, energy, danceability, acousticness, instrumentalness and speechiness.</li><li>{research.trackCount.toLocaleString()} valid tracks are grouped into {research.clusterCount} acoustic clusters with K-means.</li><li>{research.genreCount} genre lenses translate dominant cluster patterns into a readable interface.</li></ul></article><article><p className="eyebrow">02 / Mix builder</p><h3>A ranking you can follow.</h3><ul><li>Genre affinity and listening frequency set the familiar anchor.</li><li>Popularity, release-year novelty and mood balance open the door to discovery.</li><li>The mood ratio is prioritized before the documented 3 / 4 / 5-genre coverage target; the result header reports the actual balance.</li></ul></article></div><div className="principles"><div><strong>Free to explore</strong><span>Every chart and mix is open to try.</span></div><div><strong>Open by design</strong><span>The method is visible, not hidden behind a black box.</span></div><div><strong>Private preferences</strong><span>Your choices shape this mix, not a profile.</span></div><div><strong>Spotify-ready</strong><span>Take any pick with you when you are ready to listen.</span></div></div><p className="disclaimer">Mood is a playlist setting, not a reading of your mental health.</p></div></section>;
}

function ProjectProfile() {
  return <section className="project-profile section" id="project"><div className="container project-profile-grid"><div><p className="eyebrow">Project profile</p><h2>A research artifact with a human interface.</h2><p className="project-lead">MoodCluster brings an acoustic clustering study into a compact, explorable experience for listeners, students and research reviewers.</p></div><dl className="project-facts"><div><dt>Researcher</dt><dd>Qiwei Lei · 雷骐玮</dd></div><div><dt>Affiliation</dt><dd>Chengdu Foreign Languages School</dd></div><div><dt>Focus</dt><dd>Music informatics · recommendation</dd></div><div><dt>Release</dt><dd>Open research artifact · 2026</dd></div></dl></div></section>;
}

function App() {
  const [data, setData] = useState<DataBundle | null>(null);
  const [error, setError] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const fetchData = () => { setError(false); loadData().then(setData).catch(() => setError(true)); };
  useEffect(fetchData, []);
  if (error) return <ErrorState onRetry={fetchData} />;
  if (!data) return <LoadingState />;
  return <><a className="skip-link" href="#main">Skip to content</a><Header mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} /><main id="main"><Hero research={data.research} /><ResearchSection /><ClusterExplorer data={data} /><RecommendationSection data={data} /><MethodologySection research={data.research} /><ProjectProfile /></main><footer className="site-footer"><div className="container footer-inner"><div><div className="brand"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>MoodCluster</div><p className="footer-tagline">Acoustic clustering, made easier to explore.</p></div><p>Research artifact · Dataset era {data.research.yearRange[0]}–{data.research.yearRange[1]}<br />Mood labels shape the playlist, not the person.</p><a href="#home" className="back-to-top">Back to top ↑</a></div></footer></>;
}

function genreColor(genre: Genre): string { return ({ Classical: '#2d6680', Country: '#b67a39', Folk: '#51817a', Gospel: '#9b7755', Jazz: '#75639d', Latin: '#b96a3c', Lofi: '#5a8791', Metal: '#384a70', Pop: '#be5d49', 'R&B': '#99677e', Rap: '#a07e48', Rock: '#3f617c', 'Video Game Music': '#4d8b84' } as Record<Genre, string>)[genre]; }

export default App;

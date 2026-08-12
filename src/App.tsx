import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { AcousticRadarChart, ClusterScatterChart, GenreCountChart } from './charts/Charts';
import { loadData } from './data/loadData';
import { GENRES, type DataBundle, type Frequency, type Genre, type Mood } from './data/types';
import { generatePlaylist, spotifyTrackUrl, type Recommendation } from './recommendation/recommend';
import './styles/global.css';

const navItems = [
  ['Home', '#home'], ['Research', '#research'], ['Clusters', '#clusters'], ['Recommendation', '#recommendation'], ['Methodology', '#methodology'],
] as const;

const defaultFrequency = (): Record<Genre, Frequency> => Object.fromEntries(GENRES.map((genre) => [genre, 'Often'])) as Record<Genre, Frequency>;

function LoadingState() {
  return <main className="loading-screen" aria-live="polite"><div className="loading-mark" aria-hidden="true"><i /><i /><i /></div><p className="eyebrow">Mapping the music</p><p>Loading the sounds behind MoodCluster.</p></main>;
}

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return <main className="loading-screen"><p className="eyebrow">Let’s try that again</p><h1>We couldn’t load the music data.</h1><p>Check your connection, then try once more.</p><button className="button button-primary" onClick={onRetry}>Reload MoodCluster</button></main>;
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
        <p className="eyebrow">Music discovery, shaped by sound</p>
        <h1>Discover your<br /><em>next sound.</em></h1>
        <p className="hero-lead">Explore how music is clustered by acoustic features, then create a 10-track playlist shaped by your recent listening and current mood.</p>
        <div className="hero-actions"><a className="button button-primary" href="#recommendation">Get my playlist <span aria-hidden="true">↗</span></a><a className="button button-link" href="#research">Explore the research <span aria-hidden="true">↓</span></a></div>
        <p className="hero-note"><span className="status-dot" /> Free · Open source · Built from real acoustic data</p>
      </div>
      <div className="hero-visual" aria-label="Abstract map of acoustic music clusters" role="img">
        <div className="hero-visual-label">AUDIO FEATURE SPACE / 16 CLUSTERS</div>
        <div className="cluster-map"><span className="map-orbit orbit-one" /><span className="map-orbit orbit-two" /><span className="map-orbit orbit-three" />{Array.from({ length: 38 }, (_, index) => <i key={index} style={{ '--x': `${18 + ((index * 37) % 68)}%`, '--y': `${12 + ((index * 53) % 72)}%`, '--s': `${3 + (index % 4)}px`, '--d': `${index * 0.08}s` } as CSSProperties} />)}<b className="map-center">K</b></div>
        <div className="hero-visual-footer"><span>energy</span><span>valence</span><span>danceability</span></div>
      </div>
    </div></section>
    <section className="facts container" aria-label="Dataset facts"><div><strong>{research.trackCount.toLocaleString()}</strong><span>tracks in the study</span></div><div><strong>{research.clusterCount}</strong><span>acoustic clusters</span></div><div><strong>100%</strong><span>works in your browser</span></div></section>
  </>;
}

function ResearchSection() {
  const steps = [['INPUT', 'Spotify tracks'], ['01', 'Acoustic features'], ['02', 'K-means clustering'], ['03', 'Human-readable genres'], ['OUTPUT', 'Mood-aware recommendation']];
  return <section className="section" id="research"><div className="container"><SectionHeading number="01" title="A six-feature map for music discovery."><p>Each track enters the same acoustic space. K-means reveals recurring sound patterns, which MoodCluster turns into readable genre lenses and a mix you can explore.</p></SectionHeading><div className="research-flow" aria-label="Research flow">{steps.map(([number, label], index) => <div className="flow-step" key={label}><span className="flow-number">{number}</span><strong>{label}</strong>{index < steps.length - 1 && <span className="flow-arrow" aria-hidden="true">→</span>}</div>)}</div><AlgorithmPanel /><div className="evidence-note"><span className="note-mark" aria-hidden="true">i</span><p><strong>How to read the labels:</strong> each genre is a human-readable lens over acoustic clusters. Track counts and feature averages come directly from the dataset.</p></div></div></section>;
}

function AlgorithmPanel() {
  return <div className="algorithm-panel"><div className="algorithm-header"><div><p className="eyebrow">How MoodCluster works</p><h3>From acoustic patterns to your mix.</h3></div><span className="data-tag">K-means · 16 clusters</span></div><div className="algorithm-stages"><article><span className="algorithm-index">01</span><strong>Map the sound</strong><p>Six normalized acoustic features describe each track.</p><div className="feature-pills"><span>valence</span><span>energy</span><span>danceability</span><span>acousticness</span><span>instrumentalness</span><span>speechiness</span></div></article><span className="algorithm-connector" aria-hidden="true">→</span><article><span className="algorithm-index">02</span><strong>Find the patterns</strong><p>K-means places each track with its nearest acoustic centre.</p><div className="algorithm-stat"><b>16</b><span>acoustic clusters</span></div></article><span className="algorithm-connector" aria-hidden="true">→</span><article><span className="algorithm-index">03</span><strong>Rank for you</strong><p>Your choices shape a transparent, genre-based final order.</p><div className="algorithm-score"><span>score</span><b>=</b><span>genre + frequency + popularity + mood + novelty</span></div></article></div><p className="algorithm-footnote">Clustering explains the sound map. Playlist ranking stays genre-based, so every recommendation can be traced back to your choices.</p></div>;
}

function SectionHeading({ number, title, children }: { number: string; title: string; children: ReactNode }) {
  return <div className="section-heading"><div><p className="eyebrow">{number} / {number === '04' ? 'How it works' : number === '03' ? 'Recommendation' : number === '02' ? 'Cluster explorer' : 'Research'}</p><h2>{title}</h2></div><div className="section-heading-copy">{children}</div></div>;
}

function ClusterExplorer({ data }: { data: DataBundle }) {
  const [selected, setSelected] = useState<Genre>('Classical');
  const selectedSummary = data.genres.find((genre) => genre.name === selected) ?? data.genres[0];
  const dominantCount = selectedSummary.clusterCounts[String(selectedSummary.cluster)] ?? 0;
  const dominantShare = selectedSummary.trackCount ? Math.round((dominantCount / selectedSummary.trackCount) * 100) : 0;
  const featureCopy = `${selected} includes ${selectedSummary.trackCount.toLocaleString()} tracks. Cluster ${String(selectedSummary.cluster).padStart(2, '0')} is its most common acoustic group, representing ${dominantShare}% of ${selected} tracks; the chart beside it shows the genre’s average feature profile.`;
  return <section className="section" id="clusters"><div className="container"><SectionHeading number="02" title="See what shapes each genre."><p>Choose a genre to explore its most common cluster, acoustic profile, full-dataset track count and representative songs. Only the scatter plot in this section uses a smaller visual sample.</p></SectionHeading><div className="explorer">
    <aside className="genre-sidebar"><div className="sidebar-heading"><p className="eyebrow">13 genres</p><span>{selectedSummary.trackCount.toLocaleString()} in full dataset</span></div><div className="genre-list" role="listbox" aria-label="Select a genre">{data.genres.map((genre) => <button key={genre.name} className={genre.name === selected ? 'genre-button is-selected' : 'genre-button'} type="button" role="option" aria-selected={genre.name === selected} onClick={() => setSelected(genre.name)}><span className="genre-swatch" style={{ background: genreColor(genre.name) }} />{genre.name}<span className="genre-count">{genre.trackCount.toLocaleString()}</span></button>)}</div></aside>
    <div className="cluster-content" aria-live="polite"><div className="cluster-title"><div><p className="eyebrow">Dominant cluster {String(selectedSummary.cluster).padStart(2, '0')} · {dominantShare}% of {selected} tracks</p><h3>{selected}</h3></div><span className="data-tag">Full dataset</span></div><div className="cluster-metrics"><Metric value={selectedSummary.trackCount.toLocaleString()} label="tracks in full dataset" /><Metric value={selectedSummary.averages.valence.toFixed(2)} label="avg. valence" /><Metric value={selectedSummary.averages.energy.toFixed(2)} label="avg. energy" /><Metric value={selectedSummary.averages.danceability.toFixed(2)} label="avg. danceability" /></div><div className="data-integrity-note"><span aria-hidden="true">✓</span><p><strong>Full dataset: {data.research.trackCount.toLocaleString()} tracks.</strong> The genre counts, bar chart and feature averages use every track. Only the scatter plot below is sampled: {data.clusterSample.length} tracks selected to keep the map readable.</p></div><div className="chart-grid"><div className="chart-panel"><div className="chart-header"><h4>Track distribution</h4><span className="micro">full dataset · all {data.research.trackCount.toLocaleString()} tracks</span></div><GenreCountChart genres={data.genres} selected={selected} /><p className="chart-summary">{featureCopy}</p></div><div className="chart-panel"><div className="chart-header"><h4>Acoustic feature profile</h4><span className="micro">full-dataset averages · six features</span></div><AcousticRadarChart genre={selectedSummary} /><p className="chart-summary">Valence {selectedSummary.averages.valence.toFixed(2)} · Energy {selectedSummary.averages.energy.toFixed(2)} · Danceability {selectedSummary.averages.danceability.toFixed(2)} · Acousticness {selectedSummary.averages.acousticness.toFixed(2)}.</p></div></div><div className="scatter-panel"><div className="chart-header"><div><h4>Acoustic map sample</h4><p className="micro">{data.clusterSample.length} of {data.research.trackCount.toLocaleString()} tracks · energy × valence</p></div><span className="data-tag small">Visual sample only</span></div><ClusterScatterChart points={data.clusterSample} selected={selected} /></div><div className="representative"><div className="chart-header"><h4>Representative tracks</h4><span className="micro">examples from {selected}</span></div><div className="track-cards">{selectedSummary.representativeTracks.map((track) => <article className="mini-track" key={track.id}><span className="mini-track-number">{String(track.year).slice(-2)}</span><div><strong>{track.name}</strong><span>{track.artist}</span></div><span className="mini-track-arrow" aria-hidden="true">↗</span></article>)}</div></div></div>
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

  return <section className="section recommendation-section" id="recommendation"><div className="container"><SectionHeading number="03" title="Build a mix that sounds like you."><p>Choose what you’ve been listening to and how adventurous today’s mix should feel. You’ll get 10 tracks, a reason for every pick and a link to listen on Spotify.</p></SectionHeading><div className="recommend-shell"><div className="stepper" aria-label="Recommendation progress">{['Recent genres', 'Listening frequency', 'Current mood'].map((label, index) => <button key={label} className={step === index + 1 ? 'step-label is-active' : 'step-label'} type="button" onClick={() => index === 0 || selectedGenres.length ? setStep(index + 1) : undefined}><span>0{index + 1}</span>{label}</button>)}</div>{!results && !isGenerating && <>
    {step === 1 && <div className="rec-step"><StepIntro title="What have you been listening to lately?" copy="Choose one to four genres. They’ll become the familiar side of your mix." /><div className="genre-picker">{GENRES.map((genre) => <button key={genre} className={selectedGenres.includes(genre) ? 'genre-pick is-selected' : 'genre-pick'} type="button" aria-pressed={selectedGenres.includes(genre)} onClick={() => chooseGenre(genre)}><span className="genre-swatch" style={{ background: genreColor(genre) }} />{genre}</button>)}</div><div className="selection-footer"><span className="micro">{selectedGenres.length} of 4 selected</span><button className="button button-primary" type="button" disabled={!selectedGenres.length} onClick={() => goToStep(2)}>Tell us how often <span aria-hidden="true">→</span></button></div></div>}
    {step === 2 && <div className="rec-step"><StepIntro title="How often do you listen to each one?" copy="More frequent genres receive a stronger place in your recommendations." /><div className="frequency-list">{selectedGenres.map((genre) => <fieldset className="frequency-row" key={genre}><legend>{genre}</legend><div className="segmented">{(['Sometimes', 'Often', 'Very often'] as Frequency[]).map((option) => <label key={option} className={frequency[genre] === option ? 'segment is-selected' : 'segment'}><input type="radio" name={`frequency-${genre}`} value={option} checked={frequency[genre] === option} onChange={() => setFrequency((current) => ({ ...current, [genre]: option }))} />{option}</label>)}</div></fieldset>)}</div><div className="step-actions"><button className="button button-secondary" type="button" onClick={() => goToStep(1)}>← Back</button><button className="button button-primary" type="button" onClick={() => goToStep(3)}>Choose today’s mix <span aria-hidden="true">→</span></button></div></div>}
    {step === 3 && <div className="rec-step"><StepIntro title="How should today’s mix feel?" copy="Choose a familiar, balanced or more exploratory direction." /><div className="mood-grid" role="radiogroup" aria-label="Current mood">{([['Good', 'Stay close to what you already enjoy.', 'Target: 8 familiar + 2 discoveries (80/20)'], ['Neutral', 'Balance familiar favourites with new styles.', 'Target: 6 familiar + 4 discoveries (60/40)'], ['Low', 'Explore a more varied mix beyond your usual listening.', 'Target: 3 familiar + 7 discoveries (30/70)']] as const).map(([value, description, ratio]) => <label key={value} className={mood === value ? 'mood-card is-selected' : 'mood-card'}><input type="radio" name="mood" value={value} checked={mood === value} onChange={() => setMood(value)} /><span className="mood-name">{value}</span><span className="mood-description">{description}</span><span className="mood-ratio">{ratio}</span></label>)}</div><p className="mood-target-note">These are targets for a 10-track mix. Your result always shows the actual familiar and discovery counts.</p><div className="constraints"><Constraint title="More variety" copy="No artist appears more than once." /><Constraint title="A broader mix" copy="No genre takes more than two places." /><Constraint title="At least 5 genres" copy="The two-track limit keeps every complete mix broad." /><Constraint title="Easy to understand" copy="Every track comes with a clear reason." /></div><div className="step-actions"><button className="button button-secondary" type="button" onClick={() => goToStep(2)}>← Back</button><button className="button button-primary" type="button" onClick={() => makeMix()}>Create my 10-track mix <span aria-hidden="true">↗</span></button></div></div>}
  </>}{isGenerating && <div className="generating" aria-live="polite"><div className="generating-mark" aria-hidden="true"><i /><i /><i /></div><h3>Building your mix…</h3><p>Balancing the genres you know with room for discovery.</p></div>}{results && <Results results={results} mood={mood} onEdit={reset} onAnother={() => { const nextSeed = seed + 1; setSeed(nextSeed); makeMix(nextSeed); }} />}</div></div></section>;
}

function StepIntro({ title, copy }: { title: string; copy: string }) { return <div className="step-intro"><p className="eyebrow">Build your mix</p><h3>{title}</h3><p>{copy}</p></div>; }
function Constraint({ title, copy }: { title: string; copy: string }) { return <div><strong>{title}</strong><span>{copy}</span></div>; }

function Results({ results, mood, onEdit, onAnother }: { results: Recommendation[]; mood: Mood; onEdit: () => void; onAnother: () => void }) {
  const genreCount = new Set(results.map((track) => track.genre)).size;
  const familiarCount = results.filter((track) => track.isFamiliar).length;
  const discoveryCount = results.length - familiarCount;
  const title = mood === 'Good' ? 'A familiar orbit' : mood === 'Neutral' ? 'The balanced field' : 'A wider horizon';
  return <div className="results" aria-live="polite"><div className="results-header"><div><p className="eyebrow">Your mix</p><h3>{title}</h3><p>{results.length} tracks · {familiarCount} familiar + {discoveryCount} discoveries · {genreCount} genres</p></div><div className="result-actions"><button className="button button-secondary" type="button" onClick={onEdit}>Change my choices</button><button className="button button-primary" type="button" onClick={onAnother}>Try a different mix <span aria-hidden="true">↗</span></button></div></div><div className="playlist" aria-label="Generated playlist">{results.map((track, index) => <article className="playlist-row" key={`${track.id}-${index}`}><span className="playlist-number">{String(index + 1).padStart(2, '0')}</span><div className="playlist-track"><strong>{track.name}</strong><span>{track.artist}</span></div><span className="playlist-genre" style={{ color: genreColor(track.genre) }}>{track.genre}</span><span className="playlist-year">{track.year}</span><p className="playlist-reason">{track.reason}</p><a className="spotify-link" href={spotifyTrackUrl(track)} target="_blank" rel="noopener noreferrer">Listen on Spotify <span aria-hidden="true">↗</span></a></article>)}</div><p className="micro results-note">Choose a track to continue listening on Spotify.</p></div>;
}

function MethodologySection({ research }: { research: DataBundle['research'] }) {
  return <section className="section" id="methodology"><div className="container"><SectionHeading number="04" title="The science behind your mix."><p>An offline acoustic map reveals patterns across the collection. A separate, transparent genre-based ranking turns your choices into a playlist.</p></SectionHeading><div className="method-grid"><article><p className="eyebrow">01 / Acoustic map</p><h3>Clusters built from sound.</h3><ul><li>Valence, energy, danceability, acousticness, instrumentalness and speechiness describe each track.</li><li>The full dataset contains {research.trackCount.toLocaleString()} tracks from {research.yearRange[0]}–{research.yearRange[1]}, grouped into {research.clusterCount} acoustic clusters through K-means.</li><li>{research.genreCount} approachable genre lenses make the patterns easier to explore; they are useful guides, not exact definitions of musical identity.</li></ul></article><article><p className="eyebrow">02 / Playlist ranking</p><h3>Recommendations you can follow.</h3><ul><li>The browser ranks a 2,470-track pool—190 tracks per genre—prepared from the full study dataset.</li><li>Your selected genres and listening frequency define what feels familiar; popularity, release year and mood shape the final order.</li><li>For 10 tracks, Good targets 8 familiar + 2 discoveries (80/20), Neutral targets 6 + 4 (60/40), and Low targets 3 + 7 (30/70).</li><li>The documented minimum coverage is 3 genres for Good, 4 for Neutral and 5 for Low. Because any one genre can appear no more than twice, every complete 10-track mix covers at least 5 genres in practice.</li><li>An artist never repeats. The familiar/discovery split takes priority; if your selections make an exact target impossible, the result reports the actual counts.</li></ul></article></div><div className="principles"><div><strong>Free</strong><span>Explore every chart and create as many mixes as you like.</span></div><div><strong>Open source</strong><span><a href="https://github.com/airfloatedcity/MoodCluster" target="_blank" rel="noopener noreferrer">Explore the code, method and data attribution on GitHub ↗</a></span></div><div><strong>Your choices stay yours</strong><span>Your selections are used only to build the mix on this page.</span></div><div><strong>Ready to listen</strong><span>Open any recommendation directly in Spotify.</span></div></div><p className="disclaimer">This project explores music, not mental health. Mood only changes the playlist’s familiarity and variety; it is not medical advice or psychological treatment.</p></div></section>;
}

function ProjectProfile() {
  return <section className="project-profile section" id="project"><div className="container project-profile-grid"><div><p className="eyebrow">About MoodCluster</p><h2>Research you can listen to.</h2><p className="project-lead">An open-source student research project that makes acoustic clustering and explainable music recommendation easy to explore.</p></div><dl className="project-facts"><div><dt>Researcher</dt><dd>Qiwei Lei · 雷骐玮</dd></div><div><dt>School</dt><dd>Chengdu Foreign Languages School</dd></div><div><dt>Research area</dt><dd>Music informatics · recommendation</dd></div><div><dt>Availability</dt><dd>Free and open source · 2026</dd></div></dl></div></section>;
}

function App() {
  const [data, setData] = useState<DataBundle | null>(null);
  const [error, setError] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const fetchData = () => { setError(false); loadData().then(setData).catch(() => setError(true)); };
  useEffect(fetchData, []);
  if (error) return <ErrorState onRetry={fetchData} />;
  if (!data) return <LoadingState />;
  return <><a className="skip-link" href="#main">Skip to content</a><Header mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} /><main id="main"><Hero research={data.research} /><ResearchSection /><ClusterExplorer data={data} /><RecommendationSection data={data} /><MethodologySection research={data.research} /><ProjectProfile /></main><footer className="site-footer"><div className="container footer-inner"><div><div className="brand"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>MoodCluster</div><p className="footer-tagline">Acoustic clustering, made easier to explore.</p></div><p>Free and open source · Music data from {data.research.yearRange[0]}–{data.research.yearRange[1]}<br />Mood shapes the mix, not the listener.</p><a href="#home" className="back-to-top">Back to top ↑</a></div></footer></>;
}

function genreColor(genre: Genre): string { return ({ Classical: '#2d6680', Country: '#b67a39', Folk: '#51817a', Gospel: '#9b7755', Jazz: '#75639d', Latin: '#b96a3c', Lofi: '#5a8791', Metal: '#384a70', Pop: '#be5d49', 'R&B': '#99677e', Rap: '#a07e48', Rock: '#3f617c', 'Video Game Music': '#4d8b84' } as Record<Genre, string>)[genre]; }

export default App;

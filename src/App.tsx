import { useEffect, useMemo, useState } from 'react';
import type { CSSProperties, ReactNode } from 'react';
import { AcousticRadarChart, ClusterScatterChart, GenreCountChart } from './charts/Charts';
import { loadData } from './data/loadData';
import { GENRES, type DataBundle, type Frequency, type Genre, type TherapeuticFeedback } from './data/types';
import { generatePlaylist, spotifyTrackUrl, type Recommendation } from './recommendation/recommend';
import './styles/global.css';

const navItems = [
  ['Home', '#home'], ['Research', '#research'], ['Clusters', '#clusters'], ['Recommendation', '#recommendation'], ['Methodology', '#methodology'],
] as const;

const defaultFrequency = (): Record<Genre, Frequency> => Object.fromEntries(GENRES.map((genre) => [genre, 'Often'])) as Record<Genre, Frequency>;
const defaultFeedback = (): Record<Genre, TherapeuticFeedback> => Object.fromEntries(GENRES.map((genre) => [genre, 'Improved'])) as Record<Genre, TherapeuticFeedback>;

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
        <p className="eyebrow">Personalised music recommendation</p>
        <h1>Let your history<br /><em>guide the next track.</em></h1>
        <p className="hero-lead">Explore how 170,653 tracks form acoustic clusters, then create a history-guided playlist from the genres you play and the effect you experienced.</p>
        <div className="hero-actions"><a className="button button-primary" href="#recommendation">Get my playlist <span aria-hidden="true">↗</span></a><a className="button button-link" href="#research">Explore the research <span aria-hidden="true">↓</span></a></div>
        <p className="hero-note"><span className="status-dot" /> Free · Open source · Built from real acoustic data</p>
      </div>
      <div className="hero-visual" aria-label="Abstract map of acoustic music clusters" role="img">
        <div className="hero-visual-label">AUDIO FEATURE SPACE / 16 CLUSTERS</div>
        <div className="cluster-map"><span className="map-orbit orbit-one" /><span className="map-orbit orbit-two" /><span className="map-orbit orbit-three" />{Array.from({ length: 38 }, (_, index) => <i key={index} style={{ '--x': `${18 + ((index * 37) % 68)}%`, '--y': `${12 + ((index * 53) % 72)}%`, '--s': `${3 + (index % 4)}px`, '--d': `${index * 0.08}s` } as CSSProperties} />)}<b className="map-center">K</b></div>
        <div className="hero-visual-footer"><span>energy</span><span>valence</span><span>danceability</span></div>
      </div>
    </div></section>
    <section className="facts container" aria-label="Research facts"><div><strong>{research.trackCount.toLocaleString()}</strong><span>tracks in the study</span></div><div><strong>{research.clusterCount}</strong><span>acoustic clusters</span></div><div><strong>3</strong><span>history-feedback rules</span></div></section>
  </>;
}

function ResearchSection() {
  const steps = [['01', 'Music + feedback data'], ['02', 'Clean and standardise'], ['03', 'Extract eight features'], ['04', 'Build 16 clusters'], ['05', 'Apply feedback rules'], ['06', 'Create the playlist']];
  return <section className="section" id="research"><div className="container"><SectionHeading number="01" title="From listening history to a personal playlist."><p>The research connects two evidence streams: acoustic features describe the music, while listening frequency and reported outcomes describe the listener’s history.</p></SectionHeading><div className="research-flow" aria-label="Research flow">{steps.map(([number, label], index) => <div className="flow-step" key={label}><span className="flow-number">{number}</span><strong>{label}</strong>{index < steps.length - 1 && <span className="flow-arrow" aria-hidden="true">→</span>}</div>)}</div><AlgorithmPanel /><div className="study-findings"><article><span>01</span><strong>Genre over age</strong><p>The study found genre preference more predictive of reported outcomes than age.</p></article><article><span>02</span><strong>Positive patterns</strong><p>Lofi, Gospel, Hip hop and Jazz showed particularly high improvement proportions.</p></article><article><span>03</span><strong>A signal to avoid</strong><p>Video game music showed the highest proportions of no effect and worsening.</p></article><article><span>04</span><strong>Classical baseline</strong><p>The report identifies Classical as the strongest baseline candidate across its four mental-health indicators.</p></article></div><div className="evidence-note"><span className="note-mark" aria-hidden="true">i</span><p><strong>Two parts, one method:</strong> K-means organises tracks in acoustic space. Recommendation rules then respond to each listener’s own history of improvement, no clear effect or worsening.</p></div></div></section>;
}

function AlgorithmPanel() {
  return <div className="algorithm-panel"><div className="algorithm-header"><div><p className="eyebrow">The research model</p><h3>Sound structure meets personal response.</h3></div><span className="data-tag">K-means · k = 16</span></div><div className="algorithm-stages"><article><span className="algorithm-index">01</span><strong>Standardise the sound</strong><p>Eight acoustic features are transformed with Z-score standardisation.</p><div className="feature-pills"><span>danceability</span><span>energy</span><span>loudness</span><span>acousticness</span><span>instrumentalness</span><span>liveness</span><span>speechiness</span><span>valence</span></div></article><span className="algorithm-connector" aria-hidden="true">→</span><article><span className="algorithm-index">02</span><strong>Find the structure</strong><p>K-means minimises within-cluster distance. Elbow and silhouette analysis select k = 16.</p><div className="algorithm-stat"><b>0.62</b><span>silhouette coefficient at k = 16</span></div></article><span className="algorithm-connector" aria-hidden="true">→</span><article><span className="algorithm-index">03</span><strong>Respond to history</strong><p>Recommendation follows three explicit outcomes from your listening history.</p><div className="rule-stack"><span><b>Improved</b> reinforce</span><span><b>Felt worse</b> avoid</span><span><b>No clear effect</b> explore</span></div></article></div><p className="algorithm-footnote">The three recommendation rules come directly from the research method: strengthen positive history, stop negative matches and explore new genres when earlier listening had no clear effect.</p></div>;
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
    <aside className="genre-sidebar"><div className="sidebar-heading"><p className="eyebrow">Genre labels</p><span>{selectedSummary.trackCount.toLocaleString()} in full dataset</span></div><div className="genre-list" role="listbox" aria-label="Select a genre">{data.genres.map((genre) => <button key={genre.name} className={genre.name === selected ? 'genre-button is-selected' : 'genre-button'} type="button" role="option" aria-selected={genre.name === selected} onClick={() => setSelected(genre.name)}><span className="genre-swatch" style={{ background: genreColor(genre.name) }} />{genre.name}<span className="genre-count">{genre.trackCount.toLocaleString()}</span></button>)}</div></aside>
    <div className="cluster-content" aria-live="polite"><div className="cluster-title"><div><p className="eyebrow">Dominant cluster {String(selectedSummary.cluster).padStart(2, '0')} · {dominantShare}% of {selected} tracks</p><h3>{selected}</h3></div><span className="data-tag">Full dataset</span></div><div className="cluster-metrics"><Metric value={selectedSummary.trackCount.toLocaleString()} label="tracks in full dataset" /><Metric value={selectedSummary.averages.valence.toFixed(2)} label="avg. valence" /><Metric value={selectedSummary.averages.energy.toFixed(2)} label="avg. energy" /><Metric value={selectedSummary.averages.danceability.toFixed(2)} label="avg. danceability" /></div><div className="data-integrity-note"><span aria-hidden="true">✓</span><p><strong>Full dataset: {data.research.trackCount.toLocaleString()} tracks.</strong> Counts and acoustic averages use the complete processed music dataset. The scatter plot below uses {data.clusterSample.length} points only to keep the visual readable.</p></div><div className="chart-grid"><div className="chart-panel"><div className="chart-header"><h4>Track distribution</h4><span className="micro">full dataset · all {data.research.trackCount.toLocaleString()} tracks</span></div><GenreCountChart genres={data.genres} selected={selected} /><p className="chart-summary">{featureCopy}</p></div><div className="chart-panel"><div className="chart-header"><h4>Eight-feature acoustic profile</h4><span className="micro">full-dataset averages · eight research features</span></div><AcousticRadarChart genre={selectedSummary} /><p className="chart-summary">Valence {selectedSummary.averages.valence.toFixed(2)} · Energy {selectedSummary.averages.energy.toFixed(2)} · Danceability {selectedSummary.averages.danceability.toFixed(2)} · Liveness {selectedSummary.averages.liveness.toFixed(2)}.</p></div></div><div className="scatter-panel"><div className="chart-header"><div><h4>Acoustic map sample</h4><p className="micro">{data.clusterSample.length} of {data.research.trackCount.toLocaleString()} tracks · energy × valence</p></div><span className="data-tag small">Visual sample only</span></div><ClusterScatterChart points={data.clusterSample} selected={selected} /></div><div className="representative"><div className="chart-header"><h4>Representative tracks</h4><span className="micro">examples from {selected}</span></div><div className="track-cards">{selectedSummary.representativeTracks.map((track) => <article className="mini-track" key={track.id}><span className="mini-track-number">{String(track.year).slice(-2)}</span><div><strong>{track.name}</strong><span>{track.artist}</span></div><span className="mini-track-arrow" aria-hidden="true">↗</span></article>)}</div></div></div>
  </div></div></section>;
}

function Metric({ value, label }: { value: string; label: string }) { return <div className="metric"><strong>{value}</strong><span>{label}</span></div>; }

function RecommendationSection({ data }: { data: DataBundle }) {
  const [step, setStep] = useState(1);
  const [selectedGenres, setSelectedGenres] = useState<Genre[]>([]);
  const [frequency, setFrequency] = useState<Record<Genre, Frequency>>(defaultFrequency);
  const [feedback, setFeedback] = useState<Record<Genre, TherapeuticFeedback>>(defaultFeedback);
  const [seed, setSeed] = useState(0);
  const [isGenerating, setIsGenerating] = useState(false);
  const [results, setResults] = useState<Recommendation[] | null>(null);

  const prefs = useMemo(() => ({ genres: selectedGenres, frequency, feedback, seed }), [selectedGenres, frequency, feedback, seed]);
  const chooseGenre = (genre: Genre) => setSelectedGenres((current) => current.includes(genre) ? current.filter((item) => item !== genre) : current.length < 4 ? [...current, genre] : current);
  const goToStep = (next: number) => { setStep(next); document.getElementById('recommendation')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
  const makeMix = (nextSeed = seed) => { setIsGenerating(true); setResults(null); const nextPrefs = { ...prefs, seed: nextSeed }; window.setTimeout(() => { setResults(generatePlaylist(data.tracks, nextPrefs)); setIsGenerating(false); }, 500); };
  const reset = () => { setResults(null); setIsGenerating(false); setStep(1); };

  return <section className="section recommendation-section" id="recommendation"><div className="container"><SectionHeading number="03" title="Turn your listening history into a playlist."><p>Choose recent genres, tell us how often you play them and record the effect you noticed. The recommender then applies the study’s three rules to create 10 explainable picks.</p></SectionHeading><div className="recommend-shell"><div className="stepper" aria-label="Recommendation progress">{['Listening history', 'Listening frequency', 'Your response'].map((label, index) => <button key={label} className={step === index + 1 ? 'step-label is-active' : 'step-label'} type="button" onClick={() => index === 0 || selectedGenres.length ? setStep(index + 1) : undefined}><span>0{index + 1}</span>{label}</button>)}</div>{!results && !isGenerating && <>
    {step === 1 && <div className="rec-step"><StepIntro title="Which genres are part of your recent history?" copy="Choose one to four genres that you have listened to enough to evaluate." /><div className="genre-picker">{GENRES.map((genre) => <button key={genre} className={selectedGenres.includes(genre) ? 'genre-pick is-selected' : 'genre-pick'} type="button" aria-pressed={selectedGenres.includes(genre)} onClick={() => chooseGenre(genre)}><span className="genre-swatch" style={{ background: genreColor(genre) }} />{genre}</button>)}</div><div className="selection-footer"><span className="micro">{selectedGenres.length} of 4 selected</span><button className="button button-primary" type="button" disabled={!selectedGenres.length} onClick={() => goToStep(2)}>Add listening frequency <span aria-hidden="true">→</span></button></div></div>}
    {step === 2 && <div className="rec-step"><StepIntro title="How often do you listen to each genre?" copy="When a genre has helped, higher listening frequency gives it stronger priority." /><div className="frequency-list">{selectedGenres.map((genre) => <fieldset className="frequency-row" key={genre}><legend>{genre}</legend><div className="segmented">{(['Sometimes', 'Often', 'Very often'] as Frequency[]).map((option) => <label key={option} className={frequency[genre] === option ? 'segment is-selected' : 'segment'}><input type="radio" name={`frequency-${genre}`} value={option} checked={frequency[genre] === option} onChange={() => setFrequency((current) => ({ ...current, [genre]: option }))} />{option}</label>)}</div></fieldset>)}</div><div className="step-actions"><button className="button button-secondary" type="button" onClick={() => goToStep(1)}>← Back</button><button className="button button-primary" type="button" onClick={() => goToStep(3)}>Add your response <span aria-hidden="true">→</span></button></div></div>}
    {step === 3 && <div className="rec-step"><StepIntro title="What effect did you notice from each genre?" copy="Use your own experience. Each response activates a different recommendation rule." /><div className="feedback-list">{selectedGenres.map((genre) => <fieldset className="feedback-row" key={genre}><legend>{genre}<span>{frequency[genre]}</span></legend><div className="feedback-options">{([['Improved', 'Reinforce', 'Prioritise this genre when it is also frequently played.'], ['No clear effect', 'Explore', 'Look beyond this genre toward categories you have not tried.'], ['Felt worse', 'Avoid', 'Exclude this genre from the playlist.']] as const).map(([value, rule, description]) => <label key={value} className={feedback[genre] === value ? 'feedback-card is-selected' : 'feedback-card'}><input type="radio" name={`feedback-${genre}`} value={value} checked={feedback[genre] === value} onChange={() => setFeedback((current) => ({ ...current, [genre]: value }))} /><span className="feedback-rule">{rule}</span><strong>{value}</strong><small>{description}</small></label>)}</div></fieldset>)}</div><div className="research-rules"><Constraint title="Improved" copy="Reinforce high-frequency genres with positive history." /><Constraint title="Felt worse" copy="Stop and avoid the matching genre." /><Constraint title="No clear effect" copy="Explore genres not frequently heard or not yet tried." /></div><div className="step-actions"><button className="button button-secondary" type="button" onClick={() => goToStep(2)}>← Back</button><button className="button button-primary" type="button" onClick={() => makeMix()}>Create my 10-track playlist <span aria-hidden="true">↗</span></button></div></div>}
  </>}{isGenerating && <div className="generating" aria-live="polite"><div className="generating-mark" aria-hidden="true"><i /><i /><i /></div><h3>Reading your history…</h3><p>Applying reinforcement, avoidance and exploration to your selected genres.</p></div>}{results && <Results results={results} feedback={feedback} selectedGenres={selectedGenres} onEdit={reset} onAnother={() => { const nextSeed = seed + 1; setSeed(nextSeed); makeMix(nextSeed); }} />}</div></div></section>;
}

function StepIntro({ title, copy }: { title: string; copy: string }) { return <div className="step-intro"><p className="eyebrow">Build your mix</p><h3>{title}</h3><p>{copy}</p></div>; }
function Constraint({ title, copy }: { title: string; copy: string }) { return <div><strong>{title}</strong><span>{copy}</span></div>; }

function Results({ results, feedback, selectedGenres, onEdit, onAnother }: { results: Recommendation[]; feedback: Record<Genre, TherapeuticFeedback>; selectedGenres: Genre[]; onEdit: () => void; onAnother: () => void }) {
  const genreCount = new Set(results.map((track) => track.genre)).size;
  const reinforcedCount = results.filter((track) => track.strategy === 'Reinforce').length;
  const explorationCount = results.length - reinforcedCount;
  const excluded = selectedGenres.filter((genre) => feedback[genre] === 'Felt worse');
  return <div className="results" aria-live="polite"><div className="results-header"><div><p className="eyebrow">History-guided result</p><h3>Your personalised playlist</h3><p>{results.length} tracks · {reinforcedCount} reinforced + {explorationCount} exploratory · {genreCount} genres</p>{excluded.length > 0 && <p className="excluded-note">Excluded from this playlist: {excluded.join(', ')}</p>}</div><div className="result-actions"><button className="button button-secondary" type="button" onClick={onEdit}>Change my history</button><button className="button button-primary" type="button" onClick={onAnother}>Create another playlist <span aria-hidden="true">↗</span></button></div></div><div className="playlist" aria-label="Generated playlist">{results.map((track, index) => <article className="playlist-row" key={`${track.id}-${index}`}><span className="playlist-number">{String(index + 1).padStart(2, '0')}</span><div className="playlist-track"><strong>{track.name}</strong><span>{track.artist}</span></div><span className="playlist-genre" style={{ color: genreColor(track.genre) }}>{track.genre}</span><span className={`strategy-tag strategy-${track.strategy.toLowerCase()}`}>{track.strategy}</span><p className="playlist-reason">{track.reason}</p><a className="spotify-link" href={spotifyTrackUrl(track)} target="_blank" rel="noopener noreferrer">Listen on Spotify <span aria-hidden="true">↗</span></a></article>)}</div><p className="micro results-note">Every reason shows which research rule selected the track.</p></div>;
}

function MethodologySection({ research }: { research: DataBundle['research'] }) {
  return <section className="section" id="methodology"><div className="container"><SectionHeading number="04" title="A transparent research pipeline."><p>The system combines acoustic clustering with a rule-based recommender grounded in the listener’s historical preference and reported response.</p></SectionHeading><div className="method-grid"><article><p className="eyebrow">01 / Music classification</p><h3>Eight features. Sixteen clusters.</h3><ul><li>Danceability, energy, loudness, acousticness, instrumentalness, liveness, speechiness and valence form the acoustic feature space.</li><li>Z-score standardisation removes scale differences before Euclidean-distance K-means clustering.</li><li>The study selects k = 16 using elbow analysis and a 0.62 silhouette coefficient, above k = 15 (0.58) and k = 17 (0.59).</li><li>Cluster means, genre templates, domain knowledge and manual checks of 20 sampled tracks per cluster support the labels.</li></ul></article><article><p className="eyebrow">02 / Personalised recommendation</p><h3>Three outcomes. Three actions.</h3><ul><li>The listener profile combines genre preference, psychological response and listening frequency.</li><li><strong>Improved:</strong> prioritise matches to frequently played genres with positive history.</li><li><strong>Felt worse:</strong> immediately stop and avoid the matching genre.</li><li><strong>No clear effect:</strong> explore genres that are infrequent or not yet tried.</li><li>The final playlist follows these three history-feedback rules, and every recommendation states which rule selected it.</li></ul></article></div><div className="principles"><div><strong>{research.trackCount.toLocaleString()} tracks</strong><span>The processed music collection behind the acoustic map.</span></div><div><strong>Open source</strong><span><a href="https://github.com/airfloatedcity/MoodCluster" target="_blank" rel="noopener noreferrer">Explore the code, method and data attribution on GitHub ↗</a></span></div><div><strong>History-led</strong><span>Your frequency and response determine the active rule.</span></div><div><strong>Explainable</strong><span>Every result states why it entered the playlist.</span></div></div><p className="disclaimer">MoodCluster is a research prototype exploring music with potential therapeutic value. It does not diagnose, treat or replace professional mental-health care.</p></div></section>;
}

function ProjectProfile() {
  return <section className="project-profile section" id="project"><div className="container project-profile-grid"><div><p className="eyebrow">About MoodCluster</p><h2>Research you can listen to.</h2><p className="project-lead">An open-source student research project exploring how acoustic clustering and historical therapeutic feedback can support personalised music recommendation.</p></div><dl className="project-facts"><div><dt>Researcher</dt><dd>Qiwei Lei · 雷骐玮</dd></div><div><dt>School</dt><dd>Chengdu Foreign Languages School</dd></div><div><dt>Research focus</dt><dd>Music therapy · K-means · recommendation</dd></div><div><dt>Availability</dt><dd>Free and open source · 2026</dd></div></dl></div></section>;
}

function App() {
  const [data, setData] = useState<DataBundle | null>(null);
  const [error, setError] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const fetchData = () => { setError(false); loadData().then(setData).catch(() => setError(true)); };
  useEffect(fetchData, []);
  if (error) return <ErrorState onRetry={fetchData} />;
  if (!data) return <LoadingState />;
  return <><a className="skip-link" href="#main">Skip to content</a><Header mobileOpen={mobileOpen} setMobileOpen={setMobileOpen} /><main id="main"><Hero research={data.research} /><ResearchSection /><ClusterExplorer data={data} /><RecommendationSection data={data} /><MethodologySection research={data.research} /><ProjectProfile /></main><footer className="site-footer"><div className="container footer-inner"><div><div className="brand"><span className="brand-mark" aria-hidden="true"><i /><i /><i /></span>MoodCluster</div><p className="footer-tagline">Personalised music recommendation from listening history.</p></div><p>Free and open source · Research data from {data.research.yearRange[0]}–{data.research.yearRange[1]}<br />Acoustic clustering · historical preference · transparent feedback rules</p><a href="#home" className="back-to-top">Back to top ↑</a></div></footer></>;
}

function genreColor(genre: Genre): string { return ({ Classical: '#2d6680', Country: '#b67a39', Folk: '#51817a', Gospel: '#9b7755', Jazz: '#75639d', Latin: '#b96a3c', Lofi: '#5a8791', Metal: '#384a70', Pop: '#be5d49', 'R&B': '#99677e', Rap: '#a07e48', Rock: '#3f617c', 'Video Game Music': '#4d8b84' } as Record<Genre, string>)[genre]; }

export default App;

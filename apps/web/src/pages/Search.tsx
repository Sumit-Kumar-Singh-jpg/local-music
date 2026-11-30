import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon, Play, Music2, ExternalLink } from 'lucide-react'
import { musicApi, youtubeApi } from '../lib/api'
import { usePlayerStore, normalizeTrack, formatTime } from '../store/playerStore'
import AddYouTube from '../components/ui/AddYouTube'
import type { Track } from '@local-music/shared'

export default function Search() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const youtube = params.get('source') === 'youtube'
  const [results, setResults] = useState<Track[]>([])
  const [videos, setVideos] = useState<Array<{ title: string; artistName: string; url: string; youtubeId: string }>>([])
  const [selectedUrl, setSelectedUrl] = useState('')
  const [configured, setConfigured] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const play = usePlayerStore(s => s.play)
  const linkQuery = /^https?:\/\//i.test(query) ? query : ''
  useEffect(() => {
    let active = true
    setResults([]); setError(''); setLoading(false)
    if (youtube || !query.trim() || linkQuery) return
    setLoading(true)
    const timer = setTimeout(() => {
      musicApi.search(query).then(res => { if (active) setResults(res.results.map(normalizeTrack)) })
        .catch(() => { if (active) setError('Search is unavailable. Please try again.') })
        .finally(() => { if (active) setLoading(false) })
    }, 300)
    return () => { active = false; clearTimeout(timer) }
  }, [query, youtube, linkQuery])
  const searchYouTube = async (event: React.FormEvent) => {
    event.preventDefault()
    if (!youtube || query.trim().length < 2 || linkQuery) return
    setLoading(true); setError(''); setVideos([])
    try { const result = await youtubeApi.search(query); setConfigured(result.configured); setVideos(result.results) }
    catch (error) { setError(error instanceof Error ? error.message : 'YouTube search is unavailable.') }
    finally { setLoading(false) }
  }
  return <section className="catalogue-page">
    <h1>Search</h1>
    <div role="tablist" aria-label="Search source" className="library-tabs">
      <button role="tab" aria-selected={!youtube} className="btn btn-glass" onClick={() => setParams({ q: query })}>My music</button>
      <button role="tab" aria-selected={youtube} className="btn btn-glass" onClick={() => setParams({ q: query, source: 'youtube' })}>YouTube</button>
    </div>
    <form onSubmit={searchYouTube} className="youtube-import-fields">
      <label className="catalogue-search"><SearchIcon size={20} /><input aria-label="Search music" placeholder={youtube ? 'Search YouTube or paste a video link' : 'Songs, artists, albums, or a YouTube link'} value={query} onChange={e => setParams({ ...(e.target.value ? { q: e.target.value } : {}), ...(youtube ? { source: 'youtube' } : {}) }, { replace: true })} /></label>
      {youtube && <button className="btn btn-primary" disabled={loading || query.trim().length < 2 || Boolean(linkQuery)}>Search YouTube</button>}
    </form>
    <AddYouTube initialUrl={selectedUrl || linkQuery} />
    {loading && <p className="text-secondary" role="status">Searching...</p>}
    {error && <p role="alert">{error}</p>}
    {youtube && <a className="btn btn-glass" href={'https://www.youtube.com/results?search_query=' + encodeURIComponent(query)} target="_blank" rel="noreferrer"><ExternalLink size={17} /> Open YouTube search</a>}
    {youtube && !configured && <p className="text-secondary">In-app YouTube search is not connected.</p>}
    {youtube ? videos.map(video => <div className="saved-track" key={video.youtubeId}><span><strong>{video.title}</strong><small>{video.artistName}</small></span><button className="btn btn-glass" onClick={() => setSelectedUrl(video.url)}>Add music</button></div>) : <>
      {!loading && !error && !linkQuery && <p className="text-secondary">{query.trim() ? `${results.length} tracks found` : 'Search your catalogue'}</p>}
      <div className="catalogue-results">{results.map(item => <button className="catalogue-result" key={item.id} onClick={() => play(item, results)}>
        <Music2 size={20} /><span><strong>{item.title}</strong><small>{item.artistName}</small></span><span>{formatTime(item.duration)}</span><Play size={18} />
      </button>)}</div>
    </>}
  </section>
}

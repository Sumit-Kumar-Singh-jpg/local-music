import { useEffect, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Search as SearchIcon, Play, Music2 } from 'lucide-react'
import { musicApi } from '../lib/api'
import { usePlayerStore, normalizeTrack, formatTime } from '../store/playerStore'
import type { Track } from '@local-music/shared'

export default function Search() {
  const [params, setParams] = useSearchParams()
  const query = params.get('q') || ''
  const [results, setResults] = useState<Track[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const play = usePlayerStore(s => s.play)
  useEffect(() => {
    let active = true
    setResults([])
    setError('')
    if (!query.trim()) { setLoading(false); return }
    setLoading(true)
    const timer = setTimeout(() => {
      musicApi.search(query).then(res => { if (active) setResults(res.results.map(normalizeTrack)) })
        .catch(() => { if (active) setError('Search is unavailable. Please try again.') })
        .finally(() => { if (active) setLoading(false) })
    }, 300)
    return () => { active = false; clearTimeout(timer) }
  }, [query])
  return <section className="catalogue-page">
    <h1>Search</h1>
    <label className="catalogue-search"><SearchIcon size={20} /><input aria-label="Search music" placeholder="Songs, artists, albums" value={query} onChange={e => setParams(e.target.value ? { q: e.target.value } : {}, { replace: true })} /></label>
    {loading && <p className="text-secondary" role="status">Searching...</p>}
    {error && <p role="alert">{error}</p>}
    {!loading && !error && <p className="text-secondary">{query.trim() ? `${results.length} tracks found` : 'Search your catalogue'}</p>}
    <div className="catalogue-results">{results.map(item => <button className="catalogue-result" key={item.id} onClick={() => play(item, results)}>
      <Music2 size={20} /><span><strong>{item.title}</strong><small>{item.artistName}</small></span><span>{formatTime(item.duration)}</span><Play size={18} />
    </button>)}</div>
  </section>
}

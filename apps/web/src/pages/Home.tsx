import { useEffect, useState } from 'react'
import { Play, Pause, Music2, RefreshCw } from 'lucide-react'
import { usePlayerStore, normalizeTrack } from '../store/playerStore'
import { musicApi } from '../lib/api'
import TrackActions from '../components/ui/TrackActions'
import AddYouTube from '../components/ui/AddYouTube'
import type { Track } from '@local-music/shared'

export default function Home() {
  const [tracks, setTracks] = useState<Track[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const { track, isPlaying, play, togglePlay } = usePlayerStore()
  const load = () => {
    setLoading(true)
    setError('')
    musicApi.trending().then(res => setTracks(res.tracks.map(normalizeTrack)))
      .catch(() => setError('Your music could not be loaded.'))
      .finally(() => setLoading(false))
  }
  useEffect(load, [])
  return <section className="catalogue-page">
    <div className="section-header">
      <div><h1>Your Music</h1><p className="text-secondary">{loading ? 'Loading catalogue...' : `${tracks.length} tracks in rotation`}</p></div>
      <button className="btn btn-icon" title="Refresh catalogue" aria-label="Refresh catalogue" onClick={load}><RefreshCw size={19} /></button>
    </div>
    <AddYouTube onAdded={load} />
    {error && <p role="alert">{error}</p>}
    {!loading && !error && tracks.length === 0 && <div className="catalogue-empty"><Music2 size={36} /><h2>No music yet</h2><p className="text-secondary">Your catalogue is empty.</p></div>}
    <div className="catalogue-grid">
      {tracks.map(item => <div key={item.id} className="catalogue-track" role="button" tabIndex={0} onKeyDown={e => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); track?.id === item.id ? togglePlay() : play(item, tracks) } }} onClick={() => track?.id === item.id ? togglePlay() : play(item, tracks)}>
        <div className="catalogue-cover">
          <Music2 className="catalogue-fallback" size={38} />
          <img src={item.cover} alt="" loading="lazy" onError={e => { e.currentTarget.style.visibility = 'hidden' }} />
          <span className="catalogue-play">{track?.id === item.id && isPlaying ? <Pause size={20} /> : <Play size={20} />}</span>
        </div>
        <span className="catalogue-title">{item.title}</span>
        <span className="catalogue-artist">{item.artistName}</span>
        <TrackActions trackId={item.id} />
      </div>)}
    </div>
  </section>
}

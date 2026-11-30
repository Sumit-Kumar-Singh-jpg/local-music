import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { Play, Trash2 } from 'lucide-react'
import { playlistApi, musicApi } from '../lib/api'
import { useLibraryStore } from '../store/libraryStore'
import { usePlayerStore, normalizeTrack, formatTime } from '../store/playerStore'
import { useModalStore } from '../store/modalStore'
import TrackActions from '../components/ui/TrackActions'
import type { Track } from '@local-music/shared'

export default function Playlist() {
  const { id } = useParams()
  const [playlist, setPlaylist] = useState<{ name: string; description?: string; tracks: Track[] } | null>(null)
  const [catalogue, setCatalogue] = useState<Track[]>([])
  const [error, setError] = useState('')
  const [query, setQuery] = useState('')
  const [busy, setBusy] = useState(false)
  const { addTrack, removeTrack, load } = useLibraryStore()
  const play = usePlayerStore(s => s.play)
  const showAlert = useModalStore(s => s.showAlert)
  const refresh = async () => { if (!id) return; const res = await playlistApi.get(id); setPlaylist({ ...res.playlist, tracks: res.playlist.tracks.map(normalizeTrack) }) }
  useEffect(() => {
    setPlaylist(null); setError('')
    void refresh().catch(() => setError('Playlist could not be loaded.'))
    void musicApi.trending().then(res => setCatalogue(res.tracks.map(normalizeTrack))).catch(console.error)
    void load().catch(console.error)
  }, [id])
  const mutate = async (trackId: string, remove: boolean) => {
    if (!id || busy) return
    setBusy(true)
    try { if (remove) await removeTrack(id, trackId); else await addTrack(id, trackId); await refresh() }
    catch (e) { showAlert('Playlist update failed', e instanceof Error ? e.message : 'Please try again') }
    finally { setBusy(false) }
  }
  if (error) return <p role="alert">{error}</p>
  if (!playlist) return <p role="status">Loading playlist...</p>
  const available = catalogue.filter(t => !playlist.tracks.some(p => p.id === t.id) && `${t.title} ${t.artistName}`.toLowerCase().includes(query.toLowerCase()))
  return <section className="catalogue-page">
    <div><h1>{playlist.name}</h1><p className="text-secondary">{playlist.tracks.length} songs</p>{playlist.description && <p>{playlist.description}</p>}</div>
    <button className="btn btn-primary" disabled={!playlist.tracks.length} onClick={() => play(playlist.tracks[0], playlist.tracks)}><Play size={18} /> Play playlist</button>
    {!playlist.tracks.length && <p className="text-secondary">This playlist is empty.</p>}
    {playlist.tracks.map(t => <div className="saved-track" key={t.id}><button className="saved-track-play" onClick={() => play(t, playlist.tracks)}><Play size={17} /><span><strong>{t.title}</strong><small>{t.artistName}</small></span></button><span>{formatTime(t.duration)}</span><TrackActions trackId={t.id} /><button className="btn btn-icon" title={`Remove ${t.title}`} disabled={busy} onClick={() => void mutate(t.id, true)}><Trash2 size={18} /></button></div>)}
    <h2>Add songs</h2>
    <input className="input-glass" aria-label="Find songs to add" placeholder="Filter catalogue" value={query} onChange={e => setQuery(e.target.value)} />
    {available.map(t => <div className="saved-track" key={t.id}><span>{t.title} <small className="text-secondary">{t.artistName}</small></span><button className="btn btn-glass" disabled={busy} onClick={() => void mutate(t.id, false)}>Add</button></div>)}
    {!available.length && <p className="text-secondary">No more matching songs.</p>}
  </section>
}

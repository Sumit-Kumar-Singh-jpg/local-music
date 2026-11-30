import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, Heart, Music2, Play, Trash2 } from 'lucide-react'
import { useLibraryStore } from '../store/libraryStore'
import { usePlayerStore, formatTime } from '../store/playerStore'
import { useModalStore } from '../store/modalStore'
import TrackActions from '../components/ui/TrackActions'

export default function Library() {
  const { playlists, likes, load, createPlaylist, deletePlaylist } = useLibraryStore()
  const play = usePlayerStore(s => s.play)
  const { showPrompt, showAlert } = useModalStore()
  const [params, setParams] = useSearchParams()
  const [error, setError] = useState('')
  const liked = params.get('view') === 'likes'
  useEffect(() => { void load().catch(() => setError('Your library could not be loaded.')) }, [load])
  const fail = (e: unknown) => showAlert('Unable to update library', e instanceof Error ? e.message : 'Please try again')
  const create = () => showPrompt('New playlist', 'Playlist name', name => { if (name?.trim()) void createPlaylist(name.trim()).catch(fail) })
  return <section className="catalogue-page">
    <div className="section-header"><h1>Your Library</h1><button className="btn btn-primary" onClick={create}><Plus size={18} /> Create playlist</button></div>
    <div role="tablist" aria-label="Library views" className="library-tabs">
      <button role="tab" aria-selected={!liked} className="btn btn-glass" onClick={() => setParams({})}>Playlists ({playlists.length})</button>
      <button role="tab" aria-selected={liked} className="btn btn-glass" onClick={() => setParams({ view: 'likes' })}><Heart size={16} /> Liked Songs ({likes.length})</button>
    </div>
    {error && <p role="alert">{error}</p>}
    {liked ? <>
      {likes.length > 0 && <button className="btn btn-primary" onClick={() => play(likes[0], likes)}><Play size={18} /> Play liked songs</button>}
      {!likes.length && <p className="text-secondary">No liked songs yet.</p>}
      {likes.map(t => <div className="saved-track" key={t.id}><button className="saved-track-play" onClick={() => play(t, likes)}><Play size={17} /><span><strong>{t.title}</strong><small>{t.artistName}</small></span></button><span>{formatTime(t.duration)}</span><TrackActions trackId={t.id} /></div>)}
    </> : <>
      {!playlists.length && <p className="text-secondary">No playlists yet.</p>}
      {playlists.map(p => <div className="saved-playlist" key={p.id}><Link to={`/playlist/${p.id}`}><Music2 size={26} /><span><strong>{p.name}</strong><small>{p.trackCount} songs</small></span></Link><button className="btn btn-icon" title={`Delete ${p.name}`} onClick={() => showPrompt('Delete playlist', `Type "${p.name}" to confirm`, name => { if (name === p.name) void deletePlaylist(p.id).catch(fail) })}><Trash2 size={18} /></button></div>)}
    </>}
  </section>
}

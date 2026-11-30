import { Heart, ListPlus } from 'lucide-react'
import { useLibraryStore } from '../../store/libraryStore'
import { useModalStore } from '../../store/modalStore'

export default function TrackActions({ trackId }: { trackId: string }) {
  const { likes, pending, playlists, toggleLike, addTrack } = useLibraryStore()
  const showAlert = useModalStore(s => s.showAlert)
  const fail = (error: unknown) => showAlert('Unable to save', error instanceof Error ? error.message : 'Please try again')
  const liked = likes.some(t => t.id === trackId)
  return <div className="track-actions" onClick={e => e.stopPropagation()}>
    <button className="btn btn-icon" title={liked ? 'Unlike song' : 'Like song'} aria-label={liked ? 'Unlike song' : 'Like song'} aria-pressed={liked} disabled={pending.includes(trackId)} onClick={() => void toggleLike(trackId).catch(fail)}>
      <Heart size={18} fill={liked ? 'currentColor' : 'none'} color={liked ? '#ffbf69' : 'currentColor'} />
    </button>
    <label className="playlist-picker" title="Add to playlist"><ListPlus size={18} /><select aria-label="Add to playlist" value="" onChange={e => { if (e.target.value) void addTrack(e.target.value, trackId).catch(fail) }}>
      <option value="" disabled>Add to playlist</option>
      {playlists.length ? playlists.map(p => <option key={p.id} value={p.id}>{p.name}</option>) : <option disabled>Create a playlist in Library first</option>}
    </select></label>
  </div>
}

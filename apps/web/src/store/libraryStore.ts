import { create } from 'zustand'
import { libraryApi, playlistApi } from '../lib/api'
import { useAuthStore } from './authStore'
import { normalizeTrack } from './playerStore'
import type { Track } from '@local-music/shared'

export interface SavedPlaylist { id: string; name: string; description: string; trackCount: number; songs?: string[] }
interface LibraryState {
  playlists: SavedPlaylist[]
  likes: Track[]
  pending: string[]
  load: () => Promise<void>
  toggleLike: (trackId: string) => Promise<void>
  createPlaylist: (name: string) => Promise<SavedPlaylist>
  deletePlaylist: (id: string) => Promise<void>
  addTrack: (id: string, trackId: string) => Promise<void>
  removeTrack: (id: string, trackId: string) => Promise<void>
}
export const useLibraryStore = create<LibraryState>((set, get) => ({
  playlists: [], likes: [], pending: [],
  load: async () => {
    const token = useAuthStore.getState().token
    if (!token) return
    const [p, l] = await Promise.all([playlistApi.list(), libraryApi.getLikedTracks()])
    if (token === useAuthStore.getState().token) set({ playlists: p.playlists, likes: l.tracks.map(normalizeTrack) })
  },
  toggleLike: async (id) => {
    if (get().pending.includes(id)) return
    const token = useAuthStore.getState().token
    set(s => ({ pending: [...s.pending, id] }))
    try {
      if (get().likes.some(t => t.id === id)) await libraryApi.unlikeTrack(id)
      else await libraryApi.likeTrack(id)
      const result = await libraryApi.getLikedTracks()
      if (token === useAuthStore.getState().token) set({ likes: result.tracks.map(normalizeTrack) })
    } finally { if (token === useAuthStore.getState().token) set(s => ({ pending: s.pending.filter(k => k !== id) })) }
  },
  createPlaylist: async (name) => { const { playlist } = await playlistApi.create(name); await get().load(); return playlist },
  deletePlaylist: async (id) => { await playlistApi.delete(id); await get().load() },
  addTrack: async (id, trackId) => { await playlistApi.addTrack(id, trackId); await get().load() },
  removeTrack: async (id, trackId) => { await playlistApi.removeTrack(id, trackId); await get().load() },
}))
useAuthStore.subscribe((state, previous) => {
  if (state.token !== previous.token) {
    useLibraryStore.setState({ playlists: [], likes: [], pending: [] })
    if (state.token) void useLibraryStore.getState().load().catch(console.error)
  }
})

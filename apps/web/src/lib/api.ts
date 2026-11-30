/**
 * API Client — talks to Fastify backend at :3001 via Vite proxy at /api/*
 */

export const API_BASE = (import.meta.env.VITE_API_BASE_URL || '/api').replace(/\/$/, '')
const BASE = API_BASE
export const mediaUrl = (url: string) => url.startsWith('/api/') ? API_BASE + url.slice(4) : url

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const authState = JSON.parse(localStorage.getItem('local-music-auth') || '{}')
  const token = authState?.state?.token

  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      ...(options?.body ? { 'Content-Type': 'application/json' } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(options?.headers || {}),
    },
  })
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }))
    throw new Error(err.message ?? err.error ?? 'API error')
  }
  return res.json() as Promise<T>
}

// ── Auth ──────────────────────────────────────────────────────────────────
export const authApi = {
  login: (identifier: string, password: string) =>
    request<{ token: string; user: Record<string, unknown> }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ identifier, password }),
    }),

  register: (name: string, email: string, password: string, username: string) =>
    request<{ token: string; user: Record<string, unknown> }>('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ name, email, password, username }),
    }),

  forgotPassword: (identifier: string) =>
    request<{ message: string }>('/auth/forgot-password', {
      method: 'POST',
      body: JSON.stringify({ identifier }),
    }),
}

// ── Music ─────────────────────────────────────────────────────────────────
export const musicApi = {
  search: (q: string, genre?: string) =>
    request<{ results: any[] }>(`/search/tracks?q=${encodeURIComponent(q)}${genre ? `&genre=${encodeURIComponent(genre)}` : ''}`),

  suggestions: (q: string) =>
    request<{ results: any[] }>(`/search/suggestions?q=${encodeURIComponent(q)}`),

  trending: () =>
    request<{ tracks: any[] }>('/music/trending'),

  getTrack: (id: string) =>
    request<{ track: any }>(`/music/${id}`),

  getAlbum: (id: string) =>
    request<{ album: any }>(`/albums/${id}`),

  getArtist: (id: string) =>
    request<{ artist: any }>(`/artists/${id}`),
}

// ── Library ───────────────────────────────────────────────────────────────
export const libraryApi = {
  getLikedTracks: () =>
    request<{ tracks: any[] }>('/library/likes'),

  likeTrack: (trackId: string) =>
    request<{ success: boolean }>('/library/like', {
      method: 'POST',
      body: JSON.stringify({ trackId }),
    }),

  unlikeTrack: (trackId: string) =>
    request<{ success: boolean }>('/library/unlike', {
      method: 'POST',
      body: JSON.stringify({ trackId }),
    }),
}

// ── Playlists ─────────────────────────────────────────────────────────────
export const playlistApi = {
  delete: (id: string) => request<{ success: boolean }>(`/playlists/${id}`, { method: 'DELETE' }),
  list: () =>
    request<{ playlists: any[] }>('/playlists'),

  get: (id: string) =>
    request<{ playlist: any }>(`/playlists/${id}`),

  create: (name: string, description?: string) =>
    request<{ playlist: any }>('/playlists', {
      method: 'POST',
      body: JSON.stringify({ name, description }),
    }),

  addTrack: (playlistId: string, trackId: string) =>
    request<{ success: boolean }>(`/playlists/${playlistId}/tracks`, {
      method: 'POST',
      body: JSON.stringify({ trackId }),
    }),

  removeTrack: (playlistId: string, trackId: string) =>
    request<{ success: boolean }>(`/playlists/${playlistId}/tracks/${trackId}`, {
      method: 'DELETE',
    }),
}

export const youtubeApi = {
  task: (id: string) => request<{ task: { id: string; status: string; progress: number; error?: string }; track?: any }>('/youtube/tasks/' + encodeURIComponent(id)),
  import: (url: string) => request<{ track?: any; added: boolean; task?: { id: string } }>('/youtube/import', { method: 'POST', body: JSON.stringify({ url }) }),
  search: (q: string) => request<{ configured: boolean; results: Array<{ youtubeId: string; title: string; artistName: string; cover: string; url: string }> }>('/youtube/search?q=' + encodeURIComponent(q)),
}

// ── Users ─────────────────────────────────────────────────────────────────
export const userApi = {
  getProfile: () =>
    request<{ user: any }>('/users/me'),

  updateProfile: (updates: { displayName?: string; avatarUrl?: string }) =>
    request<{ user: any }>('/users/me', {
      method: 'PUT',
      body: JSON.stringify(updates),
    }),
}

// ── Admin ─────────────────────────────────────────────────────────────────
export const adminApi = {
  getStats: () =>
    request<{ stats: any }>('/admin/stats'),

  getUsers: (limit = 10) =>
    request<{ users: any[] }>(`/admin/users?limit=${limit}`),

  approveUser: (id: string) =>
    request<{ success: boolean; user: any }>(`/admin/users/${id}/approve`, {
      method: 'POST',
    }),

  deleteUser: (id: string) =>
    request<{ success: boolean }>(`/admin/users/${id}`, {
      method: 'DELETE',
    }),

  deleteSong: (id: string) =>
    request<{ success: boolean }>(`/admin/songs/${id}`, {
      method: 'DELETE',
    }),

  addSong: (data: { source: string; url: string; trackMetadata: any }) =>
    request<{ success: boolean; trackId: string }>('/admin/add-song', {
      method: 'POST',
      body: JSON.stringify(data),
    }),

  addPlaylist: (url: string) =>
    request<{ success: boolean; message: string }>('/admin/add-playlist', {
      method: 'POST',
      body: JSON.stringify({ url }),
    }),

  getTasks: () =>
    request<{ tasks: any[] }>('/admin/tasks'),

  stopTask: (id: string) =>
    request<{ success: boolean }>(`/admin/tasks/${id}/stop`, {
      method: 'POST',
      body: JSON.stringify({}),
    }),

  getContent: () =>
    request<{ tracks: any[] }>('/admin/content'),
}

// ── Health ────────────────────────────────────────────────────────────────
export const healthCheck = () =>
  fetch(API_BASE.replace(/\/api$/, '') + '/health', { signal: AbortSignal.timeout(65000) })
    .then(r => r.json() as Promise<{ status: string; timestamp: string }>)
    .catch(() => ({ status: 'offline', timestamp: '' }))

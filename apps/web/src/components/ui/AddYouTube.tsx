import { useEffect, useRef, useState } from 'react'
import { Plus } from 'lucide-react'
import { youtubeApi } from '../../lib/api'
import { normalizeTrack, usePlayerStore } from '../../store/playerStore'
import { useAuthStore } from '../../store/authStore'

export default function AddYouTube({ onAdded, initialUrl = '' }: { onAdded?: () => void; initialUrl?: string }) {
  const userId = useAuthStore(s => s.user?.id)
  const storageKey = 'lm-youtube-task:' + userId
  const [open, setOpen] = useState(false)
  const [url, setUrl] = useState(initialUrl)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [added, setAdded] = useState<any>(null)
  const [taskId, setTaskId] = useState<string | null>(() => localStorage.getItem(storageKey))
  const [progress, setProgress] = useState(0)
  const callback = useRef(onAdded)
  callback.current = onAdded
  useEffect(() => { if (initialUrl) { setUrl(initialUrl); setOpen(true) } }, [initialUrl])
  useEffect(() => {
    if (!taskId) return
    let cancelled = false
    let timer: ReturnType<typeof setTimeout>
    setOpen(true)
    const poll = async () => {
      try {
        const result = await youtubeApi.task(taskId)
        if (cancelled) return
        setError('')
        setProgress(result.task.progress)
        setMessage(result.task.status === 'PENDING' ? 'Queued for download...' : 'Downloading and saving audio...')
        if (result.task.status === 'COMPLETED') {
          setAdded(result.track ? normalizeTrack(result.track) : null)
          setMessage('Audio saved to your music.')
          localStorage.removeItem(storageKey); setTaskId(null)
          callback.current?.()
          return
        }
        if (['FAILED', 'STOPPED'].includes(result.task.status)) {
          setError(result.task.error || 'Download stopped. Please try again.')
          setMessage(''); localStorage.removeItem(storageKey); setTaskId(null)
          return
        }
      } catch (e) {
        if (cancelled) return
        setError(e instanceof Error ? e.message : 'Could not check this download.')
      }
      if (!cancelled) timer = setTimeout(poll, 2500)
    }
    void poll()
    return () => { cancelled = true; clearTimeout(timer) }
  }, [taskId, storageKey])
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); setBusy(true); setError(''); setMessage(''); setAdded(null)
    try {
      const result = await youtubeApi.import(url)
      if (result.track) { setAdded(normalizeTrack(result.track)); setMessage('Already in your music.'); callback.current?.() }
      else if (result.task) { localStorage.setItem(storageKey, result.task.id); setTaskId(result.task.id); setProgress(0); setMessage('Queued for download...') }
    } catch (e) { setError(e instanceof Error ? e.message : 'Could not start this download.') }
    finally { setBusy(false) }
  }
  return <div className="youtube-import">
    <button className="btn btn-primary" aria-expanded={open} onClick={() => setOpen(!open)}><Plus size={18} /> Add music</button>
    {open && <form className="youtube-import-form" onSubmit={submit}>
      <label htmlFor="youtube-link">YouTube video link</label>
      <div className="youtube-import-fields"><input id="youtube-link" className="input-glass" type="url" required placeholder="https://www.youtube.com/watch?v=..." value={url} onChange={e => setUrl(e.target.value)} /><button className="btn btn-primary" disabled={busy || Boolean(taskId)}>{busy ? 'Starting...' : 'Download audio'}</button></div>
      <small className="text-secondary">Maximum 30 minutes and 50 MB per video.</small>
      {taskId && <progress aria-label="Download progress" max={100} value={progress > 2 ? progress : undefined} />}
      {error && <p role="alert">{error}</p>}
      {message && <p role="status">{message} {added && <button type="button" className="btn btn-glass" onClick={() => usePlayerStore.getState().play(added)}>Play</button>}</p>}
    </form>}
  </div>
}

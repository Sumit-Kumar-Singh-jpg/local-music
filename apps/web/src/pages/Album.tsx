import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Play,
  Pause,
  Shuffle,
  Heart,
  MoreHorizontal,
  Clock,
  Download,
  Music2,
} from 'lucide-react'
import { usePlayerStore, normalizeTrack, formatTime } from '../store/playerStore'
import { useAuthStore } from '../store/authStore'
import { musicApi, libraryApi } from '../lib/api'




export default function Album() {
  const { id } = useParams<{ id: string }>()
  useAuthStore()

  const {
    track,
    isPlaying,
    play,
    shuffle,
    toggleShuffle,
  } = usePlayerStore()

  const [album, setAlbum] = useState<any>(null)
  const [tracks, setTracks] = useState<any[]>([])
  const [likedSet, setLikedSet] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    
    // Load album details
    musicApi.getAlbum(id || 'trending')
      .then(res => {
        setAlbum(res.album)
        setTracks((res.album?.tracks || []).map(normalizeTrack))
        setLoading(false)
      })
      .catch(() => { setAlbum(null); setTracks([]); setLoading(false) })

    // Fetch liked status
    libraryApi.getLikedTracks()
      .then(res => {
        if (res.tracks) {
          setLikedSet(new Set(res.tracks.map((t: any) => t.id)))
        }
      })
      .catch(console.error)
  }, [id])

  const toggleLike = async (trackId: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation()
    try {
      if (likedSet.has(trackId)) {
        await libraryApi.unlikeTrack(trackId)
        setLikedSet(prev => {
          const nextSet = new Set(prev)
          nextSet.delete(trackId)
          return nextSet
        })
      } else {
        await libraryApi.likeTrack(trackId)
        setLikedSet(prev => {
          const nextSet = new Set(prev)
          nextSet.add(trackId)
          return nextSet
        })
      }
    } catch (err) {
      console.error('Failed to toggle like:', err)
    }
  }

  const handleTrackClick = (t: any) => {
    play(t, tracks)
  }

  const handlePlayFirstTrack = () => {
    if (tracks.length > 0) {
      play(tracks[0], tracks)
    }
  }


  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-black text-white flex items-center justify-center">
        <p className="text-white/60 text-lg animate-pulse">Loading album...</p>
      </div>
    )
  }



  const totalDurationSeconds = tracks.reduce((acc, t) => acc + t.duration, 0)
  const totalDurationMinutes = Math.floor(totalDurationSeconds / 60)

  // Staggered list animations
  const listContainerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: {
        staggerChildren: 0.03
      }
    }
  }

  const listItemVariants = {
    hidden: { opacity: 0, y: 10 },
    show: { opacity: 1, y: 0, transition: { duration: 0.25 } }
  }

  return <section className="route-page space-y-8">
          
          {/* ALBUM HERO */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="flex items-end gap-8 px-8 pt-8 pb-6 bg-gradient-to-b from-purple-900/50 to-black border-b border-white/5"
          >
            {/* Album Cover Art */}
            {album?.coverArt ? (
              <img
                src={album.coverArt}
                alt={album.title}
                className="w-52 h-52 rounded-2xl object-cover shadow-2xl flex-shrink-0 border border-white/10"
              />
            ) : (
              <div className="w-52 h-52 rounded-2xl bg-gradient-to-br from-purple-600 to-pink-700 shadow-2xl flex-shrink-0 flex items-center justify-center">
                <Music2 className="w-16 h-16 text-white/30" />
              </div>
            )}

            {/* Info Block */}
            <div className="min-w-0">
              <span className="text-xs font-bold uppercase tracking-widest text-white/60">
                Album
              </span>
              <h1 className="text-5xl font-bold mt-1 mb-2 tracking-tight text-white truncate max-w-full leading-none">
                {album?.title || "After Hours"}
              </h1>
              <div className="flex items-center gap-1.5 flex-wrap text-sm text-white/70">
                <span className="font-semibold text-white/90 hover:underline cursor-pointer">
                  {album?.artist?.name || "The Weeknd"}
                </span>
                <span className="text-white/40">•</span>
                <span>{album?.releaseDate ? album.releaseDate.substring(0, 4) : "2024"}</span>
                <span className="text-white/40">•</span>
                <span>{tracks.length} songs</span>
                <span className="text-white/40">•</span>
                <span className="text-white/40">{totalDurationMinutes} min</span>
              </div>
            </div>
          </motion.div>

          {/* ACTION BAR */}
          <div className="flex items-center gap-4 px-8 py-6">
            {/* Play Button */}
            <button
              onClick={handlePlayFirstTrack}
              className="w-14 h-14 bg-white hover:scale-105 active:scale-95 rounded-full flex items-center justify-center transition shadow-lg text-black"
              title="Play Album"
            >
              {isPlaying && tracks.some(t => t.id === track?.id) ? (
                <Pause className="w-6 h-6 fill-black text-black" />
              ) : (
                <Play className="w-6 h-6 fill-black text-black ml-0.5" />
              )}
            </button>

            {/* Shuffle Button */}
            <button
              onClick={toggleShuffle}
              className={`p-1.5 hover:text-white transition-colors ${shuffle ? 'text-purple-400' : 'text-white/40'}`}
              title="Shuffle"
            >
              <Shuffle className="w-6 h-6" />
            </button>

            {/* Like Button */}
            <button
              className="p-1.5 text-white/40 hover:text-white transition-colors"
              title="Save to Library"
            >
              <Heart className="w-6 h-6" />
            </button>

            {/* Download Button */}
            <button
              className="p-1.5 text-white/40 hover:text-white transition-colors"
              title="Download Album"
            >
              <Download className="w-6 h-6" />
            </button>

            {/* More Button */}
            <button
              className="p-1.5 text-white/40 hover:text-white transition-colors"
              title="More Options"
            >
              <MoreHorizontal className="w-6 h-6" />
            </button>
          </div>

          {/* TRACK LIST */}
          <div className="px-8">
            {/* Header row */}
            <div className="grid grid-cols-[32px_1fr_120px_32px] gap-4 text-xs text-white/40 uppercase tracking-widest border-b border-white/10 pb-2 mb-2 px-4">
              <span>#</span>
              <span>Title</span>
              <span className="hidden md:inline">Album</span>
              <span className="flex justify-end"><Clock className="w-4 h-4" /></span>
            </div>

            {/* Staggered list items */}
            <motion.div
              variants={listContainerVariants}
              initial="hidden"
              animate="show"
              className="space-y-0.5"
            >
              {tracks.map((item, idx) => {
                const isPlayingThis = isPlaying && track?.id === item.id
                return (
                  <motion.div
                    key={item.id || idx}
                    variants={listItemVariants}
                    onClick={() => handleTrackClick(item)}
                    className="grid grid-cols-[32px_1fr_120px_32px] items-center gap-4 px-4 py-3 hover:bg-white/5 rounded-xl group cursor-pointer transition"
                  >
                    {/* Track Number / Play icon on hover */}
                    <div className="text-sm font-medium text-white/40 w-5 flex justify-center items-center">
                      <span className="group-hover:hidden text-center block w-full">
                        {isPlayingThis ? (
                          <div className="flex items-end gap-0.5 justify-center w-full h-3">
                            <span className="w-0.5 bg-purple-500 rounded-sm animate-pulse h-full" />
                            <span className="w-0.5 bg-purple-500 rounded-sm animate-pulse h-2/3" />
                            <span className="w-0.5 bg-purple-500 rounded-sm animate-pulse h-1/2" />
                          </div>
                        ) : idx + 1}
                      </span>
                      <button className="hidden group-hover:flex items-center justify-center w-full">
                        {isPlayingThis ? (
                          <Pause className="w-4 h-4 text-white fill-white" />
                        ) : (
                          <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                        )}
                      </button>
                    </div>

                    {/* Art and Title/Artist */}
                    <div className="flex items-center gap-3 min-w-0">
                      {item.cover ? (
                        <img
                          src={item.cover}
                          alt={item.title}
                          className="w-10 h-10 rounded-lg object-cover flex-shrink-0 shadow-md"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-lg bg-white/10 flex-shrink-0 flex items-center justify-center">
                          <Music2 className="w-5 h-5 text-white/30" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className={`text-sm font-medium truncate ${isPlayingThis ? 'text-purple-400' : 'text-white'}`}>
                            {item.title}
                          </p>
                          {item.explicit && (
                            <span className="text-[9px] border border-white/20 px-1 rounded text-white/40 font-bold uppercase flex-shrink-0 leading-tight">
                              E
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-white/40 truncate">{item.artistName || album?.artist?.name}</p>
                      </div>
                    </div>

                    {/* Album Title */}
                    <span className="text-sm text-white/40 truncate hidden md:inline">
                      {album?.title || "After Hours"}
                    </span>

                    {/* Liked Heart / Duration */}
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={(e) => toggleLike(item.id, e)}
                        className={`hover:text-white transition-colors opacity-0 group-hover:opacity-100 ${
                          likedSet.has(item.id) ? 'text-purple-500 opacity-100' : 'text-white/30'
                        }`}
                      >
                        <Heart className="w-4 h-4" fill={likedSet.has(item.id) ? "currentColor" : "none"} />
                      </button>
                      <span className="text-xs text-white/40">
                        {formatTime(item.duration)}
                      </span>
                    </div>

                  </motion.div>
                )
              })}
            </motion.div>
          </div>

        </section>
}

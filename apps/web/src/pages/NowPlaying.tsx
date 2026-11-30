import React, { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  ChevronDown,
  MoreHorizontal,
  Music2,
  Heart,
  Shuffle,
  SkipBack,
  Play,
  Pause,
  SkipForward,
  Repeat,
  Mic2,
  ListMusic,
  Share2,
  Cast,
  Volume1,
  Volume2,
} from 'lucide-react'
import { usePlayerStore, normalizeTrack, getCoverUrl, formatTime } from '../store/playerStore'
import { libraryApi } from '../lib/api'



export default function NowPlaying() {
  const navigate = useNavigate()

  const {
    track,
    playQueue,
    isPlaying,
    togglePlay,
    play,
    next,
    prev,
    progress,
    isSeeking,
    pendingProgress,
    setIsSeeking,
    setPendingProgress,
    seek,
    volume,
    isMuted,
    setVolume,
    toggleMute,
    shuffle,
    toggleShuffle,
    repeat,
    toggleRepeat,
  } = usePlayerStore()

  const [likedSet, setLikedSet] = useState<Set<string>>(new Set())

  // Fetch liked tracks to sync heart state
  useEffect(() => {
    libraryApi.getLikedTracks()
      .then(res => {
        if (res.tracks) {
          setLikedSet(new Set(res.tracks.map((t: any) => t.id)))
        }
      })
      .catch(console.error)
  }, [])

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

  const activeTrack = normalizeTrack(track || { id: '', title: 'Nothing playing', duration: 0 })

  const handlePlayPause = () => {
    if (track) {
      togglePlay()
    } else {
      play(activeTrack, [activeTrack])
    }
  }

  // Calculate elapsed time and total duration
  const duration = activeTrack.duration || 1
  const elapsed = Math.floor((isSeeking ? pendingProgress : progress) * duration)

  // Upcoming Queue tracks
  const currentIndex = playQueue && activeTrack.id ? playQueue.findIndex(t => t.id === activeTrack.id) : -1
  const upNext = currentIndex !== -1 ? playQueue.slice(currentIndex + 1, currentIndex + 4) : []
  
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
      className="relative min-h-full bg-black text-white overflow-hidden font-sans"
    >
      {/* Blurred immersive background */}
      <div 
        className="absolute inset-0 bg-cover bg-center transition-all duration-1000 scale-110 blur-3xl opacity-40"
        style={{ backgroundImage: `url(${getCoverUrl(activeTrack) || activeTrack.cover})` }}
      />
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/30 via-black/80 to-indigo-900/30" />
      <div className="absolute inset-0 bg-black/40 backdrop-blur-3xl" />

      {/* Main layout container */}
      <div className="max-w-sm mx-auto flex flex-col h-screen px-6 py-8 relative z-10 justify-between">
        
        {/* TOP BAR */}
        <header className="flex items-center justify-between">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-white/60 hover:text-white"
            title="Back to app"
          >
            <ChevronDown className="w-6 h-6" />
          </button>
          
          <span className="text-xs font-bold tracking-widest text-white/40 uppercase">
            Now Playing
          </span>
          
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/10 transition-colors text-white/60 hover:text-white">
            <MoreHorizontal className="w-6 h-6" />
          </button>
        </header>

        {/* ALBUM ART AREA */}
        <div className="flex-1 flex items-center justify-center mt-6 mb-6">
          <motion.div
            animate={{ scale: isPlaying ? 1.0 : 0.92 }}
            transition={{ duration: 0.5, ease: "easeInOut" }}
            className="w-72 h-72 rounded-3xl bg-gradient-to-br from-purple-500 to-pink-600 shadow-2xl shadow-purple-950/40 relative overflow-hidden flex items-center justify-center border border-white/10"
          >
            {/* Real album cover image */}
            {(getCoverUrl(activeTrack) || activeTrack.cover) && (
              <img
                src={getCoverUrl(activeTrack) || activeTrack.cover}
                alt={activeTrack.title}
                className="w-full h-full object-cover absolute inset-0"
              />
            )}
            
            {/* Spinning inner circle record simulation */}
            <motion.div
              animate={isPlaying ? { rotate: 360 } : { rotate: 0 }}
              transition={
                isPlaying 
                  ? { duration: 20, repeat: Infinity, ease: "linear" } 
                  : { duration: 0.5 }
              }
              className="w-48 h-48 rounded-full bg-black/30 border border-white/10 backdrop-blur-md flex items-center justify-center z-10"
            >
              <div className="w-12 h-12 rounded-full bg-black flex items-center justify-center">
                <Music2 className="w-6 h-6 text-white/30" />
              </div>
            </motion.div>
          </motion.div>
        </div>

        {/* TRACK INFO */}
        <div className="flex items-center justify-between">
          <div className="min-w-0 pr-4">
            <h2 className="text-xl font-semibold text-white truncate max-w-[240px]">
              {activeTrack.title}
            </h2>
            <p className="text-sm text-white/50 truncate max-w-[240px] mt-0.5">
              {activeTrack.artistName || "Unknown Artist"}
            </p>
          </div>
          <button
            onClick={() => activeTrack.id && toggleLike(activeTrack.id)}
            className={`hover:text-white transition-colors ${
              activeTrack.id && likedSet.has(activeTrack.id) ? 'text-purple-500' : 'text-white/40'
            }`}
          >
            <Heart className="w-6 h-6" fill={activeTrack.id && likedSet.has(activeTrack.id) ? "currentColor" : "none"} />
          </button>
        </div>

        {/* PROGRESS BAR */}
        <div className="mt-5 space-y-1">
          <input
            type="range"
            min={0}
            max={1}
            step={0.001}
            value={isSeeking ? pendingProgress : progress}
            onChange={(e) => {
              setPendingProgress(Number(e.target.value))
              setIsSeeking(true)
            }}
            onMouseUp={() => {
              seek(pendingProgress)
              setIsSeeking(false)
            }}
            onTouchEnd={() => {
              seek(pendingProgress)
              setIsSeeking(false)
            }}
            className="w-full player-progress h-1 accent-white bg-white/20 rounded-lg cursor-pointer appearance-none hover:bg-white/30 transition-colors"
          />
          <div className="flex justify-between text-[10px] text-white/40 font-semibold tracking-wider">
            <span>{formatTime(elapsed)}</span>
            <span>{formatTime(duration)}</span>
          </div>
        </div>

        {/* CONTROLS */}
        <div className="mt-4 flex items-center justify-between px-2">
          {/* Shuffle */}
          <button
            onClick={toggleShuffle}
            className={`transition-colors ${shuffle ? 'text-purple-400' : 'text-white/40 hover:text-white'}`}
            title="Shuffle"
          >
            <Shuffle className="w-5 h-5" />
          </button>

          {/* Prev */}
          <button
            onClick={prev}
            className="text-white hover:text-purple-300 transition-colors"
            title="Previous"
          >
            <SkipBack className="w-8 h-8 fill-current" />
          </button>

          {/* Play/Pause */}
          <button
            onClick={handlePlayPause}
            className="w-16 h-16 bg-white hover:scale-105 active:scale-95 rounded-full flex items-center justify-center text-black transition-all shadow-xl shadow-purple-950/20"
            title={isPlaying ? "Pause" : "Play"}
          >
            {isPlaying ? (
              <Pause className="w-7 h-7 fill-current text-black" />
            ) : (
              <Play className="w-7 h-7 fill-current text-black ml-0.5" />
            )}
          </button>

          {/* Next */}
          <button
            onClick={next}
            className="text-white hover:text-purple-300 transition-colors"
            title="Next"
          >
            <SkipForward className="w-8 h-8 fill-current" />
          </button>

          {/* Repeat */}
          <button
            onClick={toggleRepeat}
            className={`transition-colors ${repeat !== 'off' ? 'text-purple-400' : 'text-white/40 hover:text-white'}`}
            title={`Repeat: ${repeat}`}
          >
            <Repeat className="w-5 h-5" />
          </button>
        </div>

        {/* BOTTOM ICON BAR */}
        <div className="mt-5 flex items-center justify-between px-4 text-white/40">
          <button className="hover:text-white transition-colors">
            <Mic2 className="w-5 h-5" />
          </button>
          <button className="hover:text-white transition-colors" onClick={() => navigate('/library')}>
            <ListMusic className="w-5 h-5" />
          </button>
          <button className="hover:text-white transition-colors">
            <Share2 className="w-5 h-5" />
          </button>
          <button className="hover:text-white transition-colors">
            <Cast className="w-5 h-5" />
          </button>
        </div>

        {/* VOLUME SLIDER */}
        <div className="mt-4 flex items-center gap-3 text-white/30">
          <button onClick={toggleMute}>
            <Volume1 className="w-4 h-4 hover:text-white transition-colors" />
          </button>
          <input
            type="range"
            min={0}
            max={1}
            step={0.01}
            value={isMuted ? 0 : volume}
            onChange={(e) => setVolume(Number(e.target.value))}
            className="w-full h-1 accent-white bg-white/20 rounded-lg cursor-pointer appearance-none hover:bg-white/30"
          />
          <button onClick={toggleMute}>
            <Volume2 className="w-4 h-4 hover:text-white transition-colors" />
          </button>
        </div>

        {/* QUEUE PREVIEW */}
        <div className="mt-5 pt-4 border-t border-white/10">
          <p className="text-[10px] uppercase tracking-widest text-white/30 font-semibold mb-3">
            Next Up
          </p>
          <div className="space-y-2.5">
            {upNext.map((qt, idx) => (
              <div 
                key={qt.id || idx}
                onClick={() => play(qt, playQueue)}
                className="flex items-center gap-3 cursor-pointer hover:bg-white/5 p-1 rounded-lg transition"
              >
                <div className="w-10 h-10 rounded-lg bg-white/10 overflow-hidden flex-shrink-0 relative">
                  {qt.cover ? (
                    <img
                      src={qt.cover}
                      alt={qt.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-xs text-white/20">Cover</div>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <h4 className="text-sm font-medium text-white truncate">{qt.title}</h4>
                  <p className="text-xs text-white/40 truncate">{qt.artistName}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </motion.div>
  )
}

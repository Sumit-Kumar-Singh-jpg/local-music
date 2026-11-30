import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  Play,
  Pause,
  Shuffle,
  Heart,
  CheckCircle2,
  MoreHorizontal,
  User,
} from 'lucide-react'
import { usePlayerStore, normalizeTrack, formatTime } from '../store/playerStore'
import { useAuthStore } from '../store/authStore'
import { musicApi, libraryApi } from '../lib/api'





const FANS_LIKE = [
  { name: "Drake", grad: "from-blue-600 to-indigo-800" },
  { name: "Post Malone", grad: "from-pink-600 to-rose-800" },
  { name: "Travis Scott", grad: "from-orange-600 to-red-800" },
  { name: "Khalid", grad: "from-teal-600 to-emerald-800" },
  { name: "Frank Ocean", grad: "from-purple-600 to-violet-800" },
]

export default function Artist() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  useAuthStore()

  const {
    track,
    isPlaying,
    play,
    shuffle,
    toggleShuffle,
  } = usePlayerStore()

  const [artist, setArtist] = useState<any>(null)
  const [topTracks, setTopTracks] = useState<any[]>([])
  const [albums, setAlbums] = useState<any[]>([])
  const [following, setFollowing] = useState(false)
  const [likedSet, setLikedSet] = useState<Set<string>>(new Set())
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'Popular' | 'Albums' | 'Singles' | 'About'>('Popular')

  useEffect(() => {
    setLoading(true)
    
    // Fetch artist details
    musicApi.getArtist(id || 'trending')
      .then(res => {
        setArtist(res.artist)
        
        setTopTracks((res.artist?.tracks || []).map(normalizeTrack))
        setAlbums(res.artist?.albums || [])
        setLoading(false)
      })
      .catch(() => { setArtist(null); setTopTracks([]); setAlbums([]); setLoading(false) })

    // Fetch liked tracks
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
    play(t, topTracks)
  }


  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-black text-white flex items-center justify-center">
        <p className="text-white/60 text-lg animate-pulse">Loading artist...</p>
      </div>
    )
  }



  return <section className="route-page space-y-8">
          
          {/* ARTIST HERO */}
          <div className="relative h-80 overflow-hidden flex items-end">
            {/* Background gradient banner */}
            <div className="bg-gradient-to-b from-purple-800/80 via-purple-900/60 to-black absolute inset-0" />
            
            {/* Verified Badge */}
            <div className="bottom-6 left-52 absolute flex items-center gap-1.5 z-10">
              <CheckCircle2 className="text-blue-400 w-5 h-5 fill-current" />
              <span className="text-xs font-bold text-white/80 uppercase tracking-wider">Verified Artist</span>
            </div>

            {/* Artist Avatar */}
            {artist?.avatar ? (
              <img
                src={artist.avatar}
                alt={artist.name}
                className="w-40 h-40 rounded-full object-cover border-4 border-white/10 absolute bottom-6 left-8 shadow-2xl z-10"
              />
            ) : (
              <div className="w-40 h-40 rounded-full bg-gradient-to-br from-purple-400 to-pink-600 border-4 border-white/10 absolute bottom-6 left-8 shadow-2xl flex items-center justify-center z-10">
                <User className="w-16 h-16 text-white/30" />
              </div>
            )}

            {/* Artist Name */}
            <h1 className="absolute bottom-24 left-8 text-6xl font-bold tracking-tight text-white z-10">
              {artist?.name || "The Weeknd"}
            </h1>

            {/* Monthly Listeners */}
            <div className="absolute bottom-14 left-8 text-white/60 text-sm font-semibold z-10">
              {artist?.monthlyListeners || "5.2M"} monthly listeners
            </div>
          </div>

          {/* ACTION BAR */}
          <div className="flex items-center gap-4 px-8 py-6">
            {/* Play Button */}
            <button
              onClick={() => topTracks.length > 0 && play(topTracks[0], topTracks)}
              className="w-14 h-14 bg-white hover:scale-105 active:scale-95 rounded-full flex items-center justify-center transition shadow-lg text-black"
              title="Play Artist"
            >
              {isPlaying && topTracks.some(t => t.id === track?.id) ? (
                <Pause className="w-6 h-6 fill-black text-black" />
              ) : (
                <Play className="w-6 h-6 fill-black text-black ml-0.5" />
              )}
            </button>

            {/* Follow Button */}
            <button
              onClick={() => setFollowing(!following)}
              className={`text-sm font-semibold px-6 py-2 rounded-full border transition duration-200 ${
                following 
                  ? "bg-white/10 border-white text-white"
                  : "border-white/30 text-white hover:border-white hover:bg-white/5"
              }`}
            >
              {following ? "Following" : "Follow"}
            </button>

            {/* Shuffle Button */}
            <button
              onClick={toggleShuffle}
              className={`p-1.5 hover:text-white transition-colors ${shuffle ? 'text-purple-400' : 'text-white/40'}`}
              title="Shuffle"
            >
              <Shuffle className="w-6 h-6" />
            </button>

            {/* More options */}
            <button className="p-1.5 text-white/40 hover:text-white transition-colors">
              <MoreHorizontal className="w-6 h-6" />
            </button>
          </div>

          {/* TABS */}
          <div className="px-8 flex gap-6 border-b border-white/10 mb-6">
            {["Popular", "Albums", "Singles", "About"].map((tab) => {
              const isActive = activeTab === tab
              return (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab as any)}
                  className={`text-sm font-semibold pb-3 transition-colors ${
                    isActive 
                      ? "text-white border-b-2 border-white"
                      : "text-white/40 hover:text-white/70"
                  }`}
                >
                  {tab}
                </button>
              )
            })}
          </div>

          {/* DYNAMIC TAB CONTENT */}
          
          {/* TAB 1: POPULAR */}
          {activeTab === 'Popular' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="px-8 space-y-1"
            >
              {topTracks.map((item, idx) => {
                const isPlayingThis = isPlaying && track?.id === item.id
                return (
                  <div
                    key={item.id || idx}
                    onClick={() => handleTrackClick(item)}
                    className="flex items-center justify-between px-4 py-3 hover:bg-white/5 rounded-xl cursor-pointer group transition"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {/* Rank Number / Play Icon */}
                      <span className="w-5 text-white/30 text-sm text-center font-medium group-hover:hidden">
                        {isPlayingThis ? (
                          <div className="flex items-end gap-0.5 justify-center w-full h-3">
                            <span className="w-0.5 bg-purple-500 rounded-sm animate-pulse h-full" />
                            <span className="w-0.5 bg-purple-500 rounded-sm animate-pulse h-2/3" />
                            <span className="w-0.5 bg-purple-500 rounded-sm animate-pulse h-1/2" />
                          </div>
                        ) : idx + 1}
                      </span>
                      <button className="hidden group-hover:flex items-center justify-center w-5">
                        {isPlayingThis ? (
                          <Pause className="w-4 h-4 text-white fill-white" />
                        ) : (
                          <Play className="w-4 h-4 text-white fill-white ml-0.5" />
                        )}
                      </button>

                      {/* Art */}
                      <div className="w-10 h-10 rounded-lg bg-white/10 overflow-hidden flex-shrink-0 relative">
                        {item.cover ? (
                          <img
                            src={item.cover}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-xs text-white/20">Cover</div>
                        )}
                      </div>

                      {/* Title */}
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
                        <p className="text-xs text-white/40 truncate">{artist?.name}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                      {/* Play count */}
                      <span className="text-xs text-white/40 hidden sm:inline">
                        {item.playCount || "123.4M"}
                      </span>
                      
                      {/* Heart & Actions */}
                      <div className="flex items-center gap-3 text-white/40">
                        <button
                          onClick={(e) => toggleLike(item.id, e)}
                          className={`hover:text-white transition-colors ${
                            likedSet.has(item.id) ? 'text-purple-500' : ''
                          }`}
                        >
                          <Heart className="w-4 h-4" fill={likedSet.has(item.id) ? "currentColor" : "none"} />
                        </button>
                        <span className="text-xs">
                          {formatTime(item.duration)}
                        </span>
                        <button className="hover:text-white transition-colors opacity-0 group-hover:opacity-100">
                          <MoreHorizontal className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                  </div>
                )
              })}
            </motion.div>
          )}

          {/* TAB 2: ALBUMS */}
          {activeTab === 'Albums' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="px-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
            >
              {albums.map((alb) => (
                <div
                  key={alb.id}
                  onClick={() => navigate(`/album/${alb.id}`)}
                  className="bg-[#1A1A1A]/60 border border-white/5 p-4 rounded-2xl hover:bg-white/5 transition-all duration-200 cursor-pointer group"
                >
                  <div className="aspect-square rounded-xl bg-white/10 mb-3 overflow-hidden shadow-md">
                    <img
                      src={alb.cover}
                      alt={alb.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <h3 className="text-sm font-medium text-white truncate">{alb.title}</h3>
                  <p className="text-xs text-white/40 mt-1">{alb.year} • {alb.type}</p>
                </div>
              ))}
            </motion.div>
          )}

          {/* TAB 3: SINGLES */}
          {activeTab === 'Singles' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="px-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4"
            >
              {albums.filter(a => a.type === 'SINGLE').map((single) => (
                <div
                  key={single.id}
                  onClick={() => navigate('/library')}
                  className="bg-[#1A1A1A]/60 border border-white/5 p-4 rounded-2xl hover:bg-white/5 transition-all duration-200 cursor-pointer group"
                >
                  <div className="aspect-square rounded-xl bg-white/10 mb-3 overflow-hidden shadow-md">
                    <img
                      src={single.cover}
                      alt={single.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                    />
                  </div>
                  <h3 className="text-sm font-medium text-white truncate">{single.title}</h3>
                  <p className="text-xs text-white/40 mt-1">{single.year} • Single</p>
                </div>
              ))}
            </motion.div>
          )}

          {/* TAB 4: ABOUT */}
          {activeTab === 'About' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.4 }}
              className="px-8 space-y-8"
            >
              <div className="bg-[#1A1A1A] rounded-2xl p-6 border border-white/5">
                <div className="text-3xl font-bold mb-2 text-white">
                  {artist?.monthlyListeners || "5.2M"} monthly listeners
                </div>
                <p className="text-white/60 text-sm leading-relaxed max-w-2xl">
                  {artist?.biography || "The Weeknd is a Canadian singer-songwriter and record producer. Known for his sonic versatility and dark lyricism, his music explores escapism, romance, and melancholia."}
                </p>
              </div>

              {/* Fans also like section */}
              <div className="space-y-4">
                <h3 className="text-lg font-bold text-white">Fans also like</h3>
                <div className="flex gap-6 overflow-x-auto pb-4 scrollbar-none">
                  {FANS_LIKE.map((fan, idx) => (
                    <div
                      key={idx}
                      onClick={() => navigate('/search')}
                      className="flex flex-col items-center gap-2 cursor-pointer group"
                    >
                      <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${fan.grad} flex items-center justify-center font-bold text-xs select-none shadow-md group-hover:scale-105 transition`}>
                        {fan.name.substring(0, 2).toUpperCase()}
                      </div>
                      <span className="text-[11px] text-white/60 group-hover:text-white transition text-center w-16 truncate">
                        {fan.name}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {/* DISCOGRAPHY SECTION (shown on default tab to populate content) */}
          {activeTab === 'Popular' && (
            <div className="px-8 mt-8 space-y-4">
              <h2 className="text-xl font-bold tracking-tight text-white">Discography</h2>
              <div className="flex gap-4 overflow-x-auto pb-4 scrollbar-none snap-x snap-mandatory">
                {albums.map((alb) => (
                  <div
                    key={alb.id}
                    onClick={() => navigate(`/album/${alb.id}`)}
                    className="w-44 bg-[#1A1A1A]/60 border border-white/5 p-4 rounded-2xl hover:bg-white/5 transition-all duration-200 cursor-pointer flex-shrink-0 snap-start group"
                  >
                    <div className="aspect-square rounded-xl bg-white/10 mb-3 overflow-hidden shadow-md">
                      <img
                        src={alb.cover}
                        alt={alb.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                      />
                    </div>
                    <h3 className="text-sm font-medium text-white truncate">{alb.title}</h3>
                    <p className="text-xs text-white/40 mt-1">{alb.year} • {alb.type}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ABOUT SECTION (shown on default tab as well) */}
          {activeTab === 'Popular' && (
            <div className="px-8 mt-8">
              <h2 className="text-xl font-bold tracking-tight text-white mb-4">About</h2>
              <div className="bg-[#1A1A1A] rounded-2xl p-6 border border-white/5">
                <div className="text-3xl font-bold mb-2 text-white">
                  {artist?.monthlyListeners || "5.2M"} monthly listeners
                </div>
                <p className="text-white/60 text-sm leading-relaxed max-w-2xl mb-6">
                  {artist?.biography || "The Weeknd is a Canadian singer-songwriter and record producer. Known for his sonic versatility and dark lyricism, his music explores escapism, romance, and melancholia."}
                </p>

                {/* Fans also like artist bubbles */}
                <div>
                  <p className="text-xs font-semibold text-white/40 uppercase tracking-wider mb-3">Fans Also Like</p>
                  <div className="flex gap-6 overflow-x-auto pb-2 scrollbar-none">
                    {FANS_LIKE.map((fan, idx) => (
                      <div
                        key={idx}
                        onClick={() => navigate('/search')}
                        className="flex flex-col items-center gap-2 cursor-pointer group flex-shrink-0"
                      >
                        <div className={`w-16 h-16 rounded-full bg-gradient-to-br ${fan.grad} flex items-center justify-center font-bold text-xs select-none shadow-md group-hover:scale-105 transition`}>
                          {fan.name.substring(0, 2).toUpperCase()}
                        </div>
                        <span className="text-[11px] text-white/60 group-hover:text-white transition text-center w-16 truncate">
                          {fan.name}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}

        </section>
}

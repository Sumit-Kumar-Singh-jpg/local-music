import React, { useState } from 'react'
import { motion } from 'motion/react'
import {
  User,
  Music,
  Download,
  Palette,
  Bell,
  Shield,
  Info,
  Edit2,
  Crown,
} from 'lucide-react'
import { useAuthStore } from '../store/authStore'
import { usePlayerStore } from '../store/playerStore'
import { libraryApi } from '../lib/api'


// SettingRow Component
interface SettingRowProps {
  label: string
  description?: string
  children: React.ReactNode
}

function SettingRow({ label, description, children }: SettingRowProps) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-white/5 last:border-0">
      <div className="pr-4">
        <p className="text-sm font-medium text-white">{label}</p>
        {description && <p className="text-xs text-white/40 mt-0.5">{description}</p>}
      </div>
      <div className="flex-shrink-0">{children}</div>
    </div>
  )
}

// Toggle Component
interface ToggleProps {
  enabled: boolean
  onChange: (val: boolean) => void
}

function Toggle({ enabled, onChange }: ToggleProps) {
  return (
    <button
      onClick={() => onChange(!enabled)}
      className={`w-11 h-6 rounded-full transition-all relative flex items-center ${
        enabled ? 'bg-white' : 'bg-white/20'
      }`}
    >
      <div
        className={`w-4 h-4 bg-black rounded-full transition-all absolute ${
          enabled ? 'left-6' : 'left-1'
        }`}
      />
    </button>
  )
}

export default function Settings() {
  const { user } = useAuthStore()

  usePlayerStore()

  const [activeTab, setActiveTab] = useState<'Account' | 'Audio Quality' | 'Downloads' | 'Appearance' | 'Notifications' | 'Privacy' | 'About'>('Account')
  
  // Settings States
  const [streamQuality, setStreamQuality] = useState('Very High')
  const [downloadQuality, setDownloadQuality] = useState('Very High')
  const [normalizeVol, setNormalizeVol] = useState(true)
  const [crossfade, setCrossfade] = useState(6)
  const [gapless, setGapless] = useState(true)

  // Appearance States
  const [theme, setTheme] = useState<'black' | 'gray' | 'navy'>('black')
  const [accent, setAccent] = useState<'purple' | 'blue' | 'green' | 'orange' | 'pink'>('purple')
  const [language, setLanguage] = useState('en')

  // Secondary Settings States
  const [downloadFolder, setDownloadFolder] = useState('/Music/LocalMusic')
  const [autoDownload, setAutoDownload] = useState(false)
  const [desktopNotif, setDesktopNotif] = useState(true)
  const [emailUpdates, setEmailUpdates] = useState(false)
  const [shareActivity, setShareActivity] = useState(true)
  const [privateSession, setPrivateSession] = useState(false)

  const [, setLikedSet] = useState<Set<string>>(new Set())

  // Load liked list
  React.useEffect(() => {
    libraryApi.getLikedTracks()
      .then(res => {
        if (res.tracks) {
          setLikedSet(new Set(res.tracks.map((t: any) => t.id)))
        }
      })
      .catch(console.error)
  }, [])





  // Accent Color Mapping
  const accentColors = {
    purple: '#A855F7',
    blue: '#3B82F6',
    green: '#10B981',
    orange: '#F59E0B',
    pink: '#EC4899',
  }

  const handleAccentChange = (colorKey: keyof typeof accentColors) => {
    setAccent(colorKey)
    document.documentElement.style.setProperty('--color-primary', accentColors[colorKey])
  }

  return <section className="route-page space-y-8">
          
          {/* HEADER */}
          <div className="px-8 pt-8 pb-6">
            <h1 className="text-3xl font-semibold text-white">Settings</h1>
            <p className="text-white/40 text-sm mt-1">Manage your account and preferences.</p>
          </div>

          {/* TWO-COLUMN LAYOUT */}
          <div className="flex gap-8 px-8">
            
            {/* LEFT COLUMN: NAVIGATION TABS */}
            <div className="w-56 flex-shrink-0 space-y-1">
              {[
                { key: 'Account', label: 'Account', icon: User },
                { key: 'Audio Quality', label: 'Audio Quality', icon: Music },
                { key: 'Downloads', label: 'Downloads', icon: Download },
                { key: 'Appearance', label: 'Appearance', icon: Palette },
                { key: 'Notifications', label: 'Notifications', icon: Bell },
                { key: 'Privacy', label: 'Privacy', icon: Shield },
                { key: 'About', label: 'About', icon: Info },
              ].map((tab) => {
                const IconComponent = tab.icon
                const isActive = activeTab === tab.key
                return (
                  <button
                    key={tab.key}
                    onClick={() => setActiveTab(tab.key as any)}
                    className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                      isActive 
                        ? 'bg-white/10 text-white'
                        : 'text-white/40 hover:text-white hover:bg-white/5'
                    }`}
                  >
                    <IconComponent className="w-4 h-4" />
                    <span>{tab.label}</span>
                  </button>
                )
              })}
            </div>

            {/* RIGHT COLUMN: DETAIL VALUES */}
            <div className="flex-1 max-w-2xl space-y-6">
              
              {/* TAB CONTENT: ACCOUNT */}
              {activeTab === 'Account' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="space-y-6"
                >
                  {/* Profile Card */}
                  <div className="bg-[#1A1A1A] rounded-2xl p-6 flex items-center gap-5 relative border border-white/5">
                    {/* Avatar */}
                    <div className="w-16 h-16 rounded-full bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center relative overflow-hidden shadow-lg border border-white/10">
                      {user?.avatar ? (
                        <img src={user.avatar} alt="Avatar" className="w-full h-full object-cover" />
                      ) : (
                        <User className="w-6 h-6 text-white" />
                      )}
                    </div>
                    {/* User Meta */}
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-lg font-semibold text-white">{user?.name || "Rahul Kumar"}</span>
                        <span className="text-[10px] bg-white/10 text-white/60 px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">
                          Free Plan
                        </span>
                      </div>
                      <p className="text-white/50 text-sm mt-0.5">{user?.email || "rahul@example.com"}</p>
                    </div>
                    {/* Edit Profile Button */}
                    <button className="absolute top-4 right-4 flex items-center gap-1 text-xs text-white/40 hover:text-white transition">
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit Profile</span>
                    </button>
                  </div>

                  {/* Upgrade Patron Card */}
                  <div className="bg-gradient-to-r from-purple-900/50 to-indigo-900/50 border border-purple-500/20 rounded-2xl p-5 flex items-center justify-between shadow-xl">
                    <div className="flex items-start gap-4 min-w-0 pr-4">
                      <Crown className="w-6 h-6 text-yellow-400 flex-shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <h3 className="text-sm font-semibold text-white">Support Local Music • $2.99/mo</h3>
                        <p className="text-white/40 text-xs mt-0.5 truncate">Remove ads on browse, support the platform</p>
                      </div>
                    </div>
                    <button className="bg-white text-black text-sm font-semibold px-5 py-2 rounded-xl hover:scale-105 active:scale-95 transition-all flex-shrink-0 shadow-md">
                      Upgrade
                    </button>
                  </div>
                </motion.div>
              )}

              {/* TAB CONTENT: AUDIO QUALITY */}
              {activeTab === 'Audio Quality' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="bg-[#1A1A1A] rounded-2xl p-6 space-y-2 border border-white/5"
                >
                  <h3 className="text-base font-semibold text-white mb-4">Audio Quality</h3>
                  
                  {/* Streaming Quality */}
                  <SettingRow label="Streaming Quality" description="Adjust playback details based on networking connection">
                    <select
                      value={streamQuality}
                      onChange={(e) => setStreamQuality(e.target.value)}
                      className="bg-[#2A2A2A] text-white text-xs font-semibold rounded-lg px-3 py-1.5 border border-white/10 outline-none cursor-pointer"
                    >
                      <option value="Normal">Normal</option>
                      <option value="High">High</option>
                      <option value="Very High">Very High</option>
                      <option value="HiFi">HiFi (Lossless)</option>
                    </select>
                  </SettingRow>

                  {/* Download Quality */}
                  <SettingRow label="Download Quality" description="Adjust offline music storage sizes">
                    <select
                      value={downloadQuality}
                      onChange={(e) => setDownloadQuality(e.target.value)}
                      className="bg-[#2A2A2A] text-white text-xs font-semibold rounded-lg px-3 py-1.5 border border-white/10 outline-none cursor-pointer"
                    >
                      <option value="Normal">Normal</option>
                      <option value="High">High</option>
                      <option value="Very High">Very High</option>
                      <option value="HiFi">HiFi (Lossless)</option>
                    </select>
                  </SettingRow>

                  {/* Normalize Volume */}
                  <SettingRow label="Normalize Volume" description="Set the same volume level for all tracks">
                    <Toggle enabled={normalizeVol} onChange={setNormalizeVol} />
                  </SettingRow>

                  {/* Crossfade */}
                  <SettingRow label="Crossfade" description={`Overlap tracks smoothly. Current: ${crossfade}s`}>
                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        min={0}
                        max={12}
                        value={crossfade}
                        onChange={(e) => setCrossfade(Number(e.target.value))}
                        className="w-32 accent-white h-1 bg-white/20 rounded cursor-pointer"
                      />
                      <span className="text-xs text-white/50 w-6 font-medium">{crossfade}s</span>
                    </div>
                  </SettingRow>

                  {/* Gapless Playback */}
                  <SettingRow label="Gapless Playback" description="Avoid silent intervals between songs">
                    <Toggle enabled={gapless} onChange={setGapless} />
                  </SettingRow>
                </motion.div>
              )}

              {/* TAB CONTENT: DOWNLOADS */}
              {activeTab === 'Downloads' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="bg-[#1A1A1A] rounded-2xl p-6 space-y-2 border border-white/5"
                >
                  <h3 className="text-base font-semibold text-white mb-4">Downloads</h3>
                  
                  <SettingRow label="Download Folder" description="Directory path for storing offline songs">
                    <input
                      type="text"
                      value={downloadFolder}
                      onChange={(e) => setDownloadFolder(e.target.value)}
                      className="bg-[#2A2A2A] rounded-lg px-3 py-1 text-xs text-white border border-white/10 outline-none w-48 text-right focus:border-white/30"
                    />
                  </SettingRow>

                  <SettingRow label="Automatic Downloads" description="Save newly liked songs automatically">
                    <Toggle enabled={autoDownload} onChange={setAutoDownload} />
                  </SettingRow>
                </motion.div>
              )}

              {/* TAB CONTENT: APPEARANCE */}
              {activeTab === 'Appearance' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="bg-[#1A1A1A] rounded-2xl p-6 space-y-5 border border-white/5"
                >
                  <h3 className="text-base font-semibold text-white mb-2">Appearance Settings</h3>
                  
                  {/* Theme Select */}
                  <div className="space-y-2">
                    <span className="text-sm font-medium text-white block">Theme Backdrop</span>
                    <div className="flex gap-4">
                      {[
                        { key: 'black', color: 'bg-black border-white/20', label: 'Pure Black' },
                        { key: 'gray', color: 'bg-[#18181A] border-white/20', label: 'Dark Gray' },
                        { key: 'navy', color: 'bg-[#0B0F19] border-white/20', label: 'Dark Navy' }
                      ].map((t) => (
                        <div
                          key={t.key}
                          onClick={() => setTheme(t.key as any)}
                          className={`flex items-center gap-2 cursor-pointer p-2 rounded-xl hover:bg-white/5 transition border ${
                            theme === t.key ? 'border-white' : 'border-transparent'
                          }`}
                        >
                          <div className={`w-6 h-6 rounded-full border ${t.color}`} />
                          <span className="text-xs text-white/70 font-medium">{t.label}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Accent Swatches */}
                  <div className="space-y-2">
                    <span className="text-sm font-medium text-white block">Accent Color</span>
                    <div className="flex gap-3">
                      {(Object.keys(accentColors) as Array<keyof typeof accentColors>).map((colorKey) => (
                        <button
                          key={colorKey}
                          onClick={() => handleAccentChange(colorKey)}
                          style={{ backgroundColor: accentColors[colorKey] }}
                          className={`w-8 h-8 rounded-full border-2 transition-all ${
                            accent === colorKey ? 'border-white scale-110 shadow-lg' : 'border-transparent hover:scale-105'
                          }`}
                          title={`Select ${colorKey}`}
                        />
                      ))}
                    </div>
                  </div>

                  {/* Language Select */}
                  <div className="space-y-2 pt-2 border-t border-white/5">
                    <span className="text-sm font-medium text-white block">Language</span>
                    <select
                      value={language}
                      onChange={(e) => setLanguage(e.target.value)}
                      className="bg-[#2A2A2A] text-white text-xs font-semibold rounded-lg px-3 py-1.5 border border-white/10 w-full outline-none cursor-pointer"
                    >
                      <option value="en">English (US)</option>
                      <option value="es">Español</option>
                      <option value="fr">Français</option>
                      <option value="de">Deutsch</option>
                      <option value="hi">हिन्दी</option>
                    </select>
                  </div>
                </motion.div>
              )}

              {/* TAB CONTENT: NOTIFICATIONS */}
              {activeTab === 'Notifications' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="bg-[#1A1A1A] rounded-2xl p-6 space-y-2 border border-white/5"
                >
                  <h3 className="text-base font-semibold text-white mb-4">Notifications</h3>
                  
                  <SettingRow label="Desktop Notifications" description="Show popup alert notifications on song transition">
                    <Toggle enabled={desktopNotif} onChange={setDesktopNotif} />
                  </SettingRow>

                  <SettingRow label="Weekly Playlist Updates" description="Get notified about newly compiled weekly playlists">
                    <Toggle enabled={emailUpdates} onChange={setEmailUpdates} />
                  </SettingRow>
                </motion.div>
              )}

              {/* TAB CONTENT: PRIVACY */}
              {activeTab === 'Privacy' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="bg-[#1A1A1A] rounded-2xl p-6 space-y-2 border border-white/5"
                >
                  <h3 className="text-base font-semibold text-white mb-4">Privacy</h3>
                  
                  <SettingRow label="Share Listening Activity" description="Let friends see what tracks you play">
                    <Toggle enabled={shareActivity} onChange={setShareActivity} />
                  </SettingRow>

                  <SettingRow label="Start Private Session" description="Temporarily hide current listening activity logs">
                    <Toggle enabled={privateSession} onChange={setPrivateSession} />
                  </SettingRow>
                </motion.div>
              )}

              {/* TAB CONTENT: ABOUT */}
              {activeTab === 'About' && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="bg-[#1A1A1A] rounded-2xl p-6 space-y-4 border border-white/5"
                >
                  <h3 className="text-base font-semibold text-white">About</h3>
                  
                  <div className="space-y-2 text-sm text-white/60">
                    <p><span className="font-semibold text-white">Application Name:</span> Local Music Player</p>
                    <p><span className="font-semibold text-white">Version:</span> 1.4.2-stable</p>
                    <p><span className="font-semibold text-white">Build Date:</span> June 2026</p>
                    <p><span className="font-semibold text-white">License:</span> MIT License</p>
                  </div>

                  <p className="text-xs text-white/30 pt-4 border-t border-white/5 leading-relaxed">
                    Designed for audiophiles and local collection managers. Thank you for supporting open-source music development platforms!
                  </p>
                </motion.div>
              )}

            </div>
          </div>

        </section>
}

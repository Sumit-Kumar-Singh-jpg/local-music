import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { motion } from 'motion/react'
import {
  LayoutDashboard,
  Circle,
  Users,
  Music,
  CheckSquare,
  BarChart2,
  FileText,
  Settings,
  LogOut,
  Bell,
  Search,
  TrendingUp,
  Activity,
  Clock,
  Edit,
  Trash2,
  Filter,
  Plus,
  Download,
  User,
  ArrowUpRight,
  CheckCircle2,
  MessageSquare,
  Database,
  AlertTriangle,
} from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useModalStore } from '../../store/modalStore'

// Mock Data
const MOCK_RECENT_ACTIVITIES = [
  { action: "New user registered (Rahul Kumar)", time: "2 mins ago", type: "user" },
  { action: "Track flagged for review (Vaporwave Sunset)", time: "15 mins ago", type: "music" },
  { action: "Playlist reported (Broken Links Mix)", time: "45 mins ago", type: "playlist" },
  { action: "Artist verified (Arijit Singh)", time: "2 hours ago", type: "artist" },
  { action: "New support ticket #2481", time: "4 hours ago", type: "ticket" },
  { action: "System backup complete", time: "12 hours ago", type: "system" },
]

const MOCK_GENRES = [
  { name: "Pop", val: 34 },
  { name: "Hip-Hop", val: 28 },
  { name: "Electronic", val: 18 },
  { name: "R&B", val: 12 },
  { name: "Other", val: 8 },
]

const MOCK_USERS_TAB = [
  { id: "usr-1", name: "Rahul Kumar", email: "rahul@example.com", status: "Active", joined: "Jun 24, 2026", avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&q=80&w=100" },
  { id: "usr-2", name: "Alice Smith", email: "alice@example.com", status: "Active", joined: "Jun 22, 2026", avatar: "https://images.unsplash.com/photo-1507679799987-c73779587ccf?auto=format&fit=crop&q=80&w=100" },
  { id: "usr-3", name: "Bob Johnson", email: "bob@example.com", status: "Suspended", joined: "Jun 20, 2026", avatar: "https://images.unsplash.com/photo-1501196354995-cbb51c65aaea?auto=format&fit=crop&q=80&w=100" },
  { id: "usr-4", name: "Claire Miller", email: "claire@example.com", status: "Active", joined: "Jun 18, 2026", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=100" },
  { id: "usr-5", name: "Dan Davis", email: "dan@example.com", status: "Active", joined: "Jun 15, 2026", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=100" },
  { id: "usr-6", name: "Emily Wilson", email: "emily@example.com", status: "Active", joined: "Jun 10, 2026", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=100" },
  { id: "usr-7", name: "Frank Wright", email: "frank@example.com", status: "Suspended", joined: "Jun 08, 2026", avatar: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=100" },
  { id: "usr-8", name: "Grace Taylor", email: "grace@example.com", status: "Active", joined: "Jun 04, 2026", avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=100" },
]

const MOCK_TRACKS = [
  { id: "tr-1", title: "Blinding Lights", artist: "The Weeknd", streams: "1.2M", status: "Active", cover: "https://images.unsplash.com/photo-1614613535308-eb5fbd3d2c17?auto=format&fit=crop&q=80&w=100" },
  { id: "tr-2", title: "Starboy", artist: "The Weeknd", streams: "980K", status: "Active", cover: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?auto=format&fit=crop&q=80&w=100" },
  { id: "tr-3", title: "Save Your Tears", artist: "The Weeknd", streams: "850K", status: "Flagged", cover: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=100" },
  { id: "tr-4", title: "Midnight City", artist: "Nebula Echoes", streams: "12K", status: "Pending", cover: "https://images.unsplash.com/photo-1470225620780-dba8ba36b745?auto=format&fit=crop&q=80&w=100" },
  { id: "tr-5", title: "Lost in Tokyo", artist: "Sato", streams: "8.5K", status: "Active", cover: "https://images.unsplash.com/photo-1518770660439-4636190af475?auto=format&fit=crop&q=80&w=100" },
  { id: "tr-6", title: "Deep Calm", artist: "Lofi Beats", streams: "4.2K", status: "Active", cover: "https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?auto=format&fit=crop&q=80&w=100" },
]

const MOCK_TASKS = {
  todo: [
    { title: "Optimize DB Indexing", desc: "Index users table email field to speed queries", priority: "High", due: "Jun 30", user: "R" },
    { title: "Review reported playlist", desc: "Check reported links inside Broken Mix playlist", priority: "Medium", due: "Jul 02", user: "A" },
    { title: "Update CDN caching", desc: "Flush edge storage for web client assets", priority: "Low", due: "Jul 05", user: "B" },
  ],
  progress: [
    { title: "Spotify Ingest Worker", desc: "Implement recursive worker queue retry logic", priority: "High", due: "Jun 29", user: "R" },
    { title: "Artist Dashboard UI", desc: "Rebuild dashboard graphs using ChartJS components", priority: "Medium", due: "Jul 01", user: "A" },
    { title: "WebSocket Sync Dev", desc: "Implement socket playback state handoff handler", priority: "High", due: "Jul 03", user: "B" },
  ],
  done: [
    { title: "Setup Vite build step", desc: "Set configuration for postcss modules inclusion", priority: "High", due: "Jun 28", user: "R" },
    { title: "Tailwind Integration", desc: "Install Tailwind directives and content scanners", priority: "High", due: "Jun 28", user: "A" },
    { title: "User approval endpoint", desc: "Add admin approve API controller in backend routes", priority: "Medium", due: "Jun 27", user: "B" },
  ]
}

export default function AdminDashboard() {
  const location = useLocation()
  const navigate = useNavigate()
  const { logout } = useAuthStore()
  const { showConfirm, showAlert } = useModalStore()

  const [activeTab, setActiveTab] = useState<'overview' | 'users' | 'content' | 'tasks'>('overview')
  const [contentSubTab, setContentSubTab] = useState<'Tracks' | 'Albums' | 'Artists'>('Tracks')
  
  const [userQuery, setUserQuery] = useState('')
  const [contentQuery, setContentQuery] = useState('')
  
  // Dynamic Tab Synced with Router Path
  useEffect(() => {
    const path = location.pathname
    if (path.includes('/users')) setActiveTab('users')
    else if (path.includes('/content')) setActiveTab('content')
    else if (path.includes('/tasks')) setActiveTab('tasks')
    else setActiveTab('overview')
  }, [location])

  const handleTabChange = (tab: 'overview' | 'users' | 'content' | 'tasks') => {
    setActiveTab(tab)
    if (tab === 'overview') navigate('/admin')
    else navigate(`/admin/${tab}`)
  }

  // Current formatted Date
  const dateString = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric'
  })

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.05 }
    }
  }

  const cardVariants = {
    hidden: { opacity: 0, y: 15 },
    show: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' as const } }
  }

  return (
    <div className="fixed inset-0 z-50 bg-[#0D0D0D] text-white flex select-none overflow-hidden font-sans">
      
      {/* ADMIN SIDEBAR */}
      <aside className="w-60 bg-[#0A0A0A] border-r border-white/5 flex flex-col justify-between h-full px-4 py-6 flex-shrink-0">
        <div>
          {/* Logo Brand */}
          <div className="flex items-center gap-2.5 px-3">
            <Circle className="w-6 h-6 fill-purple-500 text-purple-500" />
            <div>
              <span className="text-sm font-semibold tracking-tight text-white/90 block">Admin Panel</span>
              <span className="text-[10px] text-white/30 font-medium">Local Music Client</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="mt-8 space-y-1">
            {[
              { key: 'overview', label: 'Overview', icon: LayoutDashboard },
              { key: 'users', label: 'Users', icon: Users },
              { key: 'content', label: 'Content', icon: Music },
              { key: 'tasks', label: 'Tasks', icon: CheckSquare },
            ].map((nav) => {
              const Icon = nav.icon
              const isActive = activeTab === nav.key
              return (
                <button
                  key={nav.key}
                  onClick={() => handleTabChange(nav.key as any)}
                  className={`w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all ${
                    isActive 
                      ? 'bg-white/10 text-white font-semibold'
                      : 'text-white/40 hover:text-white/70 hover:bg-white/5'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{nav.label}</span>
                </button>
              )
            })}
            
            {/* Disabled Links Mock */}
            {[
              { label: 'Analytics', icon: BarChart2 },
              { label: 'Reports', icon: FileText },
              { label: 'Settings', icon: Settings },
            ].map((nav, idx) => {
              const Icon = nav.icon
              return (
                <button
                  key={idx}
                  onClick={() => showAlert('Alpha Version', 'This admin page module is currently locked in Alpha.')}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-white/20 hover:text-white/40 transition-all cursor-pointer"
                >
                  <Icon className="w-4 h-4" />
                  <span>{nav.label}</span>
                </button>
              )
            })}
          </nav>
        </div>

        {/* Bottom Panel */}
        <div className="space-y-4">
          <div className="px-3 flex items-center justify-between">
            <span className="text-[10px] font-semibold text-white/20 uppercase tracking-wider">v1.0.0 Alpha</span>
          </div>
          <button
            onClick={() => showConfirm('Sign Out', 'Are you sure you want to sign out from Admin Control?', logout)}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-semibold text-white/40 hover:text-red-400 hover:bg-red-500/5 border border-transparent hover:border-red-500/10 transition-all"
          >
            <LogOut className="w-4 h-4" />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* VIEWPORT CONTROLLER */}
      <div className="flex-1 flex flex-col h-full relative overflow-hidden">
        
        {/* TOP HEADER */}
        <header className="absolute top-0 left-0 right-0 h-16 bg-[#0A0A0A] border-b border-white/5 flex items-center justify-between px-8 z-40">
          <div>
            <h2 className="text-sm font-semibold text-white/90">Good morning, Admin 👋</h2>
          </div>

          <div className="flex items-center gap-6">
            <span className="text-xs text-white/40 font-medium hidden sm:inline">{dateString}</span>
            
            {/* Search Input */}
            <div className="relative">
              <Search className="w-4 h-4 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search resources..."
                className="bg-[#1A1A1A] rounded-xl pl-9 pr-4 py-1.5 text-xs w-64 placeholder:text-white/30 border-none text-white focus:ring-1 focus:ring-purple-500/30 focus:outline-none"
              />
            </div>

            {/* Notification Bell */}
            <button className="text-white/40 hover:text-white transition relative">
              <Bell className="w-4 h-4" />
              <span className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 rounded-full text-[9px] font-extrabold text-white flex items-center justify-center">
                3
              </span>
            </button>

            {/* Admin Avatar */}
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-indigo-600 border border-white/10 flex items-center justify-center font-bold text-xs">
              A
            </div>
          </div>
        </header>

        {/* MAIN CONTENT AREA */}
        <main className="flex-1 mt-16 overflow-y-auto pb-8 scrollbar-thin scroll-smooth px-8 py-8 bg-[#0D0D0D]">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Title Header */}
              <div>
                <h1 className="text-2xl font-semibold text-white">Dashboard Overview</h1>
                <p className="text-white/40 text-sm mt-0.5">Control and statistics dashboard indicators.</p>
              </div>

              {/* Stats Grid */}
              <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="show"
                className="grid grid-cols-2 lg:grid-cols-4 gap-4"
              >
                {[
                  { title: "Total Users", val: "8,241", change: "+12.4%", icon: Users },
                  { title: "Monthly Active", val: "3,102", change: "+8.1%", icon: Activity },
                  { title: "Tracks Streamed", val: "142K", change: "+23.7%", icon: Music },
                  { title: "Avg Session", val: "34 min", change: "+5.2%", icon: Clock },
                ].map((stat, idx) => {
                  const StatIcon = stat.icon
                  return (
                    <motion.div
                      key={idx}
                      variants={cardVariants}
                      className="bg-[#1A1A1A] rounded-2xl p-5 border border-white/5 relative overflow-hidden group hover:border-white/10 transition"
                    >
                      {/* Icon Top Right */}
                      <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center absolute top-5 right-5 text-white/50 group-hover:text-purple-400 group-hover:bg-purple-500/10 transition duration-300">
                        <StatIcon className="w-4 h-4" />
                      </div>
                      <span className="text-[10px] text-white/40 font-semibold uppercase tracking-wider block">{stat.title}</span>
                      <div className="text-2xl font-bold text-white mt-1.5 leading-none">{stat.val}</div>
                      <div className="flex items-center gap-1 mt-3">
                        <TrendingUp className="w-3.5 h-3.5 text-green-400" />
                        <span className="text-xs text-green-400 font-semibold">{stat.change}</span>
                        <span className="text-[10px] text-white/30 font-medium">vs last month</span>
                      </div>
                    </motion.div>
                  )
                })}
              </motion.div>

              {/* Two-Column Activity & Genres */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                
                {/* Recent Activities */}
                <div className="lg:col-span-2 bg-[#1A1A1A] rounded-2xl p-5 border border-white/5">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-white">Recent Activity</h3>
                    <button className="text-xs text-purple-400 hover:text-purple-300 hover:underline font-semibold flex items-center gap-0.5">
                      <span>View all</span>
                      <ArrowUpRight className="w-3 h-3" />
                    </button>
                  </div>
                  <div className="space-y-3">
                    {MOCK_RECENT_ACTIVITIES.map((act, idx) => {
                      let ActivityIcon = MessageSquare
                      if (act.type === 'user') ActivityIcon = User
                      else if (act.type === 'music') ActivityIcon = Music
                      else if (act.type === 'playlist') ActivityIcon = FileText
                      else if (act.type === 'artist') ActivityIcon = CheckCircle2
                      else if (act.type === 'system') ActivityIcon = Database
                      
                      return (
                        <div key={idx} className="flex items-center justify-between py-1 border-b border-white/5 last:border-0">
                          <div className="flex items-center gap-3 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-white/40 flex-shrink-0">
                              <ActivityIcon className="w-4 h-4" />
                            </div>
                            <span className="text-xs text-white/70 truncate">{act.action}</span>
                          </div>
                          <span className="text-[10px] text-white/30 font-medium flex-shrink-0">{act.time}</span>
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Top Genres */}
                <div className="bg-[#1A1A1A] rounded-2xl p-5 border border-white/5">
                  <h3 className="text-sm font-semibold text-white mb-4">Top Genres</h3>
                  <div className="space-y-4">
                    {MOCK_GENRES.map((genre, idx) => (
                      <div key={idx} className="space-y-1">
                        <div className="flex items-center justify-between text-xs font-semibold">
                          <span className="text-white/80">{genre.name}</span>
                          <span className="text-white/40">{genre.val}%</span>
                        </div>
                        {/* Progress bar background */}
                        <div className="bg-white/5 rounded-full h-1.5 w-full">
                          <div
                            style={{ width: `${genre.val}%` }}
                            className="bg-purple-500 rounded-full h-full"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: USERS */}
          {activeTab === 'users' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="space-y-4"
            >
              {/* Header Actions row */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Search className="w-4 h-4 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Search users..."
                      value={userQuery}
                      onChange={(e) => setUserQuery(e.target.value)}
                      className="bg-[#1A1A1A] rounded-xl pl-9 pr-4 py-2 text-xs w-64 placeholder:text-white/30 border-none text-white focus:ring-1 focus:ring-purple-500/30 focus:outline-none"
                    />
                  </div>
                  <button className="flex items-center gap-1.5 text-xs border border-white/10 hover:border-white/20 text-white/60 hover:text-white px-4 py-2.5 rounded-xl transition bg-white/5">
                    <Filter className="w-3.5 h-3.5" />
                    <span>Filter</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-1 text-xs border border-white/10 hover:border-white/20 text-white/60 hover:text-white px-4 py-2.5 rounded-xl transition bg-white/5">
                    <Download className="w-3.5 h-3.5" />
                    <span>Export</span>
                  </button>
                  <button
                    onClick={() => showAlert('Create User', 'Add user interface coming soon')}
                    className="flex items-center gap-1 text-xs bg-white text-black font-semibold px-4 py-2.5 rounded-xl hover:scale-105 active:scale-95 transition-all"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add User</span>
                  </button>
                </div>
              </div>

              {/* Users Table */}
              <div className="bg-[#1A1A1A] rounded-2xl overflow-hidden border border-white/5 shadow-xl">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="text-left text-[10px] text-white/40 uppercase tracking-widest border-b border-white/5">
                        <th className="py-4 px-6 w-12"><input type="checkbox" className="rounded bg-black border-white/10 text-purple-600 focus:ring-0" /></th>
                        <th className="py-4 px-4 font-semibold">User</th>
                        <th className="py-4 px-4 font-semibold">Email</th>
                        <th className="py-4 px-4 font-semibold">Status</th>
                        <th className="py-4 px-4 font-semibold">Joined</th>
                        <th className="py-4 px-6 text-right font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/5">
                      {MOCK_USERS_TAB.filter(u => u.name.toLowerCase().includes(userQuery.toLowerCase()) || u.email.toLowerCase().includes(userQuery.toLowerCase())).map((row) => (
                        <tr key={row.id} className="hover:bg-white/5 transition duration-150">
                          <td className="py-3 px-6"><input type="checkbox" className="rounded bg-black border-white/10 text-purple-600 focus:ring-0" /></td>
                          <td className="py-3 px-4 flex items-center gap-3">
                            <img src={row.avatar} alt={row.name} className="w-8 h-8 rounded-full object-cover bg-white/10 border border-white/10" />
                            <span className="text-sm font-medium text-white/90">{row.name}</span>
                          </td>
                          <td className="py-3 px-4 text-xs text-white/40">{row.email}</td>
                          <td className="py-3 px-4">
                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                              row.status === 'Active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                            }`}>
                              {row.status}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs text-white/40">{row.joined}</td>
                          <td className="py-3 px-6 text-right">
                            <div className="flex justify-end gap-3 text-white/30">
                              <button className="hover:text-white transition"><Edit className="w-4 h-4" /></button>
                              <button className="hover:text-red-400 transition" onClick={() => showConfirm('Delete User', `Permanently delete ${row.name}?`, () => {})}>
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </motion.div>
          )}

          {/* TAB 3: CONTENT */}
          {activeTab === 'content' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Header Filters row */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="flex gap-2">
                  {["Tracks", "Albums", "Artists"].map((ct) => {
                    const isActive = contentSubTab === ct
                    return (
                      <button
                        key={ct}
                        onClick={() => setContentSubTab(ct as any)}
                        className={`text-xs font-semibold px-4 py-1.5 rounded-full border transition-all ${
                          isActive 
                            ? "bg-white text-black border-transparent"
                            : "bg-white/5 border-white/10 text-white/60 hover:bg-white/10"
                        }`}
                      >
                        {ct}
                      </button>
                    )
                  })}
                </div>

                <div className="relative">
                  <Search className="w-4 h-4 text-white/30 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder={`Search ${contentSubTab.toLowerCase()}...`}
                    value={contentQuery}
                    onChange={(e) => setContentQuery(e.target.value)}
                    className="bg-[#1A1A1A] rounded-xl pl-9 pr-4 py-2 text-xs w-64 placeholder:text-white/30 border-none text-white focus:ring-1 focus:ring-purple-500/30 focus:outline-none"
                  />
                </div>
              </div>

              {/* Grid of Content cards */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {MOCK_TRACKS.filter(t => t.title.toLowerCase().includes(contentQuery.toLowerCase()) || t.artist.toLowerCase().includes(contentQuery.toLowerCase())).map((item) => (
                  <div
                    key={item.id}
                    className="bg-[#1A1A1A] rounded-2xl p-4 border border-white/5 flex items-start gap-4 hover:border-white/10 transition"
                  >
                    {/* Art placeholder */}
                    <img src={item.cover} alt={item.title} className="w-16 h-16 rounded-xl object-cover bg-white/10 flex-shrink-0" />
                    
                    <div className="min-w-0 flex-1 flex flex-col justify-between h-full">
                      <div className="min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className="text-sm font-semibold text-white truncate">{item.title}</h4>
                          <span className={`text-[9px] font-extrabold px-1.5 py-0.5 rounded uppercase ${
                            item.status === 'Active' ? 'bg-green-500/10 text-green-400' : item.status === 'Flagged' ? 'bg-red-500/10 text-red-400' : 'bg-yellow-500/10 text-yellow-400'
                          }`}>
                            {item.status}
                          </span>
                        </div>
                        <p className="text-xs text-white/40 mt-0.5 truncate">{item.artist}</p>
                      </div>

                      <div className="flex items-center justify-between mt-3">
                        <span className="text-[10px] text-white/30 font-semibold">{item.streams} streams</span>
                        <div className="flex gap-2 text-white/40">
                          <button className="p-1 hover:text-white transition" title="Edit"><Edit className="w-3.5 h-3.5" /></button>
                          <button className="p-1 hover:text-yellow-400 transition" title="Flag"><AlertTriangle className="w-3.5 h-3.5" /></button>
                          <button className="p-1 hover:text-red-400 transition" title="Trash"><Trash2 className="w-3.5 h-3.5" /></button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {/* TAB 4: TASKS */}
          {activeTab === 'tasks' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="space-y-6"
            >
              {/* Kanban Columns */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                
                {/* Column TODO */}
                <div className="bg-[#1A1A1A] rounded-2xl p-4 border border-white/5 flex flex-col min-h-[400px]">
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                    <span className="text-xs font-bold text-white/70 uppercase tracking-widest">To Do</span>
                    <span className="text-[10px] bg-white/10 text-white/60 px-2 py-0.5 rounded-full font-bold">
                      {MOCK_TASKS.todo.length}
                    </span>
                  </div>
                  <div className="flex-1 space-y-2.5">
                    {MOCK_TASKS.todo.map((task, idx) => (
                      <div key={idx} className="bg-[#111111] rounded-xl p-3 border border-white/5 hover:border-white/10 transition cursor-pointer">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-semibold text-white/95 leading-tight">{task.title}</h4>
                          <span className={`text-[8px] font-extrabold px-1 rounded uppercase flex-shrink-0 ${
                            task.priority === 'High' ? 'text-red-400 bg-red-400/5' : task.priority === 'Medium' ? 'text-yellow-400 bg-yellow-400/5' : 'text-green-400 bg-green-400/5'
                          }`}>{task.priority}</span>
                        </div>
                        <p className="text-[10px] text-white/40 mt-1 truncate">{task.desc}</p>
                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5">
                          <div className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-[8px] font-bold flex items-center justify-center">
                            {task.user}
                          </div>
                          <span className="text-[9px] text-white/30 font-semibold">Due {task.due}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Column IN PROGRESS */}
                <div className="bg-[#1A1A1A] rounded-2xl p-4 border border-white/5 flex flex-col min-h-[400px]">
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                    <span className="text-xs font-bold text-white/70 uppercase tracking-widest">In Progress</span>
                    <span className="text-[10px] bg-purple-500/20 text-purple-400 px-2 py-0.5 rounded-full font-bold">
                      {MOCK_TASKS.progress.length}
                    </span>
                  </div>
                  <div className="flex-1 space-y-2.5">
                    {MOCK_TASKS.progress.map((task, idx) => (
                      <div key={idx} className="bg-[#111111] rounded-xl p-3 border border-white/5 hover:border-white/10 transition cursor-pointer">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-semibold text-white/95 leading-tight">{task.title}</h4>
                          <span className={`text-[8px] font-extrabold px-1 rounded uppercase flex-shrink-0 ${
                            task.priority === 'High' ? 'text-red-400 bg-red-400/5' : task.priority === 'Medium' ? 'text-yellow-400 bg-yellow-400/5' : 'text-green-400 bg-green-400/5'
                          }`}>{task.priority}</span>
                        </div>
                        <p className="text-[10px] text-white/40 mt-1 truncate">{task.desc}</p>
                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5">
                          <div className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-[8px] font-bold flex items-center justify-center">
                            {task.user}
                          </div>
                          <span className="text-[9px] text-white/30 font-semibold">Due {task.due}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Column DONE */}
                <div className="bg-[#1A1A1A] rounded-2xl p-4 border border-white/5 flex flex-col min-h-[400px]">
                  <div className="flex items-center justify-between mb-4 pb-2 border-b border-white/5">
                    <span className="text-xs font-bold text-white/70 uppercase tracking-widest">Done</span>
                    <span className="text-[10px] bg-green-500/10 text-green-400 px-2 py-0.5 rounded-full font-bold">
                      {MOCK_TASKS.done.length}
                    </span>
                  </div>
                  <div className="flex-1 space-y-2.5">
                    {MOCK_TASKS.done.map((task, idx) => (
                      <div key={idx} className="bg-[#111111] rounded-xl p-3 border border-white/5 hover:border-white/10 transition cursor-pointer">
                        <div className="flex items-start justify-between gap-2">
                          <h4 className="text-xs font-semibold text-white/95 leading-tight">{task.title}</h4>
                          <span className={`text-[8px] font-extrabold px-1 rounded uppercase flex-shrink-0 ${
                            task.priority === 'High' ? 'text-red-400 bg-red-400/5' : task.priority === 'Medium' ? 'text-yellow-400 bg-yellow-400/5' : 'text-green-400 bg-green-400/5'
                          }`}>{task.priority}</span>
                        </div>
                        <p className="text-[10px] text-white/40 mt-1 truncate">{task.desc}</p>
                        <div className="flex items-center justify-between mt-3 pt-2 border-t border-white/5">
                          <div className="w-5 h-5 rounded-full bg-purple-500/20 text-purple-300 text-[8px] font-bold flex items-center justify-center">
                            {task.user}
                          </div>
                          <span className="text-[9px] text-white/30 font-semibold">Due {task.due}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </motion.div>
          )}

        </main>

      </div>
    </div>
  )
}

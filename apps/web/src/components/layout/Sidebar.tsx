import { useEffect } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { House, Search, Library, LogOut, Shield, ChevronLeft, ChevronRight, Plus } from 'lucide-react'
import { useAuthStore } from '../../store/authStore'
import { useUIStore } from '../../store/uiStore'
import { useModalStore } from '../../store/modalStore'
import { useLibraryStore } from '../../store/libraryStore'
import './Sidebar.css'

const NAV_ITEMS = [
  { to: '/', icon: <House size={19} />, label: 'Home' },
  { to: '/search', icon: <Search size={19} />, label: 'Search' },
  { to: '/library', icon: <Library size={19} />, label: 'Library' },
]

const PLAYLIST_COLORS = ['#ffb347', '#54d6b6', '#7c9cff', '#f06f9d', '#9d7cff']

export default function Sidebar() {
  const { user, logout } = useAuthStore()
  const { sidebarCollapsed, toggleSidebar } = useUIStore()
  const { showPrompt, showAlert } = useModalStore()
  const navigate = useNavigate()
  const { playlists, load, createPlaylist } = useLibraryStore()

  useEffect(() => {
    void load().catch(console.error)
  }, [load])

  const handleCreatePlaylist = () => {
    showPrompt('New Playlist', 'Enter a name for your new playlist:', (name) => {
      if (!name) return

      createPlaylist(name)
        .catch(err => showAlert('Error', err.message))
    })
  }

  return (
    <aside className={`sidebar glass-heavy ${sidebarCollapsed ? 'collapsed' : ''}`}>
      <div className="sidebar-header">
        {!sidebarCollapsed && (
          <div className="sidebar-logo">
            <div className="sidebar-logo-icon">LM</div>
            <span className="sidebar-logo-text">Local Music</span>
          </div>
        )}
        <button className="btn-icon toggle-btn" onClick={toggleSidebar} title={sidebarCollapsed ? 'Expand' : 'Collapse'}>
          {sidebarCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) => `sidebar-link${isActive ? ' active' : ''}`}
            title={sidebarCollapsed ? item.label : ''}
          >
            <span className="sidebar-link-icon">{item.icon}</span>
            {!sidebarCollapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      <div className="sidebar-divider" />

      <div className="sidebar-section">
        <div className="sidebar-section-header">
          {!sidebarCollapsed && <span>Your Playlists</span>}
          <button className="btn btn-icon sidebar-add-btn" title="Create playlist" onClick={handleCreatePlaylist}><Plus size={18} /></button>
        </div>
        <NavLink to="/library?view=likes" className="sidebar-playlist-item" title="Liked Songs">{!sidebarCollapsed && 'Liked Songs'}</NavLink>
        <div className="sidebar-playlists">
          {playlists.map((pl, i) => (
            <NavLink
              key={pl.id}
              to={`/playlist/${pl.id}`}
              className="sidebar-playlist-item"
              title={sidebarCollapsed ? pl.name : ''}
            >
              <span
                className="sidebar-playlist-dot"
                style={{ background: PLAYLIST_COLORS[i % PLAYLIST_COLORS.length] }}
              />
              {!sidebarCollapsed && <span className="truncate">{pl.name}</span>}
            </NavLink>
          ))}
        </div>
      </div>

      <div className="sidebar-footer">
        {user?.role === 'ADMIN' && (
          <button className="btn-glass sidebar-admin-btn" onClick={() => navigate('/admin')} title={sidebarCollapsed ? 'Admin' : ''}>
            <Shield size={18} /> {!sidebarCollapsed && 'Admin Panel'}
          </button>
        )}
        <div className="sidebar-user">
          <img
            src={user?.avatar ?? 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}
            alt={user?.name}
            className="sidebar-user-avatar"
          />
          {!sidebarCollapsed && (
            <div className="sidebar-user-info">
              <span className="sidebar-user-name truncate">{user?.name || 'User'}</span>
              {user?.role === 'ADMIN' && <span className="badge badge-admin">Admin</span>}
            </div>
          )}
          {!sidebarCollapsed && <button className="btn btn-icon" onClick={logout} title="Log out"><LogOut size={18} /></button>}
        </div>
      </div>
    </aside>
  )
}

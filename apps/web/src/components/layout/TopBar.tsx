import { useNavigate, Link } from 'react-router-dom'
import { useAuthStore } from '../../store/authStore'
import ApiStatus from '../ui/ApiStatus'
import './TopBar.css'

export default function TopBar() {
  const { user } = useAuthStore()
  const navigate = useNavigate()

  return (
    <header className="topbar glass-heavy">
      <div className="topbar-nav">
        <button className="btn-icon" onClick={() => navigate(-1)} title="Back">&lt;</button>
        <button className="btn-icon" onClick={() => navigate(1)} title="Forward">&gt;</button>
      </div>

      <button className="topbar-search" onClick={() => navigate('/search')}>
        <span className="topbar-search-icon">/</span>
        <span className="topbar-search-input">Search songs, artists, albums</span>
      </button>

      <div className="topbar-right">
        <ApiStatus />
        {user?.plan === 'FREE' && (
          <Link to="/settings" className="topbar-plan">
            Free
          </Link>
        )}
        <Link to="/settings" className="topbar-profile">
          <img
            src={user?.avatar ?? 'https://api.dicebear.com/7.x/avataaars/svg?seed=default'}
            alt={user?.name}
            className="topbar-avatar"
            title={user?.name}
          />
        </Link>
      </div>
    </header>
  )
}

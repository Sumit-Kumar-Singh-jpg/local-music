import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import './LandingPage.css'

export default function LandingPage() {
  const navigate = useNavigate()
  const { user } = useAuthStore()

  if (user) {
    // If logged in, redirect to dashboard handled in router, 
    // but we can also just show a "Go to App" button here.
  }

  return (
    <div className="landing-container">
      {/* Navbar */}
      <nav className="landing-nav">
        <div className="landing-logo">
          <span className="logo-icon">☀️</span>
          <span className="logo-text">SOLARIS</span>
        </div>
        <div className="nav-links">
          <a href="#features">Features</a>
          <a href="#mission">Mission</a>
          <button className="btn-glass" onClick={() => navigate('/login')}>Sign In</button>
          <button className="btn-primary" onClick={() => navigate('/login')}>Start Listening</button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="landing-hero">
        <div className="hero-glow"></div>
        <div className="hero-content">
          <div className="badge-premium">v1.0 Alpha</div>
          <h1 className="hero-title">
            Music is a <span className="gradient-text">Universal Right.</span><br />
            Not a Luxury.
          </h1>
          <p className="hero-subtitle">
            Experience Spotify-class high-fidelity streaming without the paywalls. 
            No ads, no subscriptions, no limits. Just pure, unfiltered sound.
          </p>
          <div className="hero-actions">
            <button className="btn-primary btn-xl" onClick={() => navigate('/login')}>
              Join the Revolution
            </button>
            <button className="btn-glass btn-xl" onClick={() => {
              const el = document.getElementById('features');
              el?.scrollIntoView({ behavior: 'smooth' });
            }}>
              See Features
            </button>
          </div>
        </div>
        
        <div className="hero-visual">
          <div className="visual-card glass-heavy">
            <div className="visual-bars">
              <span></span><span></span><span></span><span></span><span></span>
            </div>
            <div className="visual-info">
              <div className="visual-track">Solaris Mixtape</div>
              <div className="visual-artist">Radiant Void Aesthetic</div>
            </div>
          </div>
        </div>
      </section>

      {/* Stats / Features Row */}
      <section id="features" className="landing-features">
        <div className="section-intro">
          <span className="text-accent">WHY SOLARIS?</span>
          <h2>The Gold Standard of Free.</h2>
        </div>
        
        <div className="features-grid">
          <div className="feature-card glass">
            <div className="feature-icon-wrap">🛡️</div>
            <h3>Zero Interruptions</h3>
            <p>No audio ads. No banners. No upsells. Your listening flow is sacred.</p>
          </div>
          
          <div className="feature-card glass">
            <div className="feature-icon-wrap">⏩</div>
            <h3>Unlimited Skips</h3>
            <p>Take full control. Skip any track, anytime, on any device. No throttles.</p>
          </div>
          
          <div className="feature-card glass">
            <div className="feature-icon-wrap">🎧</div>
            <h3>Lossless Audio</h3>
            <p>Native FLAC support up to 1411kbps. Hear every detail as the artist intended.</p>
          </div>
          
          <div className="feature-card glass">
            <div className="feature-icon-wrap">💾</div>
            <h3>True Offline Mode</h3>
            <p>Download your entire library. Perfect for commutes and remote exploration.</p>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section id="mission" className="landing-mission">
        <div className="mission-content glass-heavy">
          <div className="mission-text">
            <span className="text-accent">OUR MISSION</span>
            <h2>Democratizing Sound.</h2>
            <p>
              We believe that access to the world's culture shouldn't depend on the size of your wallet. 
              Solaris is built by music lovers, for music lovers. We use decentralized tech and 
              ethical monetization to keep the music playing for everyone, everywhere.
            </p>
            <div className="mission-stats">
              <div className="stat-item">
                <span className="stat-value">100M+</span>
                <span className="stat-label">Tracks</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">Hi-Fi</span>
                <span className="stat-label">Standard</span>
              </div>
              <div className="stat-item">
                <span className="stat-value">$0.00</span>
                <span className="stat-label">Forever</span>
              </div>
            </div>
          </div>
          <div className="mission-visual">
            <div className="orb-container">
              <div className="orb orange"></div>
              <div className="orb purple"></div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="landing-cta">
        <div className="cta-box glass-heavy">
          <h2>Ready to switch?</h2>
          <p>Join millions of listeners who have reclaimed their musical freedom.</p>
          <button className="btn-primary btn-xl" onClick={() => navigate('/login')}>
            Start Listening Now
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-brand">
            <div className="landing-logo">
              <span className="logo-icon">☀️</span>
              <span className="logo-text">SOLARIS</span>
            </div>
            <p>The Solaris Mission — Free Music for Everyone.</p>
          </div>
          <div className="footer-links">
            <div className="link-group">
              <h4>Platform</h4>
              <a href="#">Web Player</a>
              <a href="#">Desktop App</a>
              <a href="#">Mobile App</a>
            </div>
            <div className="link-group">
              <h4>Community</h4>
              <a href="#">Artists</a>
              <a href="#">Developers</a>
              <a href="#">Open Source</a>
            </div>
            <div className="link-group">
              <h4>Legal</h4>
              <a href="#">Privacy</a>
              <a href="#">Terms</a>
              <a href="#">Licensing</a>
            </div>
          </div>
        </div>
        <div className="footer-bottom">
          <p>&copy; 2026 Solaris. Built with ❤️ for the world.</p>
        </div>
      </footer>
    </div>
  )
}

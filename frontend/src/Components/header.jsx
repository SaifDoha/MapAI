import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { Search, Compass, LogOut, User, Menu, X } from 'lucide-react'
import logo from '../assets/logo.jpeg'
import { useAuth } from '../context/AuthContext'
import AccompagnementPopup from './Acceuil/AccompagnementPopup'
import UserNotificationBell from './UserNotificationBell'
import API_BASE from '../config'

export default function Header() {
  const { user, logout }    = useAuth()
  const location            = useLocation()
  const navigate            = useNavigate()
  const [mobileOpen, setMobileOpen]   = useState(false)
  const [userMenu, setUserMenu]       = useState(false)
  const [accompOpen, setAccompOpen]   = useState(false)
  const [selectedCat, setSelectedCat] = useState(null)

  const navLinks = [
    { to: '/',          label: 'Accueil'    },
    { to: '/explorer',  label: 'Explorer'   },
    { to: '/favorites', label: 'Favoris'    },
    { to: '/submit',    label: 'Soumettre'  },
    { to: '/Aide',      label: 'Aide'       },
  ]

  const handleLogout = async () => {
    await logout()
    setUserMenu(false)
    navigate('/')
  }

  // Ouvre la popup d'accompagnement en mode "choisir catégorie"
  const handleAccomp = () => {
    setAccompOpen(true)
    setMobileOpen(false)
  }

  return (
    <>
      <header className="header">
        <nav className="header-nav">

          {/* Logo */}
          <Link to="/" className="header-logo" aria-label="Accueil MapAI">
            <img src={logo} alt="MapAI" className="header-logo-img" />
            <span className="header-logo-text">
              Map<span className="header-logo-accent">AI</span>
            </span>
          </Link>

          {/* Liens desktop */}
          <ul className="header-links">
            {navLinks.map((link) => (
              <li key={link.to}>
                <Link
                  to={link.to}
                  className={location.pathname === link.to ? 'header-link header-link--active' : 'header-link'}
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>

          {/* Actions droite */}
          <div className="header-actions">

            {/* ── Bouton "Trouver mon outil" ── */}
            <button
              onClick={handleAccomp}
              style={{
                display: 'flex', alignItems: 'center', gap: '7px',
                padding: '8px 16px',
                background: 'linear-gradient(135deg, #A32D2D, #C00000)',
                color: '#fff', border: 'none', borderRadius: '99px',
                fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                boxShadow: '0 2px 12px rgba(192,0,0,0.25)',
                transition: 'opacity 0.2s, transform 0.2s',
                whiteSpace: 'nowrap',
              }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              <Compass size={15} />
              Trouver mon outil
            </button>

            {/* ── Auth : connecté ou non ── */}
            {user ? (
              // Utilisateur connecté → cloche + menu déroulant
              <>
              <UserNotificationBell />
              <div style={{ position: 'relative' }}>
                <button
                  onClick={() => setUserMenu(v => !v)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '7px',
                    padding: '7px 14px',
                    background: 'rgba(192,0,0,0.08)',
                    border: '1px solid rgba(192,0,0,0.2)',
                    borderRadius: '99px', cursor: 'pointer',
                    fontSize: '0.85rem', fontWeight: 600, color: '#C00000',
                    transition: 'background 0.2s',
                  }}
                >
                  <User size={15} />
                  {user.username}
                </button>

                {/* Dropdown menu */}
                {userMenu && (
                  <div style={{
                    position: 'absolute', top: 'calc(100% + 8px)', right: 0,
                    background: '#fff', borderRadius: '12px',
                    border: '1px solid #e5e5e5',
                    boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
                    minWidth: '180px', zIndex: 100, overflow: 'hidden',
                  }}>
                    <div style={{ padding: '12px 16px', borderBottom: '1px solid #f0f0f0' }}>
                      <div style={{ fontSize: '0.85rem', fontWeight: 700, color: '#111' }}>
                        {user.username}
                      </div>
                      <div style={{ fontSize: '0.75rem', color: '#999', marginTop: 2 }}>
                        {user.email}
                      </div>
                    </div>
                    <button
                      onClick={handleLogout}
                      style={{
                        width: '100%', padding: '12px 16px', background: 'none',
                        border: 'none', textAlign: 'left', cursor: 'pointer',
                        fontSize: '0.85rem', color: '#C00000', fontWeight: 600,
                        display: 'flex', alignItems: 'center', gap: '8px',
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => e.currentTarget.style.background = '#fff5f5'}
                      onMouseLeave={e => e.currentTarget.style.background = 'none'}
                    >
                      <LogOut size={14} />
                      Se déconnecter
                    </button>
                  </div>
                )}
              </div>
              </>
            ) : (
              // Non connecté → Connexion / S'inscrire
              <>
                <Link to="/login"    className="header-btn-ghost">Connexion</Link>
                <Link to="/register" className="header-btn-primary">S'inscrire →</Link>
              </>
            )}

            {/* Burger mobile */}
            <button
              onClick={() => setMobileOpen(!mobileOpen)}
              className="header-burger"
              aria-label="Menu"
            >
              {mobileOpen ? <X size={16} /> : <Menu size={16} />}
            </button>
          </div>
        </nav>

        {/* Menu mobile */}
        {mobileOpen && (
          <div className="header-mobile">
            <ul className="header-mobile-links">
              {navLinks.map((link) => (
                <li key={link.to}>
                  <Link
                    to={link.to}
                    className={location.pathname === link.to ? 'header-mobile-link header-mobile-link--active' : 'header-mobile-link'}
                    onClick={() => setMobileOpen(false)}
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              <li>
                <button
                  onClick={handleAccomp}
                  style={{
                    width: '100%', padding: '10px 16px', margin: '4px 0',
                    background: '#C00000', color: '#fff', border: 'none',
                    borderRadius: '10px', fontWeight: 700, fontSize: '0.9rem',
                    cursor: 'pointer', display: 'flex', alignItems: 'center',
                    gap: '8px', justifyContent: 'center',
                  }}
                >
                  <Compass size={16} />
                  Trouver mon outil
                </button>
              </li>
              <li className="header-mobile-btns">
                {user ? (
                  <button
                    onClick={handleLogout}
                    style={{
                      padding: '9px 20px', borderRadius: '10px', border: 'none',
                      background: '#fff5f5', color: '#C00000', fontWeight: 700,
                      cursor: 'pointer', fontSize: '0.9rem',
                      display: 'flex', alignItems: 'center', gap: '6px',
                    }}
                  >
                    <LogOut size={14} />
                    Déconnexion
                  </button>
                ) : (
                  <>
                    <Link to="/login"    className="header-btn-ghost"   onClick={() => setMobileOpen(false)}>Connexion</Link>
                    <Link to="/register" className="header-btn-primary"  onClick={() => setMobileOpen(false)}>S'inscrire</Link>
                  </>
                )}
              </li>
            </ul>
          </div>
        )}
      </header>

      {/* Popup "Trouver mon outil" — choisir catégorie d'abord */}
      {accompOpen && !selectedCat && (
        <CategoryChooser
          onSelect={cat => setSelectedCat(cat)}
          onClose={() => setAccompOpen(false)}
        />
      )}

      {selectedCat && (
        <AccompagnementPopup
          cat={selectedCat}
          onClose={() => { setSelectedCat(null); setAccompOpen(false) }}
        />
      )}
    </>
  )
}

// Selecteur de categorie pour "Trouver mon outil"
const FALLBACK_CATS = [
  { id: 1, name: 'Chatbot', icon: '💬' },
  { id: 2, name: 'Image', icon: '🎨' },
  { id: 3, name: 'Video', icon: '🎬' },
  { id: 4, name: 'Code', icon: '⌨️' },
  { id: 5, name: 'Audio', icon: '🎙️' },
  { id: 6, name: 'Design', icon: '🎭' },
  { id: 7, name: 'Traduction', icon: '🌍' },
  { id: 8, name: 'Automatisation', icon: '⚙️' },
]

function CategoryChooser({ onSelect, onClose }) {
  const [cats, setCats] = useState(FALLBACK_CATS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let alive = true
    fetch(`${API_BASE}/tools/categories_count.php`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        if (!alive) return
        if (data.success && Array.isArray(data.data) && data.data.length) {
          setCats(data.data.map(cat => ({
            id: cat.id,
            name: cat.name,
            icon: cat.icon || '✨',
            tool_count: cat.tool_count || 0,
          })))
        }
      })
      .catch(() => {})
      .finally(() => alive && setLoading(false))
    return () => { alive = false }
  }, [])

  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '20px',
      }}
    >
      <div style={{
        background: '#fff', borderRadius: '20px',
        padding: '32px', maxWidth: '520px', width: '100%',
        boxShadow: '0 24px 80px rgba(0,0,0,0.2)',
        animation: 'fadeIn .2s ease',
      }}>
        <style>{`@keyframes fadeIn{from{opacity:0;transform:scale(.96)}to{opacity:1;transform:scale(1)}}`}</style>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '24px' }}>
          <div>
            <h2 style={{ fontSize: '1.3rem', fontWeight: 800, color: '#111', margin: 0 }}>
              Trouver mon outil IA
            </h2>
            <p style={{ color: '#888', fontSize: '0.875rem', margin: '6px 0 0' }}>
              Choisissez votre domaine pour démarrer le questionnaire
            </p>
          </div>
          <button onClick={onClose} style={{
            background: '#f5f5f5', border: 'none', borderRadius: '50%',
            width: '32px', height: '32px', cursor: 'pointer',
            fontSize: '1rem', display: 'flex', alignItems: 'center', justifyContent: 'center',
          }}>✕</button>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
          {loading && <div style={{ gridColumn: '1 / -1', textAlign: 'center', color: '#888', padding: '12px' }}>Chargement des categories...</div>}
          {!loading && cats.map(cat => (
            <button
              key={cat.id}
              onClick={() => onSelect(cat)}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                gap: '8px', padding: '16px 8px',
                background: '#fafafa', border: '1.5px solid #e5e5e5',
                borderRadius: '12px', cursor: 'pointer',
                transition: 'all 0.2s', fontSize: '0.8rem',
                fontWeight: 600, color: '#333',
              }}
              onMouseEnter={e => {
                e.currentTarget.style.background = '#fff5f5'
                e.currentTarget.style.borderColor = '#C00000'
                e.currentTarget.style.color = '#C00000'
              }}
              onMouseLeave={e => {
                e.currentTarget.style.background = '#fafafa'
                e.currentTarget.style.borderColor = '#e5e5e5'
                e.currentTarget.style.color = '#333'
              }}
            >
              <span style={{ fontSize: '1.8rem' }}>{cat.icon}</span>
              {cat.name}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart } from 'lucide-react'
import { useAuth } from '../../../context/AuthContext'
import API_BASE from '../../../config'

// Réutilise le même cache module-level que ToolCard
let favoritesCache = null
let cachePromise   = null
const listeners    = new Set()

async function loadFavoritesCache() {
  if (favoritesCache !== null) return favoritesCache
  if (cachePromise) return cachePromise
  cachePromise = fetch(`${API_BASE}/favorites/index.php`, { credentials: 'include' })
    .then(r => r.ok ? r.json() : { success: false })
    .then(data => {
      favoritesCache = new Set(data.success ? data.data.map(t => t.id) : [])
      cachePromise = null
      return favoritesCache
    })
    .catch(() => { favoritesCache = new Set(); cachePromise = null; return favoritesCache })
  return cachePromise
}
function notifyAll() { listeners.forEach(fn => fn()) }

const StarIcon = () => (
  <svg width="12" height="12" viewBox="0 0 24 24" fill="#f59e0b" stroke="none">
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
  </svg>
)

const pricingColors = {
  free:     { bg: '#d1fae5', color: '#065f46' },
  freemium: { bg: '#fef3c7', color: '#92400e' },
  paid:     { bg: '#fee2e2', color: '#991b1b' },
}

function ExplorerCard({ tool, index, modeAccom }) {
  const navigate        = useNavigate()
  const { user }        = useAuth()
  const [fav, setFav]   = useState(false)
  const [loading, setLoading] = useState(false)
  const pricing = pricingColors[tool.pricing_model] || pricingColors['freemium']
  const officialRating = tool.documentation_rating ?? tool.rating
  const userRating = tool.user_rating ?? tool.average_rating

  useEffect(() => {
    if (!user) return
    const sync = () => { if (favoritesCache) setFav(favoritesCache.has(tool.id)) }
    listeners.add(sync)
    loadFavoritesCache().then(sync)
    return () => listeners.delete(sync)
  }, [user, tool.id])

  useEffect(() => { if (!user) { favoritesCache = null; setFav(false) } }, [user])

  const handleFav = async (e) => {
    e.stopPropagation()
    if (!user) { navigate('/login'); return }
    setLoading(true)
    try {
      const r = await fetch(`${API_BASE}/favorites/index.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ tool_id: tool.id }),
      })
      const data = await r.json()
      if (data.success) {
        data.action === 'added' ? favoritesCache?.add(tool.id) : favoritesCache?.delete(tool.id)
        notifyAll()
      }
    } catch {}
    setLoading(false)
  }

  return (
    <div className="tool-card" style={{ animation: `slideIn 0.3s ease ${index * 0.04}s both`, position: 'relative', cursor: 'pointer' }}
      onClick={() => navigate(`/tool/${tool.id}`)}>

      {/* Bouton favori */}
      <button onClick={handleFav} disabled={loading} title={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'} style={{
        position: 'absolute', top: 10, right: 10,
        background: fav ? '#fff0f0' : '#fafafa',
        border: `1px solid ${fav ? '#fecaca' : '#e5e5e5'}`,
        borderRadius: '50%', width: 30, height: 30,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: loading ? 'wait' : 'pointer', transition: 'all 0.2s', zIndex: 2, opacity: loading ? 0.6 : 1,
      }}>
        <Heart size={13} fill={fav ? '#dc2626' : 'none'} color={fav ? '#dc2626' : '#bbb'} />
      </button>

      <div className="tool-card-header" style={{ paddingRight: 38 }}>
        <div className="tool-card-info">
          {tool.logo_url
            ? <img src={tool.logo_url} alt={tool.name} style={{ width: 36, height: 36, borderRadius: 8, objectFit: 'contain' }} />
            : <div className="tool-emoji">🤖</div>
          }
          <div>
            <div className="tool-name">{tool.name}</div>
            <div className="tool-category">{tool.categories}</div>
          </div>
        </div>
        <span style={{ background: pricing.bg, color: pricing.color, padding: '3px 9px', borderRadius: 99, fontSize: '0.72rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
          {tool.pricing_label || tool.pricing_model}
        </span>
      </div>

      <p style={{ fontSize: '0.85rem', color: '#666', lineHeight: 1.55, margin: '0 0 1rem' }}>{tool.description}</p>

      {modeAccom && tool.score !== undefined && (
        <div style={{ background: 'linear-gradient(135deg,rgba(99,102,241,0.1),rgba(139,92,246,0.1))', borderRadius: 8, padding: '6px 12px', marginBottom: '0.75rem', fontSize: '0.78rem', color: '#6366f1', fontWeight: 600 }}>
          🎯 Score de correspondance : {(tool.score * 10).toFixed(0)}%
        </div>
      )}
      {tool.agent_raison && (
        <div style={{ background: 'rgba(226,75,74,0.06)', borderRadius: 8, padding: '6px 12px', marginBottom: '0.75rem', fontSize: '0.78rem', color: '#e24b4a' }}>
          🤖 {tool.agent_raison}
        </div>
      )}

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 'auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/></svg>
            <span style={{ fontSize: '0.72rem', color: '#888' }}>NOTE :</span>
            <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#3b82f6' }}>{officialRating != null ? Number(officialRating).toFixed(1) : '—'}</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <StarIcon />
            <span style={{ fontSize: '0.72rem', color: '#888' }}>Utilisateurs :</span>
            <span style={{ fontSize: '0.72rem', fontWeight: 600, color: '#111' }}>{userRating != null ? Number(userRating).toFixed(1) : '—'}</span>
            {tool.review_count > 0 && <span style={{ fontSize: '0.72rem', color: '#aaa' }}>({tool.review_count})</span>}
          </div>
        </div>
        <button onClick={e => { e.stopPropagation(); navigate(`/tool/${tool.id}`) }}
          className="header-btn-primary" style={{ padding: '6px 16px', fontSize: '0.82rem', border: 'none', cursor: 'pointer' }}>
          Voir →
        </button>
      </div>
    </div>
  )
}

export default function ExplorerContent({ tools, activeCategory, loading, error, modeAccom }) {
  if (loading) return (
    <div className="explorer-content">
      <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#aaa' }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>⏳</div>Chargement des outils...
      </div>
    </div>
  )
  if (error) return (
    <div className="explorer-content">
      <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#e24b4a' }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}>⚠️</div>{error}
      </div>
    </div>
  )

  return (
    <div className="explorer-content">
      <div style={{ marginBottom: '1.75rem', paddingTop: '0.5rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#111', marginBottom: 4 }}>
          {modeAccom ? 'Outils recommandés pour votre profil' : activeCategory === 'Tous' ? 'Tous les outils' : activeCategory}
        </h2>
        <p style={{ fontSize: '0.875rem', color: '#888' }}>
          {tools.length} outil{tools.length > 1 ? 's' : ''} disponible{tools.length > 1 ? 's' : ''}
          {modeAccom && ' · Triés par score de correspondance'}
        </p>
      </div>

      {tools.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '4rem 2rem', color: '#aaa', fontSize: '0.95rem' }}>
          <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔍</div>Aucun outil trouvé.
        </div>
      ) : (
        <div className="tools-grid">
          {tools.map((tool, index) => <ExplorerCard key={tool.id} tool={tool} index={index} modeAccom={modeAccom} />)}
        </div>
      )}

      <style>{`@keyframes slideIn { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </div>
  )
}
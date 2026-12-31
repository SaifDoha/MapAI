import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Heart, ExternalLink, Star, FileText } from 'lucide-react'
import { useAuth } from '../../context/AuthContext'
import API_BASE from '../../config'

const PRICING_STYLES = {
  free:     { bg: 'rgba(34,197,94,0.1)',   color: '#16a34a', label: 'Gratuit'  },
  freemium: { bg: 'rgba(59,130,246,0.1)',  color: '#2563eb', label: 'Freemium' },
  paid:     { bg: 'rgba(245,158,11,0.1)',  color: '#d97706', label: 'Payant'   },
}

// Cache global partagé entre toutes les cartes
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

export default function ToolCard({ tool, showScore = false }) {
  const navigate        = useNavigate()
  const { user }        = useAuth()
  const [fav, setFav]   = useState(false)
  const [loading, setLoading] = useState(false)
  const pricing = PRICING_STYLES[tool.pricing_model] || PRICING_STYLES['freemium']

  useEffect(() => {
    if (!user) return
    const sync = () => { if (favoritesCache) setFav(favoritesCache.has(tool.id)) }
    listeners.add(sync)
    loadFavoritesCache().then(sync)
    return () => listeners.delete(sync)
  }, [user, tool.id])

  useEffect(() => {
    if (!user) { favoritesCache = null; setFav(false) }
  }, [user])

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
        const added = data.action === 'added'
        added ? favoritesCache?.add(tool.id) : favoritesCache?.delete(tool.id)
        notifyAll()
      }
    } catch {}
    setLoading(false)
  }

  const userRating = tool.average_rating ?? tool.rating
  const docRating  = tool.documentation_rating ?? null

  return (
    <div style={{
      background: 'white', border: '1px solid #e8e8e8', borderRadius: 16,
      padding: '1.1rem', display: 'flex', flexDirection: 'column', gap: 10,
      position: 'relative', transition: 'transform 0.22s, box-shadow 0.22s, border-color 0.22s',
      cursor: 'pointer',
    }}
      onMouseEnter={e => { e.currentTarget.style.transform='translateY(-3px)'; e.currentTarget.style.boxShadow='0 12px 40px rgba(192,0,0,0.10)'; e.currentTarget.style.borderColor='rgba(192,0,0,0.25)' }}
      onMouseLeave={e => { e.currentTarget.style.transform='none'; e.currentTarget.style.boxShadow='none'; e.currentTarget.style.borderColor='#e8e8e8' }}
      onClick={() => navigate(`/tool/${tool.id}`)}
    >
      {/* Bouton favori */}
      <button onClick={handleFav} disabled={loading} title={fav ? 'Retirer des favoris' : 'Ajouter aux favoris'} style={{
        position: 'absolute', top: 10, right: 10,
        background: fav ? '#fff0f0' : '#fafafa',
        border: `1px solid ${fav ? '#fecaca' : '#e5e5e5'}`,
        borderRadius: '50%', width: 32, height: 32,
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        cursor: loading ? 'wait' : 'pointer', transition: 'all 0.2s', zIndex: 2, opacity: loading ? 0.6 : 1,
      }}>
        <Heart size={15} fill={fav ? '#dc2626' : 'none'} color={fav ? '#dc2626' : '#bbb'} />
      </button>

      {/* Badge pricing */}
      <div style={{ position: 'absolute', top: 10, left: 10 }}>
        <span style={{ fontSize: '0.68rem', fontWeight: 700, padding: '3px 8px', borderRadius: 99, background: pricing.bg, color: pricing.color, border: `1px solid ${pricing.color}33` }}>
          {tool.pricing_label || pricing.label}
        </span>
      </div>

      {/* Logo + Nom */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 24 }}>
        {tool.logo_url
          ? <img src={tool.logo_url} alt={tool.name} style={{ width: 44, height: 44, borderRadius: 10, objectFit: 'contain', border: '1px solid #f0f0f0', flexShrink: 0 }} />
          : <div style={{ width: 44, height: 44, borderRadius: 10, flexShrink: 0, background: 'rgba(192,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>🤖</div>
        }
        <div style={{ minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '0.95rem', color: '#111', lineHeight: 1.2 }}>{tool.name}</div>
          <div style={{ fontSize: '0.73rem', color: '#999', marginTop: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{tool.categories || tool.category}</div>
        </div>
      </div>

      {/* Description */}
      <p style={{ fontSize: '0.82rem', color: '#666', lineHeight: 1.55, margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
        {tool.description}
      </p>

      {showScore && tool.score !== undefined && (
        <div style={{ background: 'linear-gradient(135deg,rgba(99,102,241,0.08),rgba(139,92,246,0.08))', borderRadius: 8, padding: '5px 10px', fontSize: '0.75rem', color: '#6366f1', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 5 }}>
          🎯 Correspondance : {Math.round(tool.score * 100 / 2)}%
        </div>
      )}
      {tool.agent_raison && (
        <div style={{ background: 'rgba(192,0,0,0.05)', borderRadius: 8, padding: '5px 10px', fontSize: '0.75rem', color: '#C00000' }}>
          🤖 {tool.agent_raison}
        </div>
      )}

      {/* Footer : deux notes séparées */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid #f0f0f0', marginTop: 'auto' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
          {/* Note utilisateurs */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <Star size={12} fill="#f59e0b" color="#f59e0b" />
            <span style={{ fontSize: '0.72rem', color: '#888' }}>Utilisateurs :</span>
            <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#111' }}>
              {userRating != null ? Number(userRating).toFixed(1) : '—'}
            </span>
            {tool.review_count > 0 && (
              <span style={{ fontSize: '0.7rem', color: '#bbb' }}>({tool.review_count})</span>
            )}
          </div>
          {/* Note officielle LLM */}
          {docRating != null && docRating > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <FileText size={11} color="#3b82f6" />
              <span style={{ fontSize: '0.72rem', color: '#888' }}>Officielle :</span>
              <span style={{ fontSize: '0.72rem', color: '#3b82f6', fontWeight: 700 }}>
                {Number(docRating).toFixed(1)}
              </span>
            </div>
          )}
        </div>
        <button onClick={e => { e.stopPropagation(); navigate(`/tool/${tool.id}`) }}
          style={{ display: 'flex', alignItems: 'center', gap: 5, padding: '6px 14px', borderRadius: 8, border: 'none', background: '#C00000', color: 'white', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'opacity 0.2s' }}
          onMouseEnter={e => e.currentTarget.style.opacity='0.85'} onMouseLeave={e => e.currentTarget.style.opacity='1'}>
          Voir <ExternalLink size={11} />
        </button>
      </div>
    </div>
  )
}
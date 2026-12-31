import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import Header from '../header'
import { useAuth } from '../../context/AuthContext'
import API_BASE from '../../config'

export default function FavoritesPage() {
  const navigate       = useNavigate()
  const { user }       = useAuth()
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading]     = useState(true)
  const [error, setError]         = useState(null)

  // ── Vérification directe : non connecté → redirect /login ──
  useEffect(() => {
    if (!user) { navigate('/login?redirect=/favorites'); return }

    fetch(`${API_BASE}/favorites/index.php`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        if (data.success) setFavorites(data.data)
        else setError(data.message)
      })
      .catch(() => setError('Erreur de connexion au serveur.'))
      .finally(() => setLoading(false))
  }, [user])

  // Retirer un favori
  const handleRemove = async (tool_id) => {
    await fetch(`${API_BASE}/favorites/index.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ tool_id }),
    })
    setFavorites(prev => prev.filter(t => t.id !== tool_id))
  }

  const pricingColor = { free: '#16a34a', freemium: '#2563eb', paid: '#d97706' }

  return (
    <>
      <Header />
      <div style={{ maxWidth: 900, margin: '0 auto', padding: '2.5rem 1.5rem', minHeight: '80vh' }}>

        <div style={{ marginBottom: '2rem' }}>
          <div className="section-pill">❤️ Mes favoris</div>
          <h1 className="section-title" style={{ marginTop: 8 }}>Mes outils favoris</h1>
          <p className="section-sub" style={{ margin: 0 }}>
            {loading ? '...' : `${favorites.length} outil${favorites.length > 1 ? 's' : ''} sauvegardé${favorites.length > 1 ? 's' : ''}`}
          </p>
        </div>

        {loading && <div style={{ textAlign: 'center', padding: '4rem', color: '#aaa' }}>Chargement...</div>}
        {error   && <div style={{ textAlign: 'center', padding: '2rem', color: '#dc2626' }}>{error}</div>}

        {!loading && !error && favorites.length === 0 && (
          <div style={{ textAlign: 'center', padding: '5rem 2rem', color: '#aaa' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: 16 }}>🤍</div>
            <h2 style={{ color: '#555', marginBottom: 8 }}>Aucun favori pour le moment</h2>
            <p style={{ marginBottom: 24 }}>Explorez les outils et cliquez sur ❤️ pour les sauvegarder ici.</p>
            <button onClick={() => navigate('/explorer')} style={{
              padding: '12px 24px', borderRadius: 10, border: 'none',
              background: '#C00000', color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: '0.95rem',
            }}>
              Explorer les outils →
            </button>
          </div>
        )}

        {!loading && favorites.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
            {favorites.map(tool => (
              <div key={tool.id} style={{
                background: 'white', border: '1px solid #e5e5e5', borderRadius: 16, padding: '1.25rem',
                display: 'flex', flexDirection: 'column', gap: 12,
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)',
                transition: 'box-shadow 0.2s, transform 0.2s',
              }}
                onMouseEnter={e => { e.currentTarget.style.boxShadow = '0 8px 24px rgba(192,0,0,0.1)'; e.currentTarget.style.transform = 'translateY(-2px)' }}
                onMouseLeave={e => { e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.04)'; e.currentTarget.style.transform = 'none' }}
              >
                {/* En-tête outil */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  {tool.logo_url
                    ? <img src={tool.logo_url} alt={tool.name} style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'contain', border: '1px solid #f0f0f0' }} />
                    : <div style={{ width: 42, height: 42, borderRadius: 10, background: 'rgba(192,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.4rem' }}>🤖</div>
                  }
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontWeight: 700, color: '#111', fontSize: '0.95rem' }}>{tool.name}</div>
                    <div style={{ fontSize: '0.75rem', color: '#999', marginTop: 2 }}>{tool.categories}</div>
                  </div>
                  {/* Badge pricing */}
                  <span style={{
                    fontSize: '0.7rem', fontWeight: 700, padding: '3px 9px', borderRadius: 99,
                    background: `rgba(${tool.pricing_model === 'free' ? '34,197,94' : tool.pricing_model === 'freemium' ? '59,130,246' : '245,158,11'},0.1)`,
                    color: pricingColor[tool.pricing_model] || '#888',
                    border: `1px solid currentColor`, whiteSpace: 'nowrap',
                  }}>
                    {tool.pricing_label || tool.pricing_model}
                  </span>
                </div>

                {/* Description */}
                <p style={{ fontSize: '0.83rem', color: '#666', lineHeight: 1.55, margin: 0,
                  display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
                  {tool.description}
                </p>

                {/* Footer */}
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', paddingTop: 10, borderTop: '1px solid #f0f0f0', marginTop: 'auto' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.85rem', fontWeight: 700, color: '#111' }}>
                      <span style={{ color: '#f59e0b' }}>★</span>
                      <span style={{ fontSize: '0.72rem', color: '#888', fontWeight: 400 }}>Utilisateurs :</span>
                      {tool.rating != null ? Number(tool.rating).toFixed(1) : '—'}
                      <span style={{ color: '#bbb', fontWeight: 400, fontSize: '0.75rem' }}>({tool.review_count})</span>
                    </div>
                    {tool.documentation_rating != null && tool.documentation_rating > 0 && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.78rem' }}>
                        <span style={{ color: '#3b82f6' }}>📄</span>
                        <span style={{ color: '#888' }}>Officielle :</span>
                        <span style={{ color: '#3b82f6', fontWeight: 700 }}>{Number(tool.documentation_rating).toFixed(1)}</span>
                      </div>
                    )}
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button onClick={() => handleRemove(tool.id)} style={{
                      padding: '6px 12px', borderRadius: 8, border: '1px solid #fecaca',
                      background: '#fff5f5', color: '#dc2626', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                    }}>
                      Retirer
                    </button>
                    <button onClick={() => navigate(`/tool/${tool.id}`)} style={{
                      padding: '6px 14px', borderRadius: 8, border: 'none',
                      background: '#C00000', color: 'white', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer',
                    }}>
                      Voir →
                    </button>
                  </div>
                </div>
                
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  )
}
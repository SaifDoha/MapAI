import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import API_BASE from '../../config'

export default function Hero() {
  const navigate = useNavigate()

  // Texte saisi dans la barre de recherche
  const [query, setQuery] = useState('')
  // Résultats reçus du backend
  const [resultats, setResultats] = useState([])
  // Loader pendant la recherche
  const [loading, setLoading] = useState(false)
  // true si une recherche a déjà été effectuée (pour afficher "aucun résultat")
  const [searched, setSearched] = useState(false)
  // Appelée quand l'utilisateur soumet le formulaire (Entrée ou clic bouton)
  const handleSearch = (e) => {
    e.preventDefault()

    const q = query.trim()
    if (q === '') return
    setLoading(true)
    setSearched(true)

    fetch(`${API_BASE}/tools/search.php?q=${encodeURIComponent(q)}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setResultats(data.data)
        } else {
          setResultats([])
        }
      })
      .catch(() => setResultats([]))
      .finally(() => setLoading(false))
  }

  // Aller vers la page Explorer avec les résultats
  const voirDansExplorer = () => {
    navigate(`/explorer?q=${encodeURIComponent(query)}`)
  }

  return (
    <section id="accueil" className="hero">
      <div className="hero-bg-image" />
      <div className="hero-bg-overlay" />
      <div className="hero-blur hero-blur--top" />
      <div className="hero-blur hero-blur--bottom" />
      <div className="hero-inner">
        <div className="hero-badge">
          La carte intelligente des outils IA
        </div>
        <h1 className="hero-title">
          Trouvez l'outil IA{' '}
          <span className="hero-title-accent">parfait</span>{' '}
          pour vos besoins
        </h1>

        <p className="hero-sub">
          MapAI référence, compare et recommande les meilleurs outils d'intelligence artificielle.
          Choisissez le mode qui vous convient : Expert ou Accompagné.
        </p>

        {/* ── Barre de recherche ── */}
        <form className="hero-search" onSubmit={handleSearch}>
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Rechercher un outil IA... (ex: ChatGPT, image, code...)"
            className="hero-search-input"
          />
          <button type="submit" className="hero-search-btn">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
              stroke="currentColor" strokeWidth="2" strokeLinecap="round">
              <circle cx="11" cy="11" r="8"/>
              <line x1="21" y1="21" x2="16.65" y2="16.65"/>
            </svg>
          </button>
        </form>

        {/* ── Résultats de recherche sous la barre ── */}
        {loading && (
          <div style={{ color: '#aaa', marginTop: '1rem', textAlign: 'center' }}>
            Recherche en cours...
          </div>
        )}

        {!loading && searched && resultats.length === 0 && (
          <div style={{ color: '#aaa', marginTop: '1rem', textAlign: 'center' }}>
            Aucun outil trouvé pour « {query} »
          </div>
        )}

        {!loading && resultats.length > 0 && (
          <div style={{
            marginTop: '1.5rem',
            background: 'rgba(255,255,255,0.06)',
            borderRadius: '16px',
            padding: '1rem',
            backdropFilter: 'blur(8px)',
            border: '1px solid rgba(255,255,255,0.1)',
            maxHeight: '320px',
            overflowY: 'auto',
          }}>
            <div style={{
              display: 'flex', justifyContent: 'space-between',
              alignItems: 'center', marginBottom: '0.75rem',
            }}>
              <span style={{ color: '#aaa', fontSize: '0.82rem' }}>
                {resultats.length} résultat{resultats.length > 1 ? 's' : ''} pour « {query} »
              </span>
            </div>

            {/* Liste des résultats avec animation de déplacement */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
              {resultats.slice(0, 5).map((outil, i) => (
                <div
                  key={outil.id}
                  onClick={() => navigate(`/tool/${outil.id}`)}
                  style={{
                    display: 'flex', alignItems: 'center', gap: '12px',
                    padding: '10px 14px',
                    background: 'rgba(255,255,255,0.05)',
                    borderRadius: '10px',
                    cursor: 'pointer',
                    transition: 'all 0.25s ease',
                    // Animation : chaque carte arrive avec un léger décalage
                    animation: `slideIn 0.3s ease ${i * 0.05}s both`,
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = 'rgba(226,75,74,0.12)'}
                  onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}
                >
                  {/* Logo ou emoji */}
                  {outil.logo_url ? (
                    <img src={outil.logo_url} alt={outil.name}
                      style={{ width: 28, height: 28, borderRadius: 6, objectFit: 'contain' }} />
                  ) : (
                    <span style={{ fontSize: '1.4rem' }}>🤖</span>
                  )}

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ color: '#fff', fontWeight: 600, fontSize: '0.9rem' }}>
                      {outil.name}
                    </div>
                    <div style={{ color: '#888', fontSize: '0.75rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {outil.categories}
                    </div>
                  </div>

                  <span style={{
                    background: 'rgba(226,75,74,0.15)',
                    color: '#e24b4a',
                    padding: '2px 8px',
                    borderRadius: 99,
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    whiteSpace: 'nowrap',
                  }}>
                    {outil.pricing_label || outil.pricing_model}
                  </span>

                  <span style={{ color: '#f59e0b', fontSize: '0.8rem' }}>
                    ★ {outil.rating}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Animation keyframes inline */}
        <style>{`
          @keyframes slideIn {
            from { opacity: 0; transform: translateY(8px); }
            to   { opacity: 1; transform: translateY(0); }
          }
        `}</style>
        <div className="hero-stats">
          <div className="hero-stat">
            <div className="hero-stat-num">49</div>
            <div className="hero-stat-label">Outils IA référencés</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-num">10</div>
            <div className="hero-stat-label">Catégories</div>
          </div>
          <div className="hero-stat">
            <div className="hero-stat-num">103</div>
            <div className="hero-stat-label">Avis dans le catalogue</div>
          </div>
        </div>
      </div>
    </section>
  )
}

import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import AccompagnementPopup from './AccompagnementPopup'
import API_BASE from '../../config' 

export default function Categories({ modeAccom, setModeAccom }) {
  const navigate = useNavigate()
  const [selectedCat, setSelectedCat]   = useState(null)
  const [categories, setCategories]     = useState([])   // ← plus de tableau statique
  const [loading, setLoading]           = useState(true)
  const [error, setError]               = useState(null)

  // ── Chargement des catégories depuis le backend ──
  useEffect(() => {
    fetch(`${API_BASE}/tools/categories_count.php`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setCategories(data.data)
        else setError("Impossible de charger les catégories.")
      })
      .catch(() => setError("Erreur de connexion au serveur."))
      .finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    if (modeAccom) {
      const section = document.getElementById('categories')
      if (section) section.scrollIntoView({ behavior: 'smooth' })
    }
  }, [modeAccom])

  const handleSelectCat = (cat) => {
    if (modeAccom) setSelectedCat(cat)
    else navigate(`/explorer/${cat.name}`)
  }

  const handleClosePopup = () => {
    setSelectedCat(null)
    if (setModeAccom) setModeAccom(false)
  }

  return (
    <>
      <section id="categories" className="section">
        <div className="section-inner">

          {modeAccom && (
            <div style={{
              background: 'linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%)',
              borderRadius: '12px', padding: '16px 24px',
              marginBottom: '24px', display: 'flex',
              alignItems: 'center', gap: '12px',
              color: '#fff', boxShadow: '0 4px 20px rgba(99,102,241,0.3)',
            }}>
              <span style={{ fontSize: '1.4rem' }}>🧭</span>
              <div>
                <strong>Mode Accompagné activé</strong>
                <p style={{ margin: 0, fontSize: '0.9rem', opacity: 0.9 }}>
                  Choisissez une catégorie — un questionnaire s'ouvrira pour affiner votre sélection.
                </p>
              </div>
              <button
                onClick={handleClosePopup}
                style={{
                  marginLeft: 'auto', background: 'rgba(255,255,255,0.2)',
                  border: 'none', borderRadius: '8px', color: '#fff',
                  padding: '6px 14px', cursor: 'pointer', fontSize: '0.85rem',
                }}
              >
                Quitter
              </button>
            </div>
          )}

          <div className="section-header">
            <div className="section-pill">Explorer par domaine</div>
            <h2 className="section-title">Parcourez par catégorie</h2>
            <p className="section-sub">
              Découvrez les outils IA organisés par domaine d'application
            </p>
          </div>

          {/* ── Loader ── */}
          {loading && (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
              Chargement des catégories...
            </div>
          )}

          {/* ── Erreur ── */}
          {error && (
            <div style={{ textAlign: 'center', padding: '2rem', color: '#e24b4a' }}>
              {error}
            </div>
          )}

          {/* ── Grille des catégories ── */}
          {!loading && !error && (
            <div className="cat-grid">
              {categories.map((cat) => (
                <div
                  key={cat.id}
                  className="cat-card"
                  onClick={() => handleSelectCat(cat)}
                  style={modeAccom ? { cursor: 'pointer', borderColor: '#6366f1' } : {}}
                >
                  <div className="cat-icon">{cat.icon}</div>
                  <h3 className="cat-name">{cat.name}</h3>
                  <p className="cat-desc">{cat.description}</p>
                  <div className="cat-footer">
                    <span className="cat-count">{cat.count} outils</span>
                    {modeAccom ? (
                      <span style={{ color: '#6366f1', fontSize: '0.8rem', fontWeight: 600 }}>
                        Questionnaire →
                      </span>
                    ) : (
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
                        stroke="currentColor" strokeWidth="2">
                        <polyline points="9 18 15 12 9 6" />
                      </svg>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

        </div>
      </section>

      {selectedCat && (
        <AccompagnementPopup cat={selectedCat} onClose={handleClosePopup} />
      )}
    </>
  )
}
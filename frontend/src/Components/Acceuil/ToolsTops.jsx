import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react'
import ToolCard from './ToolCard'
import API_BASE from '../../config'

export default function TopTools() {
  // État pour stocker les outils reçus du backend
  const [outils, setOutils] = useState([])
  // État pour afficher un loader pendant le chargement
  const [loading, setLoading] = useState(true)
  // État pour afficher un message si erreur réseau
  const [error, setError] = useState(null)

  useEffect(() => {
    fetch(`${API_BASE}/tools/top_week.php`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setOutils(data.data)
        } else {
          setError("Impossible de charger les top outils.")
        }
      })
      .catch(() => setError("Erreur de connexion au serveur."))
      .finally(() => setLoading(false))
  }, [])

  const formaterOutil = (outil) => ({
    id:          outil.id,
    name:        outil.name,
    category:    outil.categories?.split(',')[0]?.trim() || 'IA',
    description: outil.description,
    rating:      outil.rating,
    pricing:     outil.pricing_label || outil.pricing_model,
    tags:        outil.categories?.split(',').map(c => c.trim()) || [],
    trending:    true,
    url:      outil.logo_url || null,
    logo_url: outil.logo_url,
  })

  return (
    <section id="top" className="section">
      <div className="section-inner">
        <div className="section-topbar">
          <div>
            <div className="section-pill">🔥 Populaire cette semaine</div>
            <h2 className="section-title">Top de la semaine</h2>
            <p className="section-sub">Les outils IA les plus plébiscités par la communauté</p>
          </div>
          <Link to="/explorer" className="section-link">Voir plus →</Link>
        </div>
        {/* ── Loader ── */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
            Chargement des tops outils...
          </div>
        )}

        {/* ── Erreur ── */}
        {error && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#e24b4a' }}>
            {error}
          </div>
        )}

        {/* ── Grille des outils ── */}
        {!loading && !error && (
          <div className="tools-grid">
            {outils.map((outil) => (
              <ToolCard key={outil.id} tool={formaterOutil(outil)} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

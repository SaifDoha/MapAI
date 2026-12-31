import { useState, useEffect } from 'react'
import ToolCard from './ToolCard'
import API_BASE from '../../config'

export default function NewTools() {
  const [outils, setOutils]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState(null)

  useEffect(() => {
    fetch(`${API_BASE}/tools/latest.php`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setOutils(data.data)
        } else {
          setError("Impossible de charger les nouveaux outils.")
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
    documentation_rating: outil.documentation_rating ?? null,
    review_count: outil.review_count,
    pricing:     outil.pricing_label || outil.pricing_model,
    tags:        outil.categories?.split(',').map(c => c.trim()) || [],
    emoji:       '✨',
    isNew:       true,
    logo_url:    outil.logo_url,
  })

  return (
    <section id="nouveautes" className="section section--alt">
      <div className="section-inner">
        <div className="section-topbar">
          <div>
            <div className="section-pill section-pill--green">✨ Fraîchement ajoutés</div>
            <h2 className="section-title">Nouveaux ajouts</h2>
            <p className="section-sub">Découvrez les dernières pépites IA ajoutées à notre base</p>
          </div>
          <a href="Explorer" className="section-link">Voir Plus→</a>
        </div>

        {loading && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#888' }}>
            Chargement des nouveaux outils...
          </div>
        )}

        {error && (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#e24b4a' }}>
            {error}
          </div>
        )}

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
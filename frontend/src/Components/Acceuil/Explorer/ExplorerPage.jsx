import { useState, useEffect } from 'react'
import { useParams, useLocation, useNavigate } from 'react-router-dom'
import Header from '../../header'
import Footer from '../../footer'
import SideBar from './SideBar'
import ExplorerContent from './ExplorerContent'
import API_BASE from '../../../config'

export default function ExplorerPage() {
  const { nom }      = useParams()
  const location     = useLocation()
  const navigate     = useNavigate()

  const [activeCategory, setActiveCategory] = useState(nom || 'Tous')
  const [searchQuery, setSearchQuery]       = useState('')
  const [pricingFilter, setPricingFilter]   = useState('')
  const [tools, setTools]                   = useState([])
  const [loading, setLoading]               = useState(true)
  const [error, setError]                   = useState(null)
  const [modeAccom, setModeAccom]           = useState(false)

  window.scrollTo({ top: 0, behavior: 'instant' })

  useEffect(() => {
    if (location.state?.modeAccom && location.state?.resultats) {
      setTools(location.state.resultats)
      setModeAccom(true)
      setLoading(false)
    } else {
      chargerOutils()
    }
  }, [])

  useEffect(() => {
    setActiveCategory(nom || 'Tous')
    if (!location.state?.modeAccom) {
      chargerOutils(nom || 'Tous', searchQuery, pricingFilter)
    }
  }, [nom])

  const chargerOutils = (category = activeCategory, q = searchQuery, pricing = pricingFilter) => {
    setLoading(true)
    setModeAccom(false)
    setError(null)

    const params = new URLSearchParams()
    if (q)                               params.set('q', q)
    if (category && category !== 'Tous') params.set('category', category)
    if (pricing)                         params.set('pricing', pricing)

    fetch(`${API_BASE}/tools/search.php?${params.toString()}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setTools(data.data)
        } else {
          setError("Impossible de charger les outils.")
        }
      })
      .catch(() => setError("Erreur de connexion au serveur."))
      .finally(() => setLoading(false))
  }

  const handleCategoryChange = (cat) => {
    setActiveCategory(cat)
    chargerOutils(cat, searchQuery, pricingFilter)
    navigate(`/explorer/${cat !== 'Tous' ? cat : ''}`, { replace: true })
  }

  const handleSearch = (e) => {
    e.preventDefault()
    chargerOutils(activeCategory, searchQuery, pricingFilter)
  }

  const handlePricingChange = (pricing) => {
    setPricingFilter(pricing)
    chargerOutils(activeCategory, searchQuery, pricing)
  }

  return (
    <>
      <Header />

      <div className="explorer-layout">

        <SideBar
          activeCategory={activeCategory}
          setActiveCategory={handleCategoryChange}
        />

        {/* ── Panneau droit : prend tout l'espace restant ── */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          background: '#f8f9fa',
        }}>

          {/* ── Topbar : recherche + filtres ── */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '12px',
            padding: '12px 16px',
            borderBottom: '1px solid #eee',
            background: '#fff',
            width: '100%',
          }}>

            {/* Barre de recherche */}
            <form
              onSubmit={handleSearch}
              style={{ display: 'flex', gap: '8px', flex: 1, minWidth: '200px' }}
            >
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Rechercher dans les outils..."
                style={{
                  flex: 1,
                  padding: '8px 14px',
                  borderRadius: '8px',
                  border: '1px solid #ddd',
                  fontSize: '0.9rem',
                  outline: 'none',
                }}
              />
              <button
                type="submit"
                style={{
                  background: '#C00000',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '8px',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  fontWeight: 600,
                }}
              >
                Chercher
              </button>
            </form>

            {/* Filtre pricing */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
              {['', 'free', 'freemium', 'paid'].map(p => (
                <button
                  key={p}
                  onClick={() => handlePricingChange(p)}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '99px',
                    border: `1px solid ${pricingFilter === p ? '#C00000' : '#ddd'}`,
                    background: pricingFilter === p ? '#C00000' : '#fff',
                    color: pricingFilter === p ? '#fff' : '#555',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 600,
                    transition: 'all 0.2s',
                  }}
                >
                  {p === '' ? 'Tous' : p === 'free' ? 'Gratuit' : p === 'freemium' ? 'Freemium' : 'Payant'}
                </button>
              ))}
            </div>

            {/* Badge mode accompagné actif */}
            {modeAccom && (
              <div style={{
                background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                color: '#fff',
                borderRadius: '99px',
                padding: '6px 14px',
                fontSize: '0.8rem',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
              }}>
                🎯 Résultats personnalisés
                <button
                  onClick={() => chargerOutils()}
                  style={{
                    background: 'rgba(255,255,255,0.2)',
                    border: 'none',
                    borderRadius: '99px',
                    color: '#fff',
                    padding: '2px 8px',
                    cursor: 'pointer',
                    fontSize: '0.75rem',
                  }}
                >
                  ✕ Effacer
                </button>
              </div>
            )}

          </div>

          {/* ── Contenu principal ── */}
          <ExplorerContent
            tools={tools}
            activeCategory={activeCategory}
            loading={loading}
            error={error}
            modeAccom={modeAccom}
          />

        </div>
      </div>

      <Footer />
    </>
  )
}
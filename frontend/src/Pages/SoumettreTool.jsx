import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import Header from '../Components/header'
import Footer from '../Components/footer'
import SuccessScreen from './SuccessScreen'
import { Step1, Step2, Step3, Step4, Step5 } from './FormSteps'
import { useAuth } from '../context/AuthContext'
import API_BASE from '../config'
import './SoumettreTool.css'

const STEPS = [
  { id: 1, label: 'Infos générales', icon: '📋' },
  { id: 2, label: 'Détails',         icon: '📝' },
  { id: 3, label: 'Fonctionnalités', icon: '⚙️' },
  { id: 4, label: 'Pour & Contre',   icon: '⚖️' },
  { id: 5, label: 'Liens & Contact', icon: '🔗' },
]

const FORMULAIRE_VIDE = {
  name: '',
  website: '',
  logo_url: '',
  description: '',
  long_description: '',
  categories: [],
  pricing_model: '',
  provider_name: '',
  features: [{ title: '', desc: '' }],
  pros: [''],
  cons: [''],
  socialLinks: [{ label: '', href: '' }],
  submitter_name: '',
  submitter_email: '',
  submitter_note: '',
}

export default function SoumettreTool() {
  const navigate = useNavigate()
  const { user } = useAuth()

  const [etape, setEtape] = useState(1)
  const [form, setForm] = useState(FORMULAIRE_VIDE)
  const [envoye, setEnvoye] = useState(false)
  const [erreurs, setErreurs] = useState({})
  const [chargement, setChargement] = useState(false)
  const [erreurServeur, setErreurServeur] = useState('')
  const [resultatSoumission, setResultatSoumission] = useState(null)

  // ── Si non connecté : affiche un message invitant à se connecter ──
  if (!user) {
    return (
      <>
        <Header />
        <div className="st-login-prompt">
          <div className="st-login-card">
            <div className="st-login-icon">🔒</div>
            <h2 style={{ fontSize: '1.4rem', fontWeight: 800, color: '#111', margin: '0 0 10px' }}>
              Connexion requise
            </h2>
            <p style={{ color: '#666', marginBottom: '24px', lineHeight: 1.6 }}>
              Vous devez être connecté pour soumettre un outil IA à MapAI.
            </p>
            <div style={{ display: 'flex', gap: '12px', justifyContent: 'center', flexWrap: 'wrap' }}>
              <Link to="/login" className="st-btn-primary" style={{ textDecoration: 'none', padding: '10px 24px', borderRadius: '10px' }}>
                Se connecter
              </Link>
              <Link to="/register" className="st-btn-ghost" style={{ textDecoration: 'none', padding: '10px 24px', borderRadius: '10px' }}>
                S'inscrire
              </Link>
            </div>
          </div>
        </div>
        <Footer />
      </>
    )
  }

  function modifierChamp(champ, valeur) {
    setForm({ ...form, [champ]: valeur })
    setErreurs({ ...erreurs, [champ]: undefined })
  }

  function modifierElementListe(champ, index, cle, valeur) {
    const liste = [...form[champ]]
    if (cle) {
      liste[index] = { ...liste[index], [cle]: valeur }
    } else {
      liste[index] = valeur
    }
    setForm({ ...form, [champ]: liste })
  }

  function ajouterElement(champ, elementVide) {
    setForm({ ...form, [champ]: [...form[champ], elementVide] })
  }

  function supprimerElement(champ, index) {
    setForm({ ...form, [champ]: form[champ].filter((_, i) => i !== index) })
  }

  function valider() {
    const e = {}
    if (etape === 1) {
      if (!form.name.trim())        e.name = 'Le nom est requis'
      if (!form.website.trim())     e.website = "L'URL est requise"
      if (!form.description.trim()) e.description = 'La description courte est requise'
    }
    if (etape === 2) {
      if (form.categories.length === 0)  e.categories = 'Choisissez au moins une catégorie'
      if (!form.provider_name.trim())    e.provider_name = "L'éditeur / provider est requis"
      if (!form.pricing_model)           e.pricing_model = 'Choisissez un modèle de tarification'
      if (!form.long_description.trim()) e.long_description = 'La description longue est requise'
    }
    if (etape === 5) {
      if (!form.submitter_email.trim()) e.submitter_email = "L'email est requis"
    }
    setErreurs(e)
    return Object.keys(e).length === 0
  }

  function etapeSuivante() {
    if (valider()) setEtape(etape + 1)
  }

  function etapePrecedente() {
    setEtape(etape - 1)
  }

  async function soumettre() {
    if (!valider()) return
    setChargement(true)
    setErreurServeur('')
    setResultatSoumission(null)

    try {
      const reponse = await fetch(`${API_BASE}/soumettre_outil.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      })

      const resultat = await reponse.json()

      if (!reponse.ok) {
        setErreurServeur(resultat.erreur || 'Une erreur est survenue.')
      } else {
        setResultatSoumission(resultat)
        setEnvoye(true)
      }
    } catch {
      setErreurServeur('Impossible de contacter le serveur. Vérifiez votre connexion.')
    }

    setChargement(false)
  }

  function recommencer() {
    setForm(FORMULAIRE_VIDE)
    setEtape(1)
    setEnvoye(false)
    setErreurServeur('')
    setResultatSoumission(null)
  }

  if (envoye) return <SuccessScreen form={form} result={resultatSoumission} onReset={recommencer} />

  const propsEtape = {
    form,
    set: modifierChamp,
    setListItem: modifierElementListe,
    addListItem: ajouterElement,
    removeListItem: supprimerElement,
    errors: erreurs,
  }

  return (
    <>
      <Header />
      <div className="st-page">

        <div className="st-page-header">
          <h1 className="st-page-title">Soumettre un outil IA</h1>
          <p className="st-page-sub">
            Partagez un outil IA avec la communauté MapAI. Notre équipe le vérifiera avant publication.
          </p>
        </div>

        <div className="st-stepper">
          {STEPS.map(function(s, i) {
            let etat = 'pending'
            if (etape > s.id) etat = 'done'
            if (etape === s.id) etat = 'active'

            return (
              <div key={s.id} className="st-stepper-item">
                <div className={`st-stepper-dot ${etat}`}>
                  {etape > s.id ? '✓' : s.icon}
                </div>
                <div className={`st-stepper-label ${etape === s.id ? 'active' : 'pending'}`}>
                  {s.label}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`st-stepper-line ${etape > s.id ? 'done' : 'pending'}`} />
                )}
              </div>
            )
          })}
        </div>

        <div className="st-card">
          {etape === 1 && <Step1 {...propsEtape} />}
          {etape === 2 && <Step2 {...propsEtape} />}
          {etape === 3 && <Step3 {...propsEtape} />}
          {etape === 4 && <Step4 {...propsEtape} />}
          {etape === 5 && <Step5 {...propsEtape} />}

          {erreurServeur && (
            <div style={{ color: '#dc2626', marginTop: '1rem', textAlign: 'center', background: '#fef2f2', borderRadius: 8, padding: '10px 14px', border: '1px solid #fecaca', fontSize: '0.85rem' }}>
              ⚠ {erreurServeur}
            </div>
          )}

          <div className="st-nav-row">
            {etape > 1
              ? <button className="st-btn-ghost" onClick={etapePrecedente}>← Précédent</button>
              : <button className="st-btn-ghost" onClick={() => navigate(-1)}>Annuler</button>
            }
            {etape < 5
              ? <button className="st-btn-primary" onClick={etapeSuivante}>Suivant →</button>
              : <button className="st-btn-submit" onClick={soumettre} disabled={chargement}>
                  {chargement ? 'Envoi en cours...' : "🚀 Soumettre l'outil"}
                </button>
            }
          </div>
        </div>

        <div className="st-progress-wrap">
          <div className="st-progress-bar" style={{ width: `${(etape / 5) * 100}%` }} />
        </div>
        <div className="st-progress-label">Étape {etape} sur 5</div>

      </div>
      <Footer />
    </>
  )
}
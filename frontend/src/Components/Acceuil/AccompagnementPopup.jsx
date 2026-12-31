import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { CheckCircle } from 'lucide-react'
import API_BASE from '../../config'

export default function AccompagnementPopup({ cat, onClose }) {
  const navigate = useNavigate()

  const [questions, setQuestions]     = useState([])
  const [loadingQ, setLoadingQ]       = useState(true)
  const [erreurQ, setErreurQ]         = useState(null)
  const [step, setStep]               = useState(0)
  const [tousLesAnswers, setTousLesAnswers] = useState([])
  const [resultats, setResultats]     = useState([])
  const [loadingScore, setLoadingScore] = useState(false)
  const [termine, setTermine]         = useState(false)

  useEffect(() => {
    if (!cat.id) { setErreurQ('Catégorie sans ID.'); setLoadingQ(false); return }

    fetch(`${API_BASE}/accompagnement/questions.php?category_id=${cat.id}`)
      .then(r => r.json())
      .then(data => {
        if (data.success && data.questions.length > 0) setQuestions(data.questions)
        else setErreurQ('Aucune question disponible pour cette catégorie.')
      })
      .catch(() => setErreurQ('Erreur de connexion.'))
      .finally(() => setLoadingQ(false))
  }, [cat.id])

  // ── Choix UNIQUE : on sélectionne et on passe directement ──
  const handleAnswer = (answerId) => {
    const nouveauxAnswers = [...tousLesAnswers, answerId]
    setTousLesAnswers(nouveauxAnswers)

    if (step < questions.length - 1) {
      setStep(step + 1)
    } else {
      calculerScore(nouveauxAnswers)
    }
  }

  const calculerScore = (answers) => {
    setLoadingScore(true)
    fetch(`${API_BASE}/accompagnement/score.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ category_id: cat.id, answers }),
    })
      .then(r => r.json())
      .then(data => { if (data.success) setResultats(data.data); setTermine(true) })
      .catch(() => setTermine(true))
      .finally(() => setLoadingScore(false))
  }

  const handleNavigate = () => {
    onClose()
    navigate(`/explorer/${cat.name}`, { state: { modeAccom: true, resultats } })
  }

  const progression = questions.length > 0 ? (step / questions.length) * 100 : 0
  const questionActuelle = questions[step]

  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(5px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '20px',
      }}
    >
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:scale(.96)} to{opacity:1;transform:scale(1)} }
        .accom-option:hover { background: rgba(192,0,0,0.12) !important; border-color: #C00000 !important; transform: translateX(5px); }
      `}</style>

      <div style={{
        background: '#0f0f1a', borderRadius: 22, padding: '36px 32px',
        maxWidth: 500, width: '100%',
        boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        border: '1px solid rgba(192,0,0,0.2)',
        animation: 'fadeIn .25s ease',
        maxHeight: '90vh', overflowY: 'auto',
      }}>

        {/* Fermer */}
        <button onClick={onClose} style={{
          position: 'absolute', top: 16, right: 16,
          background: 'rgba(255,255,255,0.08)', border: 'none',
          borderRadius: '50%', width: 32, height: 32, color: '#a0aec0',
          cursor: 'pointer', fontSize: '1rem',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>✕</button>

        {/* En-tête */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
          <span style={{ fontSize: '2rem' }}>{cat.icon}</span>
          <div>
            <h2 style={{ margin: 0, color: '#fff', fontSize: '1.2rem', fontWeight: 700 }}>{cat.name}</h2>
            <p style={{ margin: 0, color: '#718096', fontSize: '0.8rem' }}>Questionnaire · Choix unique</p>
          </div>
        </div>

        {/* Barre de progression */}
        <div style={{ background: 'rgba(255,255,255,0.08)', borderRadius: 999, height: 4, margin: '20px 0 6px' }}>
          <div style={{
            background: 'linear-gradient(90deg, #C00000, #E24B4A)',
            height: '100%', borderRadius: 999,
            width: `${progression}%`, transition: 'width 0.35s ease',
          }} />
        </div>

        {/* États */}
        {loadingQ && <p style={{ color: '#718096', textAlign: 'center', padding: '2rem 0' }}>Chargement des questions...</p>}
        {erreurQ  && <p style={{ color: '#e24b4a', textAlign: 'center', padding: '2rem 0' }}>{erreurQ}</p>}
        {loadingScore && <p style={{ color: '#718096', textAlign: 'center', padding: '2rem 0' }}>Analyse de votre profil...</p>}

        {/* Question */}
        {!loadingQ && !erreurQ && !termine && !loadingScore && questionActuelle && (
          <>
            <p style={{ color: '#718096', fontSize: '0.75rem', marginBottom: 16 }}>
              Question {step + 1} sur {questions.length}
            </p>
            <h3 style={{ color: '#e2e8f0', fontSize: '1.05rem', lineHeight: 1.55, marginBottom: 18, fontWeight: 600 }}>
              {questionActuelle.question}
            </h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 9 }}>
              {questionActuelle.reponses.map(rep => (
                <button
                  key={rep.answer_id}
                  className="accom-option"
                  onClick={() => handleAnswer(rep.answer_id)}
                  style={{
                    background: 'rgba(192,0,0,0.06)',
                    border: '1px solid rgba(192,0,0,0.18)',
                    borderRadius: 11, padding: '12px 16px',
                    color: '#cbd5e0', cursor: 'pointer', textAlign: 'left',
                    fontSize: '0.9rem', transition: 'all 0.18s',
                  }}
                >
                  {rep.label}
                </button>
              ))}
            </div>
          </>
        )}

        {/* Écran final */}
        {termine && !loadingScore && (
          <div style={{ textAlign: 'center', paddingTop: 8 }}>
            <CheckCircle size={52} color="#C00000" style={{ marginBottom: 14 }} />
            <h3 style={{ color: '#fff', marginBottom: 8, fontSize: '1.2rem' }}>Profil complété !</h3>
            <p style={{ color: '#a0aec0', marginBottom: 8, lineHeight: 1.6 }}>
              {resultats.length > 0
                ? `${resultats.length} outil${resultats.length > 1 ? 's' : ''} sélectionné${resultats.length > 1 ? 's' : ''} pour vous.`
                : 'Nous affichons les outils disponibles dans cette catégorie.'
              }
            </p>
            <p style={{ color: '#718096', fontSize: '0.85rem', marginBottom: 24 }}>
              Catégorie : <strong style={{ color: '#E24B4A' }}>{cat.name}</strong>
            </p>
            <button onClick={handleNavigate} style={{
              background: 'linear-gradient(135deg, #A32D2D, #C00000)',
              border: 'none', borderRadius: 14, padding: '13px 30px',
              color: '#fff', cursor: 'pointer', fontSize: '1rem', fontWeight: 700,
              transition: 'opacity 0.2s',
            }}
              onMouseEnter={e => e.currentTarget.style.opacity = '0.88'}
              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
            >
              Voir les outils recommandés →
            </button>
          </div>
        )}
      </div>
    </div>
  )
}

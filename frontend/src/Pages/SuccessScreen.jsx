import { useNavigate } from 'react-router-dom'
import Header from '../Components/header'
import Footer from '../Components/footer'
export default function SuccessScreen({ form, result, onReset }) {
  const navigate = useNavigate()

  return (
    <>
      <Header />
      <div className="st-success-wrap">
        <div className="st-success-card">
          <div className="st-success-icon">✅</div>
          <h2 className="st-success-title">Outil soumis avec succès !</h2>
          <p className="st-success-sub">
            Merci <strong>{form.submitter_name || 'vous'}</strong> ! Notre équipe va examiner{' '}
            <strong>{form.name}</strong> et vous contactera à{' '}
            <strong>{form.submitter_email}</strong>.
          </p>
          {result?.agent_score != null && (
            <div style={{
              margin: '18px auto 0', maxWidth: 560, textAlign: 'left',
              padding: '14px 16px', borderRadius: 12,
              background: result.auto_rejected ? '#fef2f2' : '#f8fafc',
              border: `1px solid ${result.auto_rejected ? '#fecaca' : '#e2e8f0'}`,
              color: result.auto_rejected ? '#991b1b' : '#334155',
            }}>
              <strong>{result.auto_rejected ? 'Soumission rejetee automatiquement' : 'Soumission recue'}</strong>
              <div style={{ marginTop: 6, fontSize: '.9rem', lineHeight: 1.6 }}>
                Score de risque : {result.agent_score}/100
                {result.agent_analysis?.feedback_summary ? ` - ${result.agent_analysis.feedback_summary}` : ''}
              </div>
              {result.agent_analysis?.negatives?.length > 0 && (
                <ul style={{ margin: '8px 0 0', paddingLeft: 18, fontSize: '.85rem', lineHeight: 1.5 }}>
                  {result.agent_analysis.negatives.map((item, index) => <li key={index}>{item}</li>)}
                </ul>
              )}
            </div>
          )}

          <div className="st-success-actions">
            <button className="st-btn-primary" onClick={() => navigate('/')}>
              Retour à l'accueil
            </button>
            <button className="st-btn-ghost" onClick={onReset}>
              Soumettre un autre outil
            </button>
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}

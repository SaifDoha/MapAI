import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import logo from '../assets/logo.jpeg'
import API_BASE from '../config'
import './Connexion.css'

export default function ForgotPassword() {
 const [email, setEmail] = useState(localStorage.getItem('loginEmail') || '');
  const [error, setError] = useState('')
  const [devCode, setDevCode] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email) { setError('Veuillez entrer votre email.'); return }

    setLoading(true)
    try {
      const res = await fetch(`${API_BASE}/auth/forgot-password.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const data = await res.json()

      if (data.success) {
        localStorage.setItem('resetEmail', email)
        if (data.dev_code) {
          localStorage.setItem('resetDevCode', data.dev_code)
          setDevCode(data.dev_code)
        }
        navigate('/verification-code')
      } else {
        setError(data.message || 'Aucun compte associé à cet email.')
      }
    } catch {
      setError('Erreur réseau.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-wrapper">
      <div className="auth-card">

        {/* Logo */}
        <div className="auth-logo">
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <img src={logo} alt="MapAI" style={{ width: 70, height: 70, borderRadius: 16, objectFit: 'cover' }} />
          </Link>
        </div>

        <h1 className="auth-title">Mot de passe oublié</h1>
        <p className="auth-subtitle">Entrez votre email pour recevoir un code de vérification</p>
                  {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: '0.85rem', marginBottom: 8 ,width : 390 }}>
          {error}
            </div>
          )}
          {devCode && (
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: '10px 14px', color: '#1d4ed8', fontSize: '0.85rem', marginBottom: 8, width: 390 }}>
              Code de test : {devCode}
            </div>
          )}
        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>

          <div className="field-group">
            <label className="field-label">Email</label>
            <div className="input-wrapper">
              <svg className="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="2" y="4" width="20" height="16" rx="2" />
                <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
              </svg>
              <input
                type="email"
                placeholder="votre@email.com"
                value={email}
                onChange={e => setEmail(e.target.value)}
                onFocus={() => setError('')}
                className="auth-input"
                required
              />
            </div>
          </div>



          <button type="submit" disabled={loading} className="btn-Inscrip-primary">
            {loading ? 'Envoi...' : 'Envoyer le code'}
          </button>

        </form>

        <p className="auth-redirect">
          <span className="auth-link" onClick={() => navigate('/login')}>
            ← Retour à la connexion
          </span>
        </p>

      </div>
    </div>
  )
}

import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import logo from '../assets/logo.jpeg'
import API_BASE from '../config'
import './Connexion.css'

export default function ResetPassword() {
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')

    if (password.length < 8) { setError('Le mot de passe doit faire au moins 8 caractères.'); return }
    if (password !== confirmPassword) { setError('Les mots de passe ne correspondent pas.'); return }

    setLoading(true)
    try {
      const email = localStorage.getItem('resetEmail')
      const res = await fetch(`${API_BASE}/auth/reset-password.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()

      if (data.success) {
        localStorage.removeItem('resetEmail')
        localStorage.removeItem('resetDevCode')
        navigate('/login')
      } else {
        setError(data.message || 'Erreur lors de la réinitialisation.')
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

        <div className="auth-logo">
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <img src={logo} alt="MapAI" style={{ width: 70, height: 70, borderRadius: 16, objectFit: 'cover' }} />
          </Link>
        </div>

        <h1 className="auth-title">Nouveau mot de passe</h1>
        <p className="auth-subtitle">Choisissez un nouveau mot de passe sécurisé</p>
                  {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: '0.85rem', marginBottom: 8 ,width:390 }}>
              {error}
            </div>
          )}
        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column' }}>

          <div className="field-group">
            <label className="field-label">Nouveau mot de passe</label>
            <div className="input-wrapper">
              <svg className="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                type="password"
                placeholder="Min. 8 caractères"
                minLength={8}
                value={password}
                onChange={e => setPassword(e.target.value)}
                onFocus={() => setError('')}
                className="auth-input"
                required
              />
            </div>
          </div>

          <div className="field-group">
            <label className="field-label">Confirmer le mot de passe</label>
            <div className="input-wrapper">
              <svg className="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none"
                stroke="#9ca3af" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                type="password"
                placeholder="Confirmez votre mot de passe"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                onFocus={() => setError('')}
                className="auth-input"
                required
              />
            </div>
          </div>



          <button type="submit" disabled={loading} className="btn-Inscrip-primary">
            {loading ? 'Enregistrement...' : 'Réinitialiser le mot de passe'}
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

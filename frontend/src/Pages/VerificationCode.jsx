import { useState, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import logo from '../assets/logo.jpeg'
import API_BASE from '../config'
import './Connexion.css'

export default function VerificationCode() {
  const [codes, setCodes] = useState(['', '', '', '', '', ''])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const devCode = localStorage.getItem('resetDevCode')
  const inputs = useRef([])
  const navigate = useNavigate()

  const handleChange = (index, value) => {
    if (!/^\d*$/.test(value)) return
    const newCodes = [...codes]
    newCodes[index] = value.slice(-1)
    setCodes(newCodes)
    if (value && index < 5) {
      inputs.current[index + 1].focus()
    }
  }

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !codes[index] && index > 0) {
      inputs.current[index - 1].focus()
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    const code = codes.join('')
    if (code.length < 6) { setError('Veuillez entrer les 6 chiffres.'); return }

    setLoading(true)
    try {
      const email = localStorage.getItem('resetEmail')
      const res = await fetch(`${API_BASE}/auth/verify-code.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      })
      const data = await res.json()

      if (data.success) {
        navigate('/reset-password')
      } else {
        setError(data.message || 'Code invalide ou expiré.')
        setCodes(['', '', '', '', '', ''])
        inputs.current[0].focus()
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

        <h1 className="auth-title">Vérification du code</h1>
        <p className="auth-subtitle">Entrez le code à 6 chiffres reçu par email</p>
        {devCode && (
          <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: 8, padding: '10px 14px', color: '#1d4ed8', fontSize: '0.85rem', marginBottom: 8, width: '100%', textAlign: 'center' }}>
            Code de test : {devCode}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ width: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>

          <div style={{ display: 'flex', gap: 10, marginBottom: 20, marginTop: 10 }}>
            {codes.map((digit, index) => (
              <input
                key={index}
                ref={el => inputs.current[index] = el}
                type="text"
                inputMode="numeric"
                maxLength={1}
                value={digit}
                onChange={e => handleChange(index, e.target.value)}
                onKeyDown={e => handleKeyDown(index, e)}
                onFocus={() => setError('')}
                style={{
                  width: 48, height: 56,
                  textAlign: 'center',
                  fontSize: '1.4rem',
                  fontWeight: 'bold',
                  border: '2px solid #e5e7eb',
                  borderRadius: 10,
                  outline: 'none',
                  color: '#1f2937',
                }}
                onFocusCapture={e => e.target.style.borderColor = '#3b82f6'}
                onBlur={e => e.target.style.borderColor = '#e5e7eb'}
              />
            ))}
          </div>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: '0.85rem', marginBottom: 8, width: '100%' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} className="btn-Inscrip-primary" style={{ width: '100%' }}>
            {loading ? 'Vérification...' : 'Vérifier le code'}
          </button>

        </form>

        <p className="auth-redirect">
          <span className="auth-link" onClick={() => navigate('/forgot-password')}>
            ← Renvoyer le code
          </span>
        </p>

      </div>
    </div>
  )
}

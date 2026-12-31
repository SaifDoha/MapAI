import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import logo from '../assets/logo.jpeg'
import { useAuth } from '../context/AuthContext'
import API_BASE from '../config'

export default function LoginPage() {
  const navigate    = useNavigate()
  const [searchParams] = useSearchParams()
  const { login }   = useAuth()
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email || !password) { setError('Veuillez remplir tous les champs.'); return }

    setLoading(true)
    try {
      const res  = await fetch(`${API_BASE}/auth/login.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      })
      const data = await res.json()
      if (data.success) {
        login(data.user)
        const redirect = searchParams.get('redirect')
        if (data.user.role_id === 1) {
          navigate('/admin')
        } else {
          navigate(redirect && redirect.startsWith('/') ? redirect : '/')
        }
      } else {
        setError(data.message || 'Erreur de connexion.')
      }
    } catch {
      setError('Impossible de contacter le serveur. Vérifiez que WAMP est démarré.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '11px 14px', borderRadius: 9, boxSizing: 'border-box',
    border: '1.5px solid #e0e0e0', fontSize: '0.9rem', outline: 'none', transition: 'border-color 0.2s',
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #fff 60%, rgba(192,0,0,0.04) 100%)', padding: '2rem 1rem',
    }}>
      <div style={{
        width: '100%', maxWidth: 420, background: 'white',
        borderRadius: 20, border: '1px solid #e5e5e5',
        padding: '2.5rem 2rem', boxShadow: '0 8px 40px rgba(0,0,0,0.07)',
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <img src={logo} alt="MapAI" style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover' }} />
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#111' }}>
              Map<span style={{ color: '#C00000' }}>AI</span>
            </span>
          </Link>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#111', marginTop: 20, marginBottom: 4 }}>Bon retour !</h1>
          <p style={{ color: '#888', fontSize: '0.9rem' }}>Connectez-vous à votre compte</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div>
            <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#333', marginBottom: 6 }}>
              Adresse email
            </label>
            <input type="email" placeholder="vous@exemple.com" value={email}
              onChange={e => {
                setEmail(e.target.value)
                localStorage.setItem('loginEmail', e.target.value)
              }} style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#C00000'}
              onBlur={e  => e.target.style.borderColor = '#e0e0e0'} />
          </div>

          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#333' }}>Mot de passe</label>
              <Link to="/forgot-password" style={{ fontSize: '0.8rem', color: '#C00000', textDecoration: 'none' }}>Oublié ?</Link>
            </div>
            <input type="password" placeholder="••••••••" value={password}
              onChange={e => setPassword(e.target.value)} style={inputStyle}
              onFocus={e => e.target.style.borderColor = '#C00000'}
              onBlur={e  => e.target.style.borderColor = '#e0e0e0'} />
          </div>

          {error && (
            <div style={{ background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, padding: '10px 14px', color: '#dc2626', fontSize: '0.85rem' }}>
              {error}
            </div>
          )}

          <button type="submit" disabled={loading} style={{
            width: '100%', padding: '12px', borderRadius: 10, border: 'none',
            background: loading ? '#e5e5e5' : '#C00000',
            color: loading ? '#999' : 'white',
            fontSize: '0.95rem', fontWeight: 700, cursor: loading ? 'not-allowed' : 'pointer',
          }}>
            {loading ? 'Connexion...' : 'Se connecter →'}
          </button>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: '#888' }}>
          Pas encore de compte ?{' '}
          <Link to="/register" style={{ color: '#C00000', fontWeight: 600, textDecoration: 'none' }}>S'inscrire</Link>
        </p>
      </div>
    </div>
  )
}
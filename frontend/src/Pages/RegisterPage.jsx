import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import logo from '../assets/logo.jpeg'
import { useAuth } from '../context/AuthContext'
import API_BASE from '../config'

export default function RegisterPage() {
  const navigate  = useNavigate()
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [email, setEmail]       = useState('')
  const [password, setPassword] = useState('')
  const [error, setError]       = useState('')
  const [loading, setLoading]   = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!username || !email || !password) { setError('Veuillez remplir tous les champs.'); return }
    if (password.length < 8) { setError('Le mot de passe doit faire au moins 8 caractères.'); return }

    setLoading(true)
    try {
      const res  = await fetch(`${API_BASE}/auth/register.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ username, email, password }),
      })
      const data = await res.json()

      if (data.success) {
        login(data.user)
        navigate('/')
      } else {
        setError(data.message || 'Erreur lors de l\'inscription.')
      }
    } catch {
      setError('Impossible de contacter le serveur. Vérifiez que WAMP est démarré.')
    } finally {
      setLoading(false)
    }
  }

  const inputStyle = {
    width: '100%', padding: '11px 14px', borderRadius: 9, boxSizing: 'border-box',
    border: '1.5px solid #e0e0e0', fontSize: '0.9rem', outline: 'none',
  }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: 'linear-gradient(135deg, #fff 60%, rgba(192,0,0,0.04) 100%)', padding: '2rem 1rem',
    }}>
      <div style={{
        width: '100%', maxWidth: 420, background: 'white', borderRadius: 20,
        border: '1px solid #e5e5e5', padding: '2.5rem 2rem', boxShadow: '0 8px 40px rgba(0,0,0,0.07)',
      }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <Link to="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
            <img src={logo} alt="MapAI" style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover' }} />
            <span style={{ fontSize: '1.4rem', fontWeight: 800, color: '#111' }}>Map<span style={{ color: '#C00000' }}>AI</span></span>
          </Link>
          <h1 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#111', marginTop: 20, marginBottom: 4 }}>Créer un compte</h1>
          <p style={{ color: '#888', fontSize: '0.9rem' }}>Rejoignez la communauté MapAI</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {[
            { label: "Nom d'utilisateur", type: 'text',     val: username, set: setUsername, ph: 'john_doe' },
            { label: 'Adresse email',     type: 'email',    val: email,    set: setEmail,    ph: 'vous@exemple.com' },
            { label: 'Mot de passe',      type: 'password', val: password, set: setPassword, ph: '8 caractères minimum' },
          ].map(({ label, type, val, set, ph }) => (
            <div key={label}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#333', marginBottom: 6 }}>{label}</label>
              <input type={type} placeholder={ph} value={val} onChange={e => set(e.target.value)}
                style={inputStyle}
                onFocus={e => e.target.style.borderColor = '#C00000'}
                onBlur={e  => e.target.style.borderColor = '#e0e0e0'} />
            </div>
          ))}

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
            {loading ? 'Création...' : 'Créer mon compte →'}
          </button>

          <p style={{ textAlign: 'center', fontSize: '0.78rem', color: '#aaa', lineHeight: 1.5 }}>
            En créant un compte, vous acceptez nos <a href="#cgu" style={{ color: '#C00000' }}>CGU</a>.
          </p>
        </form>

        <p style={{ textAlign: 'center', marginTop: '1.5rem', fontSize: '0.875rem', color: '#888' }}>
          Déjà un compte ?{' '}
          <Link to="/login" style={{ color: '#C00000', fontWeight: 600, textDecoration: 'none' }}>Se connecter</Link>
        </p>
      </div>
    </div>
  )
}

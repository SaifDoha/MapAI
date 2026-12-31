import { useNavigate } from 'react-router-dom'

export default function NotFoundPage() {
  const navigate = useNavigate()

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center', textAlign: 'center',
      padding: '2rem', background: '#fff',
    }}>
      <div style={{ fontSize: '6rem', marginBottom: 16, lineHeight: 1 }}>🤖</div>

      <h1 style={{ fontSize: '5rem', fontWeight: 900, color: '#C00000', margin: 0, lineHeight: 1 }}>404</h1>

      <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: '#111', marginTop: 16, marginBottom: 8 }}>
        Page introuvable
      </h2>

      <p style={{ color: '#888', maxWidth: 400, lineHeight: 1.65, marginBottom: 32 }}>
        L'IA a cherché partout, mais cette page n'existe pas. Elle a peut-être été supprimée ou l'URL est incorrecte.
      </p>

      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', justifyContent: 'center' }}>
        <button
          onClick={() => navigate(-1)}
          style={{ padding: '12px 24px', borderRadius: 10, border: '1.5px solid #e0e0e0', background: 'white', color: '#333', fontWeight: 600, cursor: 'pointer', fontSize: '0.9rem' }}
        >
          ← Retour
        </button>
        <button
          onClick={() => navigate('/')}
          style={{ padding: '12px 24px', borderRadius: 10, border: 'none', background: '#C00000', color: 'white', fontWeight: 700, cursor: 'pointer', fontSize: '0.9rem' }}
        >
          Retour à l'accueil
        </button>
      </div>
    </div>
  )
}

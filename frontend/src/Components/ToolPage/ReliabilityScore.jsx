// ReliabilityScore.jsx — Indice de fiabilité affiché dans ToolPage

export default function ReliabilityScore({ tool }) {
  const score   = tool.reliability_score ?? null
  const verified = !!tool.is_verified

  // Couleur selon score
  const scoreColor = score === null ? '#aaa'
    : score >= 70 ? '#16a34a'
    : score >= 40 ? '#d97706'
    : '#dc2626'

  const scoreBg = score === null ? '#f3f4f6'
    : score >= 70 ? 'rgba(34,197,94,0.08)'
    : score >= 40 ? 'rgba(245,158,11,0.08)'
    : 'rgba(220,38,38,0.08)'

  const scoreLabel = score === null ? 'Non évalué'
    : score >= 70 ? 'Fiable'
    : score >= 40 ? 'Modéré'
    : 'À vérifier'

  const metrics = [
    { key: 'has_https',          icon: '🔒', label: 'HTTPS sécurisé'          },
    { key: 'has_privacy_policy', icon: '📄', label: 'Politique de conf.'       },
    { key: 'company_info',       icon: '🏢', label: 'Infos éditeur'            },
    { key: 'support_available',  icon: '💬', label: 'Support disponible'       },
  ]

  const available = metrics.filter(m => tool[m.key])
  const missing   = metrics.filter(m => !tool[m.key])

  return (
    <section id="tool-reliability" style={{ margin: '0 0 8px' }}>
      <h2 className="tp-section-title">Indice de fiabilité</h2>

      <div style={{
        display: 'flex', gap: 16, flexWrap: 'wrap', alignItems: 'stretch',
      }}>

        {/* Score principal */}
        <div style={{
          background: scoreBg,
          border: `1.5px solid ${scoreColor}33`,
          borderRadius: 16, padding: '20px 28px',
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          minWidth: 130, gap: 4,
        }}>
          <div style={{ fontSize: '2.4rem', fontWeight: 800, color: scoreColor, lineHeight: 1 }}>
            {score !== null ? score : '—'}
          </div>
          <div style={{ fontSize: '.72rem', fontWeight: 700, color: scoreColor, letterSpacing: '.05em', textTransform: 'uppercase' }}>
            {scoreLabel}
          </div>
          {score !== null && (
            <div style={{ fontSize: '.7rem', color: '#aaa', marginTop: 2 }}>sur 100</div>
          )}
        </div>

        {/* Métriques */}
        <div style={{ flex: 1, minWidth: 200 }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 8 }}>
            {metrics.map(m => {
              const ok = !!tool[m.key]
              return (
                <div key={m.key} style={{
                  display: 'flex', alignItems: 'center', gap: 8,
                  padding: '9px 12px', borderRadius: 10,
                  background: ok ? 'rgba(34,197,94,0.06)' : 'rgba(0,0,0,0.03)',
                  border: `1px solid ${ok ? 'rgba(34,197,94,0.2)' : '#e5e5e5'}`,
                }}>
                  <span style={{ fontSize: '1rem' }}>{m.icon}</span>
                  <span style={{ fontSize: '.8rem', fontWeight: 600, color: ok ? '#15803d' : '#aaa', flex: 1 }}>
                    {m.label}
                  </span>
                  <span style={{
                    fontSize: '.7rem', fontWeight: 700,
                    color: ok ? '#16a34a' : '#d1d5db',
                  }}>
                    {ok ? '✓' : '✗'}
                  </span>
                </div>
              )
            })}
          </div>

          {/* Badge vérifié */}
          {verified && (
            <div style={{
              marginTop: 10, display: 'inline-flex', alignItems: 'center', gap: 6,
              background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.25)',
              borderRadius: 99, padding: '5px 12px',
              fontSize: '.78rem', fontWeight: 700, color: '#15803d',
            }}>
              <svg width="12" height="12" viewBox="0 0 24 24" fill="#16a34a">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
              </svg>
              Vérifié par l'équipe MapAI
            </div>
          )}

          {/* Dernière vérif */}
          {tool.last_checked && (
            <div style={{ fontSize: '.72rem', color: '#bbb', marginTop: 6 }}>
              Dernière vérification : {new Date(tool.last_checked).toLocaleDateString('fr-FR')}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

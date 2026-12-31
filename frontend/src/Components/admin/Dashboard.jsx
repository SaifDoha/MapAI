import { useState, useEffect } from 'react'
import API_BASE from '../../config'

export default function Dashboard() {
  const [stats, setStats] = useState(null)

  useEffect(() => {
    fetch(`${API_BASE}/Stats.php`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setStats(data))
  }, [])

  if (!stats) return <div className="admin-page"><p style={{ color: '#999' }}>Loading...</p></div>

  return (
    <div className="admin-page">
      <h2 className="admin-title">Dashboard</h2>
      <p className="admin-subtitle">Platform overview</p>

      {/* ── Chiffres clés ── */}
      <div className="admin-stats-grid">
        <div className="admin-stat-card">
          <div className="admin-stat-label">Total Tools</div>
          <div className="admin-stat-num">{stats.total_tools}</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-label">Total Users</div>
          <div className="admin-stat-num">{stats.total_users}</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-label">Comments</div>
          <div className="admin-stat-num">{stats.total_comments}</div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-label">Pending Tools</div>
          <div className="admin-stat-num" style={{ color: stats.pending_tools > 0 ? '#d97706' : 'inherit' }}>
            {stats.pending_tools}
          </div>
        </div>
        <div className="admin-stat-card">
          <div className="admin-stat-label">Flagged Comments</div>
          <div className="admin-stat-num" style={{ color: stats.flagged_comments > 0 ? '#dc2626' : 'inherit' }}>
            {stats.flagged_comments}
          </div>
        </div>
      </div>

      {/* ── Top Tools (score semaine) ── */}
      <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#111', margin: '2rem 0 1rem' }}>
        🔥 Top Tools — semaine en cours
      </h3>
      <div className="admin-card">
        {stats.top_tools.length === 0 ? (
          <div className="admin-empty-state">
            <strong>Aucun classement pour le moment</strong>
            <p>Les outils apparaîtront ici quand les vues et favoris de la semaine seront enregistrés.</p>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Tool</th>
                <th>Views (semaine)</th>
                <th>Saves (semaine)</th>
                <th>Score</th>
              </tr>
            </thead>
            <tbody>
              {stats.top_tools.map((t, i) => (
                <tr key={i}>
                  <td style={{ color: '#888', fontWeight: 600 }}>{i + 1}</td>
                  <td><div className="admin-tool-name">{t.name}</div></td>
                  <td>{Number(t.views).toLocaleString()}</td>
                  <td>{Number(t.favorite_count).toLocaleString()}</td>
                  <td>
                    <span style={{
                      background: '#fef3c7',
                      color: '#92400e',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      fontWeight: 700,
                      fontSize: '0.85rem'
                    }}>
                      {Number(t.week_score).toFixed(2)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* ── New Tools ── */}
      <h3 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#111', margin: '2rem 0 1rem' }}>
        ✨ New Tools — derniers ajouts
      </h3>
      <div className="admin-card">
        {!stats.new_tools || stats.new_tools.length === 0 ? (
          <div className="admin-empty-state">
            <strong>Aucun outil récent</strong>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Tool</th>
                <th>Pricing</th>
                <th>Rating</th>
                <th>Ajouté le</th>
              </tr>
            </thead>
            <tbody>
              {stats.new_tools.map((t, i) => (
                <tr key={i}>
                  <td style={{ color: '#888', fontWeight: 600 }}>{i + 1}</td>
                  <td><div className="admin-tool-name">{t.name}</div></td>
                  <td>{t.pricing_label || '—'}</td>
                  <td>{t.rating ? `⭐ ${Number(t.rating).toFixed(1)}` : '—'}</td>
                  <td style={{ color: '#666', fontSize: '0.85rem' }}>
                    {new Date(t.created_at).toLocaleDateString('fr-FR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  )
}
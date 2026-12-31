import { useState, useEffect } from 'react'
import API_BASE from '../../config'

const API = `${API_BASE}/Comments.php`

export default function Comments() {
  const [comments, setComments] = useState([])

  function load() {
    fetch(API, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setComments(data))
  }

  useEffect(() => { load() }, [])

  function handleAction(id, action) {
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ id, action })
    }).then(() => load())
  }

  return (
    <div className="admin-page">
      <h2 className="admin-title">Comments</h2>
      <p className="admin-subtitle">{comments.length} total comments — flagged ones appear first</p>

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>User</th>
              <th>Tool</th>
              <th>Comment</th>
              <th>Rating</th>
              <th>Status</th>
              <th>Date</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {comments.map(c => (
              <tr key={c.id}>
                <td>#{c.id}</td>
                <td><div className="admin-tool-name">{c.username}</div></td>
                <td style={{ color: '#666', fontSize: '0.85rem' }}>{c.tool_name}</td>
                <td style={{ maxWidth: '260px', fontSize: '0.85rem', color: '#444' }}>
                  {c.content.length > 80 ? c.content.slice(0, 80) + '...' : c.content}
                </td>
                <td>{c.rating ? `${'★'.repeat(c.rating)}` : '—'}</td>
                <td>
                  <span className={`admin-badge ${c.is_flagged == 1 ? 'admin-badge--rejected' : 'admin-badge--active'}`}>
                    {c.is_flagged == 1 ? 'flagged' : 'ok'}
                  </span>
                </td>
                <td style={{ color: '#999', fontSize: '0.82rem' }}>
                  {new Date(c.created_at).toLocaleDateString()}
                </td>
                <td>
                  <div className="admin-actions">
                    {c.is_flagged == 1 &&
                      <button className="admin-btn admin-btn--approve" onClick={() => handleAction(c.id, 'unflag')}>Unflag</button>
                    }
                    <button className="admin-btn admin-btn--delete" onClick={() => handleAction(c.id, 'delete')}>Delete</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}

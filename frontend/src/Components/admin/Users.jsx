import { useState, useEffect } from 'react'
import API_BASE from '../../config'

const API = `${API_BASE}/Users.php`

export default function Users() {
  const [users, setUsers] = useState([])
  const [error, setError] = useState('')

  function loadUsers() {
    fetch(API, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setUsers(data))
  }

  useEffect(() => { loadUsers() }, [])

  async function handleAction(id, action) {
    if (action === 'delete' && !window.confirm('Supprimer cet utilisateur ?')) return
    setError('')
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ id, action })
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok || data.success === false) throw new Error(data.message || 'Action impossible.')
      loadUsers()
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="admin-page">
      <h2 className="admin-title">Users</h2>
      <p className="admin-subtitle">{users.length} registered accounts</p>
      {error && <div className="admin-card" style={{ padding: '10px 14px', marginBottom: 12, color: '#b91c1c', borderColor: '#fecaca', background: '#fef2f2' }}>{error}</div>}

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Status</th>
              <th>Joined</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.id}>
                <td>#{user.id}</td>
                <td><div className="admin-tool-name">{user.username}</div></td>
                <td style={{ color: '#666', fontSize: '0.85rem' }}>{user.email}</td>
                <td>
                  <span className={`admin-badge admin-badge--${user.role}`}>
                    {user.role}
                  </span>
                </td>
                <td>
                  <span className={`admin-badge ${user.is_active == 1 ? 'admin-badge--active' : 'admin-badge--rejected'}`}>
                    {user.is_active == 1 ? 'active' : 'suspended'}
                  </span>
                </td>
                <td style={{ color: '#999', fontSize: '0.82rem' }}>
                  {new Date(user.created_at).toLocaleDateString()}
                </td>
                <td>
                  <div className="admin-actions">
                    {user.is_active == 1
                      ? <button className="admin-btn admin-btn--reject" onClick={() => handleAction(user.id, 'suspend')}>Suspend</button>
                      : <button className="admin-btn admin-btn--approve" onClick={() => handleAction(user.id, 'activate')}>Activate</button>
                    }
                    <button className="admin-btn admin-btn--delete" onClick={() => handleAction(user.id, 'delete')}>Delete</button>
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


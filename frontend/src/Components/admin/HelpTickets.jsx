import { useState, useEffect } from 'react'
import API_BASE from '../../config'

const STATUS_COLORS = {
  open:     { bg: 'rgba(59,130,246,.1)',   color: '#2563eb', label: 'Ouvert'    },
  pending:  { bg: 'rgba(245,158,11,.1)',   color: '#d97706', label: 'En attente' },
  resolved: { bg: 'rgba(34,197,94,.1)',    color: '#16a34a', label: 'Résolu'    },
  closed:   { bg: 'rgba(34,197,94,.1)',    color: '#16a34a', label: 'Résolu'    },
}

function StatusBadge({ status }) {
  const s = STATUS_COLORS[status] || STATUS_COLORS.open
  return (
    <span style={{
      fontSize: '.72rem', fontWeight: 600, padding: '3px 9px', borderRadius: 99,
      background: s.bg, color: s.color,
    }}>
      {s.label}
    </span>
  )
}

function TicketRow({ ticket, onRefresh }) {
  const [open, setOpen]       = useState(false)
  const [reply, setReply]     = useState('')
  const [sending, setSending] = useState(false)
  const [detail, setDetail]   = useState(null)
  const [deleting, setDeleting] = useState(false)

  function loadDetail() {
    if (detail) return
    fetch(`${API_BASE}/help/index.php?id=${ticket.id}`, { credentials: 'include' })
      .then(r => r.json())
      .then(setDetail)
      .catch(() => {})
  }

  function toggle() {
    if (!open) loadDetail()
    setOpen(o => !o)
  }

  async function sendReply() {
    if (!reply.trim()) return
    setSending(true)
    try {
      const res = await fetch(`${API_BASE}/help/index.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'reply', ticket_id: ticket.id, message: reply }),
      })
      const data = await res.json()
      if (data.success) {
        setReply('')
        setDetail(null) // force reload
        loadDetail()
        onRefresh()
      }
    } catch {}
    setSending(false)
  }

  async function changeStatus(newStatus) {
    await fetch(`${API_BASE}/help/index.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ action: 'update_status', ticket_id: ticket.id, status: newStatus }),
    }).catch(() => {})
    onRefresh()
  }


  async function deleteTicket() {
    if (!window.confirm('Supprimer ce ticket et toutes ses reponses ?')) return
    setDeleting(true)
    await fetch(`${API_BASE}/help/index.php`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ action: 'delete_ticket', ticket_id: ticket.id }),
    }).catch(() => {})
    setDeleting(false)
    onRefresh()
  }

  const isGuest = !ticket.user_id

  return (
    <>
      <tr style={{ cursor: 'pointer', background: open ? '#fffaf9' : '' }} onClick={toggle}>
        <td style={{ color: '#999', fontSize: '.8rem' }}>#{ticket.id}</td>
        <td>
          <div style={{ fontWeight: 600, fontSize: '.88rem', color: '#111' }}>{ticket.subject}</div>
          <div style={{ fontSize: '.73rem', color: '#aaa' }}>
            {isGuest ? `${ticket.guest_name} (visiteur)` : `${ticket.user_name || ticket.user_email}`}
          </div>
        </td>
        <td>
          <span style={{
            fontSize: '.75rem', padding: '2px 8px', borderRadius: 99,
            background: '#f3f4f6', color: '#555',
          }}>
            {ticket.type || 'Autre'}
          </span>
        </td>
        <td><StatusBadge status={ticket.status} /></td>
        <td style={{ color: '#999', fontSize: '.78rem' }}>
          {new Date(ticket.created_at).toLocaleDateString('fr-FR')}
        </td>
        <td style={{ color: '#999', fontSize: '.78rem' }}>
          {ticket.reply_count > 0
            ? `${ticket.reply_count} réponse${ticket.reply_count > 1 ? 's' : ''}`
            : <span style={{ color: '#f59e0b' }}>Sans réponse</span>
          }
        </td>
        <td onClick={e => e.stopPropagation()}>
          <div style={{ display: 'flex', gap: 6 }}>
            {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
              <button
                onClick={() => changeStatus('resolved')}
                style={{ padding: '4px 10px', borderRadius: 7, border: '1px solid #bbf7d0', background: '#f0fdf4', color: '#16a34a', fontSize: '.75rem', cursor: 'pointer', fontWeight: 600 }}
              >
                Résoudre
              </button>
            )}
            <button
              onClick={deleteTicket}
              disabled={deleting}
              style={{ padding: '4px 10px', borderRadius: 7, border: '1px solid #fecaca', background: '#fff1f2', color: '#dc2626', fontSize: '.75rem', cursor: 'pointer', fontWeight: 600 }}
            >
              {deleting ? 'Suppression...' : 'Supprimer'}
            </button>
          </div>
        </td>
      </tr>

      {/* Panneau détail */}
      {open && (
        <tr style={{ background: '#fffaf9' }}>
          <td colSpan={7} style={{ padding: '0 20px 20px' }}>
            <div style={{ background: '#fff', border: '1px solid #ffe4e4', borderRadius: 12, padding: '1rem', marginTop: 4 }}>

              {/* Contact */}
              <div style={{ display: 'flex', gap: '2rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
                <div>
                  <div style={{ fontSize: '.72rem', color: '#aaa', marginBottom: 2 }}>Contact</div>
                  <div style={{ fontSize: '.85rem', color: '#111', fontWeight: 600 }}>
                    {isGuest ? ticket.guest_name : (ticket.user_name || 'Utilisateur')}
                  </div>
                  <div style={{ fontSize: '.8rem', color: '#C00000' }}>
                    {isGuest ? ticket.guest_email : ticket.user_email}
                  </div>
                </div>
                {ticket.type === 'Soumission d\'outil' && ticket.tool_name && (
                  <div>
                    <div style={{ fontSize: '.72rem', color: '#aaa', marginBottom: 2 }}>Outil concerné</div>
                    <div style={{ fontSize: '.85rem', color: '#111', fontWeight: 600 }}>{ticket.tool_name}</div>
                  </div>
                )}
              </div>

              {/* Message original */}
              <div style={{ background: '#fafafa', borderRadius: 8, padding: '10px 14px', fontSize: '.83rem', color: '#444', lineHeight: 1.6, marginBottom: '1rem' }}>
                <div style={{ fontWeight: 600, color: '#111', marginBottom: 4, fontSize: '.78rem' }}>MESSAGE ORIGINAL</div>
                {ticket.description}
              </div>

              {/* Fil de conversation */}
              {detail?.replies?.map((r, i) => (
                <div key={i} style={{
                  background: r.is_admin ? 'rgba(192,0,0,0.04)' : '#f0f7ff',
                  border: `1px solid ${r.is_admin ? 'rgba(192,0,0,0.12)' : 'rgba(59,130,246,0.15)'}`,
                  borderRadius: 8, padding: '8px 12px',
                  fontSize: '.83rem', color: '#333', lineHeight: 1.6, marginBottom: 6,
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 3 }}>
                    <strong style={{ fontSize: '.75rem', color: r.is_admin ? '#C00000' : '#2563eb' }}>
                      {r.is_admin ? 'Vous (Admin)' : `${ticket.guest_name || ticket.user_name}`}
                    </strong>
                    <span style={{ fontSize: '.72rem', color: '#bbb' }}>
                      {new Date(r.created_at).toLocaleString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  {r.message}
                </div>
              ))}

              {/* Zone de réponse */}
              {ticket.status !== 'closed' && (
                <div style={{ marginTop: '1rem' }}>
                  <div style={{ fontSize: '.78rem', fontWeight: 600, color: '#555', marginBottom: 6 }}>
                    Répondre au ticket
                  </div>
                  <textarea
                    value={reply}
                    onChange={e => setReply(e.target.value)}
                    placeholder="Écrivez votre réponse… L'utilisateur sera notifié automatiquement."
                    style={{
                      width: '100%', padding: '10px 12px', borderRadius: 10,
                      border: '1px solid #e0e0e0', fontSize: '.85rem',
                      fontFamily: 'inherit', minHeight: 80, resize: 'vertical',
                      outline: 'none', boxSizing: 'border-box',
                    }}
                    onFocus={e => e.target.style.borderColor = '#C00000'}
                    onBlur={e => e.target.style.borderColor = '#e0e0e0'}
                  />
                  <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
                    <button
                      onClick={sendReply}
                      disabled={sending || !reply.trim()}
                      style={{
                        padding: '8px 20px', borderRadius: 8, border: 'none',
                        background: '#C00000', color: '#fff',
                        fontSize: '.83rem', fontWeight: 600, cursor: 'pointer',
                        opacity: sending || !reply.trim() ? .5 : 1,
                        transition: 'opacity .2s',
                      }}
                    >
                      {sending ? 'Envoi…' : 'Envoyer la réponse'}
                    </button>
                    <button
                      onClick={() => { sendReply().then(() => changeStatus('resolved')) }}
                      disabled={sending || !reply.trim()}
                      style={{
                        padding: '8px 20px', borderRadius: 8,
                        border: '1px solid #bbf7d0', background: '#f0fdf4',
                        color: '#16a34a', fontSize: '.83rem', fontWeight: 600, cursor: 'pointer',
                        opacity: sending || !reply.trim() ? .5 : 1,
                      }}
                    >
                      Répondre & Résoudre
                    </button>
                  </div>
                  <p style={{ fontSize: '.72rem', color: '#aaa', marginTop: 6 }}>
                    Une notification sera envoyée à l'utilisateur et une réponse par email sera générée.
                  </p>
                </div>
              )}
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export default function HelpTickets() {
  const [tickets, setTickets]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [filter, setFilter]     = useState('all') // 'all' | 'open' | 'pending' | 'resolved'

  function load() {
    setLoading(true)
    fetch(`${API_BASE}/help/index.php?admin=1`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => { if (Array.isArray(data)) setTickets(data) })
      .catch(() => {})
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const counts = {
    all:      tickets.length,
    open:     tickets.filter(t => t.status === 'open').length,
    pending:  tickets.filter(t => t.status === 'pending').length,
    resolved: tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length,
  }

  const noReply = tickets.filter(t => t.reply_count === 0 && t.status !== 'closed' && t.status !== 'resolved').length

  const filtered = filter === 'all'
    ? tickets
    : filter === 'resolved'
      ? tickets.filter(t => t.status === 'resolved' || t.status === 'closed')
      : tickets.filter(t => t.status === filter)

  return (
    <div className="admin-page">
      <h2 className="admin-title">Tickets d'aide</h2>
      <p className="admin-subtitle">
        {tickets.length} ticket{tickets.length > 1 ? 's' : ''}
        {noReply > 0 && <span style={{ color: '#f59e0b', marginLeft: 8 }}>{noReply} sans réponse</span>}
      </p>

      {/* Filtres */}
      <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        {[
          { key: 'all',      label: `Tous (${counts.all})`          },
          { key: 'open',     label: `Ouverts (${counts.open})`      },
          { key: 'pending',  label: `En attente (${counts.pending})` },
          { key: 'resolved', label: `Résolus (${counts.resolved})`  },
        ].map(f => (
          <button
            key={f.key}
            onClick={() => setFilter(f.key)}
            style={{
              padding: '5px 14px', borderRadius: 99, fontSize: '.8rem', fontWeight: 600,
              border: `1.5px solid ${filter === f.key ? '#C00000' : '#e5e7eb'}`,
              background: filter === f.key ? 'rgba(192,0,0,0.07)' : '#fff',
              color: filter === f.key ? '#C00000' : '#666',
              cursor: 'pointer',
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#999' }}>Chargement…</div>
      ) : filtered.length === 0 ? (
        <div className="admin-card" style={{ padding: '40px', textAlign: 'center', color: '#999' }}>
          Aucun ticket dans cette catégorie.
        </div>
      ) : (
        <div className="admin-card">
          <table className="admin-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Sujet</th>
                <th>Type</th>
                <th>Statut</th>
                <th>Date</th>
                <th>Réponses</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(t => (
                <TicketRow key={t.id} ticket={t} onRefresh={load} />
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
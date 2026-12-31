import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../context/NotificationContext'
import { useAuth } from '../context/AuthContext'
import Header from '../Components/header'
import Footer from '../Components/footer'

const ICONS = {
  ticket_reply:          { emoji: '💬', color: '#3b82f6', bg: '#dbeafe', label: 'Réponse à votre demande' },
  suggestion_approved:   { emoji: '✅', color: '#16a34a', bg: '#dcfce7', label: 'Outil approuvé' },
  suggestion_rejected:   { emoji: '❌', color: '#dc2626', bg: '#fee2e2', label: 'Outil refusé' },
  suggestion_pending:    { emoji: '⏳', color: '#d97706', bg: '#fef3c7', label: 'En cours de révision' },
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return "À l'instant"
  if (m < 60) return `Il y a ${m} min`
  const h = Math.floor(m / 60)
  if (h < 24) return `Il y a ${h}h`
  const d = Math.floor(h / 24)
  if (d < 30) return `Il y a ${d}j`
  return new Date(dateStr).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' })
}

function getLinkForNotif(notif) {
  if (notif.link) return notif.link
  switch (notif.type) {
    case 'ticket_reply':        return '/Aide/mes-tickets'
    case 'suggestion_approved': return '/explorer'
    case 'suggestion_rejected': return '/notifications'
    case 'suggestion_pending':  return '/notifications'
    default:                    return '/'
  }
}

export default function UserNotificationsPage() {
  const { user } = useAuth()
  const { notifications, unreadCount, markAllRead, markRead, deleteNotification, refetch } = useNotifications()
  const navigate = useNavigate()
  const [filter, setFilter] = useState('all')
  const [markingAll, setMarkingAll] = useState(false)
  const [expandedId, setExpandedId] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  useEffect(() => {
    refetch()
  }, [])

  if (!user) {
    return (
      <>
        <Header />
        <main style={{ minHeight: '60vh', display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: '3rem' }}>🔒</div>
          <h2 style={{ color: '#111', fontWeight: 700 }}>Connexion requise</h2>
          <p style={{ color: '#666' }}>Vous devez être connecté pour voir vos notifications.</p>
          <button onClick={() => navigate('/login?redirect=/notifications')} style={{ padding: '10px 24px', background: '#C00000', color: '#fff', border: 'none', borderRadius: 10, fontWeight: 600, cursor: 'pointer', fontSize: '0.95rem' }}>
            Se connecter
          </button>
        </main>
        <Footer />
      </>
    )
  }

  const filtered = notifications.filter(n => {
    if (filter === 'unread') return !n.read_at
    if (filter === 'read')   return !!n.read_at
    return true
  })

  const handleClick = (notif) => {
    markRead(notif.id)
    setExpandedId(prev => prev === notif.id ? null : notif.id)
  }

  const handleMarkAll = async () => {
    setMarkingAll(true)
    await markAllRead()
    setMarkingAll(false)
  }


  const handleDelete = async (event, id) => {
    event.stopPropagation()
    if (!window.confirm('Supprimer cette notification ?')) return
    setDeletingId(id)
    await deleteNotification(id)
    setDeletingId(null)
  }

  return (
    <>
      <Header />
      <main style={{ minHeight: '70vh', background: '#f6f7f9', padding: '40px 20px' }}>
        <div style={{ maxWidth: 700, margin: '0 auto' }}>

          {/* En-tête */}
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 28 }}>
            <div>
              <h1 style={{ margin: 0, fontSize: '1.7rem', fontWeight: 800, color: '#111', letterSpacing: '-0.02em' }}>
                🔔 Mes Notifications
              </h1>
              <p style={{ margin: '6px 0 0', color: '#666', fontSize: '0.9rem' }}>
                Suivez les réponses admin à vos soumissions et demandes d'aide
              </p>
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAll}
                disabled={markingAll}
                style={{
                  padding: '9px 18px', background: '#fff', border: '1.5px solid #C00000',
                  borderRadius: 10, color: '#C00000', fontWeight: 700, cursor: 'pointer',
                  fontSize: '0.85rem', transition: 'all 0.18s'
                }}
                onMouseEnter={e => { e.currentTarget.style.background = '#C00000'; e.currentTarget.style.color = '#fff' }}
                onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#C00000' }}
              >
                {markingAll ? 'Marquage...' : `Tout marquer lu (${unreadCount})`}
              </button>
            )}
          </div>

          {/* Filtres */}
          <div style={{ display: 'flex', gap: 8, marginBottom: 20 }}>
            {[
              { key: 'all',    label: 'Toutes', count: notifications.length },
              { key: 'unread', label: 'Non lues', count: unreadCount },
              { key: 'read',   label: 'Lues', count: notifications.length - unreadCount },
            ].map(f => (
              <button
                key={f.key}
                onClick={() => setFilter(f.key)}
                style={{
                  padding: '7px 16px', border: 'none', borderRadius: 99, cursor: 'pointer',
                  fontWeight: 600, fontSize: '0.82rem', transition: 'all 0.15s',
                  background: filter === f.key ? '#C00000' : '#fff',
                  color: filter === f.key ? '#fff' : '#555',
                  boxShadow: filter === f.key ? '0 2px 8px rgba(192,0,0,0.25)' : '0 1px 3px rgba(0,0,0,0.06)',
                }}
              >
                {f.label}
                <span style={{
                  marginLeft: 6, background: filter === f.key ? 'rgba(255,255,255,0.25)' : '#f0f0f0',
                  color: filter === f.key ? '#fff' : '#888',
                  padding: '1px 7px', borderRadius: 99, fontSize: '0.75rem'
                }}>{f.count}</span>
              </button>
            ))}
          </div>

          {/* Liste */}
          {filtered.length === 0 ? (
            <div style={{
              background: '#fff', borderRadius: 16, padding: '60px 24px',
              textAlign: 'center', border: '1px solid #e5e5e5',
              boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
            }}>
              <div style={{ fontSize: '3rem', marginBottom: 12 }}>
                {filter === 'unread' ? '✅' : '🔔'}
              </div>
              <h3 style={{ margin: '0 0 8px', color: '#111', fontWeight: 700 }}>
                {filter === 'unread' ? 'Tout est à jour !' : 'Aucune notification'}
              </h3>
              <p style={{ margin: 0, color: '#888', fontSize: '0.88rem' }}>
                {filter === 'unread'
                  ? 'Vous avez lu toutes vos notifications.'
                  : 'Les réponses admin et mises à jour apparaîtront ici.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {filtered.map(n => {
                const info = ICONS[n.type] || { emoji: '📬', color: '#6b7280', bg: '#f3f4f6', label: 'Notification' }
                const isUnread = !n.read_at
                const isExpanded = expandedId === n.id
                const readState = isUnread ? 'A lire' : 'Lu'
                return (
                  <div
                    key={n.id}
                    onClick={() => handleClick(n)}
                    style={{
                      display: 'flex', gap: 14, alignItems: 'flex-start',
                      background: isUnread ? '#fff' : '#fafafa',
                      border: isUnread ? '1.5px solid #fce4e4' : '1px solid #e8e8e8',
                      borderLeft: `4px solid ${info.color}`,
                      borderRadius: 14, padding: '16px 18px',
                      cursor: 'pointer', transition: 'all 0.18s',
                      boxShadow: isUnread ? '0 2px 10px rgba(192,0,0,0.07)' : '0 1px 3px rgba(0,0,0,0.04)',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-1px)'; e.currentTarget.style.boxShadow = '0 6px 20px rgba(0,0,0,0.09)' }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = isUnread ? '0 2px 10px rgba(192,0,0,0.07)' : '0 1px 3px rgba(0,0,0,0.04)' }}
                  >
                    {/* Icône */}
                    <div style={{
                      width: 44, height: 44, borderRadius: 12, background: info.bg,
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: '1.3rem', flexShrink: 0
                    }}>
                      {info.emoji}
                    </div>

                    {/* Contenu */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8, marginBottom: 4 }}>
                        <span style={{
                          fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase',
                          letterSpacing: '0.06em', color: info.color, background: info.bg,
                          padding: '2px 8px', borderRadius: 6
                        }}>
                          {info.label}
                        </span>
                        <span style={{
                          fontSize: '0.7rem', fontWeight: 700, color: isUnread ? '#C00000' : '#6b7280',
                          background: isUnread ? '#fff1f1' : '#f3f4f6', padding: '2px 8px', borderRadius: 6
                        }}>
                          {readState}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: '#aaa', whiteSpace: 'nowrap', flexShrink: 0 }}>
                          {timeAgo(n.created_at)}
                        </span>
                      </div>
                      <p style={{
                        margin: 0, fontSize: '0.88rem', lineHeight: 1.5,
                        fontWeight: isUnread ? 600 : 400, color: isUnread ? '#111' : '#444',
                      }}>
                        {n.title}
                      </p>
                      {isExpanded && n.body && (
                        <div style={{
                          marginTop: 10, padding: '10px 12px', background: '#fff',
                          border: '1px solid #eee', borderRadius: 10,
                          color: '#444', fontSize: '0.84rem', lineHeight: 1.6,
                          whiteSpace: 'pre-wrap'
                        }}>
                          <strong style={{ display: 'block', color: '#111', marginBottom: 4 }}>Pourquoi ?</strong>
                          {n.body}
                        </div>
                      )}
                      <div style={{ marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                        <span style={{ fontSize: '0.78rem', color: '#C00000', fontWeight: 600 }}>
                          Voir les détails →
                        </span>
                        {n.link && (
                          <button
                            type="button"
                            onClick={e => { e.stopPropagation(); markRead(n.id); navigate(getLinkForNotif(n)) }}
                            style={{ border: 'none', background: 'transparent', color: '#666', fontSize: '0.78rem', fontWeight: 600, cursor: 'pointer', padding: 0 }}
                          >
                            Ouvrir la page
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={e => handleDelete(e, n.id)}
                          disabled={deletingId === n.id}
                          style={{ border: 'none', background: 'transparent', color: '#dc2626', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer', padding: 0 }}
                        >
                          {deletingId === n.id ? 'Suppression...' : 'Supprimer'}
                        </button>
                        {isUnread && (
                          <span style={{
                            width: 7, height: 7, borderRadius: '50%', background: '#C00000',
                            display: 'inline-block'
                          }} />
                        )}
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}

          {/* Lien vers aide */}
          <div style={{ marginTop: 28, textAlign: 'center' }}>
            <button
              onClick={() => navigate('/Aide/mes-tickets')}
              style={{
                padding: '10px 22px', background: '#fff', border: '1.5px solid #e5e5e5',
                borderRadius: 10, color: '#555', fontWeight: 600, cursor: 'pointer',
                fontSize: '0.85rem', transition: 'all 0.18s'
              }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = '#C00000'; e.currentTarget.style.color = '#C00000' }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = '#e5e5e5'; e.currentTarget.style.color = '#555' }}
            >
              📩 Voir mes demandes d'aide
            </button>
          </div>
        </div>
      </main>
      <Footer />
    </>
  )
}

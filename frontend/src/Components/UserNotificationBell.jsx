import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useNavigate } from 'react-router-dom'
import { useNotifications } from '../context/NotificationContext'

const ICONS = {
  ticket_reply:          '💬',
  suggestion_approved:   '✅',
  suggestion_rejected:   '❌',
  suggestion_pending:    '⏳',
}

function getLinkForNotif(notif) {
  if (notif.link) return notif.link
  switch (notif.type) {
    case 'ticket_reply':        return '/Aide/mes-tickets'
    case 'suggestion_approved': return '/explorer'
    case 'suggestion_rejected': return '/notifications'
    case 'suggestion_pending':  return '/notifications'
    default:                    return '/notifications'
  }
}

function timeAgo(dateStr) {
  const diff = Date.now() - new Date(dateStr).getTime()
  const m = Math.floor(diff / 60000)
  if (m < 1)  return "À l'instant"
  if (m < 60) return `Il y a ${m} min`
  const h = Math.floor(m / 60)
  if (h < 24) return `Il y a ${h}h`
  return `Il y a ${Math.floor(h / 24)}j`
}

export default function UserNotificationBell() {
  const { notifications, unreadCount, markAllRead, markRead } = useNotifications()
  const [open, setOpen]       = useState(false)
  const [dropPos, setDropPos] = useState({})
  const bellRef    = useRef(null)
  const wrapperRef = useRef(null)
  const navigate   = useNavigate()

  useEffect(() => {
    function onOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onOutside)
    return () => document.removeEventListener('mousedown', onOutside)
  }, [])

  function handleOpen() {
    navigate('/notifications')
  }

  function handleClick(notif) {
    markRead(notif.id)
    setOpen(false)
    navigate(getLinkForNotif(notif))
  }

  function handleMarkAll(e) {
    e.stopPropagation()
    markAllRead()
  }

  function goTo(path) {
    setOpen(false)
    navigate(path)
  }

  return (
    <div ref={wrapperRef} style={{ position: 'relative' }}>
      <button
        ref={bellRef}
        onClick={handleOpen}
        aria-label="Notifications"
        style={{
          position: 'relative',
          background: unreadCount > 0 ? 'rgba(192,0,0,0.08)' : 'rgba(192,0,0,0.04)',
          border: `1px solid ${unreadCount > 0 ? 'rgba(192,0,0,0.25)' : 'rgba(192,0,0,0.12)'}`,
          borderRadius: '50%',
          width: 36, height: 36,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          cursor: 'pointer', transition: 'all .2s',
        }}
        onMouseEnter={e => { e.currentTarget.style.background = 'rgba(192,0,0,0.12)' }}
        onMouseLeave={e => { e.currentTarget.style.background = unreadCount > 0 ? 'rgba(192,0,0,0.08)' : 'rgba(192,0,0,0.04)' }}
      >
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
          stroke="#C00000" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        {unreadCount > 0 && (
          <span style={{
            position: 'absolute', top: -4, right: -4,
            background: '#C00000', color: '#fff',
            fontSize: '0.62rem', fontWeight: 800,
            borderRadius: '99px', minWidth: 17, height: 17,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            padding: '0 4px', border: '2px solid #fff',
            animation: 'bell-pulse 2s ease infinite',
          }}>
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      <style>{`
        @keyframes bell-pulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.15); }
        }
      `}</style>

      {open && createPortal(
        <div style={{
          position: 'fixed',
          top: dropPos.top,
          right: dropPos.right,
          width: 340,
          background: '#fff',
          border: '1px solid #ebebeb',
          borderRadius: 16,
          boxShadow: '0 12px 40px rgba(0,0,0,0.14)',
          zIndex: 9999,
          overflow: 'hidden',
        }}>
          {/* Header */}
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            padding: '14px 16px', borderBottom: '1px solid #f0f0f0',
            background: 'linear-gradient(135deg, #fff5f5, #fff)',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontWeight: 800, fontSize: '.9rem', color: '#111' }}>
                Notifications
              </span>
              {unreadCount > 0 && (
                <span style={{
                  background: '#C00000', color: '#fff', fontSize: '.7rem',
                  fontWeight: 700, padding: '2px 7px', borderRadius: 99
                }}>
                  {unreadCount} nouvelle{unreadCount > 1 ? 's' : ''}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={handleMarkAll}
                style={{ fontSize: '.73rem', color: '#C00000', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 600 }}
              >
                Tout marquer lu
              </button>
            )}
          </div>

          {/* Liste */}
          <div style={{ maxHeight: 320, overflowY: 'auto' }}>
            {notifications.length === 0 ? (
              <div style={{ padding: '32px 16px', textAlign: 'center', color: '#aaa', fontSize: '.85rem' }}>
                <div style={{ fontSize: '2rem', marginBottom: 8 }}>🔔</div>
                Aucune notification pour le moment
              </div>
            ) : notifications.slice(0, 8).map(n => (
              <div
                key={n.id}
                onClick={() => handleClick(n)}
                style={{
                  display: 'flex', gap: 10, padding: '11px 16px',
                  borderBottom: '1px solid #f7f7f7',
                  background: n.read_at ? '#fff' : 'rgba(192,0,0,0.03)',
                  cursor: 'pointer', transition: 'background .15s',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#fafafa'}
                onMouseLeave={e => e.currentTarget.style.background = n.read_at ? '#fff' : 'rgba(192,0,0,0.03)'}
              >
                <div style={{ fontSize: '1.2rem', flexShrink: 0, marginTop: 1 }}>
                  {ICONS[n.type] || '📬'}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{
                    fontSize: '.83rem', fontWeight: n.read_at ? 400 : 600,
                    color: '#111', lineHeight: 1.4,
                    overflow: 'hidden', textOverflow: 'ellipsis',
                    display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical',
                  }}>
                    {n.title}
                  </div>
                  <div style={{ fontSize: '.72rem', color: '#aaa', marginTop: 2 }}>
                    {timeAgo(n.created_at)}
                  </div>
                </div>
                {!n.read_at && (
                  <div style={{
                    width: 7, height: 7, borderRadius: '50%',
                    background: '#C00000', flexShrink: 0, marginTop: 5,
                  }} />
                )}
              </div>
            ))}
          </div>

          {/* Footer */}
          <div style={{ display: 'flex', borderTop: '1px solid #f0f0f0' }}>
            <div
              style={{ flex: 1, padding: '11px 16px', textAlign: 'center', fontSize: '.78rem', color: '#C00000', cursor: 'pointer', fontWeight: 600, transition: 'background .15s' }}
              onClick={() => goTo('/notifications')}
              onMouseEnter={e => e.currentTarget.style.background = '#fff5f5'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              Toutes mes notifs →
            </div>
            <div style={{ width: 1, background: '#f0f0f0' }} />
            <div
              style={{ flex: 1, padding: '11px 16px', textAlign: 'center', fontSize: '.78rem', color: '#666', cursor: 'pointer', fontWeight: 600, transition: 'background .15s' }}
              onClick={() => goTo('/Aide/mes-tickets')}
              onMouseEnter={e => e.currentTarget.style.background = '#f7f7f7'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              Mes demandes
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}

import { createContext, useContext, useState, useEffect, useCallback } from 'react'
import { useAuth } from './AuthContext'
import API_BASE from '../config'

const NotificationContext = createContext(null)

export function NotificationProvider({ children }) {
  const { user } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount]     = useState(0)

  const fetchNotifications = useCallback(() => {
    if (!user) {
      setNotifications([])
      setUnreadCount(0)
      return
    }
    fetch(`${API_BASE}/notifications/index.php`, { credentials: 'include' })
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`)
        const contentType = r.headers.get('content-type') || ''
        if (!contentType.includes('application/json')) throw new Error('Réponse non-JSON')
        return r.json()
      })
      .then(data => {
        if (Array.isArray(data)) {
          setNotifications(data)
          setUnreadCount(data.filter(n => !n.read_at).length)
        }
      })
      .catch(err => console.warn('[Notifications] Erreur fetch:', err))
  }, [user])

  // Polling toutes les 30 secondes quand l'utilisateur est connecté
  useEffect(() => {
    fetchNotifications()
    if (!user) return
    const interval = setInterval(fetchNotifications, 30000)
    return () => clearInterval(interval)
  }, [user, fetchNotifications])

  const markAllRead = async () => {
    try {
      await fetch(`${API_BASE}/notifications/index.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'mark_all_read' }),
      })
    } catch (err) {
      console.warn('[Notifications] Erreur mark_all_read:', err)
    }
    setNotifications(prev => prev.map(n => ({ ...n, read_at: n.read_at || new Date().toISOString() })))
    setUnreadCount(0)
  }

  const markRead = async (id) => {
    try {
      await fetch(`${API_BASE}/notifications/index.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'mark_read', id }),
      })
    } catch (err) {
      console.warn('[Notifications] Erreur mark_read:', err)
    }
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read_at: new Date().toISOString() } : n))
    setUnreadCount(prev => Math.max(0, prev - 1))
  }


  const deleteNotification = async (id) => {
    const removed = notifications.find(n => n.id === id)
    try {
      await fetch(`${API_BASE}/notifications/index.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'delete', id }),
      })
      setNotifications(prev => prev.filter(n => n.id !== id))
      if (removed && !removed.read_at) setUnreadCount(prev => Math.max(0, prev - 1))
    } catch (err) {
      console.warn('[Notifications] Erreur delete:', err)
    }
  }

  return (
    <NotificationContext.Provider value={{ notifications, unreadCount, markAllRead, markRead, deleteNotification, refetch: fetchNotifications }}>
      {children}
    </NotificationContext.Provider>
  )
}

export const useNotifications = () => useContext(NotificationContext)

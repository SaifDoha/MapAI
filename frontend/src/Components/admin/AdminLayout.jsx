import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useState, useEffect, useRef, useCallback } from 'react'
import { createPortal } from 'react-dom'
import API_BASE from '../../config'
import './admin.css'

function NotificationBell() {
  const [open, setOpen]               = useState(false)
  const [pendingSubmissions, setPendingSubmissions] = useState(0)
  const [openTickets, setOpenTickets] = useState(0)
  const [flaggedComments, setFlaggedComments] = useState(0)
  const [dropdownStyle, setDropdownStyle] = useState({})
  const [readItems, setReadItems]     = useState(new Set()) // IDs marqués lus localement
  const bellRef  = useRef(null)
  const wrapperRef = useRef(null)
  const dropdownRef = useRef(null)
  const navigate = useNavigate()

  const fetchData = useCallback(() => {
    fetch(`${API_BASE}/admin_ai/index.php`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        if (data.suggestions) {
          setPendingSubmissions(data.suggestions.filter(s => s.status === 'pending').length)
        }
      })
      .catch(() => {})

    fetch(`${API_BASE}/help/index.php?admin=1`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => {
        if (Array.isArray(data)) {
          setOpenTickets(data.filter(t => t.status === 'open' || t.status === 'pending').length)
        }
      })
      .catch(() => {})

    fetch(`${API_BASE}/Stats.php`, { credentials: 'include' })
      .then(r => r.json())
      .then(data => setFlaggedComments(data.flagged_comments || 0))
      .catch(() => {})
  }, [])

  useEffect(() => {
    fetchData()
    const interval = setInterval(fetchData, 60000)
    return () => clearInterval(interval)
  }, [fetchData])

  useEffect(() => {
    function onClickOutside(e) {
      const clickedBell = wrapperRef.current?.contains(e.target)
      const clickedDropdown = dropdownRef.current?.contains(e.target)
      if (!clickedBell && !clickedDropdown) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  function handleOpen() {
    if (!open && bellRef.current) {
      const rect = bellRef.current.getBoundingClientRect()
      setDropdownStyle({ top: rect.bottom + 8, left: rect.left })
    }
    setOpen(o => !o)
  }

  function go(path, key) {
    // Marquer cet item comme "vu" localement pour décrémenter le badge visuellement
    if (key) setReadItems(prev => new Set([...prev, key]))
    setOpen(false)
    navigate(path)
  }

  // Total avec soustraction des items déjà vus
  const total = pendingSubmissions + openTickets + flaggedComments

  // Les items vus comptent comme lus visuellement
  const visiblePending = readItems.has('submissions') ? 0 : pendingSubmissions
  const visibleTickets = readItems.has('tickets') ? 0 : openTickets
  const visibleComments = readItems.has('comments') ? 0 : flaggedComments
  const visibleTotal = visiblePending + visibleTickets + visibleComments

  return (
    <div ref={wrapperRef}>
      <button ref={bellRef} className="notif-bell" onClick={handleOpen} aria-label="Notifications">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
          stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
          <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
        </svg>
        {visibleTotal > 0 && <span className="notif-badge">{visibleTotal > 99 ? '99+' : visibleTotal}</span>}
      </button>

      {open && createPortal(
        <div ref={dropdownRef} className="notif-dropdown" style={{ top: dropdownStyle.top, left: dropdownStyle.left }}>
          <div className="notif-head">
            <span>Notifications Admin</span>
            {visibleTotal > 0 && <span className="notif-pill">{visibleTotal} en attente</span>}
          </div>

          {visibleTotal === 0 ? (
            <div className="notif-empty">
              <div style={{ fontSize: '1.5rem' }}>✅</div>
              <p style={{ margin: 0 }}>Tout est à jour !</p>
              <p style={{ margin: 0, fontSize: '0.78rem', color: '#bbb' }}>Aucune action requise</p>
            </div>
          ) : (
            <>
              {visiblePending > 0 && (
                <div className="notif-group">
                  <div className="notif-group-label">Soumissions d'outils</div>
                  <div className="notif-row" onClick={() => go('/admin/notifications?tab=submissions', 'submissions')}>
                    <div className="notif-row-left">
                      <span className="notif-dot" style={{ background: '#f59e0b' }} />
                      <div>
                        <div className="notif-row-name">{visiblePending} soumission{visiblePending > 1 ? 's' : ''} à traiter</div>
                        <div className="notif-row-sub">Approuver ou rejeter les outils soumis</div>
                      </div>
                    </div>
                    <span className="notif-arrow">→</span>
                  </div>
                </div>
              )}

              {visibleTickets > 0 && (
                <div className="notif-group">
                  <div className="notif-group-label">Tickets d'aide</div>
                  <div className="notif-row" onClick={() => go('/admin/notifications?tab=help', 'tickets')}>
                    <div className="notif-row-left">
                      <span className="notif-dot" style={{ background: '#ef4444' }} />
                      <div>
                        <div className="notif-row-name">{visibleTickets} ticket{visibleTickets > 1 ? 's' : ''} ouvert{visibleTickets > 1 ? 's' : ''}</div>
                        <div className="notif-row-sub">Répondre aux utilisateurs</div>
                      </div>
                    </div>
                    <span className="notif-arrow">→</span>
                  </div>
                </div>
              )}

              {visibleComments > 0 && (
                <div className="notif-group">
                  <div className="notif-group-label">Commentaires signalés</div>
                  <div className="notif-row" onClick={() => go('/admin/comments', 'comments')}>
                    <div className="notif-row-left">
                      <span className="notif-dot notif-dot--flagged" />
                      <div>
                        <div className="notif-row-name">{visibleComments} commentaire{visibleComments > 1 ? 's' : ''} à modérer</div>
                        <div className="notif-row-sub">Modération requise</div>
                      </div>
                    </div>
                    <span className="notif-arrow">→</span>
                  </div>
                </div>
              )}
            </>
          )}

          <div className="notif-footer-group">
            <div className="notif-footer" onClick={() => go('/admin/notifications?tab=help')}>Tickets d'aide</div>
            <div className="notif-footer" onClick={() => go('/admin/notifications?tab=submissions')}>Soumissions</div>
          </div>
        </div>,
        document.body
      )}
    </div>
  )
}

export default function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()

  function navClass(path) {
    const active = path === '/admin'
      ? location.pathname === '/admin'
      : location.pathname.startsWith(path)
    return 'admin-nav-link' + (active ? ' active' : '')
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-sidebar-top">
          <div className="admin-sidebar-logo">Map<span>AI</span> Admin</div>
          <NotificationBell />
        </div>

        <nav>
          <Link to="/admin"             className={navClass('/admin')}>Dashboard</Link>
          <Link to="/admin/tools"       className={navClass('/admin/tools')}>Outils</Link>
          <Link to="/admin/suggestions" className={navClass('/admin/suggestions')}>Suggestions</Link>
          <Link to="/admin/users"       className={navClass('/admin/users')}>Utilisateurs</Link>
          <Link to="/admin/categories"  className={navClass('/admin/categories')}>Catégories</Link>
          <Link to="/admin/notifications?tab=submissions" className={navClass('/admin/notifications')}>Notifications</Link>
          <Link to="/admin/comments"    className={navClass('/admin/comments')}>Commentaires</Link>
          <Link to="/admin/help"        className={navClass('/admin/help')}>Tickets d'aide</Link>
        </nav>

        <div style={{ marginTop: 'auto', padding: '24px 16px' }}>
          <button onClick={() => navigate('/')} className="admin-btn admin-btn--ghost" style={{ width: '100%' }}>
            ← Retour au site
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  )
}

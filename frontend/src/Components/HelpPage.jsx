import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import './HelpPage.css'
import Header from './header'
import Footer from './footer'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import API_BASE from '../config'

const FAQS = [
  { q: 'Comment soumettre un outil IA ?', a: 'Connectez-vous puis cliquez sur "Soumettre" dans le menu. Remplissez les 5 étapes du formulaire. Notre équipe vérifiera l\'outil avant publication.' },
  { q: 'Quel est le délai de réponse ?', a: 'Nous répondons généralement sous 24h en jours ouvrables. Les bugs critiques sont traités en priorité.' },
  { q: 'Comment suivre ma demande ?', a: 'Une fois connecté, retrouvez toutes vos demandes dans l\'onglet "Mes tickets" de cette page. Vous serez notifié par la cloche en haut à droite.' },
]

const STATUS_LABELS = {
  open:     { label: 'En cours',   cls: 'help-badge--open'     },
  pending:  { label: 'En attente', cls: 'help-badge--open'     },
  resolved: { label: 'Résolu',     cls: 'help-badge--resolved' },
  closed:   { label: 'Fermé',      cls: 'help-badge--closed'   },
}

// Transforme une erreur d'apiFetch en message lisible pour l'utilisateur
function friendlyError(err) {
  if (err.message === 'NETWORK') {
    return 'Impossible de joindre le serveur. Vérifiez votre connexion.'
  }
  return err.message || 'Une erreur est survenue.'
}

// Wrapper fetch sécurisé : vérifie le statut HTTP et le Content-Type JSON
async function apiFetch(url, options = {}) {
  let r
  try {
    r = await fetch(url, options)
  } catch (networkErr) {
    // Échec réseau réel : serveur inaccessible, CORS bloqué, etc.
    throw new Error('NETWORK')
  }

  const ct = r.headers.get('content-type') || ''
  let body = null
  if (ct.includes('application/json')) {
    body = await r.json().catch(() => null)
  }

  if (!r.ok) {
    // Le serveur a répondu mais avec une erreur (400/403/500...)
    // → on remonte le message JSON s'il existe, sinon le code HTTP.
    if (body && body.message) {
      const err = new Error(body.message)
      err.payload = body
      throw err
    }
    throw new Error(`HTTP ${r.status}`)
  }

  if (body === null) {
    throw new Error('Réponse non-JSON du serveur')
  }

  return body
}

// ── Formulaire visiteur (non connecté) ───────────────────
function GuestForm() {
  const [form, setForm]     = useState({ name: '', email: '', message: '' })
  const [status, setStatus] = useState(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  async function submit() {
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setStatus('error')
      setErrorMsg('Veuillez remplir tous les champs.')
      return
    }
    setLoading(true)
    try {
      const data = await apiFetch(`${API_BASE}/help/index.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, guest: true }),
      })
      if (data.success) setStatus('success')
      else { setStatus('error'); setErrorMsg(data.message || 'Une erreur est survenue.') }
    } catch (err) {
      console.warn('[HelpPage] GuestForm erreur:', err)
      setStatus('error')
      setErrorMsg(friendlyError(err))
    }
    setLoading(false)
  }

  if (status === 'success') {
    return (
      <div className="help-card" style={{ textAlign: 'center', padding: '2.5rem 1.5rem' }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>📬</div>
        <h2 style={{ fontWeight: 700, fontSize: '1.1rem', color: '#111', marginBottom: '.5rem' }}>
          Message envoyé !
        </h2>
        <p style={{ color: '#888', fontSize: '.88rem', lineHeight: 1.6 }}>
          Merci pour votre message. Nous vous répondrons à l'adresse <strong>{form.email}</strong> sous 24h.
        </p>
        <button
          className="help-submit-btn"
          style={{ marginTop: '1.5rem', maxWidth: 200 }}
          onClick={() => { setStatus(null); setForm({ name: '', email: '', message: '' }) }}
        >
          Nouveau message
        </button>
      </div>
    )
  }

  return (
    <div className="help-card">
      <h2 className="help-card-title">Nous contacter</h2>
      <p style={{ fontSize: '.83rem', color: '#888', marginBottom: '1.2rem', marginTop: '-.5rem' }}>
        Pas besoin de compte — laissez votre email et nous vous répondrons directement.
      </p>

      {status === 'error' && (
        <div className="help-alert help-alert--error">{errorMsg}</div>
      )}

      <div className="help-row2">
        <div className="help-field">
          <label>Votre nom *</label>
          <input value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="Prénom Nom" />
        </div>
        <div className="help-field">
          <label>Votre email *</label>
          <input type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="vous@exemple.com" />
        </div>
      </div>

      <div className="help-field">
        <label>Votre message *</label>
        <textarea
          value={form.message}
          onChange={e => setForm({ ...form, message: e.target.value })}
          placeholder="Décrivez votre question ou problème…"
          style={{ minHeight: 120 }}
        />
      </div>

      <button className="help-submit-btn" onClick={submit} disabled={loading}>
        {loading ? 'Envoi…' : 'Envoyer le message'}
      </button>

      <p style={{ fontSize: '.75rem', color: '#bbb', marginTop: '.75rem', textAlign: 'center' }}>
        Vous avez un compte ?{' '}
        <a href={`${import.meta.env.BASE_URL}login`} style={{ color: '#C00000', fontWeight: 600 }}>Connectez-vous</a>
        {' '}pour suivre vos demandes.
      </p>
    </div>
  )
}

// ── Formulaire utilisateur connecté ──────────────────────
function UserForm({ user, onTicketCreated }) {
  const TYPES = ['Bug', 'Question', 'Suggestion', 'Soumission d\'outil', 'Autre']

  const [form, setForm]     = useState({
    type: '', subject: '', desc: '',
    name: user?.name || '', email: user?.email || '',
  })
  const [status, setStatus]   = useState(null)
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')

  async function submit() {
    if (!form.type || !form.subject.trim() || !form.desc.trim()) {
      setStatus('error')
      setErrorMsg('Veuillez remplir les champs obligatoires.')
      return
    }
    setLoading(true)
    try {
      const data = await apiFetch(`${API_BASE}/help/index.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      })
      if (data.success) {
        setStatus('success')
        onTicketCreated()
      } else {
        setStatus('error')
        setErrorMsg(data.message || 'Une erreur est survenue.')
      }
    } catch (err) {
      console.warn('[HelpPage] UserForm erreur:', err)
      setStatus('error')
      setErrorMsg(friendlyError(err))
    }
    setLoading(false)
  }

  if (status === 'success') {
    return (
      <div className="help-card" style={{ textAlign: 'center', padding: '2rem 1.5rem' }}>
        <div style={{ fontSize: '2rem', marginBottom: '.75rem' }}>✅</div>
        <h2 style={{ fontWeight: 700, fontSize: '1rem', color: '#111', marginBottom: '.4rem' }}>
          Demande envoyée !
        </h2>
        <p style={{ color: '#888', fontSize: '.85rem', lineHeight: 1.6 }}>
          Vous serez notifié dès qu'un admin répond. Suivez l'avancement dans vos tickets.
        </p>
        <button
          className="help-submit-btn"
          style={{ marginTop: '1.25rem', maxWidth: 180 }}
          onClick={() => setStatus(null)}
        >
          + Nouvelle demande
        </button>
      </div>
    )
  }

  return (
    <div className="help-card">
      <h2 className="help-card-title">Nouvelle demande</h2>

      {status === 'error' && (
        <div className="help-alert help-alert--error">{errorMsg}</div>
      )}

      {/* Type */}
      <div className="help-field">
        <label>Type de demande *</label>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 4 }}>
          {TYPES.map(t => (
            <button
              key={t}
              type="button"
              onClick={() => setForm({ ...form, type: t })}
              style={{
                padding: '5px 12px', borderRadius: 99, fontSize: '.8rem', fontWeight: 600,
                border: `1.5px solid ${form.type === t ? '#C00000' : '#e5e5e5'}`,
                background: form.type === t ? 'rgba(192,0,0,0.07)' : '#fafafa',
                color: form.type === t ? '#C00000' : '#666',
                cursor: 'pointer', transition: 'all .15s',
              }}
            >
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="help-field">
        <label>Sujet *</label>
        <input
          value={form.subject}
          onChange={e => setForm({ ...form, subject: e.target.value })}
          placeholder="Résumez en une ligne"
        />
      </div>

      <div className="help-field">
        <label>Description *</label>
        <textarea
          value={form.desc}
          onChange={e => setForm({ ...form, desc: e.target.value })}
          placeholder="Décrivez en détail votre problème ou question…"
        />
      </div>

      <button className="help-submit-btn" onClick={submit} disabled={loading}>
        {loading ? 'Envoi…' : 'Envoyer la demande'}
      </button>
    </div>
  )
}

// ── Liste des tickets utilisateur ────────────────────────
function TicketList({ tickets, loading, onReload }) {
  const [openTicket, setOpenTicket] = useState(null)
  const [replyMap, setReplyMap]     = useState({}) // { [ticketId]: string }
  const [sendingId, setSendingId]   = useState(null)
  const [replyError, setReplyError] = useState(null)
  const [deletingId, setDeletingId] = useState(null)

  if (loading) return (
    <div className="help-card">
      <div style={{ color: '#bbb', fontSize: '.85rem', textAlign: 'center', padding: '1.5rem' }}>Chargement…</div>
    </div>
  )

  if (tickets.length === 0) return (
    <div className="help-card">
      <h2 className="help-card-title">Mes tickets</h2>
      <div style={{ color: '#bbb', fontSize: '.85rem', textAlign: 'center', padding: '1rem 0' }}>
        Aucune demande pour l'instant.
      </div>
    </div>
  )

  async function sendUserReply(ticketId) {
    const message = (replyMap[ticketId] || '').trim()
    if (!message) return
    setSendingId(ticketId)
    setReplyError(null)
    try {
      const data = await apiFetch(`${API_BASE}/help/index.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'user_reply', ticket_id: ticketId, message }),
      })
      if (data.success) {
        setReplyMap(prev => ({ ...prev, [ticketId]: '' }))
        onReload()
      } else {
        setReplyError(data.message || 'Erreur lors de l\'envoi.')
      }
    } catch (err) {
      console.warn('[HelpPage] user_reply erreur:', err)
      setReplyError(friendlyError(err))
    }
    setSendingId(null)
  }


  async function deleteTicket(ticketId) {
    if (!window.confirm('Supprimer ce ticket et ses reponses ?')) return
    setDeletingId(ticketId)
    setReplyError(null)
    try {
      const data = await apiFetch(`${API_BASE}/help/index.php`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'delete_ticket', ticket_id: ticketId }),
      })
      if (data.success) {
        setOpenTicket(null)
        onReload()
      } else {
        setReplyError(data.message || 'Erreur lors de la suppression.')
      }
    } catch (err) {
      console.warn('[HelpPage] delete_ticket erreur:', err)
      setReplyError(friendlyError(err))
    }
    setDeletingId(null)
  }

  return (
    <div className="help-card">
      <h2 className="help-card-title">Mes tickets ({tickets.length})</h2>
      {tickets.map(ticket => {
        const st = STATUS_LABELS[ticket.status] || STATUS_LABELS['open']
        const isOpen = openTicket === ticket.id
        return (
          <div key={ticket.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
            {/* Ligne principale */}
            <div
              className="help-ticket"
              style={{ cursor: 'pointer', borderBottom: 'none' }}
              onClick={() => setOpenTicket(isOpen ? null : ticket.id)}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="help-ticket-subject" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  {ticket.has_unread_reply && (
                    <span style={{
                      display: 'inline-block', width: 7, height: 7,
                      borderRadius: '50%', background: '#C00000', flexShrink: 0,
                    }} />
                  )}
                  {ticket.subject}
                </div>
                <div className="help-ticket-meta">
                  {ticket.type} · {new Date(ticket.created_at).toLocaleDateString('fr-FR')}
                  {ticket.reply_count > 0 && ` · ${ticket.reply_count} réponse${ticket.reply_count > 1 ? 's' : ''}`}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span className={`help-badge ${st.cls}`}>{st.label}</span>
                <button
                  type="button"
                  onClick={e => { e.stopPropagation(); deleteTicket(ticket.id) }}
                  disabled={deletingId === ticket.id}
                  style={{ border: '1px solid #fecaca', background: '#fff1f2', color: '#dc2626', borderRadius: 8, padding: '4px 8px', fontSize: '.72rem', fontWeight: 700, cursor: 'pointer' }}
                >
                  {deletingId === ticket.id ? '...' : 'Supprimer'}
                </button>
                <span style={{ color: '#ccc', fontSize: '1rem', transition: 'transform .2s', transform: isOpen ? 'rotate(90deg)' : 'none' }}>›</span>
              </div>
            </div>

            {/* Détail étendu */}
            {isOpen && (
              <div style={{ padding: '0 0 1rem' }}>
                {/* Message original */}
                <div style={{
                  background: '#fafafa', borderRadius: 10, padding: '10px 14px',
                  fontSize: '.83rem', color: '#555', lineHeight: 1.6, marginBottom: 8,
                }}>
                  <strong style={{ color: '#111', display: 'block', marginBottom: 4 }}>Votre message :</strong>
                  {ticket.description}
                </div>

                {/* Réponses */}
                {ticket.replies?.map((reply, i) => (
                  <div key={i} style={{
                    background: reply.is_admin ? 'rgba(192,0,0,0.04)' : '#f0f7ff',
                    border: `1px solid ${reply.is_admin ? 'rgba(192,0,0,0.12)' : 'rgba(59,130,246,0.15)'}`,
                    borderRadius: 10, padding: '10px 14px',
                    fontSize: '.83rem', color: '#333', lineHeight: 1.6, marginBottom: 6,
                  }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 4 }}>
                      <strong style={{ color: reply.is_admin ? '#C00000' : '#2563eb', fontSize: '.78rem' }}>
                        {reply.is_admin ? '🛡️ Support MapAI' : '👤 Vous'}
                      </strong>
                      <span style={{ color: '#bbb', fontSize: '.72rem' }}>
                        {new Date(reply.created_at).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    {reply.message}
                  </div>
                ))}

                {/* Zone de réponse utilisateur */}
                {ticket.status !== 'closed' && (
                  <div style={{ marginTop: 8 }}>
                    {replyError && (
                      <div className="help-alert help-alert--error" style={{ marginBottom: 6 }}>{replyError}</div>
                    )}
                    <textarea
                      value={replyMap[ticket.id] || ''}
                      onChange={e => setReplyMap(prev => ({ ...prev, [ticket.id]: e.target.value }))}
                      placeholder="Ajouter un commentaire…"
                      style={{
                        width: '100%', minHeight: 72, borderRadius: 8,
                        border: '1.5px solid #e5e5e5', padding: '8px 10px',
                        fontSize: '.82rem', resize: 'vertical', boxSizing: 'border-box',
                      }}
                    />
                    <button
                      className="help-submit-btn"
                      style={{ marginTop: 6, maxWidth: 160, padding: '7px 16px', fontSize: '.82rem' }}
                      onClick={() => sendUserReply(ticket.id)}
                      disabled={sendingId === ticket.id}
                    >
                      {sendingId === ticket.id ? 'Envoi…' : 'Répondre'}
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        )
      })}
    </div>
  )
}

// ── Composant principal ───────────────────────────────────
export default function HelpPage() {
  const { user }    = useAuth()
  const { refetch } = useNotifications() || {}
  const location = useLocation()
  const [tickets, setTickets]       = useState([])
  const [ticketLoad, setTicketLoad] = useState(false)
  const [ticketError, setTicketError] = useState(null)
  const [openFaq, setOpenFaq]       = useState(null)
  const [tab, setTab]               = useState('new') // 'new' | 'tickets'

  useEffect(() => {
    if (location.pathname.toLowerCase() === '/aide/mes-tickets') {
      setTab('tickets')
    }
  }, [location.pathname])

  function loadTickets() {
    if (!user) return
    setTicketLoad(true)
    setTicketError(null)
    apiFetch(`${API_BASE}/help/index.php`, { credentials: 'include' })
      .then(data => { if (Array.isArray(data)) setTickets(data) })
      .catch(err => {
        console.warn('[HelpPage] loadTickets erreur:', err)
        setTicketError('Impossible de charger vos tickets. Vérifiez votre connexion.')
      })
      .finally(() => setTicketLoad(false))
  }

  useEffect(() => { loadTickets() }, [user])

  function onTicketCreated() {
    loadTickets()
    refetch?.()
    setTab('tickets')
  }

  const unread = tickets.filter(t => t.has_unread_reply).length

  return (
    <>
      <Header />
      <div className="help-page">
        <div className="help-inner">
          <h1 className="help-title">Centre d'aide</h1>
          <p className="help-sub">
            {user
              ? `Bonjour ${user.name || user.email} — posez votre question ou suivez vos demandes.`
              : 'Une question ? Laissez-nous un message, nous répondons sous 24h.'}
          </p>

          {/* Onglets si connecté */}
          {user && (
            <div style={{ display: 'flex', gap: 8, marginBottom: '1.5rem' }}>
              {[
                { key: 'new',     label: '+ Nouvelle demande' },
                { key: 'tickets', label: `Mes tickets${unread > 0 ? ` (${unread} non lu${unread > 1 ? 's' : ''})` : ''}` },
              ].map(t => (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  style={{
                    padding: '7px 16px', borderRadius: 99, fontSize: '.82rem', fontWeight: 600,
                    border: `1.5px solid ${tab === t.key ? '#C00000' : '#e5e5e5'}`,
                    background: tab === t.key ? 'rgba(192,0,0,0.07)' : '#fff',
                    color: tab === t.key ? '#C00000' : '#666',
                    cursor: 'pointer', transition: 'all .15s',
                  }}
                >
                  {t.label}
                </button>
              ))}
            </div>
          )}

          {/* Erreur tickets */}
          {ticketError && (
            <div className="help-alert help-alert--error" style={{ marginBottom: '1rem' }}>{ticketError}</div>
          )}

          {/* Contenu principal */}
          {!user ? (
            <GuestForm />
          ) : tab === 'new' ? (
            <UserForm user={user} onTicketCreated={onTicketCreated} />
          ) : (
            <TicketList tickets={tickets} loading={ticketLoad} onReload={loadTickets} />
          )}

          {/* FAQ */}
          <div className="help-card">
            <h2 className="help-card-title">Questions fréquentes</h2>
            {FAQS.map((faq, i) => (
              <div key={i} className="help-faq-item" onClick={() => setOpenFaq(openFaq === i ? null : i)}>
                <div className="help-faq-q">
                  {faq.q}
                  <span className={`help-faq-arrow ${openFaq === i ? 'open' : ''}`}>›</span>
                </div>
                {openFaq === i && <div className="help-faq-a">{faq.a}</div>}
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </>
  )
}

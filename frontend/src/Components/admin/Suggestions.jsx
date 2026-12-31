import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import API_BASE from '../../config'
import { useAuth } from '../../context/AuthContext'

const API     = `${API_BASE}/tool_suggestions.php`
const ADMIN_AI = `${API_BASE}/admin_ai/index.php`

// ── Badges ────────────────────────────────────────────────
function ScoreBadge({ score }) {
  if (score === null || score === undefined)
    return <span className="ai-score ai-score--unknown">N/A</span>
  const cls = score >= 70 ? 'approved' : score >= 40 ? 'flagged' : 'rejected'
  return <span className={`ai-score ai-score--${cls}`}>{score}/100</span>
}
function VerdictBadge({ verdict }) {
  if (!verdict) return <span className="admin-badge admin-badge--pending">pending</span>
  const map = { approved: 'admin-badge--active', flagged: 'admin-badge--pending', rejected: 'admin-badge--rejected' }
  return <span className={`admin-badge ${map[verdict] ?? 'admin-badge--pending'}`}>
    {verdict === 'approved' ? 'approved' : verdict === 'rejected' ? 'rejected' : 'flagged'}
  </span>
}
function StatusBadge({ status }) {
  const map = { pending: 'admin-badge--pending', approved: 'admin-badge--active', rejected: 'admin-badge--rejected' }
  return <span className={`admin-badge ${map[status] ?? 'admin-badge--pending'}`}>{status}</span>
}

// ── Métrique fiabilité ────────────────────────────────────
function MetricRow({ label, value, onChange }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '6px 0' }}>
      <span style={{ flex: 1, fontSize: '.83rem', color: '#444' }}>{label}</span>
      <button
        onClick={() => onChange(!value)}
        style={{
          width: 36, height: 20, borderRadius: 99, border: 'none', cursor: 'pointer',
          background: value ? '#16a34a' : '#d1d5db', transition: 'background .2s',
          position: 'relative',
        }}
      >
        <span style={{
          position: 'absolute', top: 2, left: value ? 18 : 2,
          width: 16, height: 16, borderRadius: '50%',
          background: '#fff', transition: 'left .2s',
        }} />
      </button>
    </div>
  )
}

// ── Modal Rejet ───────────────────────────────────────────
function RejectModal({ suggestion, onClose, onConfirm }) {
  const [message, setMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [aiError, setAiError] = useState(false)

  useEffect(() => {
    // Générer le message de rejet via le backend (qui appelle OpenRouter)
    async function generate() {
      try {
        const res = await fetch(ADMIN_AI, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            action: 'generate_reject_message',
            suggestion,
          }),
        })
        const data = await res.json()
        if (data.success && data.message) {
          setMessage(data.message)
        } else {
          throw new Error(data.message || 'Erreur IA')
        }
      } catch (err) {
        console.warn('[RejectModal] Erreur génération IA:', err)
        setAiError(true)
        const name = suggestion.name ?? 'votre outil'
        setMessage(`Bonjour,\n\nNous avons bien reçu votre proposition pour l'outil "${name}" et nous vous remercions pour votre contribution à MapAI.\n\nAprès examen, nous ne sommes malheureusement pas en mesure de publier cet outil sur notre plateforme pour le moment.\n\nN'hésitez pas à soumettre d'autres outils ou à corriger les points soulevés.\n\nCordialement,\nL'équipe MapAI`)
      }
      setLoading(false)
    }
    generate()
  }, [])

  async function confirm() {
    setSending(true)
    await onConfirm(message)
    setSending(false)
  }

  return createPortal(
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
      backdropFilter: 'blur(4px)', zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
    }}>
      <div style={{
        background: '#fff', borderRadius: 18, width: '100%', maxWidth: 600,
        boxShadow: '0 24px 80px rgba(0,0,0,0.2)', overflow: 'hidden',
      }}>
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '.95rem', color: '#111' }}>Rejeter — {suggestion.name}</div>
            <div style={{ fontSize: '.78rem', color: '#aaa' }}>Un email sera envoyé à {suggestion.submitter_email || suggestion.submitted_by}</div>
          </div>
          <button onClick={onClose} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#aaa' }}>✕</button>
        </div>

        {/* Body */}
        <div style={{ padding: '20px 24px' }}>
          <div style={{ fontSize: '.8rem', fontWeight: 600, color: '#555', marginBottom: 8 }}>
            {aiError
              ? 'Message par défaut (IA indisponible) — vous pouvez le modifier :'
              : 'Message généré par IA — vous pouvez le modifier :'
            }
          </div>
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#aaa', fontSize: '.85rem' }}>
              <div style={{ fontSize: '1.5rem', marginBottom: 8 }}></div>
              Rédaction du message en cours…
            </div>
          ) : (
            <textarea
              value={message}
              onChange={e => setMessage(e.target.value)}
              style={{
                width: '100%', minHeight: 220, padding: '12px 14px',
                borderRadius: 10, border: '1.5px solid #e0e0e0',
                fontSize: '.83rem', lineHeight: 1.7, fontFamily: 'inherit',
                resize: 'vertical', outline: 'none', boxSizing: 'border-box',
              }}
              onFocus={e => e.target.style.borderColor = '#C00000'}
              onBlur={e => e.target.style.borderColor = '#e0e0e0'}
            />
          )}
        </div>

        {/* Footer */}
        <div style={{ padding: '14px 24px', borderTop: '1px solid #f0f0f0', display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
          <button onClick={onClose} style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid #e5e5e5', background: '#fff', color: '#666', fontSize: '.83rem', cursor: 'pointer' }}>
            Annuler
          </button>
          <button
            onClick={confirm}
            disabled={loading || sending || !message.trim()}
            style={{
              padding: '8px 20px', borderRadius: 8, border: 'none',
              background: '#dc2626', color: '#fff', fontSize: '.83rem',
              fontWeight: 600, cursor: 'pointer',
              opacity: loading || sending || !message.trim() ? .5 : 1,
            }}
          >
            {sending ? 'Envoi…' : "Rejeter & Envoyer l'email"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

// ── Modal Approbation ─────────────────────────────────────
function ApproveModal({ suggestion, onClose, onConfirm }) {
  const [step, setStep]       = useState('loading')
  const [enriched, setEnriched] = useState(null)
  const [metrics, setMetrics] = useState({
    reliability_score: suggestion.ai_score ?? 70,
    is_verified:        true,
    has_https:          false,
    has_privacy_policy: false,
    company_info:       false,
    support_available:  false,
  })
  const [sending, setSending] = useState(false)
  const [error, setError]     = useState(null)

  useEffect(() => {
    async function enrichAndPreview() {
      try {
        const res = await fetch(ADMIN_AI, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            action: 'enrich_tool',
            suggestion,
          }),
        })
        const data = await res.json()

        if (!data.success) {
          setError(data.message || "Erreur lors de l'analyse IA. Vous pouvez quand même approuver manuellement.")
          setEnriched(data.data ?? {})
        } else {
          const parsed = data.data
          setEnriched(parsed)
          setMetrics(prev => ({
            ...prev,
            reliability_score: parsed.reliability_score ?? prev.reliability_score,
            has_https:          parsed.has_https          ?? prev.has_https,
            has_privacy_policy: parsed.has_privacy_policy ?? prev.has_privacy_policy,
            company_info:       parsed.company_info       ?? prev.company_info,
            support_available:  parsed.support_available  ?? prev.support_available,
          }))
        }
        setStep('preview')
      } catch (e) {
        console.warn('[ApproveModal] Erreur:', e)
        setError("Erreur lors de l'analyse IA. Vous pouvez quand même approuver manuellement.")
        setStep('preview')
        setEnriched({})
      }
    }
    enrichAndPreview()
  }, [])

  async function confirm() {
    setSending(true)
    await onConfirm({ enriched, metrics })
    setSending(false)
  }

  // ── Étape loading ──
  if (step === 'loading') return createPortal(
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
      backdropFilter: 'blur(4px)', zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: '#fff', borderRadius: 18, padding: '48px 40px',
        textAlign: 'center', maxWidth: 400,
        boxShadow: '0 24px 80px rgba(0,0,0,0.2)',
      }}>
        <div style={{ fontSize: '2rem', marginBottom: 12 }}></div>
        <div style={{ fontWeight: 700, fontSize: '1rem', color: '#111', marginBottom: 6 }}>
          Analyse en cours…
        </div>
        <div style={{ fontSize: '.83rem', color: '#aaa', lineHeight: 1.6 }}>
          L'IA vérifie si l'outil existe déjà, complète les données manquantes et calcule l'indice de fiabilité.
        </div>
      </div>
    </div>,
    document.body
  )

  // ── Étape preview ──
  return createPortal(
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.55)',
      backdropFilter: 'blur(4px)', zIndex: 9999,
      display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16,
    }}>
      <div style={{
        background: '#fff', borderRadius: 18, width: '100%', maxWidth: 820,
        maxHeight: '90vh', display: 'flex', flexDirection: 'column',
        boxShadow: '0 24px 80px rgba(0,0,0,0.2)', overflow: 'hidden',
      }}>
        {/* Header modal */}
        <div style={{ padding: '18px 24px', borderBottom: '1px solid #f0f0f0', display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: '.95rem', color: '#111' }}>Aperçu — {suggestion.name}</div>
            <div style={{ fontSize: '.78rem', color: '#aaa' }}>Données complétées par l'IA · Vérifiez avant publication</div>
          </div>
          <button onClick={onClose} style={{ marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer', fontSize: '1.2rem', color: '#aaa' }}>✕</button>
        </div>

        {/* Contenu scrollable */}
        <div style={{ overflowY: 'auto', flex: 1, padding: '20px 24px' }}>

          {/* Avertissement doublon */}
          {enriched?.already_exists_warning && (
            <div style={{
              background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.3)',
              borderRadius: 10, padding: '10px 14px', marginBottom: 16,
              fontSize: '.83rem', color: '#92400e',
            }}>
              <strong>Attention :</strong> {enriched.already_exists_warning}
            </div>
          )}

          {error && (
            <div style={{ background: '#fff5f5', border: '1px solid #fecaca', borderRadius: 10, padding: '10px 14px', marginBottom: 16, fontSize: '.83rem', color: '#dc2626' }}>
              {error}
            </div>
          )}

          {/* Preview de la page outil */}
          <div style={{ background: '#fafafa', borderRadius: 14, padding: '20px', marginBottom: 20, border: '1px solid #e5e5e5' }}>

            {/* Header outil */}
            <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 16 }}>
              {suggestion.logo_url
                ? <img src={suggestion.logo_url} alt={suggestion.name} style={{ width: 56, height: 56, borderRadius: 12, objectFit: 'contain', border: '1px solid #e5e5e5' }} />
                : <div style={{ width: 56, height: 56, borderRadius: 12, background: 'rgba(192,0,0,0.08)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.8rem', flexShrink: 0 }}></div>
              }
              <div>
                <div style={{ fontWeight: 800, fontSize: '1.15rem', color: '#111' }}>{suggestion.name}</div>
                <div style={{ fontSize: '.83rem', color: '#666', marginTop: 3 }}>{suggestion.description}</div>
                <div style={{ display: 'flex', gap: 6, marginTop: 6, flexWrap: 'wrap' }}>
                  {suggestion.category && <span style={{ fontSize: '.72rem', background: '#f3f4f6', color: '#555', padding: '2px 8px', borderRadius: 99, fontWeight: 600 }}>{suggestion.category}</span>}
                  {suggestion.pricing && <span style={{ fontSize: '.72rem', background: 'rgba(59,130,246,0.1)', color: '#2563eb', padding: '2px 8px', borderRadius: 99, fontWeight: 600 }}>{suggestion.pricing}</span>}
                </div>
              </div>
            </div>

            {/* Description longue */}
            {enriched?.long_description && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: '.75rem', fontWeight: 700, color: '#aaa', marginBottom: 4, textTransform: 'uppercase', letterSpacing: '.05em' }}>Description complète (générée par IA)</div>
                <p style={{ fontSize: '.85rem', color: '#444', lineHeight: 1.65, margin: 0 }}>{enriched.long_description}</p>
              </div>
            )}

            {/* Qui l'utilise */}
            {enriched?.who_is_using?.length > 0 && (
              <div style={{ marginBottom: 14 }}>
                <div style={{ fontSize: '.75rem', fontWeight: 700, color: '#aaa', marginBottom: 8, textTransform: 'uppercase', letterSpacing: '.05em' }}>Qui l'utilise (généré par IA)</div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(160px, 1fr))', gap: 8 }}>
                  {enriched.who_is_using.map((u, i) => (
                    <div key={i} style={{ background: '#fff', border: '1px solid #e5e5e5', borderRadius: 10, padding: '10px 12px' }}>
                      <div style={{ fontWeight: 700, fontSize: '.8rem', color: '#111', marginBottom: 3 }}>{u.title}</div>
                      <div style={{ fontSize: '.75rem', color: '#888', lineHeight: 1.5 }}>{u.description}</div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Pros / Cons */}
            {(enriched?.pros?.length > 0 || enriched?.cons?.length > 0) && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 14 }}>
                {enriched?.pros?.length > 0 && (
                  <div style={{ background: 'rgba(34,197,94,0.05)', border: '1px solid rgba(34,197,94,0.15)', borderRadius: 10, padding: '10px 12px' }}>
                    <div style={{ fontWeight: 700, fontSize: '.75rem', color: '#16a34a', marginBottom: 6 }}>✓ Avantages</div>
                    {enriched.pros.map((p, i) => <div key={i} style={{ fontSize: '.78rem', color: '#444', marginBottom: 3 }}>• {p}</div>)}
                  </div>
                )}
                {enriched?.cons?.length > 0 && (
                  <div style={{ background: 'rgba(220,38,38,0.04)', border: '1px solid rgba(220,38,38,0.12)', borderRadius: 10, padding: '10px 12px' }}>
                    <div style={{ fontWeight: 700, fontSize: '.75rem', color: '#dc2626', marginBottom: 6 }}>✗ Inconvénients</div>
                    {enriched.cons.map((c, i) => <div key={i} style={{ fontSize: '.78rem', color: '#444', marginBottom: 3 }}>• {c}</div>)}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Métriques de fiabilité éditables */}
          <div style={{ background: '#fff', border: '1.5px solid #e5e5e5', borderRadius: 14, padding: '16px 20px', marginBottom: 16 }}>
            <div style={{ fontWeight: 700, fontSize: '.88rem', color: '#111', marginBottom: 12 }}>
              Métriques de fiabilité — ajustez si nécessaire
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
              <label style={{ fontSize: '.83rem', color: '#555', fontWeight: 600 }}>Score de fiabilité :</label>
              <input
                type="number" min={0} max={100}
                value={metrics.reliability_score}
                onChange={e => setMetrics(prev => ({ ...prev, reliability_score: Number(e.target.value) }))}
                style={{
                  width: 72, padding: '5px 10px', borderRadius: 8,
                  border: '1.5px solid #e0e0e0', fontSize: '.88rem', fontWeight: 700,
                  color: metrics.reliability_score >= 70 ? '#16a34a' : metrics.reliability_score >= 40 ? '#d97706' : '#dc2626',
                }}
              />
              <span style={{ fontSize: '.75rem', color: '#aaa' }}>/100</span>
            </div>

            <MetricRow label="Marquer comme vérifié"    value={metrics.is_verified}        onChange={v => setMetrics(p => ({ ...p, is_verified: v }))} />
            <MetricRow label="HTTPS sécurisé"           value={metrics.has_https}           onChange={v => setMetrics(p => ({ ...p, has_https: v }))} />
            <MetricRow label="Politique de conf."        value={metrics.has_privacy_policy}  onChange={v => setMetrics(p => ({ ...p, has_privacy_policy: v }))} />
            <MetricRow label="Infos éditeur disponibles" value={metrics.company_info}        onChange={v => setMetrics(p => ({ ...p, company_info: v }))} />
            <MetricRow label="Support disponible"        value={metrics.support_available}   onChange={v => setMetrics(p => ({ ...p, support_available: v }))} />
          </div>
        </div>

        {/* Footer modal */}
        <div style={{ padding: '14px 24px', borderTop: '1px solid #f0f0f0', display: 'flex', gap: 8, justifyContent: 'flex-end', flexShrink: 0 }}>
          <button onClick={onClose} style={{ padding: '8px 18px', borderRadius: 8, border: '1px solid #e5e5e5', background: '#fff', color: '#666', fontSize: '.83rem', cursor: 'pointer' }}>
            Annuler
          </button>
          <button
            onClick={confirm}
            disabled={sending}
            style={{
              padding: '8px 22px', borderRadius: 8, border: 'none',
              background: '#16a34a', color: '#fff', fontSize: '.83rem',
              fontWeight: 600, cursor: 'pointer', opacity: sending ? .6 : 1,
            }}
          >
            {sending ? 'Publication…' : 'Approuver & Publier'}
          </button>
        </div>
      </div>
    </div>,
    document.body
  )
}

// ── Ligne tableau ─────────────────────────────────────────
function Row({ s, onRefresh, user }) {
  const [expanded, setExpanded]         = useState(false)
  const [rejectModal, setRejectModal]   = useState(false)
  const [approveModal, setApproveModal] = useState(false)

  let sources = []
  try { sources = JSON.parse(s.ai_sources || '[]') } catch {}

  async function handleRejectConfirm(emailMessage) {
    await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        id: s.id,
        action: 'reject',
        reviewer_id: user?.id,
        reject_message: emailMessage,
      }),
    }).catch(() => {})
    setRejectModal(false)
    onRefresh()
  }

  async function handleApproveConfirm({ enriched, metrics }) {
    await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({
        id: s.id,
        action: 'approve',
        reviewer_id: user?.id,
        enriched_data: enriched,
        metrics,
      }),
    }).catch(() => {})
    setApproveModal(false)
    onRefresh()
  }

  return (
    <>
      <tr style={{ cursor: 'pointer', background: expanded ? '#fef9f9' : '' }} onClick={() => setExpanded(o => !o)}>
        <td style={{ color: '#999', fontSize: '.8rem' }}>#{s.id}</td>
        <td>
          <div className="admin-tool-name">{s.name}</div>
          <div style={{ fontSize: '.73rem', color: '#aaa' }}>by {s.submitted_by ?? 'anonymous'}</div>
        </td>
        <td>
          <a href={s.url} target="_blank" rel="noreferrer" style={{ color: '#C00000', fontSize: '.82rem' }} onClick={e => e.stopPropagation()}>
            {s.url?.replace('https://', '').substring(0, 30)}…
          </a>
        </td>
        <td><ScoreBadge score={s.ai_score} /></td>
        <td><VerdictBadge verdict={s.ai_verdict} /></td>
        <td><StatusBadge status={s.status} /></td>
        <td style={{ color: '#999', fontSize: '.82rem' }}>{s.created_at ? new Date(s.created_at).toLocaleDateString() : '—'}</td>
        <td onClick={e => e.stopPropagation()}>
          <div className="admin-actions">
            {s.status === 'pending' && (
              <>
                <button
                  className="admin-btn admin-btn--approve"
                  onClick={() => setApproveModal(true)}
                >
                  Approuver
                </button>
                <button
                  className="admin-btn admin-btn--reject"
                  onClick={() => setRejectModal(true)}
                >
                  Rejeter
                </button>
              </>
            )}
          </div>
        </td>
      </tr>

      {/* Détail étendu */}
      {expanded && (
        <tr style={{ background: '#fef9f9' }}>
          <td colSpan={8} style={{ padding: '0 24px 20px' }}>
            <div className="ai-detail-panel">
              <div className="ai-detail-grid">
                <div className="ai-detail-box">
                  <div className="ai-detail-label">Description soumise</div>
                  <div className="ai-detail-text">{s.description || '—'}</div>
                  {s.category && <div style={{ marginTop: 8 }}><span className="admin-badge admin-badge--freemium">{s.category}</span>{s.pricing && <span className="admin-badge admin-badge--active" style={{ marginLeft: 6 }}>{s.pricing}</span>}</div>}
                </div>
                <div className="ai-detail-box">
                  <div className="ai-detail-label">Ce que l'IA a trouvé</div>
                  <div className="ai-detail-text">{s.ai_real_desc || 'Aucune donnée'}</div>
                </div>
              </div>

              {/* ── Champs complétés automatiquement par l'IA ── */}
              {(() => {
                let agentData = null
                try { agentData = typeof s.agent_analysis === 'string' ? JSON.parse(s.agent_analysis) : s.agent_analysis } catch {}
                const completedFields = agentData?.ai_completed_fields ?? []
                const completionNote  = agentData?.ai_completion_note ?? ''
                const hasCompletion   = completedFields.length > 0

                if (!hasCompletion) return null

                const fieldLabels = { categorie: 'Catégorie', pricing: 'Tarification', long_description: 'Description longue' }

                return (
                  <div style={{
                    margin: '12px 0', padding: '12px 16px',
                    background: 'rgba(59,130,246,0.05)',
                    border: '1.5px solid rgba(59,130,246,0.2)',
                    borderRadius: 10,
                  }}>
                    <div style={{ fontWeight: 700, fontSize: '.78rem', color: '#2563eb', marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                      <span>🤖</span> Champs complétés automatiquement par l'IA
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 8 }}>
                      {completedFields.map(f => (
                        <span key={f} style={{
                          fontSize: '.72rem', fontWeight: 700,
                          background: 'rgba(59,130,246,0.12)', color: '#1d4ed8',
                          padding: '2px 10px', borderRadius: 99,
                        }}>
                          {fieldLabels[f] ?? f}
                        </span>
                      ))}
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: 8 }}>
                      {completedFields.includes('categorie') && s.category && (
                        <div style={{ background: '#fff', border: '1px solid #dbeafe', borderRadius: 8, padding: '8px 12px' }}>
                          <div style={{ fontSize: '.7rem', color: '#93c5fd', fontWeight: 700, marginBottom: 3, textTransform: 'uppercase' }}>Catégorie (IA)</div>
                          <div style={{ fontSize: '.83rem', color: '#1e3a8a', fontWeight: 600 }}>{s.category}</div>
                        </div>
                      )}
                      {completedFields.includes('pricing') && s.pricing && (
                        <div style={{ background: '#fff', border: '1px solid #dbeafe', borderRadius: 8, padding: '8px 12px' }}>
                          <div style={{ fontSize: '.7rem', color: '#93c5fd', fontWeight: 700, marginBottom: 3, textTransform: 'uppercase' }}>Tarification (IA)</div>
                          <div style={{ fontSize: '.83rem', color: '#1e3a8a', fontWeight: 600 }}>{s.pricing}</div>
                        </div>
                      )}
                      {completedFields.includes('long_description') && s.long_description && (
                        <div style={{ background: '#fff', border: '1px solid #dbeafe', borderRadius: 8, padding: '8px 12px', gridColumn: '1 / -1' }}>
                          <div style={{ fontSize: '.7rem', color: '#93c5fd', fontWeight: 700, marginBottom: 3, textTransform: 'uppercase' }}>Description longue (IA)</div>
                          <div style={{ fontSize: '.83rem', color: '#374151', lineHeight: 1.6 }}>{s.long_description}</div>
                        </div>
                      )}
                    </div>
                  </div>
                )
              })()}

              {/* ── Score agent ── */}
              {s.agent_score != null && (
                <div style={{ margin: '10px 0', fontSize: '.82rem', color: '#555', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <strong>Score qualité (Agent) :</strong>
                  <span style={{
                    fontWeight: 700, padding: '2px 10px', borderRadius: 99, fontSize: '.78rem',
                    background: s.agent_score >= 60 ? 'rgba(22,163,74,0.1)' : s.agent_score >= 40 ? 'rgba(217,119,6,0.1)' : 'rgba(220,38,38,0.1)',
                    color: s.agent_score >= 60 ? '#15803d' : s.agent_score >= 40 ? '#b45309' : '#b91c1c',
                  }}>
                    {s.agent_score}/100 — {s.agent_recommendation ?? '—'}
                  </span>
                </div>
              )}

              <div className="ai-detail-reason"><strong>Verdict IA :</strong> {s.ai_reason || '—'}</div>
              <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginTop: 10, fontSize: '.8rem', color: '#555' }}>
                <div>
                  <strong>Soumis par :</strong>{' '}
                  {s.submitted_by
                    ? <>{s.submitted_by} ({s.user_email || s.submitter_email || '—'})</>
                    : <>Visiteur — {s.submitter_name || 'anonyme'} ({s.submitter_email || '—'})</>
                  }
                </div>
              </div>
              {sources.length > 0 && (
                <div className="ai-detail-sources">
                  <strong>Sources :</strong>
                  {sources.map((src, i) => <a key={i} href={src} target="_blank" rel="noreferrer" className="ai-source-link">{src}</a>)}
                </div>
              )}
              {s.ai_checked_at && <div style={{ fontSize: '.78rem', color: '#aaa', marginTop: 8 }}>Vérifié le : {new Date(s.ai_checked_at).toLocaleString()}</div>}
            </div>
          </td>
        </tr>
      )}

      {rejectModal  && <RejectModal  suggestion={s} onClose={() => setRejectModal(false)}  onConfirm={handleRejectConfirm} />}
      {approveModal && <ApproveModal suggestion={s} onClose={() => setApproveModal(false)} onConfirm={handleApproveConfirm} />}
    </>
  )
}

// ── Composant principal ───────────────────────────────────
export default function Suggestions() {
  const { user } = useAuth()
  const [suggestions, setSuggestions] = useState([])
  const [loading, setLoading]         = useState(true)

  function load() {
    setLoading(true)
    fetch(API, { credentials: 'include' })
      .then(r => r.json())
      .then(data => { setSuggestions(Array.isArray(data) ? data : []); setLoading(false) })
      .catch(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const pending  = suggestions.filter(s => s.status === 'pending')
  const reviewed = suggestions.filter(s => s.status !== 'pending')

  const tableHead = (
    <thead>
      <tr>
        <th>ID</th><th>Outil</th><th>URL</th><th>Score IA</th>
        <th>Verdict IA</th><th>Statut</th><th>Soumis</th><th>Actions</th>
      </tr>
    </thead>
  )

  return (
    <div className="admin-page">
      <h2 className="admin-title">Soumissions d'outils</h2>
      <p className="admin-subtitle">
        {pending.length} en attente · {reviewed.length} traités · {suggestions.length} total
      </p>

      {loading ? (
        <div style={{ padding: '40px', textAlign: 'center', color: '#999' }}>Chargement…</div>
      ) : suggestions.length === 0 ? (
        <div className="admin-card" style={{ padding: '40px', textAlign: 'center', color: '#999' }}>Aucune soumission.</div>
      ) : (
        <>
          {pending.length > 0 && (
            <>
              <h3 style={{ margin: '24px 0 12px', fontSize: '1rem', color: '#C00000' }}>En attente ({pending.length})</h3>
              <div className="admin-card">
                <table className="admin-table">
                  {tableHead}
                  <tbody>{pending.map(s => <Row key={s.id} s={s} onRefresh={load} user={user} />)}</tbody>
                </table>
              </div>
            </>
          )}
          {reviewed.length > 0 && (
            <>
              <h3 style={{ margin: '32px 0 12px', fontSize: '1rem', color: '#6b7280' }}>Traités ({reviewed.length})</h3>
              <div className="admin-card">
                <table className="admin-table">
                  {tableHead}
                  <tbody>{reviewed.map(s => <Row key={s.id} s={s} onRefresh={load} user={user} />)}</tbody>
                </table>
              </div>
            </>
          )}
        </>
      )}
    </div>
  )
}
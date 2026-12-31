import { useState, useEffect, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import API_BASE from '../../config'
import './admin.css'

const API          = `${API_BASE}/Categories.php`
const CRITERIA_API = `${API_BASE}/category_criteria.php`

// ── Helpers ──────────────────────────────────────────────────
function Msg({ error, success }) {
  if (!error && !success) return null
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10,
      padding: '12px 16px',
      background: error ? '#fee2e2' : '#dcfce7',
      border: `1px solid ${error ? '#fca5a5' : '#86efac'}`,
      borderRadius: 10, marginBottom: 16,
      color: error ? '#b91c1c' : '#15803d',
      fontSize: '0.88rem', fontWeight: 500,
    }}>
      {error ? '⚠️' : '✅'} {error || success}
    </div>
  )
}

function WeightBadge({ value }) {
  const color = value >= 1.5 ? '#15803d' : value <= 0.5 ? '#b91c1c' : '#a16207'
  const bg    = value >= 1.5 ? '#dcfce7' : value <= 0.5 ? '#fee2e2' : '#fef9c3'
  return (
    <span style={{
      display: 'inline-block', padding: '2px 8px',
      borderRadius: 6, fontSize: '0.76rem', fontWeight: 700,
      background: bg, color,
    }}>
      ×{value.toFixed(2)}
    </span>
  )
}

// ── Modal générique ───────────────────────────────────────────
function Modal({ title, onClose, children, width = 640 }) {
  return (
    <div
      onClick={e => e.target === e.currentTarget && onClose()}
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'rgba(0,0,0,0.45)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20,
      }}
    >
      <div style={{
        background: '#fff', borderRadius: 18, width: '100%', maxWidth: width,
        maxHeight: '90vh', overflowY: 'auto',
        boxShadow: '0 24px 60px rgba(0,0,0,0.18)',
        border: '1px solid #e5e7eb',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '20px 24px', borderBottom: '1px solid #f0f1f3',
          position: 'sticky', top: 0, background: '#fff', zIndex: 1,
        }}>
          <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#111827' }}>{title}</h3>
          <button onClick={onClose} style={{
            background: '#f3f4f6', border: 'none', borderRadius: '50%',
            width: 32, height: 32, cursor: 'pointer', fontSize: '1rem',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6b7280',
          }}>✕</button>
        </div>
        <div style={{ padding: '24px' }}>{children}</div>
      </div>
    </div>
  )
}

// ── Panel questions/réponses/critères ─────────────────────────
function CriteriaPanel({ cat, onClose }) {
  const [questions, setQuestions] = useState([])
  const [features, setFeatures]   = useState([])
  const [loading, setLoading]     = useState(true)
  const [msg, setMsg]             = useState({ error: '', success: '' })

  // Formulaires
  const [newQ, setNewQ]           = useState({ content: '', order_index: 0 })
  const [editingQ, setEditingQ]   = useState(null)  // { id, content, order_index }
  const [expandedQ, setExpandedQ] = useState({})    // { [question_id]: bool }
  const [addingAnswer, setAddingAnswer] = useState(null) // question_id
  const [newAnswer, setNewAnswer] = useState({ feature_id: '', weight: 1.0 })
  const [editingWeight, setEditingWeight] = useState(null) // { afw_id, weight }

  const flash = (type, text) => {
    setMsg({ error: type === 'error' ? text : '', success: type === 'success' ? text : '' })
    setTimeout(() => setMsg({ error: '', success: '' }), 3000)
  }

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const r = await fetch(`${CRITERIA_API}?category_id=${cat.id}`, { credentials: 'include' })
      const d = await r.json()
      if (d.success) { setQuestions(d.questions); setFeatures(d.features) }
      else flash('error', d.message || 'Erreur chargement')
    } catch { flash('error', 'Erreur réseau') }
    setLoading(false)
  }, [cat.id])

  useEffect(() => { load() }, [load])

  const post = async (body) => {
    const r = await fetch(CRITERIA_API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(body),
    })
    return r.json()
  }

  // ── Questions ──
  const handleAddQuestion = async () => {
    const content = newQ.content.trim()
    if (!content) { flash('error', 'Le contenu de la question est requis.'); return }
    const d = await post({ action: 'add_question', category_id: cat.id, content, order_index: newQ.order_index })
    if (d.success) { flash('success', 'Question ajoutée.'); setNewQ({ content: '', order_index: 0 }); load() }
    else flash('error', d.message)
  }

  const handleEditQuestion = async () => {
    if (!editingQ?.content.trim()) { flash('error', 'Le contenu est requis.'); return }
    const d = await post({ action: 'edit_question', id: editingQ.id, content: editingQ.content, order_index: editingQ.order_index })
    if (d.success) { flash('success', 'Question modifiée.'); setEditingQ(null); load() }
    else flash('error', d.message)
  }

  const handleDeleteQuestion = async (id, content) => {
    if (!window.confirm(`Supprimer la question "${content}" et toutes ses réponses ?`)) return
    const d = await post({ action: 'delete_question', id })
    if (d.success) { flash('success', 'Question supprimée.'); load() }
    else flash('error', d.message)
  }

  // ── Critère (poids question) ──
  const handleEditCritere = async (question_id, weight) => {
    const w = parseFloat(weight)
    if (isNaN(w) || w < 0) { flash('error', 'Poids invalide.'); return }
    const d = await post({ action: 'edit_critere', category_id: cat.id, question_id, weight: w })
    if (d.success) { flash('success', 'Poids du critère mis à jour.'); load() }
    else flash('error', d.message)
  }

  // ── Réponses ──
  const handleAddAnswer = async (question_id) => {
    if (!newAnswer.feature_id) { flash('error', 'Choisissez une feature.'); return }
    const d = await post({
      action: 'add_answer',
      question_id,
      feature_id: parseInt(newAnswer.feature_id),
      weight: parseFloat(newAnswer.weight) || 1.0,
    })
    if (d.success) { flash('success', 'Réponse ajoutée.'); setAddingAnswer(null); setNewAnswer({ feature_id: '', weight: 1.0 }); load() }
    else flash('error', d.message)
  }

  const handleEditAnswerWeight = async () => {
    if (!editingWeight) return
    const d = await post({ action: 'edit_answer_weight', afw_id: editingWeight.afw_id, weight: parseFloat(editingWeight.weight) })
    if (d.success) { flash('success', 'Poids mis à jour.'); setEditingWeight(null); load() }
    else flash('error', d.message)
  }

  const handleDeleteAnswer = async (answer_id, name) => {
    if (!window.confirm(`Supprimer la réponse "${name}" ?`)) return
    const d = await post({ action: 'delete_answer', answer_id })
    if (d.success) { flash('success', 'Réponse supprimée.'); load() }
    else flash('error', d.message)
  }

  // ── Render ──
  return (
    <Modal title={`📋 Gestion — ${cat.name}`} onClose={onClose} width={780}>
      <Msg {...msg} />

      {/* ── Ajouter une question ── */}
      <div style={{
        background: '#f8fafc', border: '1px solid #e5e7eb',
        borderRadius: 12, padding: '16px 20px', marginBottom: 24,
      }}>
        <p style={{ margin: '0 0 12px', fontWeight: 700, fontSize: '0.88rem', color: '#374151' }}>
          ➕ Nouvelle question
        </p>
        <div style={{ display: 'flex', gap: 10, alignItems: 'flex-end' }}>
          <div style={{ flex: 1 }}>
            <label className="admin-label">Contenu de la question</label>
            <input
              className="admin-input"
              value={newQ.content}
              onChange={e => setNewQ(p => ({ ...p, content: e.target.value }))}
              onKeyDown={e => e.key === 'Enter' && handleAddQuestion()}
              placeholder="Ex : Quel est votre besoin principal ?"
            />
          </div>
          <div style={{ width: 90 }}>
            <label className="admin-label">Ordre</label>
            <input
              className="admin-input"
              type="number" min={0}
              value={newQ.order_index}
              onChange={e => setNewQ(p => ({ ...p, order_index: parseInt(e.target.value) || 0 }))}
            />
          </div>
          <button className="admin-btn admin-btn--primary" onClick={handleAddQuestion}>
            Ajouter
          </button>
        </div>
      </div>

      {/* ── Liste questions ── */}
      {loading ? (
        <p style={{ textAlign: 'center', color: '#9ca3af', padding: '2rem 0' }}>Chargement...</p>
      ) : questions.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '2rem', color: '#9ca3af' }}>
          <div style={{ fontSize: '2rem', marginBottom: 8 }}>💬</div>
          <p>Aucune question pour cette catégorie.</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {questions.map((q, idx) => (
            <div key={q.id} style={{
              border: '1px solid #e5e7eb', borderRadius: 12,
              background: '#fff', overflow: 'hidden',
            }}>
              {/* Header question */}
              <div style={{
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '14px 18px', background: '#f9fafb',
                borderBottom: expandedQ[q.id] ? '1px solid #e5e7eb' : 'none',
              }}>
                <span style={{
                  background: '#C00000', color: '#fff',
                  borderRadius: '50%', width: 24, height: 24,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '0.75rem', fontWeight: 800, flexShrink: 0,
                }}>{idx + 1}</span>

                {editingQ?.id === q.id ? (
                  <div style={{ flex: 1, display: 'flex', gap: 8, alignItems: 'center' }}>
                    <input
                      className="admin-input"
                      style={{ flex: 1 }}
                      value={editingQ.content}
                      onChange={e => setEditingQ(p => ({ ...p, content: e.target.value }))}
                      autoFocus
                    />
                    <input
                      className="admin-input"
                      type="number" min={0}
                      style={{ width: 70 }}
                      value={editingQ.order_index}
                      onChange={e => setEditingQ(p => ({ ...p, order_index: parseInt(e.target.value) || 0 }))}
                    />
                    <button className="admin-btn admin-btn--approve admin-btn--sm" onClick={handleEditQuestion}>✓</button>
                    <button className="admin-btn admin-btn--ghost admin-btn--sm" onClick={() => setEditingQ(null)}>✕</button>
                  </div>
                ) : (
                  <span style={{ flex: 1, fontWeight: 600, color: '#111827', fontSize: '0.92rem' }}>
                    {q.content}
                  </span>
                )}

                {/* Poids critère */}
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  <span style={{ fontSize: '0.76rem', color: '#9ca3af', fontWeight: 600 }}>Poids critère</span>
                  <input
                    type="number" step="0.1" min="0" max="5"
                    value={q.critere_weight}
                    onChange={e => {
                      const val = parseFloat(e.target.value)
                      setQuestions(prev => prev.map(x => x.id === q.id ? { ...x, critere_weight: isNaN(val) ? 1 : val } : x))
                    }}
                    onBlur={e => handleEditCritere(q.id, e.target.value)}
                    style={{
                      width: 65, padding: '4px 8px', borderRadius: 7,
                      border: '1px solid #d1d5db', fontSize: '0.83rem',
                      textAlign: 'center', fontWeight: 700,
                    }}
                  />
                </div>

                {/* Actions */}
                <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
                  <button
                    className="admin-btn admin-btn--ghost admin-btn--sm"
                    onClick={() => setExpandedQ(p => ({ ...p, [q.id]: !p[q.id] }))}
                  >
                    {expandedQ[q.id] ? '▲ Masquer' : `▼ Réponses (${q.answers.length})`}
                  </button>
                  {editingQ?.id !== q.id && (
                    <button
                      className="admin-btn admin-btn--ghost admin-btn--sm"
                      onClick={() => setEditingQ({ id: q.id, content: q.content, order_index: q.order_index })}
                    >✏️</button>
                  )}
                  <button
                    className="admin-btn admin-btn--delete admin-btn--sm"
                    onClick={() => handleDeleteQuestion(q.id, q.content)}
                  >🗑️</button>
                </div>
              </div>

              {/* Réponses expandées */}
              {expandedQ[q.id] && (
                <div style={{ padding: '16px 18px' }}>
                  {q.answers.length === 0 ? (
                    <p style={{ color: '#9ca3af', fontSize: '0.85rem', margin: '0 0 12px' }}>
                      Aucune réponse — ajoutez-en une ci-dessous.
                    </p>
                  ) : (
                    <table className="admin-table" style={{ marginBottom: 14 }}>
                      <thead>
                        <tr>
                          <th>Feature / Réponse</th>
                          <th>Poids</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {q.answers.map(a => (
                          <tr key={a.answer_id}>
                            <td>
                              <span style={{ fontWeight: 600, color: '#111827', fontSize: '0.88rem' }}>
                                {a.feature_name}
                              </span>
                            </td>
                            <td>
                              {editingWeight?.afw_id === a.afw_id ? (
                                <div style={{ display: 'flex', gap: 6, alignItems: 'center' }}>
                                  <input
                                    type="number" step="0.1" min="0" max="5"
                                    value={editingWeight.weight}
                                    onChange={e => setEditingWeight(p => ({ ...p, weight: e.target.value }))}
                                    style={{ width: 70, padding: '4px 8px', borderRadius: 7, border: '1px solid #d1d5db', fontSize: '0.83rem' }}
                                    autoFocus
                                  />
                                  <button className="admin-btn admin-btn--approve admin-btn--sm" onClick={handleEditAnswerWeight}>✓</button>
                                  <button className="admin-btn admin-btn--ghost admin-btn--sm" onClick={() => setEditingWeight(null)}>✕</button>
                                </div>
                              ) : (
                                <WeightBadge value={a.weight} />
                              )}
                            </td>
                            <td>
                              <div style={{ display: 'flex', gap: 6 }}>
                                {a.afw_id && editingWeight?.afw_id !== a.afw_id && (
                                  <button
                                    className="admin-btn admin-btn--ghost admin-btn--sm"
                                    onClick={() => setEditingWeight({ afw_id: a.afw_id, weight: a.weight })}
                                  >✏️ Poids</button>
                                )}
                                <button
                                  className="admin-btn admin-btn--delete admin-btn--sm"
                                  onClick={() => handleDeleteAnswer(a.answer_id, a.feature_name)}
                                >🗑️</button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}

                  {/* Ajouter une réponse */}
                  {addingAnswer === q.id ? (
                    <div style={{
                      background: '#f8fafc', border: '1px solid #e5e7eb',
                      borderRadius: 10, padding: '14px 16px',
                      display: 'flex', gap: 10, alignItems: 'flex-end',
                    }}>
                      <div style={{ flex: 1 }}>
                        <label className="admin-label">Feature</label>
                        <select
                          className="admin-select"
                          value={newAnswer.feature_id}
                          onChange={e => setNewAnswer(p => ({ ...p, feature_id: e.target.value }))}
                        >
                          <option value="">— Choisir une feature —</option>
                          {features
                            .filter(f => !q.answers.some(a => a.feature_id === f.id))
                            .map(f => (
                              <option key={f.id} value={f.id}>{f.name}</option>
                            ))
                          }
                        </select>
                      </div>
                      <div style={{ width: 100 }}>
                        <label className="admin-label">Poids</label>
                        <input
                          className="admin-input"
                          type="number" step="0.1" min="0" max="5"
                          value={newAnswer.weight}
                          onChange={e => setNewAnswer(p => ({ ...p, weight: e.target.value }))}
                        />
                      </div>
                      <button className="admin-btn admin-btn--approve admin-btn--sm" onClick={() => handleAddAnswer(q.id)}>
                        ✓ Ajouter
                      </button>
                      <button className="admin-btn admin-btn--ghost admin-btn--sm" onClick={() => { setAddingAnswer(null); setNewAnswer({ feature_id: '', weight: 1.0 }) }}>
                        Annuler
                      </button>
                    </div>
                  ) : (
                    <button
                      className="admin-btn admin-btn--ghost admin-btn--sm"
                      onClick={() => { setAddingAnswer(q.id); setNewAnswer({ feature_id: '', weight: 1.0 }) }}
                      style={{ borderStyle: 'dashed' }}
                    >
                      + Ajouter une réponse
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </Modal>
  )
}

// ══════════════════════════════════════════════════════════════
// COMPOSANT PRINCIPAL — Categories
// ══════════════════════════════════════════════════════════════
export default function Categories() {
  const navigate = useNavigate()
  const [categories, setCategories] = useState([])
  const [newName, setNewName]       = useState('')
  const [editId, setEditId]         = useState(null)
  const [editName, setEditName]     = useState('')
  const [loading, setLoading]       = useState(false)
  const [adding, setAdding]         = useState(false)
  const [deletingId, setDeletingId] = useState(null)
  const [msg, setMsg]               = useState({ error: '', success: '' })

  // Panel critères
  const [criteriaPanel, setCriteriaPanel] = useState(null) // { id, name }

  const flash = (type, text) => {
    setMsg({ error: type === 'error' ? text : '', success: type === 'success' ? text : '' })
    setTimeout(() => setMsg({ error: '', success: '' }), 3500)
  }

  async function parseApiResponse(response) {
    const text = await response.text()
    let data = {}
    try { data = text ? JSON.parse(text) : {} } catch { throw new Error('Réponse invalide du serveur.') }
    if (response.status === 403) throw new Error('SESSION_ADMIN_EXPIRED')
    if (!response.ok || data.success === false) throw new Error(data.message || `Erreur HTTP ${response.status}`)
    return data
  }

  async function load() {
    setLoading(true)
    try {
      const r = await fetch(API, { credentials: 'include' })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      const data = await r.json()
      if (Array.isArray(data)) setCategories(data)
      else throw new Error('Réponse invalide')
    } catch { flash('error', 'Erreur lors du chargement des catégories.') }
    setLoading(false)
  }

  useEffect(() => { load() }, [])

  async function handleAdd() {
    const name = newName.trim()
    if (!name) { flash('error', 'Le nom de la catégorie est requis.'); return }
    if (categories.some(c => c.name.toLowerCase() === name.toLowerCase())) {
      flash('error', 'Cette catégorie existe déjà.'); return
    }
    setAdding(true)
    try {
      const r = await fetch(API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include', body: JSON.stringify({ action: 'add', name }),
      })
      const data = await parseApiResponse(r)
      if (data.success) { setNewName(''); flash('success', `Catégorie "${name}" ajoutée !`); await load() }
      else flash('error', data.message || 'Erreur lors de l\'ajout.')
    } catch (e) {
      if (e.message === 'SESSION_ADMIN_EXPIRED') {
        flash('error', 'Session expirée. Reconnectez-vous.')
        setTimeout(() => navigate('/login'), 1200)
      } else flash('error', e.message || 'Erreur réseau.')
    }
    setAdding(false)
  }

  async function handleDelete(id, name) {
    if (!window.confirm(`Supprimer "${name}" ? Les outils liés ne seront pas supprimés.`)) return
    setDeletingId(id)
    try {
      const r = await fetch(API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include', body: JSON.stringify({ action: 'delete', id }),
      })
      const data = await parseApiResponse(r)
      if (data.success) { flash('success', `Catégorie "${name}" supprimée.`); await load() }
      else flash('error', data.message || 'Erreur.')
    } catch (e) { flash('error', e.message || 'Erreur réseau.') }
    setDeletingId(null)
  }

  async function handleEdit(id) {
    const name = editName.trim()
    if (!name) { flash('error', 'Le nom est requis.'); return }
    try {
      const r = await fetch(API, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include', body: JSON.stringify({ action: 'edit', id, name }),
      })
      const data = await parseApiResponse(r)
      if (data.success) { setEditId(null); setEditName(''); flash('success', 'Catégorie modifiée !'); await load() }
      else flash('error', data.message || 'Erreur.')
    } catch (e) { flash('error', e.message || 'Erreur réseau.') }
  }

  return (
    <div className="admin-page">
      <div className="admin-page-header">
        <div>
          <h2 className="admin-title">Catégories</h2>
          <p className="admin-subtitle">{categories.length} catégorie{categories.length !== 1 ? 's' : ''} dans le catalogue</p>
        </div>
      </div>

      <Msg {...msg} />

      {/* Formulaire ajout */}
      <div style={{
        display: 'flex', gap: 10, marginBottom: '1.5rem',
        background: '#fff', padding: '18px 20px', borderRadius: 14,
        border: '1px solid #e5e7eb', boxShadow: '0 1px 4px rgba(0,0,0,0.04)',
      }}>
        <input
          value={newName}
          onChange={e => setNewName(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && handleAdd()}
          placeholder="Nom de la nouvelle catégorie..."
          className="admin-input" style={{ flex: 1 }}
          disabled={adding}
        />
        <button
          className="admin-btn admin-btn--primary"
          onClick={handleAdd} disabled={adding}
          style={{ opacity: adding ? 0.6 : 1, minWidth: 140 }}
        >
          {adding ? '⏳ Ajout...' : '+ Ajouter'}
        </button>
      </div>

      {/* Table */}
      <div className="admin-card">
        {loading ? (
          <div className="admin-empty-state">
            <div style={{ fontSize: '1.5rem' }}>⏳</div>
            <div>Chargement...</div>
          </div>
        ) : categories.length === 0 ? (
          <div className="admin-empty-state">
            <strong>Aucune catégorie</strong>
            <span>Ajoutez votre première catégorie ci-dessus.</span>
          </div>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Nom</th>
                <th>Outils</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {categories.map(cat => (
                <tr key={cat.id}>
                  <td style={{ color: '#9ca3af', fontWeight: 500 }}>#{cat.id}</td>
                  <td>
                    {editId === cat.id ? (
                      <input
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        onKeyDown={e => {
                          if (e.key === 'Enter') handleEdit(cat.id)
                          if (e.key === 'Escape') { setEditId(null); setEditName('') }
                        }}
                        className="admin-input"
                        style={{ maxWidth: 300, padding: '6px 12px' }}
                        autoFocus
                      />
                    ) : (
                      <div className="admin-tool-name">{cat.name}</div>
                    )}
                  </td>
                  <td>
                    <span className="admin-badge admin-badge--active">
                      {cat.tool_count || 0} outil{(cat.tool_count || 0) !== 1 ? 's' : ''}
                    </span>
                  </td>
                  <td>
                    <div className="admin-actions">
                      {editId === cat.id ? (
                        <>
                          <button className="admin-btn admin-btn--approve admin-btn--sm" onClick={() => handleEdit(cat.id)}>✓ Sauvegarder</button>
                          <button className="admin-btn admin-btn--ghost admin-btn--sm" onClick={() => { setEditId(null); setEditName('') }}>Annuler</button>
                        </>
                      ) : (
                        <>
                          {/* ── Deux nouveaux boutons ── */}
                          <button
                            className="admin-btn admin-btn--sm"
                            style={{
                              background: '#eff6ff', color: '#1d4ed8',
                              borderColor: '#bfdbfe', fontWeight: 700,
                            }}
                            onClick={() => setCriteriaPanel({ id: cat.id, name: cat.name })}
                          >
                            📋 Questions & Critères
                          </button>

                          {/* Modifier nom */}
                          <button
                            className="admin-btn admin-btn--ghost admin-btn--sm"
                            onClick={() => { setEditId(cat.id); setEditName(cat.name) }}
                          >✏️ Modifier</button>

                          {/* Supprimer */}
                          <button
                            className="admin-btn admin-btn--delete admin-btn--sm"
                            onClick={() => handleDelete(cat.id, cat.name)}
                            disabled={deletingId === cat.id}
                            style={{ opacity: deletingId === cat.id ? 0.6 : 1 }}
                          >
                            {deletingId === cat.id ? '...' : '🗑️ Supprimer'}
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Panel questions/réponses/critères */}
      {criteriaPanel && (
        <CriteriaPanel
          cat={criteriaPanel}
          onClose={() => setCriteriaPanel(null)}
        />
      )}
    </div>
  )
}

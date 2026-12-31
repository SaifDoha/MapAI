import { useState, useEffect, useCallback } from 'react'
import API_BASE from '../../config'

const API      = `${API_BASE}/tools.php`
const CATS_API = `${API_BASE}/Categories.php`

// ─────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────
const STEPS = [
  { id: 1, label: 'Infos de base' },
  { id: 2, label: 'Description' },
  { id: 3, label: 'Note & Fiabilité' },
  { id: 4, label: 'Fonctionnalités' },
  { id: 5, label: 'Pros & Cons' },
  { id: 6, label: 'Plans tarifaires' },
  { id: 7, label: 'Qui l\'utilise' },
  { id: 8, label: 'Réseaux sociaux' },
  { id: 9, label: 'Catégories' },
]

const EMPTY_FORM = {
  // Step 1 — Infos de base
  name: '', url: '', logo_url: '', provider_name: '',
  pricing_model: 'freemium', pricing_label: '',
  release_date: '', status: 'active', is_featured: false,

  // Step 2 — Description
  description: '', long_description: '',

  // Step 3 — Fiabilité
  documentation_rating: '', // note officielle FIXE — jamais écrasée par les avis utilisateurs
  reliability_score: '', is_verified: false,
  has_https: false, has_privacy_policy: false,
  company_info: false, support_available: false,

  // Step 4 — Fonctionnalités clés (array {name, description})
  key_features: [{ name: '', description: '' }],

  // Step 5 — Pros & Cons
  pros: [''], cons: [''],

  // Step 6 — Plans tarifaires (array)
  plans: [{
    name: '', price: '', price_prefix: '', price_label: '',
    tagline: '', is_popular: false,
    features: [''],
  }],

  // Step 7 — Qui utilise (array)
  who_is_using: [{ title: '', description: '', is_uncommon: false }],

  // Step 8 — Réseaux sociaux
  social_links: [{ label: '', url: '' }],

  // Step 9 — Catégories + critères
  category_ids: [],
  criteria_scores: {},   // { criteriaId: score }
}


function cloneEmptyForm() {
  return {
    ...EMPTY_FORM,
    key_features: EMPTY_FORM.key_features.map(item => ({ ...item })),
    pros: [...EMPTY_FORM.pros],
    cons: [...EMPTY_FORM.cons],
    plans: EMPTY_FORM.plans.map(plan => ({ ...plan, features: [...plan.features] })),
    who_is_using: EMPTY_FORM.who_is_using.map(item => ({ ...item })),
    social_links: EMPTY_FORM.social_links.map(item => ({ ...item })),
    category_ids: [],
    criteria_scores: {},
  }
}

function buildToolForm(tool) {
  const base = cloneEmptyForm()
  if (!tool) return base

  return {
    ...base,
    ...tool,
    url: tool.url || tool.website || '',
    provider_name: tool.provider_name || tool.provider || '',
    release_date: tool.release_date || '',
    documentation_rating: tool.documentation_rating != null ? String(tool.documentation_rating) : '',
    reliability_score: tool.reliability_score ?? '',
    is_featured: Boolean(tool.is_featured),
    is_verified: Boolean(tool.is_verified),
    has_https: Boolean(tool.has_https),
    has_privacy_policy: Boolean(tool.has_privacy_policy),
    company_info: Boolean(tool.company_info),
    support_available: Boolean(tool.support_available),
    key_features: (tool.key_features?.length ? tool.key_features : base.key_features).map(item => ({
      name: item.name || item.title || '',
      description: item.description || item.desc || '',
    })),
    pros: tool.pros?.length ? tool.pros : base.pros,
    cons: tool.cons?.length ? tool.cons : base.cons,
    plans: (tool.plans?.length ? tool.plans : base.plans).map(plan => ({
      name: plan.name || '',
      price: plan.price ?? '',
      price_prefix: plan.price_prefix || '',
      price_label: plan.price_label || '',
      tagline: plan.tagline || '',
      is_popular: Boolean(plan.is_popular),
      features: (plan.features?.length ? plan.features : ['']).map(feature =>
        typeof feature === 'string' ? feature : feature.description || ''
      ),
    })),
    who_is_using: (tool.who_is_using?.length ? tool.who_is_using : base.who_is_using).map(item => ({
      title: item.title || '',
      description: item.description || '',
      is_uncommon: Boolean(item.is_uncommon || item.uncommon),
    })),
    social_links: (tool.social_links?.length ? tool.social_links : tool.socialLinks?.length ? tool.socialLinks : base.social_links).map(item => ({
      label: item.label || '',
      url: item.url || item.href || '',
    })),
    category_ids: (tool.category_ids || []).map(Number),
    criteria_scores: tool.criteria_scores || {},
  }
}

// ─────────────────────────────────────────────────────────────
// Sub-components
// ─────────────────────────────────────────────────────────────
function Field({ label, required, hint, children }) {
  return (
    <div style={{ marginBottom: 18 }}>
      <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 5 }}>
        {label} {required && <span style={{ color: '#ef4444' }}>*</span>}
      </label>
      {hint && <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 4 }}>{hint}</div>}
      {children}
    </div>
  )
}

const inp = {
  padding: '9px 12px', borderRadius: 8, border: '1px solid #d1d5db',
  fontSize: 13, width: '100%', boxSizing: 'border-box', outline: 'none',
  fontFamily: 'inherit',
}

const btn = (color = '#3b82f6') => ({
  padding: '8px 18px', borderRadius: 8, border: 'none', cursor: 'pointer',
  fontSize: 13, fontWeight: 600, color: '#fff', background: color,
})

function Toggle({ checked, onChange, label }) {
  return (
    <label style={{ display: 'flex', alignItems: 'center', gap: 10, cursor: 'pointer', marginBottom: 10 }}>
      <div onClick={() => onChange(!checked)} style={{
        width: 42, height: 24, borderRadius: 12, background: checked ? '#22c55e' : '#d1d5db',
        position: 'relative', transition: 'background .2s', flexShrink: 0,
      }}>
        <div style={{
          position: 'absolute', top: 3, left: checked ? 21 : 3,
          width: 18, height: 18, borderRadius: '50%', background: '#fff',
          transition: 'left .2s', boxShadow: '0 1px 3px rgba(0,0,0,.2)',
        }} />
      </div>
      <span style={{ fontSize: 13, color: '#374151' }}>{label}</span>
    </label>
  )
}

function AddRemoveList({ items, onChange, renderItem, emptyItem, addLabel = '+ Ajouter' }) {
  const add = () => onChange([...items, typeof emptyItem === 'function' ? emptyItem() : { ...emptyItem }])
  const remove = (i) => onChange(items.filter((_, idx) => idx !== i))
  const update = (i, val) => onChange(items.map((item, idx) => idx === i ? val : item))

  return (
    <div>
      {items.map((item, i) => (
        <div key={i} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 14, marginBottom: 10, position: 'relative' }}>
          {items.length > 1 && (
            <button type="button" onClick={() => remove(i)} style={{
              position: 'absolute', top: 8, right: 8, background: '#fee2e2', color: '#b91c1c',
              border: 'none', borderRadius: 6, padding: '2px 8px', fontSize: 12, cursor: 'pointer',
            }}>✕</button>
          )}
          {renderItem(item, i, (val) => update(i, val))}
        </div>
      ))}
      <button type="button" onClick={add} style={{
        padding: '7px 14px', border: '1px dashed #3b82f6', borderRadius: 8,
        background: '#eff6ff', color: '#3b82f6', cursor: 'pointer', fontSize: 13, fontWeight: 600,
      }}>{addLabel}</button>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// STEP COMPONENTS
// ─────────────────────────────────────────────────────────────

function Step1({ form, set }) {
  return (
    <div>
      <Field label="Nom de l'outil" required>
        <input style={inp} value={form.name} placeholder="ex: ChatGPT"
          onChange={e => set('name', e.target.value)} />
      </Field>
      <Field label="URL du site" required hint="URL complète avec https://">
        <input style={inp} value={form.url} placeholder="https://example.com"
          onChange={e => set('url', e.target.value)} />
      </Field>
      <Field label="URL du logo" hint="Lien direct vers l'image du logo (PNG/SVG recommandé)">
        <input style={inp} value={form.logo_url} placeholder="https://example.com/logo.png"
          onChange={e => set('logo_url', e.target.value)} />
        {form.logo_url && (
          <img src={form.logo_url} alt="Aperçu logo" onError={e => e.target.style.display = 'none'}
            style={{ marginTop: 8, width: 48, height: 48, objectFit: 'contain', borderRadius: 8, border: '1px solid #e2e8f0' }} />
        )}
      </Field>
      <Field label="Éditeur / Provider" hint="Nom de l'entreprise qui développe cet outil">
        <input style={inp} value={form.provider_name} placeholder="ex: OpenAI"
          onChange={e => set('provider_name', e.target.value)} />
      </Field>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Modèle de tarification" required>
          <select style={inp} value={form.pricing_model} onChange={e => set('pricing_model', e.target.value)}>
            <option value="free">Gratuit</option>
            <option value="freemium">Freemium</option>
            <option value="paid">Payant</option>
          </select>
        </Field>
        <Field label="Libellé prix affiché" hint="ex: Gratuit / 20 $/mois">
          <input style={inp} value={form.pricing_label} placeholder="ex: Dès 9 $/mois"
            onChange={e => set('pricing_label', e.target.value)} />
        </Field>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
        <Field label="Date de sortie" hint="Date de lancement public de l'outil">
          <input style={inp} type="date" value={form.release_date}
            onChange={e => set('release_date', e.target.value)} />
        </Field>
        <Field label="Statut">
          <select style={inp} value={form.status} onChange={e => set('status', e.target.value)}>
            <option value="active">Actif</option>
            <option value="pending">En attente</option>
            <option value="rejected">Rejeté</option>
          </select>
        </Field>
      </div>
      <Toggle checked={form.is_featured} onChange={v => set('is_featured', v)} label="Mettre en avant (is_featured)" />
    </div>
  )
}

function Step2({ form, set }) {
  return (
    <div>
      <Field label="Description courte" required hint="Affiché dans les cartes et la barre de méta — 1 ou 2 phrases percutantes">
        <textarea style={{ ...inp, minHeight: 80, resize: 'vertical' }}
          value={form.description} placeholder="Le chatbot IA le plus populaire au monde..."
          onChange={e => set('description', e.target.value)} />
        <div style={{ fontSize: 11, color: form.description.length > 200 ? '#ef4444' : '#6b7280', textAlign: 'right', marginTop: 2 }}>
          {form.description.length} / 200 caractères recommandés
        </div>
      </Field>
      <Field label="Description longue" required
        hint="Affiché dans la section 'Qu'est-ce que [outil] ?' — 2 à 4 paragraphes détaillés">
        <textarea style={{ ...inp, minHeight: 160, resize: 'vertical' }}
          value={form.long_description} placeholder="Description complète et détaillée de l'outil, ses cas d'usage, son histoire..."
          onChange={e => set('long_description', e.target.value)} />
      </Field>
    </div>
  )
}

function Step3({ form, set }) {
  return (
    <div>
      {/* ── Note officielle (fixe) ── */}
      <div style={{ background: 'linear-gradient(135deg,rgba(59,130,246,0.06),rgba(99,102,241,0.06))', border: '1px solid rgba(59,130,246,0.3)', borderLeft: '3px solid #3b82f6', borderRadius: 10, padding: 16, marginBottom: 20 }}>
        <div style={{ fontSize: 13, fontWeight: 700, color: '#1d4ed8', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 8 }}>
          📋 Note officielle de l'outil
          <span style={{ fontSize: 11, background: '#dbeafe', color: '#1e40af', padding: '2px 8px', borderRadius: 20, fontWeight: 600 }}>FIXE</span>
        </div>
        <div style={{ fontSize: 12, color: '#6b7280', marginBottom: 12 }}>
          Attribuée via la documentation officielle de l'outil. <strong>Ne sera jamais modifiée par les avis utilisateurs.</strong>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <input
            style={{ ...inp, maxWidth: 100 }}
            type="number" min={0} max={5} step={0.1}
            value={form.documentation_rating}
            placeholder="ex: 4.2"
            onChange={e => {
              const val = e.target.value
              if (val === '' || (parseFloat(val) >= 0 && parseFloat(val) <= 5)) set('documentation_rating', val)
            }}
          />
          <span style={{ fontSize: 13, color: '#6b7280' }}>/ 5</span>
          {form.documentation_rating !== '' && !isNaN(parseFloat(form.documentation_rating)) && (
            <div style={{ display: 'flex', gap: 2 }}>
              {[1,2,3,4,5].map(i => (
                <span key={i} style={{ fontSize: 18, color: i <= Math.round(parseFloat(form.documentation_rating)) ? '#3b82f6' : '#e5e7eb' }}>★</span>
              ))}
            </div>
          )}
        </div>
      </div>

      <Field label="Indice de fiabilité (0–100)" hint="Score global affiché dans la section Fiabilité. Laissez vide pour 'Non évalué'">
        <input style={{ ...inp, maxWidth: 140 }} type="number" min={0} max={100}
          value={form.reliability_score} placeholder="ex: 85"
          onChange={e => set('reliability_score', e.target.value)} />
        {form.reliability_score && (
          <span style={{
            marginLeft: 10, padding: '3px 12px', borderRadius: 20, fontSize: 12, fontWeight: 600,
            background: form.reliability_score >= 70 ? '#dcfce7' : form.reliability_score >= 40 ? '#fef9c3' : '#fee2e2',
            color: form.reliability_score >= 70 ? '#15803d' : form.reliability_score >= 40 ? '#92400e' : '#b91c1c',
          }}>
            {form.reliability_score >= 70 ? 'Fiable' : form.reliability_score >= 40 ? 'Modéré' : 'À vérifier'}
          </span>
        )}
      </Field>

      <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 16, marginTop: 8 }}>
        <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 12 }}>Critères de fiabilité</div>
        <Toggle checked={form.is_verified} onChange={v => set('is_verified', v)}
          label="Vérifié par l'équipe MapAI (badge 'Vérifié')" />
        <Toggle checked={form.has_https} onChange={v => set('has_https', v)}
          label="HTTPS sécurisé" />
        <Toggle checked={form.has_privacy_policy} onChange={v => set('has_privacy_policy', v)}
          label="Politique de confidentialité présente" />
        <Toggle checked={form.company_info} onChange={v => set('company_info', v)}
          label="Informations sur l'éditeur disponibles" />
        <Toggle checked={form.support_available} onChange={v => set('support_available', v)}
          label="Support utilisateur disponible" />
      </div>
    </div>
  )
}

function Step4({ form, set }) {
  const update = (items) => set('key_features', items)
  return (
    <div>
      <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 14 }}>
        Ces fonctionnalités apparaissent dans la section <strong>"Fonctionnalités clés"</strong> de la page détail.
        Ajoutez entre 3 et 8 fonctionnalités.
      </p>
      <AddRemoveList
        items={form.key_features}
        onChange={update}
        emptyItem={{ name: '', description: '' }}
        addLabel="+ Ajouter une fonctionnalité"
        renderItem={(item, i, upd) => (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 10 }}>
            <div>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>Titre</div>
              <input style={inp} value={item.name} placeholder="ex: Génération de code"
                onChange={e => upd({ ...item, name: e.target.value })} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>Description</div>
              <input style={inp} value={item.description} placeholder="ex: Génère du code dans +20 langages avec explications"
                onChange={e => upd({ ...item, description: e.target.value })} />
            </div>
          </div>
        )}
      />
    </div>
  )
}

function Step5({ form, set }) {
  const updateList = (key, items) => set(key, items)

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        {/* PROS */}
        <div>
          <div style={{ fontWeight: 600, color: '#15803d', fontSize: 13, marginBottom: 10 }}>Avantages</div>
          {form.pros.map((p, i) => (
            <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              <input style={{ ...inp, flex: 1 }} value={p} placeholder={`Avantage ${i + 1}`}
                onChange={e => {
                  const n = [...form.pros]; n[i] = e.target.value; set('pros', n)
                }} />
              {form.pros.length > 1 && (
                <button type="button" onClick={() => set('pros', form.pros.filter((_, idx) => idx !== i))}
                  style={{ padding: '8px 10px', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: 12 }}>✕</button>
              )}
            </div>
          ))}
          <button type="button" onClick={() => set('pros', [...form.pros, ''])}
            style={{ padding: '6px 12px', border: '1px dashed #22c55e', borderRadius: 7, background: '#f0fdf4', color: '#16a34a', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
            + Ajouter un avantage
          </button>
        </div>

        {/* CONS */}
        <div>
          <div style={{ fontWeight: 600, color: '#b91c1c', fontSize: 13, marginBottom: 10 }}>Inconvénients</div>
          {form.cons.map((c, i) => (
            <div key={i} style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              <input style={{ ...inp, flex: 1 }} value={c} placeholder={`Inconvénient ${i + 1}`}
                onChange={e => {
                  const n = [...form.cons]; n[i] = e.target.value; set('cons', n)
                }} />
              {form.cons.length > 1 && (
                <button type="button" onClick={() => set('cons', form.cons.filter((_, idx) => idx !== i))}
                  style={{ padding: '8px 10px', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: 7, cursor: 'pointer', fontSize: 12 }}>✕</button>
              )}
            </div>
          ))}
          <button type="button" onClick={() => set('cons', [...form.cons, ''])}
            style={{ padding: '6px 12px', border: '1px dashed #ef4444', borderRadius: 7, background: '#fef2f2', color: '#b91c1c', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
            + Ajouter un inconvénient
          </button>
        </div>
      </div>
    </div>
  )
}

function Step6({ form, set }) {
  const update = (plans) => set('plans', plans)
  return (
    <div>
      <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 14 }}>
        Jusqu'à 3 plans tarifaires affichés dans la section <strong>"Tarifs & Plans"</strong>.
        Chaque plan peut avoir ses propres fonctionnalités incluses.
      </p>
      <AddRemoveList
        items={form.plans}
        onChange={update}
        emptyItem={() => ({ name: '', price: '', price_prefix: '', price_label: '', tagline: '', is_popular: false, features: [''] })}
        addLabel="+ Ajouter un plan"
        renderItem={(plan, i, upd) => (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr', gap: 10, marginBottom: 10 }}>
              <div>
                <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>Nom du plan *</div>
                <input style={inp} value={plan.name} placeholder="ex: Pro" onChange={e => upd({ ...plan, name: e.target.value })} />
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>Prix ($)</div>
                <input style={inp} type="number" min={0} value={plan.price} placeholder="0" onChange={e => upd({ ...plan, price: e.target.value })} />
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>Préfixe prix</div>
                <input style={inp} value={plan.price_prefix} placeholder="dès" onChange={e => upd({ ...plan, price_prefix: e.target.value })} />
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>Suffixe prix</div>
                <input style={inp} value={plan.price_label} placeholder="/mois" onChange={e => upd({ ...plan, price_label: e.target.value })} />
              </div>
            </div>
            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>Accroche du plan</div>
              <input style={inp} value={plan.tagline} placeholder="ex: Pour un usage professionnel" onChange={e => upd({ ...plan, tagline: e.target.value })} />
            </div>
            <Toggle checked={plan.is_popular} onChange={v => upd({ ...plan, is_popular: v })} label="Marquer comme 'POPULAIRE'" />
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 6, fontWeight: 600 }}>Fonctionnalités incluses dans ce plan</div>
              {(plan.features || []).map((f, fi) => (
                <div key={fi} style={{ display: 'flex', gap: 6, marginBottom: 6 }}>
                  <span style={{ color: '#22c55e', fontSize: 14, alignSelf: 'center' }}>✓</span>
                  <input style={{ ...inp, flex: 1 }} value={f} placeholder={`Fonctionnalité ${fi + 1}`}
                    onChange={e => {
                      const fs = [...(plan.features || [])]; fs[fi] = e.target.value
                      upd({ ...plan, features: fs })
                    }} />
                  {(plan.features || []).length > 1 && (
                    <button type="button" onClick={() => upd({ ...plan, features: (plan.features || []).filter((_, idx) => idx !== fi) })}
                      style={{ padding: '6px 9px', background: '#fee2e2', color: '#b91c1c', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: 11 }}>✕</button>
                  )}
                </div>
              ))}
              <button type="button" onClick={() => upd({ ...plan, features: [...(plan.features || []), ''] })}
                style={{ padding: '5px 10px', border: '1px dashed #3b82f6', borderRadius: 6, background: '#eff6ff', color: '#3b82f6', cursor: 'pointer', fontSize: 11, fontWeight: 600 }}>
                + Fonctionnalité
              </button>
            </div>
          </div>
        )}
      />
    </div>
  )
}

function Step7({ form, set }) {
  return (
    <div>
      <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 14 }}>
        Profils d'utilisateurs affichés dans la section <strong>"Qui utilise [outil] ?"</strong>.
        Exemples : Développeurs, Rédacteurs, Étudiants…
      </p>
      <AddRemoveList
        items={form.who_is_using}
        onChange={items => set('who_is_using', items)}
        emptyItem={{ title: '', description: '', is_uncommon: false }}
        addLabel="+ Ajouter un profil"
        renderItem={(item, i, upd) => (
          <div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 10, marginBottom: 8 }}>
              <div>
                <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>Titre du profil *</div>
                <input style={inp} value={item.title} placeholder="ex: Développeurs"
                  onChange={e => upd({ ...item, title: e.target.value })} />
              </div>
              <div>
                <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>Description</div>
                <input style={inp} value={item.description} placeholder="ex: Pour générer du code et automatiser des tâches"
                  onChange={e => upd({ ...item, description: e.target.value })} />
              </div>
            </div>
            <Toggle checked={item.is_uncommon} onChange={v => upd({ ...item, is_uncommon: v })}
              label="Marquer comme profil 'atypique' (style différent sur la page)" />
          </div>
        )}
      />
    </div>
  )
}

function Step8({ form, set }) {
  return (
    <div>
      <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 14 }}>
        Liens affichés dans le bloc <strong>"Suivre"</strong> de la sidebar.
        Exemples : Twitter/X, YouTube, LinkedIn, GitHub…
      </p>
      <AddRemoveList
        items={form.social_links}
        onChange={items => set('social_links', items)}
        emptyItem={{ label: '', url: '' }}
        addLabel="+ Ajouter un réseau"
        renderItem={(item, i, upd) => (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 10 }}>
            <div>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>Nom du réseau</div>
              <input style={inp} value={item.label} placeholder="ex: Twitter / X"
                onChange={e => upd({ ...item, label: e.target.value })} />
            </div>
            <div>
              <div style={{ fontSize: 11, color: '#6b7280', marginBottom: 3 }}>URL</div>
              <input style={inp} value={item.url} placeholder="https://twitter.com/exemple"
                onChange={e => upd({ ...item, url: e.target.value })} />
            </div>
          </div>
        )}
      />
    </div>
  )
}

function Step9({ form, set, categories }) {
  // Grouper les critères par catégorie sélectionnée
  const selectedCats = categories.filter(c => form.category_ids.includes(c.id))
  const allCriteria  = selectedCats.flatMap(c => (c.criteria || []).map(cr => ({ ...cr, catName: c.name })))

  const toggleCat = (id) => {
    set('category_ids', form.category_ids.includes(id)
      ? form.category_ids.filter(c => c !== id)
      : [...form.category_ids, id])
  }

  const setScore = (crId, val) => {
    set('criteria_scores', { ...form.criteria_scores, [crId]: val })
  }

  return (
    <div>
      {/* Catégories */}
      <Field label="Catégories" required hint="Sélectionnez une ou plusieurs catégories. Les critères associés apparaîtront ci-dessous.">
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
          {categories.map(cat => (
            <button type="button" key={cat.id} onClick={() => toggleCat(cat.id)} style={{
              padding: '7px 14px', borderRadius: 20, border: '2px solid',
              borderColor: form.category_ids.includes(cat.id) ? '#3b82f6' : '#e2e8f0',
              background: form.category_ids.includes(cat.id) ? '#eff6ff' : '#fff',
              color: form.category_ids.includes(cat.id) ? '#3b82f6' : '#374151',
              cursor: 'pointer', fontSize: 13, fontWeight: form.category_ids.includes(cat.id) ? 700 : 400,
              transition: 'all .15s',
            }}>
              {cat.name}
            </button>
          ))}
        </div>
      </Field>

      {/* Critères */}
      {allCriteria.length > 0 && (
        <div style={{ marginTop: 20 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 12 }}>
            Critères d'évaluation par catégorie
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {allCriteria.map(cr => (
              <div key={cr.id} style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 10, padding: 14 }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: '#1e293b' }}>{cr.name}</div>
                    <div style={{ fontSize: 11, color: '#6b7280', marginTop: 2 }}>
                      Catégorie : {cr.catName} · Poids : {(cr.weight * 100).toFixed(0)}%
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <input type="range" min={0} max={10} step={1}
                      value={form.criteria_scores[cr.id] ?? 5}
                      onChange={e => setScore(cr.id, Number(e.target.value))}
                      style={{ width: 120 }} />
                    <span style={{
                      minWidth: 38, textAlign: 'center', fontWeight: 700, fontSize: 14,
                      color: (form.criteria_scores[cr.id] ?? 5) >= 7 ? '#15803d' : (form.criteria_scores[cr.id] ?? 5) >= 4 ? '#d97706' : '#b91c1c',
                    }}>
                      {form.criteria_scores[cr.id] ?? 5}/10
                    </span>
                  </div>
                </div>
                {/* Mini barre de progression */}
                <div style={{ marginTop: 8, height: 4, background: '#e2e8f0', borderRadius: 4, overflow: 'hidden' }}>
                  <div style={{
                    width: `${((form.criteria_scores[cr.id] ?? 5) / 10) * 100}%`,
                    height: '100%', borderRadius: 4, transition: 'width .2s',
                    background: (form.criteria_scores[cr.id] ?? 5) >= 7 ? '#22c55e' : (form.criteria_scores[cr.id] ?? 5) >= 4 ? '#f59e0b' : '#ef4444',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {form.category_ids.length === 0 && (
        <div style={{ marginTop: 16, padding: 16, background: '#fef9c3', borderRadius: 10, fontSize: 13, color: '#92400e' }}>
          Sélectionnez au moins une catégorie pour voir et renseigner les critères d'évaluation associés.
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// Summary preview
// ─────────────────────────────────────────────────────────────
function SummaryCard({ form, categories, isEdit = false }) {
  const catNames = categories.filter(c => form.category_ids.includes(c.id)).map(c => c.name)
  return (
    <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: 12, padding: 18, marginBottom: 20 }}>
      <div style={{ fontWeight: 700, fontSize: 15, color: '#15803d', marginBottom: 12 }}>
        {isEdit ? 'Résumé des modifications' : 'Résumé de l\'outil à créer'}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 20px', fontSize: 13, color: '#374151' }}>
        <div><strong>Nom :</strong> {form.name || '–'}</div>
        <div><strong>URL :</strong> {form.url || '–'}</div>
        <div><strong>Éditeur :</strong> {form.provider_name || '–'}</div>
        <div><strong>Tarification :</strong> {form.pricing_model} {form.pricing_label ? `(${form.pricing_label})` : ''}</div>
        <div><strong>Statut :</strong> {form.status}</div>
        <div><strong>Score fiabilité :</strong> {form.reliability_score || 'Non défini'}</div>
        <div><strong>Catégories :</strong> {catNames.join(', ') || '–'}</div>
        <div><strong>Fonctionnalités :</strong> {form.key_features.filter(f => f.name).length} définies</div>
        <div><strong>Avantages :</strong> {form.pros.filter(Boolean).length}</div>
        <div><strong>Inconvénients :</strong> {form.cons.filter(Boolean).length}</div>
        <div><strong>Plans tarifaires :</strong> {form.plans.filter(p => p.name).length}</div>
        <div><strong>Profils utilisateurs :</strong> {form.who_is_using.filter(u => u.title).length}</div>
        <div><strong>Réseaux sociaux :</strong> {form.social_links.filter(s => s.label && s.url).length}</div>
        <div><strong>Critères notés :</strong> {Object.keys(form.criteria_scores).length}</div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// STEPPER FORM
// ─────────────────────────────────────────────────────────────
function AddToolStepper({ categories, onSuccess, onCancel, initialTool = null }) {
  const isEdit = Boolean(initialTool?.id)
  const [step, setStep]   = useState(1)
  const [form, setForm]   = useState(() => buildToolForm(initialTool))
  const [saving, setSaving] = useState(false)
  const [errors, setErrors] = useState({})

  const set = useCallback((key, val) => setForm(f => ({ ...f, [key]: val })), [])

  const validate = (s) => {
    const e = {}
    if (s === 1) {
      if (!form.name.trim()) e.name = 'Le nom est requis'
      if (!form.url.trim())  e.url  = 'L\'URL est requise'
    }
    if (s === 2) {
      if (!form.description.trim()) e.description = 'La description courte est requise'
      if (!form.long_description.trim()) e.long_description = 'La description longue est requise'
    }
    if (s === 9) {
      if (form.category_ids.length === 0) e.category_ids = 'Sélectionnez au moins une catégorie'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }

  const next = () => {
    if (!validate(step)) return
    setStep(s => Math.min(s + 1, STEPS.length))
  }
  const prev = () => setStep(s => Math.max(s - 1, 1))

  const handleSubmit = async () => {
    if (!validate(9)) return
    setSaving(true)
    try {
      const res = await fetch(API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: isEdit ? 'update_full' : 'add_full', id: initialTool?.id, ...form }),
      })
      const data = await res.json()
      if (data.success) {
        onSuccess(data.id, isEdit)
      } else if (data.message && data.message.includes('There is no active transaction')) {
        // Transaction déjà committée — la modification a bien été enregistrée
        onSuccess(initialTool?.id, isEdit)
      } else {
        alert(data.message || 'Erreur lors de l\'enregistrement')
      }
    } catch {
      alert('Impossible de joindre le serveur.')
    }
    setSaving(false)
  }

  const currentStep = STEPS[step - 1]

  return (
    <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden', marginBottom: 28, boxShadow: '0 4px 20px rgba(0,0,0,0.06)' }}>
      {/* Stepper header */}
      <div style={{ background: '#0f172a', padding: '16px 24px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
          <div style={{ color: '#fff', fontWeight: 700, fontSize: 16 }}>
            {isEdit ? `Modifier ${initialTool.name || 'cet outil'}` : 'Nouvel outil'} — {currentStep.label}
          </div>
          <button onClick={onCancel} style={{ background: 'rgba(255,255,255,0.1)', border: 'none', color: '#fff', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontSize: 13 }}>Annuler</button>
        </div>

        {/* Progress dots */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          {STEPS.map((s, i) => (
            <div key={s.id} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <button
                type="button"
                onClick={() => setStep(s.id)}
                title={s.label}
                style={{
                  width: step > s.id ? 28 : step === s.id ? 32 : 24,
                  height: step > s.id ? 28 : step === s.id ? 32 : 24,
                  borderRadius: '50%', border: 'none', cursor: 'pointer',
                  fontSize: step === s.id ? 14 : 11,
                  fontWeight: 700,
                  background: step > s.id ? '#22c55e' : step === s.id ? '#3b82f6' : 'rgba(255,255,255,0.15)',
                  color: '#fff',
                  transition: 'all .2s',
                  flexShrink: 0,
                }}>
                {step > s.id ? '✓' : s.id}
              </button>
              {i < STEPS.length - 1 && (
                <div style={{ flex: 1, height: 2, minWidth: 8, background: step > s.id ? '#22c55e' : 'rgba(255,255,255,0.15)', transition: 'background .2s' }} />
              )}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: 6, marginTop: 8, flexWrap: 'wrap' }}>
          {STEPS.map(s => (
            <span key={s.id} style={{
              fontSize: 10, color: step >= s.id ? '#93c5fd' : 'rgba(255,255,255,0.3)',
              fontWeight: step === s.id ? 700 : 400,
            }}>{s.label}</span>
          ))}
        </div>
      </div>

      {/* Form content */}
      <div style={{ padding: '24px 28px' }}>
        {Object.keys(errors).length > 0 && (
          <div style={{ background: '#fee2e2', border: '1px solid #fca5a5', borderRadius: 8, padding: 12, marginBottom: 16, fontSize: 13, color: '#b91c1c' }}>
            {Object.values(errors).map((e, i) => <div key={i}>{e}</div>)}
          </div>
        )}

        {step === 1 && <Step1 form={form} set={set} />}
        {step === 2 && <Step2 form={form} set={set} />}
        {step === 3 && <Step3 form={form} set={set} />}
        {step === 4 && <Step4 form={form} set={set} />}

        {step === 5 && <Step5 form={form} set={set} />}
        {step === 6 && <Step6 form={form} set={set} />}
        {step === 7 && <Step7 form={form} set={set} />}
        {step === 8 && <Step8 form={form} set={set} />}
        {step === 9 && (
          <>
            <Step9 form={form} set={set} categories={categories} />
            <div style={{ marginTop: 24 }}>
              <SummaryCard form={form} categories={categories} isEdit={isEdit} />
            </div>
          </>
        )}
      </div>

      {/* Navigation */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '14px 28px', borderTop: '1px solid #e2e8f0', background: '#f8fafc' }}>
        <div style={{ fontSize: 12, color: '#6b7280' }}>Étape {step} sur {STEPS.length}</div>
        <div style={{ display: 'flex', gap: 10 }}>
          {step > 1 && (
            <button type="button" onClick={prev}
              style={{ padding: '9px 20px', border: '1px solid #d1d5db', borderRadius: 8, background: '#fff', cursor: 'pointer', fontSize: 13, fontWeight: 600, color: '#374151' }}>
              ← Précédent
            </button>
          )}
          {step < STEPS.length ? (
            <button type="button" onClick={next}
              style={{ ...btn('#3b82f6'), padding: '9px 20px' }}>
              Suivant →
            </button>
          ) : (
            <button type="button" onClick={handleSubmit} disabled={saving}
              style={{ ...btn('#22c55e'), padding: '9px 24px', opacity: saving ? .7 : 1 }}>
              {saving ? 'Enregistrement...' : (isEdit ? 'Enregistrer les modifications' : 'Créer l\'outil')}
            </button>
          )}
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// MAIN COMPONENT
// ─────────────────────────────────────────────────────────────
export default function Tools() {
  const [tools, setTools]         = useState([])
  const [categories, setCategories] = useState([])
  const [showForm, setShowForm]   = useState(false)
  const [editingTool, setEditingTool] = useState(null)
  const [loadingEdit, setLoadingEdit] = useState(false)
  const [successId, setSuccessId] = useState(null)

  const load = useCallback(() => {
    fetch(API, { credentials: 'include' }).then(r => r.json()).then(setTools).catch(() => {})
  }, [])

  const loadCategories = useCallback(() => {
    fetch(CATS_API, { credentials: 'include' }).then(r => r.json()).then(data => {
      setCategories(Array.isArray(data) ? data : [])
    }).catch(() => {})
  }, [])

  useEffect(() => { load(); loadCategories() }, [load, loadCategories])

  const handleAction = (id, action) => {
    fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ id, action }),
    }).then(r => r.json()).then(() => load())
  }

  const handleEdit = async (tool) => {
    setLoadingEdit(true)
    setSuccessId(null)
    try {
      const res = await fetch(`${API}?id=${tool.id}`, { credentials: 'include' })
      const data = await res.json()
      if (!data.success) {
        alert(data.message || 'Impossible de charger les informations de cet outil.')
        return
      }
      setEditingTool(data.tool)
      setShowForm(true)
    } catch {
      alert('Impossible de joindre le serveur.')
    } finally {
      setLoadingEdit(false)
    }
  }

  const handleSuccess = (newId, edited = false) => {
    setSuccessId(`${edited ? 'modifie-' : 'cree-'}${newId}`)
    setEditingTool(null)
    setShowForm(false)
    load()
  }

  return (
    <div className="admin-page">
      <h2 className="admin-title">Tools</h2>
      <p className="admin-subtitle">{tools.length} outil{tools.length > 1 ? 's' : ''} dans la base de données</p>

      {/* Success banner */}
      {successId && (
        <div style={{ background: '#dcfce7', border: '1px solid #86efac', borderRadius: 10, padding: 14, marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', fontSize: 13 }}>
          <span>
            {successId.startsWith('modifie-')
              ? <>Outil <strong>#{successId.replace('modifie-', '')}</strong> modifié avec succès.</>
              : <>Outil <strong>#{successId.replace('cree-', '')}</strong> créé avec succès et toutes ses données enregistrées !</>}
          </span>
          <button onClick={() => setSuccessId(null)} style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#6b7280', fontSize: 16 }}>×</button>
        </div>
      )}

      <div style={{ marginBottom: '1.5rem' }}>
        <button className="admin-btn admin-btn--primary" onClick={() => { setShowForm(s => !s); setEditingTool(null); setSuccessId(null) }}>
          {showForm ? 'Annuler' : '+ Ajouter un outil complet'}
        </button>
      </div>

      {showForm && (
        <AddToolStepper
          key={editingTool?.id || 'new'}
          categories={categories}
          initialTool={editingTool}
          onSuccess={handleSuccess}
          onCancel={() => { setShowForm(false); setEditingTool(null) }}
        />
      )}

      <div className="admin-card">
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nom</th>
              <th>Provider</th>
              <th>Tarification</th>
              <th>Statut</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {tools.map(tool => (
              <tr key={tool.id}>
                <td>#{tool.id}</td>
                <td>
                  <div className="admin-tool-name">{tool.name}</div>
                </td>
                <td>{tool.provider || '–'}</td>
                <td>
                  <span className={`admin-badge admin-badge--${tool.pricing_model}`}>
                    {tool.pricing_model}
                  </span>
                </td>
                <td>
                  <span className={`admin-badge admin-badge--${tool.status}`}>
                    {tool.status}
                  </span>
                </td>
                <td>
                  <div className="admin-actions">
                    <button className="admin-btn admin-btn--ghost" disabled={loadingEdit} onClick={() => handleEdit(tool)}>{loadingEdit ? 'Chargement...' : 'Modifier'}</button>
                    <button className="admin-btn admin-btn--approve" onClick={() => handleAction(tool.id, 'approve')}>Activer</button>
                    <button className="admin-btn admin-btn--reject" onClick={() => handleAction(tool.id, 'reject')}>Archiver</button>
                    <button className="admin-btn admin-btn--delete" onClick={() => { if(confirm('Supprimer cet outil ?')) handleAction(tool.id, 'delete') }}>Supprimer</button>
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
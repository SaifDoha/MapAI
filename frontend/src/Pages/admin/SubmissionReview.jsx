import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import API_BASE from '../../config'

const API_SUGGEST = `${API_BASE}/tool_suggestions.php`
const API_AI      = `${API_BASE}/admin_ai/index.php`

// ─────────────────────────────────────────────────────────────
// HELPERS UI (admin edit)
// ─────────────────────────────────────────────────────────────
function Toggle({ label, value, onChange }) {
  return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'8px 0', borderBottom:'1px solid #f3f4f6' }}>
      <span style={{ fontSize:'.85rem', color:'#374151' }}>{label}</span>
      <button onClick={() => onChange(!value)} style={{
        width:40, height:22, borderRadius:99, border:'none', cursor:'pointer',
        background: value ? '#16a34a' : '#d1d5db', transition:'background .2s',
        position:'relative', flexShrink:0,
      }}>
        <span style={{
          position:'absolute', top:3, left: value ? 20 : 3,
          width:16, height:16, borderRadius:'50%',
          background:'#fff', transition:'left .2s',
        }} />
      </button>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom:14 }}>
      <div style={{ fontSize:'.72rem', fontWeight:700, color:'#9ca3af', textTransform:'uppercase', letterSpacing:'.06em', marginBottom:4 }}>
        {label}
      </div>
      {children}
    </div>
  )
}

function inputStyle(focused) {
  return {
    width:'100%', padding:'9px 12px', borderRadius:8, boxSizing:'border-box',
    border:`1.5px solid ${focused ? '#C00000' : '#e5e7eb'}`,
    fontSize:'.88rem', fontFamily:'inherit', outline:'none',
    background:'#fff', color:'#111', transition:'border .15s',
  }
}

function SectionCard({ title, children }) {
  return (
    <div style={{ background:'#fff', border:'1px solid #e5e7eb', borderRadius:14, padding:'20px 24px', marginBottom:20 }}>
      <h3 style={{ margin:'0 0 16px', fontSize:'.95rem', fontWeight:700, color:'#111' }}>{title}</h3>
      {children}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// TOOL PAGE PREVIEW — miroir exact de ToolPage.jsx
// ─────────────────────────────────────────────────────────────
function PreviewStars({ rating, color = '#f59e0b' }) {
  const r = Math.round(rating || 0)
  return (
    <span>
      {[...Array(5)].map((_, i) => (
        <span key={i} style={{ color: i < r ? color : '#d1d5db', fontSize:'1rem' }}>★</span>
      ))}
    </span>
  )
}

function PreviewHeader({ f }) {
  return (
    <>
      <div style={{ display:'flex', gap:20, alignItems:'flex-start', marginBottom:16 }}>
        {f.logo_url
          ? <img src={f.logo_url} alt="" style={{ width:72, height:72, borderRadius:14, objectFit:'contain', border:'1px solid #e5e7eb', flexShrink:0 }} onError={e=>e.target.style.display='none'} />
          : <div style={{ width:72, height:72, borderRadius:14, background:'rgba(192,0,0,0.08)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'2rem', flexShrink:0 }}>🤖</div>
        }
        <div style={{ flex:1, minWidth:0 }}>
          <h1 style={{ margin:'0 0 4px', fontSize:'1.55rem', fontWeight:800, color:'#111', lineHeight:1.2 }}>{f.name || 'Nom de l\'outil'}</h1>
          <div style={{ display:'flex', alignItems:'center', gap:8, flexWrap:'wrap', marginBottom:6 }}>
            <span style={{ fontSize:'.88rem', fontWeight:700, color:'#111' }}>{(f.documentation_rating||0).toFixed(1)}</span>
            <PreviewStars rating={f.documentation_rating} color="#3b82f6" />
            <span style={{ fontSize:'.78rem', color:'#9ca3af' }}>Note officielle</span>
          </div>
          <div style={{ display:'flex', alignItems:'center', gap:6, marginBottom:6 }}>
            <span style={{ color:'#f59e0b', fontSize:'.9rem' }}>★</span>
            <span style={{ fontSize:'.88rem', fontWeight:600, color:'#111' }}>0,0</span>
            <span style={{ fontSize:'.78rem', color:'#9ca3af' }}>0 avis utilisateurs</span>
            {f.is_verified && (
              <span style={{ display:'inline-flex', alignItems:'center', gap:4, background:'rgba(34,197,94,0.08)', border:'1px solid rgba(34,197,94,0.2)', borderRadius:99, padding:'2px 9px', fontSize:'.72rem', fontWeight:700, color:'#15803d' }}>
                ✓ Vérifié
              </span>
            )}
          </div>
          <p style={{ margin:0, fontSize:'.88rem', color:'#374151', lineHeight:1.55 }}>{f.description || <em style={{color:'#9ca3af'}}>Description courte à compléter</em>}</p>
        </div>
      </div>

      {/* Meta pills */}
      <div style={{ display:'flex', flexWrap:'wrap', gap:8, marginBottom:12 }}>
        {f.category && <span style={{ padding:'4px 12px', borderRadius:99, background:'#f3f4f6', fontSize:'.78rem', fontWeight:600, color:'#374151' }}>📂 {f.category}</span>}
        {f.pricing  && <span style={{ padding:'4px 12px', borderRadius:99, background:'#f3f4f6', fontSize:'.78rem', fontWeight:600, color:'#374151' }}>💰 {f.pricing}</span>}
        {f.provider_name && <span style={{ padding:'4px 12px', borderRadius:99, background:'#f3f4f6', fontSize:'.78rem', fontWeight:600, color:'#374151' }}>🏢 {f.provider_name}</span>}
      </div>

      {/* CTA */}
      {f.url && (
        <a href={f.url} target="_blank" rel="noreferrer" style={{
          display:'inline-flex', alignItems:'center', gap:6, padding:'10px 20px',
          borderRadius:8, background:'#C00000', color:'#fff', fontWeight:700, fontSize:'.88rem',
          textDecoration:'none', marginBottom:8,
        }}>
          Visiter le site ↗
        </a>
      )}
    </>
  )
}

function PreviewReliability({ f }) {
  const score = f.reliability_score ?? null
  const color = score === null ? '#aaa' : score >= 70 ? '#16a34a' : score >= 40 ? '#d97706' : '#dc2626'
  const label = score === null ? 'Non évalué' : score >= 70 ? 'Fiable' : score >= 40 ? 'Modéré' : 'À vérifier'
  const metrics = [
    { key:'has_https',          icon:'🔒', label:'HTTPS sécurisé' },
    { key:'has_privacy_policy', icon:'📄', label:'Politique de conf.' },
    { key:'company_info',       icon:'🏢', label:'Infos éditeur' },
    { key:'support_available',  icon:'💬', label:'Support disponible' },
  ]
  if (score === null && !metrics.some(m => f[m.key])) return null
  return (
    <section style={{ marginBottom:24 }}>
      <h2 style={{ fontSize:'1.05rem', fontWeight:700, color:'#111', marginBottom:14 }}>🛡️ Indice de fiabilité</h2>
      <div style={{ display:'flex', gap:14, flexWrap:'wrap', alignItems:'stretch' }}>
        <div style={{ background:`rgba(${score>=70?'34,197,94':score>=40?'245,158,11':'220,38,38'},0.08)`, border:`1.5px solid ${color}33`, borderRadius:14, padding:'18px 24px', display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', minWidth:110, gap:3 }}>
          <div style={{ fontSize:'2.2rem', fontWeight:800, color, lineHeight:1 }}>{score ?? '—'}</div>
          <div style={{ fontSize:'.7rem', fontWeight:700, color, textTransform:'uppercase', letterSpacing:'.05em' }}>{label}</div>
          {score !== null && <div style={{ fontSize:'.68rem', color:'#aaa', marginTop:2 }}>sur 100</div>}
        </div>
        <div style={{ flex:1, minWidth:180, display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(150px,1fr))', gap:7, alignContent:'start' }}>
          {metrics.map(m => {
            const ok = !!f[m.key]
            return (
              <div key={m.key} style={{ display:'flex', alignItems:'center', gap:7, padding:'8px 11px', borderRadius:9, background: ok ? 'rgba(34,197,94,0.06)' : 'rgba(0,0,0,0.02)', border:`1px solid ${ok ? 'rgba(34,197,94,0.2)' : '#e5e5e5'}` }}>
                <span style={{ fontSize:'.9rem' }}>{m.icon}</span>
                <span style={{ fontSize:'.78rem', fontWeight:600, color: ok ? '#15803d' : '#aaa', flex:1 }}>{m.label}</span>
                <span style={{ fontSize:'.68rem', fontWeight:700, color: ok ? '#16a34a' : '#d1d5db' }}>{ok ? '✓' : '✗'}</span>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function PreviewAbout({ f }) {
  const text = f.long_description || f.description
  return (
    <section style={{ marginBottom:24 }}>
      <h2 style={{ fontSize:'1.05rem', fontWeight:700, color:'#111', marginBottom:10 }}>Qu'est-ce que {f.name || 'cet outil'} ?</h2>
      {text
        ? <p style={{ margin:0, fontSize:'.9rem', color:'#374151', lineHeight:1.75 }}>{text}</p>
        : <p style={{ margin:0, color:'#9ca3af', fontStyle:'italic', fontSize:'.88rem' }}>Description longue à générer par l'IA…</p>
      }
    </section>
  )
}

function PreviewWhoIsUsing({ users, name }) {
  if (!users || users.length === 0) return null
  const icons = ['💻','✍️','🔬','🎧','⭐','🎨','📊','🤝']
  return (
    <section style={{ marginBottom:24 }}>
      <h2 style={{ fontSize:'1.05rem', fontWeight:700, color:'#111', marginBottom:12 }}>Qui utilise {name} ?</h2>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:10 }}>
        {users.map((u, i) => (
          <div key={i} style={{ background:'#f9fafb', border:'1px solid #e5e7eb', borderRadius:11, padding:'14px 16px' }}>
            <div style={{ fontWeight:700, fontSize:'.85rem', color:'#111', marginBottom:5 }}>{icons[i%icons.length]} {u.title}</div>
            <div style={{ fontSize:'.8rem', color:'#6b7280', lineHeight:1.55 }}>{u.description}</div>
          </div>
        ))}
      </div>
    </section>
  )
}

function PreviewKeyFeatures({ features, name }) {
  if (!features || features.length === 0) return null
  const icons = ['🔄','📄','🖼️','🧠','💻','🔗','🌐','🛡️','⚡','📊','🎯','🔧']
  return (
    <section style={{ marginBottom:24 }}>
      <h2 style={{ fontSize:'1.05rem', fontWeight:700, color:'#111', marginBottom:12 }}>Fonctionnalités clés de {name}</h2>
      <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
        {features.map((f, i) => (
          <div key={i} style={{ display:'flex', gap:12, padding:'12px 14px', background:'#f9fafb', border:'1px solid #e5e7eb', borderRadius:10 }}>
            <div style={{ fontSize:'1.2rem', flexShrink:0, marginTop:1 }}>{icons[i%icons.length]}</div>
            <div>
              <div style={{ fontWeight:700, fontSize:'.88rem', color:'#111', marginBottom:3 }}>{f.title ?? f.name}</div>
              <div style={{ fontSize:'.82rem', color:'#6b7280', lineHeight:1.55 }}>{f.desc ?? f.description}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  )
}

function PreviewProscons({ pros, cons }) {
  if ((!pros || pros.length === 0) && (!cons || cons.length === 0)) return null
  return (
    <section style={{ marginBottom:24 }}>
      <h2 style={{ fontSize:'1.05rem', fontWeight:700, color:'#111', marginBottom:12 }}>Avantages & Inconvénients</h2>
      <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
        <div style={{ background:'rgba(34,197,94,0.04)', border:'1px solid rgba(34,197,94,0.2)', borderRadius:11, padding:'14px 16px' }}>
          <div style={{ fontSize:'.8rem', fontWeight:700, color:'#15803d', marginBottom:8 }}>✅ Avantages</div>
          {(pros||[]).map((p,i) => <div key={i} style={{ fontSize:'.83rem', color:'#374151', padding:'3px 0', lineHeight:1.5 }}><span style={{ color:'#22c55e', fontWeight:700 }}>✓</span> {p}</div>)}
        </div>
        <div style={{ background:'rgba(220,38,38,0.04)', border:'1px solid rgba(220,38,38,0.18)', borderRadius:11, padding:'14px 16px' }}>
          <div style={{ fontSize:'.8rem', fontWeight:700, color:'#dc2626', marginBottom:8 }}>❌ Inconvénients</div>
          {(cons||[]).map((c,i) => <div key={i} style={{ fontSize:'.83rem', color:'#374151', padding:'3px 0', lineHeight:1.5 }}><span style={{ color:'#ef4444', fontWeight:700 }}>✗</span> {c}</div>)}
        </div>
      </div>
    </section>
  )
}

// ── Tags catégories ─────────────────────────────────────────
function PreviewCategoryTags({ categories }) {
  if (!categories || categories.length === 0) return null
  const cats = typeof categories === 'string' ? categories.split(',').map(c => c.trim()).filter(Boolean) : categories
  if (cats.length === 0) return null
  return (
    <div style={{ display:'flex', flexWrap:'wrap', gap:6, margin:'10px 0 6px' }}>
      {cats.map((c, i) => (
        <span key={i} style={{ padding:'4px 12px', borderRadius:99, background:'rgba(192,0,0,0.07)', border:'1px solid rgba(192,0,0,0.15)', fontSize:'.75rem', fontWeight:600, color:'#C00000', cursor:'default' }}>{c}</span>
      ))}
    </div>
  )
}

// ── Plans tarifaires ─────────────────────────────────────────
function PreviewPricingPlans({ plans }) {
  if (!plans || plans.length === 0) return null
  return (
    <section style={{ marginBottom:24 }} id="tool-pricing">
      <h2 style={{ fontSize:'1.05rem', fontWeight:700, color:'#111', marginBottom:14 }}>Tarifs & Plans</h2>
      <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(180px,1fr))', gap:12 }}>
        {plans.slice(0,3).map((plan, i) => (
          <div key={i} style={{ position:'relative', background: plan.is_popular ? 'rgba(192,0,0,0.03)' : '#f9fafb', border:`1.5px solid ${plan.is_popular ? '#C00000' : '#e5e7eb'}`, borderRadius:14, padding:'18px 16px' }}>
            {plan.is_popular && <span style={{ position:'absolute', top:-10, left:'50%', transform:'translateX(-50%)', background:'#C00000', color:'#fff', fontSize:'.65rem', fontWeight:700, padding:'2px 10px', borderRadius:99, whiteSpace:'nowrap' }}>POPULAIRE</span>}
            <div style={{ fontWeight:700, fontSize:'.9rem', color:'#111', marginBottom:8 }}>{plan.name}</div>
            <div style={{ marginBottom:10 }}>
              {plan.price_prefix && <div style={{ fontSize:'.72rem', color:'#9ca3af' }}>{plan.price_prefix}</div>}
              <div style={{ display:'flex', alignItems:'baseline', gap:2 }}>
                <span style={{ fontSize:'.85rem', fontWeight:600, color:'#374151' }}>$</span>
                <span style={{ fontSize:'1.8rem', fontWeight:800, color:'#111', lineHeight:1 }}>
                  {parseFloat(plan.price||0)%1===0 ? parseInt(plan.price||0) : parseFloat(plan.price||0).toFixed(2)}
                </span>
              </div>
              {plan.price_label && <div style={{ fontSize:'.72rem', color:'#9ca3af' }}>{plan.price_label}</div>}
            </div>
            {plan.tagline && <div style={{ fontSize:'.78rem', color:'#6b7280', marginBottom:10, lineHeight:1.4 }}>{plan.tagline}</div>}
            <hr style={{ border:'none', borderTop:'1px solid #e5e7eb', margin:'8px 0' }} />
            {(plan.features||[]).map((f, j) => (
              <div key={j} style={{ display:'flex', gap:6, alignItems:'flex-start', marginTop:6 }}>
                <span style={{ color:'#22c55e', fontWeight:700, fontSize:'.8rem', flexShrink:0 }}>✓</span>
                <span style={{ fontSize:'.78rem', color:'#374151', lineHeight:1.4 }}>{f.description||f}</span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </section>
  )
}

// ── Section avis (placeholder) ────────────────────────────────
function PreviewReviewsPlaceholder({ name }) {
  return (
    <section style={{ marginBottom:24 }} id="tool-reviews">
      <h2 style={{ fontSize:'1.05rem', fontWeight:700, color:'#111', marginBottom:14 }}>Avis des utilisateurs sur {name}</h2>
      <div style={{ background:'#f9fafb', border:'1px dashed #e5e7eb', borderRadius:12, padding:'28px', textAlign:'center' }}>
        <div style={{ fontSize:'1.8rem', marginBottom:8 }}>💬</div>
        <div style={{ fontSize:'.85rem', color:'#9ca3af', fontStyle:'italic' }}>Les avis apparaîtront ici après publication</div>
      </div>
    </section>
  )
}

// ── Section alternatives (placeholder) ───────────────────────
function PreviewAlternativesPlaceholder({ name }) {
  return (
    <section style={{ marginBottom:24 }} id="tool-alternatives">
      <h2 style={{ fontSize:'1.05rem', fontWeight:700, color:'#111', marginBottom:14 }}>Alternatives à {name}</h2>
      <div style={{ background:'#f9fafb', border:'1px dashed #e5e7eb', borderRadius:12, padding:'28px', textAlign:'center' }}>
        <div style={{ fontSize:'1.8rem', marginBottom:8 }}>🔍</div>
        <div style={{ fontSize:'.85rem', color:'#9ca3af', fontStyle:'italic' }}>Les alternatives seront calculées automatiquement après publication</div>
      </div>
    </section>
  )
}

function ToolPagePreview({ fields }) {
  const divider  = <hr style={{ border:'none', borderTop:'1px solid #f0f0f0', margin:'0 0 24px' }} />
  const hasWho   = (fields.who_is_using || []).length > 0
  const hasFeat  = (fields.key_features || []).length > 0
  const hasPC    = (fields.pros || []).length > 0 || (fields.cons || []).length > 0
  const hasPlans = (fields.plans || []).length > 0
  const cats     = typeof fields.category === 'string'
    ? fields.category.split(',').map(c=>c.trim()).filter(Boolean)
    : (fields.categories || [])

  return (
    <div style={{
      background:'#fff', borderRadius:14, border:'1px solid #e5e7eb',
      boxShadow:'0 2px 12px rgba(0,0,0,0.06)', overflow:'hidden',
    }}>
      {/* Barre navigateur */}
      <div style={{ padding:'10px 18px', background:'#fafafa', borderBottom:'1px solid #f0f0f0', display:'flex', alignItems:'center', gap:8 }}>
        <div style={{ width:10, height:10, borderRadius:'50%', background:'#ef4444' }} />
        <div style={{ width:10, height:10, borderRadius:'50%', background:'#f59e0b' }} />
        <div style={{ width:10, height:10, borderRadius:'50%', background:'#22c55e' }} />
        <div style={{ flex:1, background:'#f3f4f6', borderRadius:6, padding:'3px 10px', fontSize:'.72rem', color:'#9ca3af', textAlign:'center', maxWidth:300, margin:'0 auto' }}>
          mapai.com/tool/{fields.name?.toLowerCase().replace(/\s+/g,'-') || 'nom-outil'}
        </div>
      </div>

      <div style={{ padding:'28px 28px 40px', maxWidth:900, margin:'0 auto' }}>
        {/* Breadcrumb */}
        <nav style={{ display:'flex', gap:6, alignItems:'center', fontSize:'.75rem', color:'#9ca3af', marginBottom:20 }}>
          <span style={{ color:'#C00000', cursor:'default' }}>Accueil</span>
          <span>›</span>
          <span style={{ color:'#C00000', cursor:'default' }}>Outils IA</span>
          <span>›</span>
          <span style={{ fontWeight:600, color:'#374151' }}>{fields.name || 'Outil'}</span>
        </nav>

        <div style={{ display:'grid', gridTemplateColumns:'1fr 220px', gap:28, alignItems:'start' }}>
          {/* ── Colonne principale ── */}
          <div>
            <PreviewHeader f={fields} />

            {/* Tags catégories */}
            <PreviewCategoryTags categories={cats} />

            {/* Date mise à jour */}
            {fields.updatedDate && (
              <div style={{ display:'inline-flex', alignItems:'center', gap:5, marginTop:8, fontSize:'.72rem', color:'#9ca3af' }}>
                🕐 Mis à jour le {fields.updatedDate}
              </div>
            )}

            {divider}

            {/* Fiabilité */}
            <PreviewReliability f={fields} />
            {divider}

            {/* À propos */}
            <PreviewAbout f={fields} />

            {/* Qui utilise */}
            {hasWho  && <>{divider}<PreviewWhoIsUsing users={fields.who_is_using} name={fields.name} /></>}

            {/* Fonctionnalités */}
            {hasFeat && <>{divider}<PreviewKeyFeatures features={fields.key_features} name={fields.name} /></>}

            {/* Pros / Cons */}
            {hasPC   && <>{divider}<PreviewProscons pros={fields.pros} cons={fields.cons} /></>}

            {/* Plans tarifaires */}
            {hasPlans && <>{divider}<PreviewPricingPlans plans={fields.plans} /></>}

            {/* Avis (placeholder) */}
            {divider}
            <PreviewReviewsPlaceholder name={fields.name || 'cet outil'} />

            {/* Alternatives (placeholder) */}
            {divider}
            <PreviewAlternativesPlaceholder name={fields.name || 'cet outil'} />
          </div>

          {/* ── Sidebar ── */}
          <div style={{ position:'sticky', top:24, display:'flex', flexDirection:'column', gap:12 }}>
            <div style={{ background:'#f9fafb', border:'1px solid #e5e7eb', borderRadius:12, padding:'16px 18px' }}>
              <div style={{ fontSize:'.8rem', fontWeight:700, color:'#374151', marginBottom:12 }}>Sur cette page</div>
              <nav style={{ display:'flex', flexDirection:'column', gap:7 }}>
                {[
                  { label:`Qu'est-ce que ${fields.name||'cet outil'} ?`, always:true },
                  { label:'Indice de fiabilité', show: fields.reliability_score != null },
                  { label:'Qui l\'utilise ?',    show: hasWho },
                  { label:'Fonctionnalités clés',show: hasFeat },
                  { label:'Avantages & Inconvénients', show: hasPC },
                  { label:'Tarifs', show: hasPlans },
                  { label:'Avis (0)', always:true },
                  { label:'Alternatives', always:true },
                ].filter(l => l.always || l.show).map((l,i) => (
                  <span key={i} style={{ fontSize:'.78rem', color:'#C00000', cursor:'default', padding:'2px 0' }}>
                    {l.label}
                  </span>
                ))}
              </nav>
            </div>

            {/* Liens sociaux (si disponibles) */}
            {(fields.socialLinks||[]).length > 0 && (
              <div style={{ background:'#f9fafb', border:'1px solid #e5e7eb', borderRadius:12, padding:'16px 18px' }}>
                <div style={{ fontSize:'.8rem', fontWeight:700, color:'#374151', marginBottom:10 }}>Suivre</div>
                <div style={{ display:'flex', flexDirection:'column', gap:6 }}>
                  {(fields.socialLinks||[]).map((s,i) => (
                    <a key={i} href={s.href} target="_blank" rel="noreferrer" style={{ padding:'6px 12px', borderRadius:7, border:'1px solid #e5e7eb', background:'#fff', fontSize:'.78rem', fontWeight:600, color:'#374151', textDecoration:'none', textAlign:'center' }}>
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────────────────────
// COMPOSANT PRINCIPAL
// ─────────────────────────────────────────────────────────────
export default function SubmissionReview() {
  const { id }   = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()

  const [activeTab, setActiveTab] = useState('edit')  // 'edit' | 'preview'

  // États données
  const [suggestion, setSuggestion] = useState(null)
  const [loadingSug, setLoadingSug] = useState(true)
  const [errSug, setErrSug]         = useState(null)

  // États enrichissement IA
  const [aiLoading, setAiLoading] = useState(false)
  const [aiDone,    setAiDone]    = useState(false)
  const [aiError,   setAiError]   = useState(null)
  const autoEnrichTriggered = useRef(false)

  // Champs éditables
  const [fields, setFields] = useState({
    name:             '',
    url:              '',
    description:      '',
    long_description: '',
    category:         '',
    pricing:          '',
    logo_url:         '',
    provider_name:    '',
    pros:             [],
    cons:             [],
    key_features:     [],
    who_is_using:     [],
    reliability_score:  70,
    documentation_rating: 0,
    is_verified:        true,
    has_https:          false,
    has_privacy_policy: false,
    company_info:       false,
    support_available:  false,
  })

  // États actions
  const [sending, setSending]       = useState(false)
  const [rejectMsg, setRejectMsg]   = useState('')
  const [showReject, setShowReject] = useState(false)
  const [rejectAiLoad, setRejectAiLoad] = useState(false)
  const [focusedField, setFocusedField] = useState(null)
  const [dupeWarning, setDupeWarning]   = useState(null)

  // ── 1. Charger la soumission ───────────────────────────────
  useEffect(() => {
    setLoadingSug(true)
    fetch(`${API_SUGGEST}?id=${id}`, { credentials:'include' })
      .then(r => r.json())
      .then(data => {
        if (!data.success) { setErrSug(data.message || 'Introuvable'); return }
        const s = data.data
        setSuggestion(s)

        // Parser les champs JSON stockés en DB
        const parseJ = (v, fallback = []) => {
          if (Array.isArray(v)) return v
          if (typeof v === 'string' && v.startsWith('[')) try { return JSON.parse(v) } catch { return fallback }
          return fallback
        }

        const feats = parseJ(s.key_features || s.features)
        const wiu   = parseJ(s.who_is_using)
        const pros  = parseJ(s.pros)
        const cons  = parseJ(s.cons)

        setFields(prev => ({
          ...prev,
          name:             s.name        || '',
          url:              s.url         || '',
          description:      s.description || '',
          long_description: s.long_description || '',
          category:         s.category    || '',
          pricing:          s.pricing     || '',
          logo_url:         s.logo_url    || '',
          provider_name:    s.provider_name || '',
          pros,
          cons,
          key_features:     feats,
          who_is_using:     wiu,
          has_https:        !!(s.has_https) || (s.url || '').startsWith('https'),
          has_privacy_policy: !!(s.has_privacy_policy),
          company_info:     !!(s.company_info),
          support_available:!!(s.support_available),
          reliability_score: s.reliability_score ?? 70,
        }))

        // Si key_features ou long_description manquants → auto-enrichir
        const needsEnrich = feats.length === 0 || !s.long_description
        if (needsEnrich && s.status === 'pending') {
          setAiDone(false)
        } else {
          setAiDone(true)
        }
      })
      .catch(() => setErrSug('Erreur réseau'))
      .finally(() => setLoadingSug(false))
  }, [id])

  // ── 2. Auto-déclencher l'enrichissement IA ────────────────
  useEffect(() => {
    if (!suggestion || autoEnrichTriggered.current) return
    if (aiDone) return  // déjà enrichi
    if (suggestion.status !== 'pending') return

    // Vérifier si les données essentielles manquent
    const parseJ = (v) => {
      if (Array.isArray(v)) return v
      if (typeof v === 'string' && v.startsWith('[')) try { return JSON.parse(v) } catch { return [] }
      return []
    }
    const feats = parseJ(suggestion.key_features || suggestion.features)
    const needsEnrich = feats.length === 0 || !suggestion.long_description

    if (needsEnrich) {
      autoEnrichTriggered.current = true
      runEnrich()
    }
  }, [suggestion, aiDone])

  // ── 3. Enrichissement IA ──────────────────────────────────
  async function runEnrich() {
    if (!suggestion) return
    setAiLoading(true)
    setAiError(null)
    try {
      const res  = await fetch(API_AI, {
        method:'POST', credentials:'include',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ action:'enrich_tool', suggestion:{ ...suggestion, id: Number(id) } }),
      })
      const data = await res.json()
      const d    = data.data || {}

      if (!data.success) setAiError(data.message || "L'IA n'a pas pu enrichir les données.")

      setFields(prev => ({
        ...prev,
        long_description:   d.long_description   || prev.long_description,
        key_features:       d.key_features        || prev.key_features,
        who_is_using:       d.who_is_using         || prev.who_is_using,
        pros:               d.pros                || prev.pros,
        cons:               d.cons                || prev.cons,
        reliability_score:  d.reliability_score   ?? prev.reliability_score,
        has_https:          d.has_https           ?? prev.has_https,
        has_privacy_policy: d.has_privacy_policy  ?? prev.has_privacy_policy,
        company_info:       d.company_info        ?? prev.company_info,
        support_available:  d.support_available   ?? prev.support_available,
        documentation_rating: d.documentation_rating ?? prev.documentation_rating,
      }))
      if (d.already_exists_warning) setDupeWarning(d.already_exists_warning)
      setAiDone(true)
    } catch {
      setAiError('Erreur réseau lors de l\'enrichissement IA.')
    }
    setAiLoading(false)
  }

  // ── 4. Générer message de rejet via IA ───────────────────
  async function generateRejectMsg() {
    if (!suggestion) return
    setRejectAiLoad(true)
    try {
      const res  = await fetch(API_AI, {
        method:'POST', credentials:'include',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ action:'generate_reject_message', suggestion }),
      })
      const data = await res.json()
      if (data.success && data.message) setRejectMsg(data.message)
    } catch {}
    setRejectAiLoad(false)
  }

  // ── 5. Approuver ─────────────────────────────────────────
  async function handleApprove() {
    setSending(true)
    try {
      await fetch(API_SUGGEST, {
        method:'POST', credentials:'include',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({
          id: Number(id),
          action: 'approve',
          reviewer_id: user?.id,
          enriched_data: {
            long_description:   fields.long_description,
            key_features:       fields.key_features,
            who_is_using:       fields.who_is_using,
            pros:               fields.pros,
            cons:               fields.cons,
          },
          metrics: {
            reliability_score:   fields.reliability_score,
            documentation_rating: fields.documentation_rating,
            is_verified:         fields.is_verified,
            has_https:           fields.has_https,
            has_privacy_policy:  fields.has_privacy_policy,
            company_info:        fields.company_info,
            support_available:   fields.support_available,
          },
        }),
      })
      navigate('/admin/notifications?tab=submissions')
    } catch { setSending(false) }
  }

  // ── 6. Rejeter ───────────────────────────────────────────
  async function handleReject() {
    if (!rejectMsg.trim()) return
    setSending(true)
    try {
      await fetch(API_SUGGEST, {
        method:'POST', credentials:'include',
        headers:{ 'Content-Type':'application/json' },
        body: JSON.stringify({ id:Number(id), action:'reject', reviewer_id:user?.id, reject_message:rejectMsg }),
      })
      navigate('/admin/notifications?tab=submissions')
    } catch { setSending(false) }
  }

  function updateList(key, idx, value) {
    setFields(prev => {
      const arr = [...(prev[key]||[])]
      arr[idx] = value
      return { ...prev, [key]:arr }
    })
  }
  function addItem(key) { setFields(prev => ({ ...prev, [key]:[...(prev[key]||[]),''] })) }
  function removeItem(key, idx) { setFields(prev => ({ ...prev, [key]:prev[key].filter((_,i)=>i!==idx) })) }

  // ── Render états ─────────────────────────────────────────
  if (loadingSug) return (
    <div style={{ padding:48, textAlign:'center', color:'#9ca3af', fontSize:'.95rem' }}>
      Chargement de la soumission…
    </div>
  )
  if (errSug) return (
    <div style={{ padding:48, textAlign:'center', color:'#dc2626' }}>
      {errSug} — <button onClick={() => navigate(-1)} style={{ color:'#C00000', background:'none', border:'none', cursor:'pointer', textDecoration:'underline' }}>Retour</button>
    </div>
  )

  const isPending = suggestion?.status === 'pending'

  // ── TABS ─────────────────────────────────────────────────
  const tabStyle = (active) => ({
    padding:'9px 22px', borderRadius:8, border:'none', cursor:'pointer', fontWeight:700, fontSize:'.85rem',
    background: active ? '#C00000' : 'transparent',
    color: active ? '#fff' : '#6b7280',
    transition:'all .15s',
  })

  return (
    <div style={{ maxWidth:960, margin:'0 auto', padding:'28px 20px 80px' }}>

      {/* Breadcrumb */}
      <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:20, fontSize:'.82rem', color:'#9ca3af' }}>
        <button onClick={() => navigate('/admin/notifications?tab=submissions')}
          style={{ background:'none', border:'none', cursor:'pointer', color:'#C00000', fontWeight:600, padding:0 }}>
          ← Notifications
        </button>
        <span>/</span>
        <span>Révision #{id}</span>
      </div>

      {/* Header */}
      <div style={{ display:'flex', alignItems:'flex-start', justifyContent:'space-between', gap:16, marginBottom:20, flexWrap:'wrap' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
          {fields.logo_url
            ? <img src={fields.logo_url} alt="" style={{ width:52, height:52, borderRadius:12, objectFit:'contain', border:'1px solid #e5e7eb' }} />
            : <div style={{ width:52, height:52, borderRadius:12, background:'rgba(192,0,0,0.08)', display:'flex', alignItems:'center', justifyContent:'center', fontSize:'1.6rem' }}>🛠️</div>
          }
          <div>
            <h1 style={{ margin:0, fontSize:'1.3rem', fontWeight:800, color:'#111' }}>{fields.name || 'Sans nom'}</h1>
            <div style={{ fontSize:'.8rem', color:'#9ca3af', marginTop:2 }}>
              Soumis par {suggestion.submitter_name || suggestion.submitted_by || 'Visiteur'}
              {(suggestion.submitter_email || suggestion.user_email) && ` · ${suggestion.submitter_email || suggestion.user_email}`}
              {suggestion.created_at && ` · ${new Date(suggestion.created_at).toLocaleDateString('fr-FR')}`}
            </div>
          </div>
        </div>
        <span style={{
          padding:'4px 14px', borderRadius:99, fontSize:'.78rem', fontWeight:700,
          background: isPending ? 'rgba(245,158,11,0.12)' : suggestion.status==='approved' ? 'rgba(34,197,94,0.12)' : 'rgba(220,38,38,0.1)',
          color: isPending ? '#d97706' : suggestion.status==='approved' ? '#15803d' : '#dc2626',
        }}>
          {isPending ? 'En attente' : suggestion.status==='approved' ? 'Approuvé' : 'Rejeté'}
        </span>
      </div>

      {/* Alertes */}
      {dupeWarning && (
        <div style={{ background:'rgba(245,158,11,0.08)', border:'1px solid rgba(245,158,11,0.3)', borderRadius:10, padding:'10px 16px', marginBottom:16, fontSize:'.84rem', color:'#92400e' }}>
          ⚠️ <strong>Doublon possible :</strong> {dupeWarning}
        </div>
      )}
      {aiError && (
        <div style={{ background:'#fff5f5', border:'1px solid #fecaca', borderRadius:10, padding:'10px 16px', marginBottom:16, fontSize:'.84rem', color:'#dc2626' }}>
          ⚠️ {aiError}
        </div>
      )}

      {/* Bandeau statut IA */}
      {aiLoading && (
        <div style={{ marginBottom:16, background:'rgba(59,130,246,0.06)', border:'1.5px solid rgba(59,130,246,0.25)', borderRadius:12, padding:'14px 18px', display:'flex', alignItems:'center', gap:10 }}>
          <div style={{ width:16, height:16, borderRadius:'50%', border:'2px solid #3b82f6', borderTopColor:'transparent', animation:'spin 0.8s linear infinite' }} />
          <span style={{ fontWeight:600, color:'#1d4ed8', fontSize:'.88rem' }}>🤖 Génération automatique de la fiche en cours…</span>
          <style>{`@keyframes spin{to{transform:rotate(360deg)}}`}</style>
        </div>
      )}
      {aiDone && !aiLoading && (
        <div style={{ marginBottom:16, background:'rgba(34,197,94,0.06)', border:'1px solid rgba(34,197,94,0.25)', borderRadius:10, padding:'10px 16px', fontSize:'.84rem', color:'#15803d', display:'flex', alignItems:'center', gap:8 }}>
          ✅ Fiche complétée automatiquement par l'IA — vérifiez l'aperçu avant d'approuver
          {!aiDone && isPending && (
            <button onClick={runEnrich} style={{ marginLeft:'auto', padding:'4px 12px', borderRadius:6, border:'none', background:'#C00000', color:'#fff', fontWeight:600, fontSize:'.78rem', cursor:'pointer' }}>
              Re-générer
            </button>
          )}
        </div>
      )}

      {/* Tabs */}
      <div style={{ display:'flex', gap:6, marginBottom:22, background:'#f3f4f6', borderRadius:10, padding:4, width:'fit-content' }}>
        <button style={tabStyle(activeTab==='edit')}    onClick={()=>setActiveTab('edit')}>✏️ Édition</button>
        <button style={tabStyle(activeTab==='preview')} onClick={()=>setActiveTab('preview')}>👁️ Aperçu public</button>
      </div>

      {/* ════════ TAB ÉDITION ════════ */}
      {activeTab === 'edit' && (
        <>
          {/* SECTION 1 : Infos de base */}
          <SectionCard title="📋 Informations de base">
            <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:14 }}>
              <Field label="Nom de l'outil">
                <input value={fields.name} onChange={e=>setFields(p=>({...p,name:e.target.value}))} onFocus={()=>setFocusedField('name')} onBlur={()=>setFocusedField(null)} style={inputStyle(focusedField==='name')} disabled={!isPending} />
              </Field>
              <Field label="URL">
                <input value={fields.url} onChange={e=>setFields(p=>({...p,url:e.target.value}))} onFocus={()=>setFocusedField('url')} onBlur={()=>setFocusedField(null)} style={inputStyle(focusedField==='url')} disabled={!isPending} />
              </Field>
              <Field label="Catégorie">
                <input value={fields.category} onChange={e=>setFields(p=>({...p,category:e.target.value}))} onFocus={()=>setFocusedField('cat')} onBlur={()=>setFocusedField(null)} style={inputStyle(focusedField==='cat')} disabled={!isPending} />
              </Field>
              <Field label="Tarification">
                <input value={fields.pricing} onChange={e=>setFields(p=>({...p,pricing:e.target.value}))} onFocus={()=>setFocusedField('pricing')} onBlur={()=>setFocusedField(null)} style={inputStyle(focusedField==='pricing')} disabled={!isPending} />
              </Field>
              <Field label="Éditeur / Provider">
                <input value={fields.provider_name} onChange={e=>setFields(p=>({...p,provider_name:e.target.value}))} onFocus={()=>setFocusedField('prov')} onBlur={()=>setFocusedField(null)} style={inputStyle(focusedField==='prov')} disabled={!isPending} />
              </Field>
              <Field label="Logo URL">
                <input value={fields.logo_url} onChange={e=>setFields(p=>({...p,logo_url:e.target.value}))} onFocus={()=>setFocusedField('logo')} onBlur={()=>setFocusedField(null)} style={inputStyle(focusedField==='logo')} disabled={!isPending} />
              </Field>
            </div>
            <Field label="Description courte">
              <textarea value={fields.description} onChange={e=>setFields(p=>({...p,description:e.target.value}))} onFocus={()=>setFocusedField('desc')} onBlur={()=>setFocusedField(null)} style={{...inputStyle(focusedField==='desc'),minHeight:80,resize:'vertical'}} disabled={!isPending} />
            </Field>
          </SectionCard>

          {/* SECTION 2 : Analyse IA */}
          {(suggestion.ai_reason || suggestion.ai_real_desc || suggestion.agent_score != null) && (
            <SectionCard title="🤖 Analyse IA de la soumission">
              {suggestion.agent_score != null && (
                <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:12 }}>
                  <span style={{ fontSize:'.85rem', color:'#374151', fontWeight:600 }}>Score qualité :</span>
                  <span style={{ fontWeight:700, padding:'3px 12px', borderRadius:99, fontSize:'.82rem', background:suggestion.agent_score>=60?'rgba(22,163,74,0.1)':suggestion.agent_score>=40?'rgba(217,119,6,0.1)':'rgba(220,38,38,0.1)', color:suggestion.agent_score>=60?'#15803d':suggestion.agent_score>=40?'#b45309':'#b91c1c' }}>
                    {suggestion.agent_score}/100 {suggestion.agent_recommendation && `— ${suggestion.agent_recommendation}`}
                  </span>
                </div>
              )}
              {suggestion.ai_real_desc && (
                <Field label="Ce que l'IA a trouvé"><p style={{ margin:0, fontSize:'.85rem', color:'#374151', lineHeight:1.65, background:'#f9fafb', borderRadius:8, padding:'10px 14px' }}>{suggestion.ai_real_desc}</p></Field>
              )}
              {suggestion.ai_reason && (
                <Field label="Verdict IA"><p style={{ margin:0, fontSize:'.85rem', color:'#374151', lineHeight:1.65, background:'#f9fafb', borderRadius:8, padding:'10px 14px' }}>{suggestion.ai_reason}</p></Field>
              )}
            </SectionCard>
          )}

          {/* SECTION 3 : Description longue */}
          <SectionCard title="📝 Description complète">
            <Field label={aiDone ? "Description longue (générée par IA — modifiable)" : "Description longue"}>
              <textarea value={fields.long_description} onChange={e=>setFields(p=>({...p,long_description:e.target.value}))} onFocus={()=>setFocusedField('ldesc')} onBlur={()=>setFocusedField(null)} placeholder={aiLoading ? "Génération en cours…" : aiDone ? '' : "Cliquez sur 'Re-générer IA' pour compléter…"} style={{...inputStyle(focusedField==='ldesc'),minHeight:140,resize:'vertical'}} disabled={!isPending} />
            </Field>
          </SectionCard>

          {/* SECTION 4 : Fonctionnalités clés */}
          {(fields.key_features.length > 0 || aiDone) && (
            <SectionCard title="⚡ Fonctionnalités clés">
              {fields.key_features.map((f, i) => (
                <div key={i} style={{ display:'flex', gap:8, marginBottom:10, alignItems:'flex-start' }}>
                  <div style={{ flex:1, display:'flex', flexDirection:'column', gap:6 }}>
                    <input value={f.title||f.name||''} onChange={e=>{ const arr=[...fields.key_features]; arr[i]={...arr[i],title:e.target.value}; setFields(p=>({...p,key_features:arr})) }} placeholder="Titre de la fonctionnalité" style={{ ...inputStyle(false), padding:'7px 10px', fontSize:'.83rem' }} disabled={!isPending} />
                    <input value={f.desc||f.description||''} onChange={e=>{ const arr=[...fields.key_features]; arr[i]={...arr[i],desc:e.target.value}; setFields(p=>({...p,key_features:arr})) }} placeholder="Description" style={{ ...inputStyle(false), padding:'7px 10px', fontSize:'.83rem' }} disabled={!isPending} />
                  </div>
                  {isPending && <button onClick={()=>setFields(p=>({...p,key_features:p.key_features.filter((_,j)=>j!==i)}))} style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:6, padding:'6px 9px', cursor:'pointer', color:'#dc2626', fontSize:'.8rem', marginTop:2 }}>✕</button>}
                </div>
              ))}
              {isPending && <button onClick={()=>setFields(p=>({...p,key_features:[...p.key_features,{title:'',desc:''}]}))} style={{ fontSize:'.78rem', color:'#3b82f6', background:'none', border:'1px dashed #93c5fd', borderRadius:6, padding:'4px 10px', cursor:'pointer', marginTop:4 }}>+ Ajouter une fonctionnalité</button>}
            </SectionCard>
          )}

          {/* SECTION 5 : Qui l'utilise */}
          {(fields.who_is_using.length > 0 || aiDone) && (
            <SectionCard title="👥 Qui utilise cet outil ?">
              {fields.who_is_using.map((u, i) => (
                <div key={i} style={{ display:'flex', gap:8, marginBottom:10, alignItems:'flex-start' }}>
                  <div style={{ flex:1, display:'flex', flexDirection:'column', gap:6 }}>
                    <input value={u.title||''} onChange={e=>{ const arr=[...fields.who_is_using]; arr[i]={...arr[i],title:e.target.value}; setFields(p=>({...p,who_is_using:arr})) }} placeholder="Profil utilisateur" style={{ ...inputStyle(false), padding:'7px 10px', fontSize:'.83rem' }} disabled={!isPending} />
                    <input value={u.description||''} onChange={e=>{ const arr=[...fields.who_is_using]; arr[i]={...arr[i],description:e.target.value}; setFields(p=>({...p,who_is_using:arr})) }} placeholder="Description du profil" style={{ ...inputStyle(false), padding:'7px 10px', fontSize:'.83rem' }} disabled={!isPending} />
                  </div>
                  {isPending && <button onClick={()=>setFields(p=>({...p,who_is_using:p.who_is_using.filter((_,j)=>j!==i)}))} style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:6, padding:'6px 9px', cursor:'pointer', color:'#dc2626', fontSize:'.8rem', marginTop:2 }}>✕</button>}
                </div>
              ))}
              {isPending && <button onClick={()=>setFields(p=>({...p,who_is_using:[...p.who_is_using,{title:'',description:''}]}))} style={{ fontSize:'.78rem', color:'#16a34a', background:'none', border:'1px dashed #86efac', borderRadius:6, padding:'4px 10px', cursor:'pointer', marginTop:4 }}>+ Ajouter un profil</button>}
            </SectionCard>
          )}

          {/* SECTION 6 : Pros / Cons */}
          {(fields.pros.length > 0 || fields.cons.length > 0 || aiDone) && (
            <SectionCard title="✅ Avantages & Inconvénients">
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:20 }}>
                <div>
                  <div style={{ fontSize:'.78rem', fontWeight:700, color:'#16a34a', marginBottom:8 }}>✓ Avantages</div>
                  {fields.pros.map((p,i)=>(
                    <div key={i} style={{ display:'flex', gap:6, marginBottom:6 }}>
                      <input value={p} onChange={e=>updateList('pros',i,e.target.value)} style={{...inputStyle(false),flex:1,padding:'7px 10px'}} disabled={!isPending} />
                      {isPending && <button onClick={()=>removeItem('pros',i)} style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:6, padding:'0 8px', cursor:'pointer', color:'#dc2626', fontSize:'.8rem' }}>✕</button>}
                    </div>
                  ))}
                  {isPending && <button onClick={()=>addItem('pros')} style={{ fontSize:'.78rem', color:'#16a34a', background:'none', border:'1px dashed #86efac', borderRadius:6, padding:'4px 10px', cursor:'pointer', marginTop:4 }}>+ Ajouter</button>}
                </div>
                <div>
                  <div style={{ fontSize:'.78rem', fontWeight:700, color:'#dc2626', marginBottom:8 }}>✗ Inconvénients</div>
                  {fields.cons.map((c,i)=>(
                    <div key={i} style={{ display:'flex', gap:6, marginBottom:6 }}>
                      <input value={c} onChange={e=>updateList('cons',i,e.target.value)} style={{...inputStyle(false),flex:1,padding:'7px 10px'}} disabled={!isPending} />
                      {isPending && <button onClick={()=>removeItem('cons',i)} style={{ background:'#fef2f2', border:'1px solid #fecaca', borderRadius:6, padding:'0 8px', cursor:'pointer', color:'#dc2626', fontSize:'.8rem' }}>✕</button>}
                    </div>
                  ))}
                  {isPending && <button onClick={()=>addItem('cons')} style={{ fontSize:'.78rem', color:'#dc2626', background:'none', border:'1px dashed #fca5a5', borderRadius:6, padding:'4px 10px', cursor:'pointer', marginTop:4 }}>+ Ajouter</button>}
                </div>
              </div>
            </SectionCard>
          )}

          {/* SECTION 7 : Métriques fiabilité */}
          <SectionCard title="🛡️ Métriques de fiabilité">
            <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
              <label style={{ fontSize:'.85rem', color:'#374151', fontWeight:600 }}>Score :</label>
              <input type="number" min={0} max={100} value={fields.reliability_score} onChange={e=>setFields(p=>({...p,reliability_score:Number(e.target.value)}))} disabled={!isPending} style={{ width:70, padding:'6px 10px', borderRadius:8, border:'1.5px solid #e5e7eb', fontSize:'1rem', fontWeight:700, color:fields.reliability_score>=70?'#16a34a':fields.reliability_score>=40?'#d97706':'#dc2626', textAlign:'center' }} />
              <span style={{ fontSize:'.8rem', color:'#9ca3af' }}>/100</span>
              <div style={{ flex:1, height:8, background:'#f3f4f6', borderRadius:99, overflow:'hidden' }}>
                <div style={{ height:'100%', borderRadius:99, transition:'width .3s', width:`${fields.reliability_score}%`, background:fields.reliability_score>=70?'#16a34a':fields.reliability_score>=40?'#d97706':'#dc2626' }} />
              </div>
            </div>
            <Toggle label="Marquer comme vérifié"        value={fields.is_verified}        onChange={v=>isPending&&setFields(p=>({...p,is_verified:v}))} />
            <Toggle label="HTTPS sécurisé"               value={fields.has_https}           onChange={v=>isPending&&setFields(p=>({...p,has_https:v}))} />
            <Toggle label="Politique de confidentialité" value={fields.has_privacy_policy}  onChange={v=>isPending&&setFields(p=>({...p,has_privacy_policy:v}))} />
            <Toggle label="Infos éditeur disponibles"    value={fields.company_info}        onChange={v=>isPending&&setFields(p=>({...p,company_info:v}))} />
            <Toggle label="Support disponible"           value={fields.support_available}   onChange={v=>isPending&&setFields(p=>({...p,support_available:v}))} />
          </SectionCard>
        </>
      )}

      {/* ════════ TAB APERÇU ════════ */}
      {activeTab === 'preview' && (
        <div>
          {aiLoading && (
            <div style={{ padding:'40px', textAlign:'center', color:'#3b82f6', fontWeight:600 }}>
              ⏳ Génération de la fiche en cours…
            </div>
          )}
          {!aiLoading && <ToolPagePreview fields={fields} />}
        </div>
      )}

      {/* ── Actions sticky (seulement si pending) ── */}
      {isPending && (
        <div style={{
          position:'sticky', bottom:20, background:'#fff',
          border:'1px solid #e5e7eb', borderRadius:14,
          padding:'16px 24px', boxShadow:'0 8px 32px rgba(0,0,0,0.12)',
          display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, flexWrap:'wrap',
          marginTop:12,
        }}>
          <div style={{ fontSize:'.82rem', color:'#6b7280' }}>
            {aiLoading ? '⏳ Génération IA en cours…' : aiDone ? '✅ Fiche complétée — prête à publier' : '⚠️ Vous pouvez approuver sans l\'IA'}
          </div>
          <div style={{ display:'flex', gap:8 }}>
            {!aiDone && !aiLoading && (
              <button onClick={runEnrich} style={{ padding:'10px 18px', borderRadius:8, border:'1.5px solid #3b82f6', background:'#fff', color:'#3b82f6', fontWeight:700, fontSize:'.85rem', cursor:'pointer' }}>
                🤖 Re-générer IA
              </button>
            )}
            <button onClick={()=>{ setShowReject(true); if (!rejectMsg) generateRejectMsg() }} disabled={sending} style={{ padding:'10px 22px', borderRadius:8, border:'1.5px solid #dc2626', background:'#fff', color:'#dc2626', fontWeight:700, fontSize:'.88rem', cursor:'pointer' }}>
              ✗ Rejeter
            </button>
            <button onClick={handleApprove} disabled={sending||aiLoading} style={{ padding:'10px 22px', borderRadius:8, border:'none', background: (sending||aiLoading)?'#9ca3af':'#16a34a', color:'#fff', fontWeight:700, fontSize:'.88rem', cursor:(sending||aiLoading)?'default':'pointer' }}>
              {sending ? 'En cours…' : '✓ Approuver & Publier'}
            </button>
          </div>
        </div>
      )}

      {/* ── Modal rejet ── */}
      {showReject && (
        <div style={{ position:'fixed', inset:0, background:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)', zIndex:9999, display:'flex', alignItems:'center', justifyContent:'center', padding:20 }} onClick={e=>e.target===e.currentTarget&&setShowReject(false)}>
          <div style={{ background:'#fff', borderRadius:18, width:'100%', maxWidth:580, boxShadow:'0 24px 80px rgba(0,0,0,0.2)', overflow:'hidden' }}>
            <div style={{ padding:'18px 24px', borderBottom:'1px solid #f3f4f6', display:'flex', alignItems:'center' }}>
              <div>
                <div style={{ fontWeight:700, fontSize:'.95rem', color:'#111' }}>Rejeter — {fields.name}</div>
                <div style={{ fontSize:'.78rem', color:'#9ca3af', marginTop:2 }}>Un email sera envoyé à {suggestion.submitter_email || suggestion.user_email || '—'}</div>
              </div>
              <button onClick={()=>setShowReject(false)} style={{ marginLeft:'auto', background:'none', border:'none', cursor:'pointer', fontSize:'1.2rem', color:'#9ca3af' }}>✕</button>
            </div>
            <div style={{ padding:'18px 24px' }}>
              <div style={{ fontSize:'.8rem', color:'#6b7280', marginBottom:8 }}>{rejectAiLoad ? '⏳ Rédaction par IA…' : 'Message de rejet — modifiable :'}</div>
              <textarea value={rejectMsg} onChange={e=>setRejectMsg(e.target.value)} placeholder={rejectAiLoad?'Génération en cours…':'Saisissez le motif de rejet…'} disabled={rejectAiLoad} style={{ width:'100%', minHeight:200, padding:'12px 14px', boxSizing:'border-box', borderRadius:10, border:'1.5px solid #e5e7eb', fontSize:'.84rem', lineHeight:1.7, fontFamily:'inherit', resize:'vertical', outline:'none' }} onFocus={e=>e.target.style.borderColor='#C00000'} onBlur={e=>e.target.style.borderColor='#e5e7eb'} />
            </div>
            <div style={{ padding:'14px 24px', borderTop:'1px solid #f3f4f6', display:'flex', gap:8, justifyContent:'flex-end' }}>
              <button onClick={()=>setShowReject(false)} style={{ padding:'8px 18px', borderRadius:8, border:'1px solid #e5e7eb', background:'#fff', color:'#6b7280', fontSize:'.83rem', cursor:'pointer' }}>Annuler</button>
              <button onClick={handleReject} disabled={sending||rejectAiLoad||!rejectMsg.trim()} style={{ padding:'8px 20px', borderRadius:8, border:'none', background:'#dc2626', color:'#fff', fontSize:'.83rem', fontWeight:600, cursor:'pointer', opacity:sending||rejectAiLoad||!rejectMsg.trim()?.5:1 }}>
                {sending ? 'Envoi…' : "Rejeter & Envoyer l'email"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
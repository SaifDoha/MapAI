// ── Constantes ────────────────────────────────────────────
export const CATEGORIES = [
  'Chatbot', 'Image', 'Vidéo', 'Code', 'Audio',
  'Traduction', 'Design', 'Automatisation', 'Productivité', 'Autre',
]

// Les valeurs doivent correspondre aux clés CSS de ToolCard : free | freemium | paid
export const PRICING_MODELS = [
  { value: 'free',       label: 'Gratuit'     },
  { value: 'freemium',   label: 'Freemium'    },
  { value: 'paid',       label: 'Payant'      },
  { value: 'open_source', label: 'Open Source' },
]

// ── Composants réutilisables ──────────────────────────────

export function Section({ title, sub, children }) {
  return (
    <div>
      <p className="st-section-title">{title}</p>
      <p className="st-section-sub">{sub}</p>
      {children}
    </div>
  )
}

export function Field({ label, hint, error, children }) {
  return (
    <div className="st-field">
      <label className="st-label">{label}</label>
      {hint && <div className="st-hint">{hint}</div>}
      {children}
      {error && <div className="st-error-msg">⚠ {error}</div>}
    </div>
  )
}

export function AddButton({ onClick, children }) {
  return (
    <button type="button" className="st-add-btn" onClick={onClick}>
      {children}
    </button>
  )
}

// ── Étape 1 — Infos générales ─────────────────────────────
export function Step1({ form, set, errors }) {
  return (
    <Section title="Informations générales" sub="Les informations de base sur l'outil">

      <Field label="Nom de l'outil *" error={errors.name}>
        <input
          className={errors.name ? 'st-input error' : 'st-input'}
          placeholder="ex: ChatGPT"
          value={form.name}
          onChange={function(e) { set('name', e.target.value) }}
        />
      </Field>

      <Field label="URL du site officiel *" error={errors.website}>
        <input
          className={errors.website ? 'st-input error' : 'st-input'}
          placeholder="https://..."
          value={form.website}
          onChange={function(e) { set('website', e.target.value) }}
        />
      </Field>

      <Field label="URL du logo">
        <input
          className="st-input"
          placeholder="https://..."
          value={form.logo_url}
          onChange={function(e) { set('logo_url', e.target.value) }}
        />
        {form.logo_url && (
          <div className="st-logo-preview">
            <img src={form.logo_url} alt="preview" />
            <span>Aperçu du logo</span>
          </div>
        )}
      </Field>

      <Field
        label="Description courte *"
        hint="Une phrase accrocheuse (max 150 caractères)"
        error={errors.description}
      >
        <input
          className={errors.description ? 'st-input error' : 'st-input'}
          maxLength={150}
          placeholder="Assistant conversationnel polyvalent pour la rédaction, l'analyse et le code."
          value={form.description}
          onChange={function(e) { set('description', e.target.value) }}
        />
        <div className="st-char-count">{form.description.length}/150</div>
      </Field>

    </Section>
  )
}

// ── Étape 2 — Détails ─────────────────────────────────────
export function Step2({ form, set, errors }) {

  function toggleCategory(cat) {
    if (form.categories.includes(cat)) {
      set('categories', form.categories.filter(c => c !== cat))
    } else {
      set('categories', [...form.categories, cat])
    }
  }

  return (
    <Section title="Détails de l'outil" sub="Catégories, tarification et description complète">

      <Field label="Catégories *" hint="Sélectionnez une ou plusieurs catégories" error={errors.categories}>
        <div className="st-chips">
          {CATEGORIES.map(function(cat) {
            return (
              <button
                key={cat}
                type="button"
                className={form.categories.includes(cat) ? 'st-chip active' : 'st-chip'}
                onClick={function() { toggleCategory(cat) }}
              >
                {cat}
              </button>
            )
          })}
        </div>
      </Field>

      <Field label="Éditeur / Provider *" hint="Nom de l'entreprise ou de la personne qui a développé cet outil" error={errors.provider_name}>
        <input
          className={errors.provider_name ? 'st-input error' : 'st-input'}
          placeholder="ex: OpenAI, Google, Anthropic..."
          value={form.provider_name}
          onChange={function(e) { set('provider_name', e.target.value) }}
        />
      </Field>

      <Field label="Modèle de tarification *" error={errors.pricing_model}>
        <div className="st-chips">
          {PRICING_MODELS.map(function(p) {
            return (
              <button
                key={p.value}
                type="button"
                className={form.pricing_model === p.value ? 'st-chip active' : 'st-chip'}
                onClick={function() { set('pricing_model', p.value) }}
              >
                {p.label}
              </button>
            )
          })}
        </div>
      </Field>

      <Field
        label="Description longue *"
        hint="Expliquez en détail ce que fait l'outil, son fonctionnement, ses cas d'usage..."
        error={errors.long_description}
      >
        <textarea
          className={errors.long_description ? 'st-textarea error' : 'st-textarea'}
          placeholder="ChatGPT est un assistant IA développé par OpenAI..."
          value={form.long_description}
          onChange={function(e) { set('long_description', e.target.value) }}
        />
      </Field>

    </Section>
  )
}

// ── Étape 3 — Fonctionnalités ─────────────────────────────
export function Step3({ form, setListItem, addListItem, removeListItem }) {
  return (
    <Section title="Fonctionnalités principales" sub="Listez les fonctionnalités clés de l'outil">

      {form.features.map(function(feature, index) {
        return (
          <div key={index} className="st-repeater-row">
            <div className="st-repeater-num">{index + 1}</div>
            <div className="st-repeater-fields">
              <input
                className="st-input"
                placeholder="Titre de la fonctionnalité"
                value={feature.title}
                onChange={function(e) { setListItem('features', index, 'title', e.target.value) }}
              />
              <textarea
                className="st-textarea"
                style={{ minHeight: 70 }}
                placeholder="Description de cette fonctionnalité..."
                value={feature.desc}
                onChange={function(e) { setListItem('features', index, 'desc', e.target.value) }}
              />
            </div>
            {form.features.length > 1 && (
              <button className="st-remove-btn" onClick={function() { removeListItem('features', index) }}>✕</button>
            )}
          </div>
        )
      })}

      <AddButton onClick={function() { addListItem('features', { title: '', desc: '' }) }}>
        + Ajouter une fonctionnalité
      </AddButton>

    </Section>
  )
}

// ── Étape 4 — Pour & Contre ───────────────────────────────
export function Step4({ form, setListItem, addListItem, removeListItem }) {
  return (
    <Section title="Avantages & Inconvénients" sub="Soyez honnête — cela aide les utilisateurs à choisir">
      <div className="st-pros-cons">

        <div>
          <div className="st-pros-label">✅ Avantages</div>
          {form.pros.map(function(pro, index) {
            return (
              <div key={index} className="st-inline-field">
                <input
                  className="st-input"
                  style={{ flex: 1 }}
                  placeholder="ex: Interface intuitive"
                  value={pro}
                  onChange={function(e) { setListItem('pros', index, null, e.target.value) }}
                />
                {form.pros.length > 1 && (
                  <button className="st-remove-btn" onClick={function() { removeListItem('pros', index) }}>✕</button>
                )}
              </div>
            )
          })}
          <AddButton onClick={function() { addListItem('pros', '') }}>+ Avantage</AddButton>
        </div>

        <div>
          <div className="st-cons-label">❌ Inconvénients</div>
          {form.cons.map(function(con, index) {
            return (
              <div key={index} className="st-inline-field">
                <input
                  className="st-input"
                  style={{ flex: 1 }}
                  placeholder="ex: Pas de version mobile"
                  value={con}
                  onChange={function(e) { setListItem('cons', index, null, e.target.value) }}
                />
                {form.cons.length > 1 && (
                  <button className="st-remove-btn" onClick={function() { removeListItem('cons', index) }}>✕</button>
                )}
              </div>
            )
          })}
          <AddButton onClick={function() { addListItem('cons', '') }}>+ Inconvénient</AddButton>
        </div>

      </div>
    </Section>
  )
}

// ── Étape 5 — Liens & Contact ─────────────────────────────
export function Step5({ form, set, setListItem, addListItem, removeListItem, errors }) {
  return (
    <Section title="Liens & Vos coordonnées" sub="Liens sociaux de l'outil et vos informations de contact">

      <p className="st-sub-title">Liens sociaux de l'outil</p>

      {form.socialLinks.map(function(link, index) {
        return (
          <div key={index} className="st-repeater-row">
            <div className="st-repeater-num">{index + 1}</div>
            <div className="st-repeater-row-inline">
              <input
                className="st-input"
                style={{ flex: '0 0 140px' }}
                placeholder="Label (ex: Twitter)"
                value={link.label}
                onChange={function(e) { setListItem('socialLinks', index, 'label', e.target.value) }}
              />
              <input
                className="st-input"
                style={{ flex: 1 }}
                placeholder="https://..."
                value={link.href}
                onChange={function(e) { setListItem('socialLinks', index, 'href', e.target.value) }}
              />
            </div>
            {form.socialLinks.length > 1 && (
              <button className="st-remove-btn" onClick={function() { removeListItem('socialLinks', index) }}>✕</button>
            )}
          </div>
        )
      })}

      <AddButton onClick={function() { addListItem('socialLinks', { label: '', href: '' }) }}>
        + Ajouter un lien
      </AddButton>

      <hr className="st-divider" />
      <p className="st-sub-title">Vos coordonnées</p>

      <Field label="Votre nom">
        <input
          className="st-input"
          placeholder="Prénom Nom"
          value={form.submitter_name}
          onChange={function(e) { set('submitter_name', e.target.value) }}
        />
      </Field>

      <Field label="Votre email *" error={errors.submitter_email}>
        <input
          type="email"
          className={errors.submitter_email ? 'st-input error' : 'st-input'}
          placeholder="vous@exemple.com"
          value={form.submitter_email}
          onChange={function(e) { set('submitter_email', e.target.value) }}
        />
      </Field>

      <Field label="Note pour les admins" hint="Informations supplémentaires que vous souhaitez partager">
        <textarea
          className="st-textarea"
          style={{ minHeight: 90 }}
          placeholder="Je suis le créateur de cet outil / J'ai trouvé cet outil très utile pour..."
          value={form.submitter_note}
          onChange={function(e) { set('submitter_note', e.target.value) }}
        />
      </Field>

    </Section>
  )
}
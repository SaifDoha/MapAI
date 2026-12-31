import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import API_BASE from '../../config';

// ── Étoiles pour la note officielle (bleues) ─────────────
const OfficialStars = ({ rating }) => (
  <span className="tp-stars tp-stars--official">
    {[...Array(5)].map((_, i) => (
      <span key={i} className={`tp-star ${i < Math.round(rating) ? 'filled' : 'empty'}`}>★</span>
    ))}
  </span>
);

// ── Badge note officielle ─────────────────────────────────
const OfficialRatingBadge = ({ rating }) => {
  if (rating === null || rating === undefined) return null;
  return (
    <div className="">
      <div className="tp-official-rating-body">
        <span className="tp-official-rating-value">{rating.toFixed(1).replace('.', ',')}</span>
        <span className="tp-official-rating-max">/5</span>
        <OfficialStars rating={rating} />
      </div>
    </div>
  );
};

const ToolHeader = ({ tool }) => {
  const { user } = useAuth();
  const [saved, setSaved]   = useState(false);
  const [saves, setSaves]   = useState(tool.saves || 0);
  const [saving, setSaving] = useState(false);

  const toggleSave = async () => {
    if (saved || saving) return;
    if (!user) { alert('Connectez-vous pour sauvegarder cet outil.'); return; }
    setSaving(true);
    try {
      const res  = await fetch(`${API_BASE}/tool.php`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        credentials: 'include', body: JSON.stringify({ tool_id: tool.id }),
      });
      const data = await res.json();
      if (data.success) { setSaved(true); if (data.saves !== undefined) setSaves(data.saves); }
    } catch (e) { console.error('Erreur sauvegarde:', e); }
    finally { setSaving(false); }
  };

  return (
    <>
      <div className="tp-header">
        {tool.logo_url ? (
          <img src={tool.logo_url} alt={`Logo ${tool.name}`} className="tp-logo"
            onError={e => { e.target.onerror = null; e.target.style.display = 'none'; }} />
        ) : (
          <div className="tp-logo tp-logo-placeholder">🤖</div>
        )}

        <div className="tp-title-col">
          <h1 className="tp-name">{tool.name}</h1>

          {/* ── Note officielle (fixe, de la documentation) ── */}
          <OfficialRatingBadge rating={tool.documentation_rating} />

          {/* ── Note utilisateurs (lien vers la section avis) ── */}
          <div className="tp-rating-row">
            <svg width="13" height="13" viewBox="0 0 24 24" fill="#f59e0b" style={{flexShrink:0}}>
              <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>
            </svg>
            <span className="tp-rating-user-value">{(tool.average_rating || 0).toFixed(1)}</span>
            <a href="#tool-reviews" className="tp-review-count">
              {tool.review_count || 0} avis utilisateurs
            </a>
            {tool.is_verified && (
              <span className="tp-verified">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="#22c55e">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
                Vérifié
              </span>
            )}
          </div>

          <p className="tp-tagline">{tool.description}</p>
        </div>
      </div>

      {/* Métadonnées */}
      <div className="tp-meta">
        {tool.categories?.length > 0 && (
          <span className="tp-pill"><strong>Catégories :</strong> {tool.categories.join(', ')}</span>
        )}
        {tool.pricing_model && (
          <span className="tp-pill"><strong>Tarification :</strong> {tool.pricing_model}</span>
        )}
        {tool.provider_name && (
          <span className="tp-pill"><strong>Éditeur :</strong> {tool.provider_name}</span>
        )}
      </div>

      {tool.categories?.length > 0 && (
        <div className="tp-tags">
          {tool.categories.map(c => <span key={c} className="tp-tag">{c}</span>)}
        </div>
      )}

      <div className="tp-actions">
        {tool.website && (
          <a href={tool.website} target="_blank" rel="noreferrer" className="tp-btn-visit">
            Visiter le site
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>
              <polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>
            </svg>
          </a>
        )}
      </div>

      {tool.updatedDate && (
        <span className="tp-update-badge">
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/>
          </svg>
          Mis à jour le {tool.updatedDate}
        </span>
      )}
    </>
  );
};

export default ToolHeader;
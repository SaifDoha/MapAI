import { useState, useEffect } from 'react';
import API_BASE from '../../config';
import ToolHeader from './ToolHeader';
import ReviewSection from './ReviewSection';
import AlternativesList from './AlternativesList';
import PricingPlans from './PricingPlans';
import ReliabilityScore from './ReliabilityScore';
import { Link, useParams, useNavigate } from 'react-router-dom';
import Header from '../header';
import Footer from '../footer';
import './ToolPage.css';

// ── Qui utilise ──────────────────────────────────────────
const WhoIsUsing = ({ users = [], toolName = '' }) => {
  if (!users || users.length === 0) return null;
  const icons = ['💻', '✍️', '🔬', '🎧', '⭐'];
  return (
    <section id="tool-who-is-using">
      <h2 className="tp-section-title">Qui utilise {toolName} ?</h2>
      <div className="tp-users-grid">
        {users.map((u, i) => (
          <div key={i} className={`tp-user-card ${u.uncommon ? 'tp-user-card-uncommon' : ''}`}>
            <div className="tp-user-card-title">{icons[i % icons.length]} {u.title}</div>
            <div className="tp-user-card-desc">{u.description}</div>
          </div>
        ))}
      </div>
    </section>
  );
};

// ── Fonctionnalités clés ─────────────────────────────────
const KeyFeatures = ({ features = [], toolName = '' }) => {
  if (!features || features.length === 0) return null;
  const icons = ['🔄','📄','🖼️','🧠','💻','🔗','🌐','🛡️','⚡','📊','🎯','🔧','📱','🤝','🔍','✨'];
  return (
    <section id="tool-key-features">
      <h2 className="tp-section-title">Fonctionnalités clés de {toolName}</h2>
      <div className="tp-key-features">
        {features.map((f, i) => (
          <div key={i} className="tp-key-feature-item">
            <div className="tp-key-feature-icon">{icons[i % icons.length]}</div>
            <div className="tp-key-feature-body">
              <div className="tp-key-feature-title">{f.title ?? f.name}</div>
              <div className="tp-key-feature-desc">{f.desc ?? f.description}</div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

// ── ToolPage principal ───────────────────────────────────
const ToolPage = () => {
  const { id: toolId } = useParams();
  const navigate = useNavigate();
  const [tool, setTool]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    if (!toolId) return;
    setLoading(true);
    setError(null);
    setTool(null);

    fetch(`${API_BASE}/tool.php?id=${toolId}`, { credentials: 'include' })
      .then(res => {
        if (!res.ok) throw new Error(`Erreur serveur : ${res.status}`);
        return res.json();
      })
      .then(data => {
        if (data.error) throw new Error(data.error);
        setTool(data);
      })
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [toolId]);

  // Mise à jour optimiste après ajout d'un avis
  const handleReviewAdded = (newReview, rating) => {
    setTool(prev => {
      const breakdown = { ...(prev.ratingBreakdown || {5:0,4:0,3:0,2:0,1:0}) };
      breakdown[rating] = (breakdown[rating] || 0) + 1;
      const total = Object.entries(breakdown).reduce((s, [k, v]) => s + Number(k) * v, 0);
      const count = Object.values(breakdown).reduce((a, b) => a + b, 0);
      return {
        ...prev,
        reviews:         [newReview, ...(prev.reviews || [])],
        review_count:    (prev.review_count || 0) + 1,
        average_rating:  count > 0 ? Math.round((total / count) * 10) / 10 : 0,
        ratingBreakdown: breakdown,
      };
    });
  };

  // ── États d'affichage ──────────────────────────────────
  if (loading) return (
    <>
      <Header />
      <div className="tp-state-screen">
        <div className="tp-spinner" />
        <p>Chargement de l'outil...</p>
      </div>
      <Footer />
    </>
  );

  if (error) return (
    <>
      <Header />
      <div className="tp-state-screen tp-state-error">
        <div className="tp-state-icon">⚠️</div>
        <h2>Une erreur est survenue</h2>
        <p>{error}</p>
        <button className="tp-btn-back" onClick={() => navigate(-1)}>← Retour</button>
      </div>
      <Footer />
    </>
  );

  if (!tool) return (
    <>
      <Header />
      <div className="tp-state-screen">
        <div className="tp-state-icon">🔍</div>
        <h2>Outil introuvable</h2>
        <button className="tp-btn-back" onClick={() => navigate(-1)}>← Retour</button>
      </div>
      <Footer />
    </>
  );

  const whoIsUsing  = tool.who_is_using ?? [];
  const keyFeatures = tool.key_features ?? tool.features ?? [];
  const hasPlans    = (tool.plans?.length ?? 0) > 0;
  const hasProscons = (tool.pros?.length ?? 0) > 0 || (tool.cons?.length ?? 0) > 0;

  return (
    <>
      <Header />
      <div className="tp-root">

        {/* Fil d'Ariane */}
        <nav className="tp-nav">
          <Link to="/">Accueil</Link>
          <span>›</span>
          <Link to="/explorer">Outils IA</Link>
          <span>›</span>
          <span className="tp-nav-current">{tool.name}</span>
        </nav>

        <div className="tp-wrap">
          <main className="tp-main-col">

            <ToolHeader tool={tool} />

            <div className="tp-divider" />

            {/* Indice de fiabilité */}
            {(tool.reliability_score !== null && tool.reliability_score !== undefined) || tool.is_verified ? (
              <>
                <ReliabilityScore tool={tool} />
                <div className="tp-divider" />
              </>
            ) : null}

            {/* À propos */}
            <section id="what-is-tool">
              <h2 className="tp-section-title">Qu'est-ce que {tool.name} ?</h2>
              <p className="tp-about-text">{tool.long_description || tool.description}</p>
            </section>

            {/* Qui l'utilise */}
            {whoIsUsing.length > 0 && (
              <>
                <div className="tp-divider" />
                <WhoIsUsing users={whoIsUsing} toolName={tool.name} />
              </>
            )}

            {/* Fonctionnalités clés */}
            {keyFeatures.length > 0 && (
              <>
                <div className="tp-divider" />
                <KeyFeatures features={keyFeatures} toolName={tool.name} />
              </>
            )}

            {/* Avantages / Inconvénients */}
            {hasProscons && (
              <>
                <div className="tp-divider" />
                <section id="tool-proscons">
                  <h2 className="tp-section-title">Avantages & Inconvénients</h2>
                  <div className="tp-proscons">
                    <div className="tp-pros-box">
                      <div className="tp-pros-title">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#22c55e">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                        </svg>
                        Avantages
                      </div>
                      {(tool.pros || []).map((p, i) => (
                        <div key={i} className="tp-pc-item">
                          <span className="tp-pc-bullet tp-pc-bullet--pro">✓</span> {p}
                        </div>
                      ))}
                    </div>
                    <div className="tp-cons-box">
                      <div className="tp-cons-title">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="#ef4444">
                          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm5 13.59L15.59 17 12 13.41 8.41 17 7 15.59 10.59 12 7 8.41 8.41 7 12 10.59 15.59 7 17 8.41 13.41 12 17 15.59z"/>
                        </svg>
                        Inconvénients
                      </div>
                      {(tool.cons || []).map((c, i) => (
                        <div key={i} className="tp-pc-item">
                          <span className="tp-pc-bullet tp-pc-bullet--con">✗</span> {c}
                        </div>
                      ))}
                    </div>
                  </div>
                </section>
              </>
            )}

            {/* Plans tarifaires */}
            {hasPlans && (
              <>
                <div className="tp-divider" />
                <PricingPlans plans={tool.plans} />
              </>
            )}

            <div className="tp-divider" />
            <ReviewSection tool={tool} onReviewAdded={handleReviewAdded} />

            <div className="tp-divider" />
            <AlternativesList tool={tool} goToTool={(id) => navigate(`/tool/${id}`)} />

          </main>

          {/* ── Sidebar ── */}
          <aside className="tp-sidebar">
            <div className="tp-sidebar-card">
              <div className="tp-sidebar-title">Sur cette page</div>
              <nav className="tp-nav-links">
                <a href="#what-is-tool"     className="tp-nav-link">Qu'est-ce que {tool.name} ?</a>
                {(tool.reliability_score !== null && tool.reliability_score !== undefined) || tool.is_verified
                  ? <a href="#tool-reliability" className="tp-nav-link">Indice de fiabilité</a>
                  : null
                }
                {whoIsUsing.length > 0  && <a href="#tool-who-is-using"  className="tp-nav-link">Qui l'utilise ?</a>}
                {keyFeatures.length > 0 && <a href="#tool-key-features"  className="tp-nav-link">Fonctionnalités clés</a>}
                {hasProscons            && <a href="#tool-proscons"       className="tp-nav-link">Avantages & Inconvénients</a>}
                {hasPlans               && <a href="#tool-pricing"        className="tp-nav-link">Tarifs</a>}
                <a href="#tool-reviews"      className="tp-nav-link">Avis ({tool.review_count || 0})</a>
                <a href="#tool-alternatives" className="tp-nav-link">Alternatives</a>
              </nav>
            </div>
            {tool.socialLinks?.length > 0 && (
              <div className="tp-sidebar-card">
                <div className="tp-sidebar-title">Suivre</div>
                <div className="tp-social-links">
                  {tool.socialLinks.map(s => (
                    <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="tp-social-btn">
                      {s.label}
                    </a>
                  ))}
                </div>
              </div>
            )}

          </aside>
        </div>
      </div>
      <Footer />
    </>
  );
};

export default ToolPage;
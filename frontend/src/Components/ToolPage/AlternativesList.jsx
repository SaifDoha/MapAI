const AlternativesList = ({ tool, goToTool }) => {
  const alternatives = tool.alternatives || [];

  const pricingBadgeClass = (model) => {
    if (!model) return '';
    const m = model.toLowerCase();
    if (m === 'free')     return 'tp-badge--free';
    if (m === 'freemium') return 'tp-badge--freemium';
    if (m === 'paid')     return 'tp-badge--paid';
    return '';
  };

  return (
    <section id="tool-alternatives">
      <h2 className="tp-section-title">Alternatives à {tool.name}</h2>
      {tool.categories?.[0] && (
        <p className="tp-about-text" style={{ marginBottom: 20 }}>
          D'autres outils dans la catégorie <strong>{tool.categories[0]}</strong> qui pourraient vous intéresser.
        </p>
      )}

      {alternatives.length === 0 ? (
        <div className="tp-no-reviews">
          <span style={{ fontSize: '2rem' }}>🔍</span>
          <p>Aucune alternative trouvée pour cet outil.</p>
        </div>
      ) : (
        <div className="tp-alt-list">
          {alternatives.map(alt => (
            <div key={alt.id} className="tp-alt-card">
              {alt.logo_url && (
                <img
                  src={alt.logo_url}
                  alt={alt.name}
                  className="tp-alt-logo"
                  onError={e => { e.target.style.display = 'none'; }}
                />
              )}
              <div className="tp-alt-info">
                <div className="tp-alt-name">{alt.name}</div>
                <div className="tp-alt-desc">{alt.description}</div>
                <div className="tp-alt-meta">
                  {alt.pricing_model && (
                    <span className={`tp-tag ${pricingBadgeClass(alt.pricing_model)}`}>
                      {alt.pricing_model}
                    </span>
                  )}
                  {alt.average_rating > 0 && (
                    <span className="tp-alt-rating">
                      ★ {Number(alt.average_rating).toFixed(1)}
                      {alt.review_count > 0 && (
                        <span style={{ color: '#9ca3af', fontSize: '0.8rem' }}>
                          {' '}({alt.review_count})
                        </span>
                      )}
                    </span>
                  )}
                </div>
              </div>
              <button
                className="tp-btn-visit"
                style={{ whiteSpace: 'nowrap', alignSelf: 'center' }}
                onClick={() => goToTool(alt.id)}
              >
                Voir →
              </button>
            </div>
          ))}
        </div>
      )}
    </section>
  );
};

export default AlternativesList;

const PricingPlans = ({ plans = [] }) => {
  if (!plans || plans.length === 0) return null;
  const displayPlans = plans.slice(0, 3);

  return (
    <section id="tool-pricing" className="tp-pricing">
      <h2 className="tp-section-title">Tarifs & Plans</h2>
      <div className="tp-plans-grid">
        {displayPlans.map((plan, i) => (
          <div
            key={plan.id ?? i}
            className={`tp-plan-card ${plan.is_popular ? 'tp-plan-popular' : ''}`}
          >
            {plan.is_popular && <span className="tp-plan-badge">POPULAIRE</span>}

            <div className="tp-plan-name">{plan.name}</div>

            <div className="tp-plan-price-block">
              {plan.price_prefix && (
                <span className="tp-plan-prefix">{plan.price_prefix}</span>
              )}
              <div className="tp-plan-price-row">
                <span className="tp-plan-currency">$</span>
                <span className="tp-plan-amount">
                  {parseFloat(plan.price) % 1 === 0
                    ? parseInt(plan.price)
                    : parseFloat(plan.price).toFixed(2)}
                </span>
              </div>
              {plan.price_label && (
                <span className="tp-plan-label">{plan.price_label}</span>
              )}
            </div>

            {plan.tagline && (
              <div className="tp-plan-tagline">{plan.tagline}</div>
            )}

            <div className="tp-plan-divider" />

            {(plan.features?.length ?? 0) > 0 && (
              <ul className="tp-plan-features">
                {plan.features.map((f, j) => (
                  <li key={j} className="tp-plan-feature-item">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none"
                         stroke="currentColor" strokeWidth="2.5" className="tp-plan-check">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    {f.description}
                  </li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export default PricingPlans;

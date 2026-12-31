const steps = [
  {
    number: '01',
    title: 'Choisissez votre mode',
    description: "Mode Expert pour une recherche par mots-clés, ou Mode Accompagné avec questionnaire intelligent.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
        <circle cx="11" cy="11" r="8"/>
        <line x1="21" y1="21" x2="16.65" y2="16.65"/>
      </svg>
    ),
  },
  {
    number: '02',
    title: 'Définissez vos besoins',
    description: "Répondez aux questions ciblées pour que l'algorithme comprenne vos critères et priorités.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
        <polyline points="9 11 12 14 22 4"/>
        <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11"/>
      </svg>
    ),
  },
  {
    number: '03',
    title: 'Obtenez votre match',
    description: "Recevez une liste classée d'outils IA triés selon leur score de pertinence personnalisé.",
    icon: (
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2" strokeLinecap="round">
        <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/>
      </svg>
    ),
  },
];

export default function HowItWorks() {
  return (
    <section id="how" className="section section--alt">
      <div className="section-inner">

        <div className="section-header">
          <div className="section-pill">Comment ça marche</div>
          <h2 className="section-title">3 étapes pour trouver votre outil IA</h2>
          <p className="section-sub">
            Notre moteur de recommandation vous guide pas à pas vers l'outil qui correspond vraiment à vos besoins
          </p>
        </div>

        <div className="steps-grid">
          {steps.map((step, idx) => (
            <div key={step.number} className="step-card">
              <div className="step-number">{step.number}</div>
              <div className="step-icon">{step.icon}</div>
              <h3 className="step-title">{step.title}</h3>
              <p className="step-desc">{step.description}</p>
              {idx < steps.length - 1 && (
                <div className="step-arrow">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                    stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <polyline points="9 18 15 12 9 6"/>
                  </svg>
                </div>
              )}
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
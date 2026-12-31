import logo from '../assets/logo.jpeg';

const columns = [
  { title: 'Plateforme', links: ['Explorer', 'Catégories', 'Top Outils', 'Nouveautés'] },
  { title: 'Ressources', links: ['Documentation', 'Blog', "Guide d'utilisation", 'FAQ'] },
  { title: 'Entreprise', links: ['À propos', 'Partenaires', 'Devenir partenaire', 'Contact'] },
  { title: 'Légal',      links: ['Mentions légales', 'Confidentialité', 'CGU', 'Cookies'] },
];

const socialLinks = [
  {
    label: 'GitHub',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61
          c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77
          5.07 5.07 0 0019.91 1S18.73.65 16 2.48
          a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1
          A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78
          c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22"/>
      </svg>
    ),
  },
  {
    label: 'Twitter',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M23 3a10.9 10.9 0 01-3.14 1.53
          4.48 4.48 0 00-7.86 3v1
          A10.66 10.66 0 013 4s-4 9 5 13
          a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5
          a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z"/>
      </svg>
    ),
  },
  {
    label: 'LinkedIn',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z"/>
        <rect x="2" y="9" width="4" height="12"/>
        <circle cx="4" cy="4" r="2"/>
      </svg>
    ),
  },
  {
    label: 'Email',
    icon: (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
        <polyline points="22,6 12,13 2,6"/>
      </svg>
    ),
  },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div className="footer-grid">

          {/* Marque */}
          <div className="footer-brand">
            <a href={import.meta.env.BASE_URL} className="footer-logo">
              <img src={logo} alt="MapAI" className="footer-logo-img" />
              <span className="footer-logo-text">
                Map<span className="footer-logo-accent">AI</span>
              </span>
            </a>
            <p className="footer-desc">
              La plateforme intelligente pour référencer, comparer et recommander
              les meilleurs outils d'intelligence artificielle.
            </p>
            <div className="footer-socials">
              {socialLinks.map(({ label, icon }) => (
                <a key={label} href="#" className="footer-social-btn" aria-label={label}>
                  {icon}
                </a>
              ))}
            </div>
          </div>

          {/* Colonnes */}
          {columns.map((col) => (
            <div key={col.title} className="footer-col">
              <h4 className="footer-col-title">{col.title}</h4>
              <ul className="footer-col-list">
                {col.links.map((link) => (
                  <li key={link}>
                    <a href="#" className="footer-col-link">{link}</a>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} MapAI. Tous droits réservés.</p>
          <p>Fait avec ❤️ pour la communauté IA</p>
        </div>
      </div>
    </footer>
  );
}
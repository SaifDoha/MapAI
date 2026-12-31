import { Link } from 'react-router-dom';
import logo from '../assets/logo.jpeg';

const columns = [
  { title: 'Plateforme', links: [['Explorer les outils', '/explorer'], ['Mes favoris', '/favorites'], ['Soumettre un outil', '/submit']] },
  { title: 'Compte',     links: [['Connexion', '/login'], ['Créer un compte', '/register'], ["Centre d'aide", '/Aide']] },
];

const socialLinks = [
  {
    label: 'Code sur GitHub',
    href: 'https://github.com/SaifDoha/MapAI',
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
    label: 'LinkedIn de Doha Saif',
    href: 'https://www.linkedin.com/in/saif-doha-7069a1347',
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
    label: 'Écrire à Doha Saif',
    href: 'mailto:saifdoha71@gmail.com',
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
              {socialLinks.map(({ label, href, icon }) => (
                <a key={label} href={href} className="footer-social-btn" aria-label={label}>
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
                {col.links.map(([nom, page]) => (
                  <li key={page}>
                    <Link to={page} className="footer-col-link">{nom}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="footer-bottom">
          <p>© {new Date().getFullYear()} MapAI. Tous droits réservés.</p>
          <p>Projet de Doha Saif, FST Mohammedia</p>
        </div>
      </div>
    </footer>
  );
}
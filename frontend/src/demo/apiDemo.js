// Mode démo : répond à la place de l'API PHP, avec un instantané de ses vraies réponses.
// Activé uniquement avec VITE_DEMO=1. Les favoris et les avis restent dans le navigateur.
import API_BASE from "../config";

const CLE = "mapai-demo";
const sansAccent = (s) => s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function chargerEtat() {
  try {
    return JSON.parse(localStorage.getItem(CLE)) ?? { user: null, favoris: [], avis: {} };
  } catch {
    return { user: null, favoris: [], avis: {} };
  }
}

export async function installerApiDemo() {
  const fetchReel = window.fetch.bind(window);
  const donnees = await fetchReel(`${import.meta.env.BASE_URL}demo/donnees.json`).then((r) => r.json());
  const etat = chargerEtat();
  const enregistrer = () => {
    try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch { /* stockage indisponible */ }
  };

  const outil = (id) => donnees.outils.find((o) => o.id === Number(id));
  const connecte = (action) => (contexte) =>
    etat.user ? action(contexte) : [{ success: false, message: "Non connecté." }, 401];

  function chercher(query) {
    const q = sansAccent(query.get("q") ?? "");
    const categorie = query.get("category");
    const prix = query.get("pricing");
    const data = donnees.outils.filter((o) =>
      (!q || sansAccent(`${o.name} ${o.description}`).includes(q)) &&
      (!categorie || categorie === "Tous" || o.categories.split(", ").includes(categorie)) &&
      (!prix || o.pricing_model === prix));
    return { success: true, count: data.length, data };
  }

  // Même calcul que accompagnement/score.php
  function scorer({ category_id, answers = [] }) {
    const poids = {};
    for (const r of donnees.poidsReponses.filter((r) => answers.includes(r.a))) {
      const critere = donnees.poidsCriteres.find((c) => c.c === Number(category_id) && c.id === r.q)?.p ?? 1;
      poids[r.f] = (poids[r.f] ?? 0) + r.p * critere;
    }
    const data = donnees.outils
      .map((o) => ({ ...o, rating: o.user_rating, score: (donnees.fonctionsOutils[o.id] ?? []).reduce((s, f) => s + (poids[f] ?? 0), 0) }))
      .filter((o) => o.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 10);
    return { success: true, count: data.length, data };
  }

  // Remplace l'assistant IA par une recherche de mots-clés dans le catalogue.
  function conseiller(prompt) {
    const mots = sansAccent(prompt).split(/[^a-z0-9]+/).filter((m) => m.length > 3).map((m) => m.slice(0, 6));
    const data = donnees.outils
      .map((o) => {
        const texte = sansAccent(`${o.name} ${o.description} ${o.categories}`);
        return { ...o, score: mots.filter((m) => texte.includes(m)).length, raison: `Correspond à : ${o.categories}` };
      })
      .filter((o) => o.score > 0)
      .sort((a, b) => b.score - a.score || b.saves - a.saves)
      .slice(0, 6);
    return { success: true, count: data.length, data };
  }

  function ouvrirSession(username, email) {
    etat.user = { id: 1, username, email, role_id: 2 };
    return { success: true, message: "Connexion réussie (démo).", user: etat.user };
  }

  const routes = {
    "GET tools/search.php": ({ query }) => chercher(query),
    "GET tools/latest.php": () => {
      const data = donnees.recents.map(outil).map((o) => ({ ...o, rating: o.user_rating }));
      return { success: true, count: data.length, data };
    },
    "GET tools/top_week.php": () => ({ success: true, count: donnees.semaine.length, data: donnees.semaine }),
    "GET tools/categories_count.php": () => donnees.categories,
    "GET home_tools.php": () => donnees.accueil,
    "GET tool.php": ({ query }) => {
      const fiche = donnees.fiches[query.get("id")];
      if (!fiche) return [{ error: "Outil introuvable" }, 404];
      return { ...fiche, reviews: [...(etat.avis[fiche.id] ?? []), ...fiche.reviews] };
    },
    "POST tool.php": connecte(({ corps }) => ({ success: true, saves: (outil(corps.tool_id)?.saves ?? 0) + 1 })),
    "POST add_review.php": ({ corps }) => {
      const review = {
        author: etat.user?.username ?? "Vous", rating: Number(corps.rating), text: corps.comment ?? corps.text ?? corps.content,
        date: new Date().toLocaleDateString("fr-FR", { month: "short", year: "numeric" }),
      };
      (etat.avis[corps.tool_id] ??= []).unshift(review);
      return { success: true, review };
    },
    "GET favorites/index.php": connecte(() => {
      const data = etat.favoris.map(outil).filter(Boolean);
      return { success: true, count: data.length, data };
    }),
    "POST favorites/index.php": connecte(({ corps }) => {
      const id = Number(corps.tool_id);
      const present = etat.favoris.includes(id);
      etat.favoris = present ? etat.favoris.filter((x) => x !== id) : [id, ...etat.favoris];
      return { success: true, action: present ? "removed" : "added", tool_id: id };
    }),
    "GET accompagnement/questions.php": ({ query }) => donnees.questions[query.get("category_id")],
    "POST accompagnement/score.php": ({ corps }) => scorer(corps),
    "POST agent/ask.php": ({ corps }) => conseiller(corps.prompt ?? ""),
    "GET auth/me.php": () => ({ success: true, authenticated: Boolean(etat.user), user: etat.user }),
    "POST auth/login.php": ({ corps }) => ouvrirSession(corps.email.split("@")[0], corps.email),
    "POST auth/register.php": ({ corps }) => ouvrirSession(corps.username, corps.email),
    "POST auth/logout.php": () => { etat.user = null; return { success: true }; },
    "GET notifications/index.php": () => ({ success: true, data: [], notifications: [], unread: 0, unread_count: 0 }),
  };

  const reponse = (corps, status = 200) =>
    new Response(JSON.stringify(corps), { status, headers: { "Content-Type": "application/json" } });

  window.fetch = async (cible, options = {}) => {
    const url = typeof cible === "string" ? cible : cible.url;
    if (!url.startsWith(API_BASE)) return fetchReel(cible, options);

    const adresse = new URL(url);
    const chemin = url.slice(API_BASE.length + 1).split("?")[0];
    const action = routes[`${(options.method ?? "GET").toUpperCase()} ${chemin}`];
    if (!action) {
      const message = "Cette fonction demande le serveur PHP : elle n'est pas disponible dans la démo.";
      return reponse({ success: false, message, erreur: message, error: message, data: [] }, options.method ? 503 : 200);
    }
    const corps = typeof options.body === "string" ? JSON.parse(options.body) : {};
    const resultat = action({ corps, query: adresse.searchParams });
    enregistrer();
    return Array.isArray(resultat) && typeof resultat[1] === "number" ? reponse(...resultat) : reponse(resultat);
  };
}

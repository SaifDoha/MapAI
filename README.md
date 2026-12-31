# MapAI

MapAI aide à trouver l'outil d'intelligence artificielle adapté à un besoin. C'est un catalogue avec recherche, fiches détaillées, avis, favoris et un questionnaire qui propose les outils les plus proches de ce qu'on cherche.

**[Essayer la démo en ligne](https://saifdoha.github.io/MapAI/)**

![Accueil de MapAI](docs/captures/accueil.jpg)

## Fonctionnalités

- **Catalogue** de 49 outils, avec recherche, 10 catégories et filtre de prix
- **Fiche outil** : fonctionnalités, avantages et inconvénients, tarifs, avis, alternatives
- **Questionnaire guidé** : chaque réponse donne un poids à des fonctionnalités, puis les outils sont classés par score
- **Assistant** en langage naturel, qui interroge un modèle de langage via OpenRouter
- **Compte** : inscription, favoris, avis, proposition d'un nouvel outil, tickets d'aide
- **Administration** : validation des outils proposés, avec une analyse préparée par l'IA

| Catalogue | Fiche d'un outil |
| --- | --- |
| ![Catalogue](docs/captures/catalogue.jpg) | ![Fiche](docs/captures/fiche.jpg) |

## Technologies

- **Frontend :** React 19, Vite, React Router
- **Backend :** API en PHP avec PDO et sessions
- **Base de données :** MySQL
- **IA :** OpenRouter

## Lancer le projet

Il faut Node.js 20 ou plus, et un serveur local avec PHP et MySQL (WAMP ou XAMPP).

1. Placer le dépôt dans le dossier du serveur, sous le nom `MapAI`.
2. Créer la base `mapai_db`, puis importer `database/mapai.sql`.
3. Copier `backend/.env.example` en `backend/.env`, puis le remplir.
4. Lancer l'interface :

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Les comptes d'exemple (`user1@example.com` pour l'administration) ont le mot de passe `demo1234`. Il faut le changer avant toute mise en ligne.

La démo se lance sans serveur avec `VITE_DEMO=1 npm run dev`. Elle utilise un instantané des réponses de l'API ; l'administration et l'IA n'y sont pas disponibles.

## Organisation

```
backend/     API PHP
database/    structure et données d'exemple
frontend/    application React, et la démo dans src/demo
```

Doha Saif, étudiante ingénieure ILISI, FST Mohammedia

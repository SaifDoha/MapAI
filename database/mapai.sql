-- phpMyAdmin SQL Dump
-- version 5.2.3
-- https://www.phpmyadmin.net/
--
-- Hôte : 127.0.0.1:3306
-- Généré le : sam. 13 juin 2026 à 18:08
-- Version du serveur : 8.4.7
-- Version de PHP : 8.3.28

SET SQL_MODE = "NO_AUTO_VALUE_ON_ZERO";
START TRANSACTION;
SET time_zone = "+00:00";


/*!40101 SET @OLD_CHARACTER_SET_CLIENT=@@CHARACTER_SET_CLIENT */;
/*!40101 SET @OLD_CHARACTER_SET_RESULTS=@@CHARACTER_SET_RESULTS */;
/*!40101 SET @OLD_COLLATION_CONNECTION=@@COLLATION_CONNECTION */;
/*!40101 SET NAMES utf8mb4 */;

CREATE DATABASE IF NOT EXISTS `mapai_db` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE `mapai_db`;
SET FOREIGN_KEY_CHECKS = 0;

--
-- Base de données : `mapai_db`
--

-- --------------------------------------------------------

--
-- Structure de la table `answers`
--

DROP TABLE IF EXISTS `answers`;
CREATE TABLE IF NOT EXISTS `answers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `question_id` int DEFAULT NULL,
  `feature_id` int DEFAULT NULL,
  `label` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `question_id` (`question_id`),
  KEY `feature_id` (`feature_id`)
) ENGINE=InnoDB AUTO_INCREMENT=78 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `answers`
--

INSERT INTO `answers` (`id`, `question_id`, `feature_id`, `label`) VALUES
(1, 1, 1, '📧 Écrire des emails et messages professionnels'),
(2, 1, 25, '✍️ Rédiger des articles ou contenus'),
(3, 1, 4, '📄 Analyser et résumer de longs documents'),
(4, 1, 5, '📚 Recherches et rapports précis'),
(5, 2, 1, '📱 Courts (SMS, tweets, emails)'),
(6, 2, 4, '📖 Longs (rapports, livres)'),
(7, 2, 25, '📝 Moyens (articles, posts)'),
(8, 3, 5, '✅ Oui, très important'),
(9, 3, 1, '🤷 Pas vraiment'),
(10, 3, 3, '🔍 Oui, avec sources'),
(11, 4, 1, '🙂 Débutant, je veux quelque chose de simple'),
(12, 4, 8, '💻 Intermédiaire'),
(13, 4, 5, '🚀 Expert, je veux le meilleur'),
(14, 5, 11, '🖼️ Illustrations artistiques'),
(15, 5, 10, '📸 Photos réalistes'),
(16, 5, 7, '🎭 Images mixtes (art + réel)'),
(17, 6, 10, '🎨 Style artistique unique'),
(18, 6, 11, '📸 Ultra-réaliste comme une photo'),
(19, 6, 7, '🌈 Coloré et créatif'),
(20, 7, 11, '💼 Usage professionnel (pub, com)'),
(21, 7, 10, '🎮 Loisirs et créativité'),
(22, 7, 7, '🌍 Réseaux sociaux'),
(23, 8, 11, '✅ Oui, je veux tout contrôler'),
(24, 8, 10, '🎲 Non, je veux juste un beau résultat'),
(25, 9, 12, '👨‍💻 Développeur professionnel'),
(26, 9, 1, '🌱 Débutant qui apprend'),
(27, 9, 8, '🔓 Open-source / indépendant'),
(28, 10, 12, '🖥️ VS Code ou autre IDE'),
(29, 10, 1, '🌐 Interface web seulement'),
(30, 10, 9, '📱 Peu importe'),
(31, 11, 12, '⚡ Complétion automatique'),
(32, 11, 13, '🔍 Débogage et explications'),
(33, 11, 1, '💡 Générer du code à partir d\'une description'),
(34, 12, 12, '💰 Je peux payer'),
(35, 12, 8, '🆓 Je préfère gratuit'),
(36, 12, 9, '🤔 Je veux tester avant'),
(37, 13, 16, '📰 Actualités et news'),
(38, 13, 17, '🔬 Recherche académique'),
(39, 13, 5, '📋 Analyse approfondie'),
(40, 14, 17, '✅ Oui, il me faut les dernières infos'),
(41, 14, 16, '📚 Non, la qualité des sources suffit'),
(42, 15, 16, '✅ Oui, je dois citer les sources'),
(43, 15, 17, '🚀 Non, je veux juste trouver vite'),
(44, 16, 1, '💬 Conversations et questions'),
(45, 16, 2, '🤖 Automatiser des tâches'),
(46, 16, 4, '📄 Analyser mes documents'),
(47, 17, 4, '✅ Oui, souvent'),
(48, 17, 1, '📱 Non, plutôt courts'),
(49, 18, 3, '✅ Oui, je veux internet'),
(50, 18, 5, '📚 Non, juste répondre à mes questions'),
(51, 19, 1, '💰 Je peux payer pour un meilleur outil'),
(52, 19, 8, '🆓 Je veux quelque chose de gratuit'),
(53, 19, 9, '🧪 Je veux tester d\'abord'),
(54, 20, 18, '🎵 De la musique complète (avec paroles)'),
(55, 20, 15, '🗣️ Une voix ou narration'),
(56, 20, 14, '🎤 Cloner ma propre voix'),
(57, 21, 19, '🎸 Pop, rock, variété'),
(58, 21, 18, '🎼 Classique, ambiance'),
(59, 21, 19, '🎤 Rap, électro, hip-hop'),
(60, 22, 15, '🎙️ Podcast ou contenu audio'),
(61, 22, 18, '🎬 Musique pour vidéo'),
(62, 22, 14, '💼 Usage professionnel'),
(63, 23, 20, '🎬 Vidéo générée par IA'),
(64, 23, 21, '🎭 Effets visuels sur vidéo existante'),
(65, 23, 20, '📱 Courtes vidéos réseaux sociaux'),
(66, 24, 20, '⚡ Très courte (5-10 sec)'),
(67, 24, 21, '🎬 Moyenne (jusqu\'à 1 min)'),
(68, 25, 20, '💰 Je peux investir'),
(69, 25, 21, '🆓 Je préfère gratuit/peu cher'),
(70, 26, 22, '🇪🇺 Langues européennes (FR, EN, ES, DE...)'),
(71, 26, 23, '🌏 Langues asiatiques ou rares'),
(72, 26, 22, '🌍 Toutes les langues'),
(73, 27, 22, '📝 Peu (quelques phrases)'),
(74, 27, 23, '📄 Documents entiers'),
(75, 28, 22, '💼 Professionnel ou juridique'),
(76, 28, 23, '🌍 Voyages et loisirs'),
(77, 28, 22, '📚 Apprentissage de langues');

-- --------------------------------------------------------

--
-- Structure de la table `answer_feature_weights`
--

DROP TABLE IF EXISTS `answer_feature_weights`;
CREATE TABLE IF NOT EXISTS `answer_feature_weights` (
  `id` int NOT NULL AUTO_INCREMENT,
  `answer_id` int DEFAULT NULL,
  `feature_id` int DEFAULT NULL,
  `weight` float NOT NULL,
  PRIMARY KEY (`id`),
  KEY `answer_id` (`answer_id`),
  KEY `feature_id` (`feature_id`)
) ENGINE=InnoDB AUTO_INCREMENT=78 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `answer_feature_weights`
--

INSERT INTO `answer_feature_weights` (`id`, `answer_id`, `feature_id`, `weight`) VALUES
(1, 1, 1, 0.9),
(2, 2, 25, 0.85),
(3, 3, 4, 0.95),
(4, 4, 5, 0.9),
(5, 5, 1, 0.75),
(6, 6, 4, 0.95),
(7, 7, 25, 0.8),
(8, 8, 5, 0.9),
(9, 9, 1, 0.7),
(10, 10, 3, 0.85),
(11, 11, 1, 0.8),
(12, 12, 8, 0.85),
(13, 13, 5, 0.9),
(14, 14, 11, 0.9),
(15, 15, 10, 0.85),
(16, 16, 7, 0.8),
(17, 17, 10, 0.9),
(18, 18, 11, 0.9),
(19, 19, 7, 0.75),
(20, 20, 11, 0.9),
(21, 21, 10, 0.85),
(22, 22, 7, 0.8),
(23, 23, 11, 0.95),
(24, 24, 10, 0.85),
(25, 25, 12, 0.95),
(26, 26, 1, 0.8),
(27, 27, 8, 0.85),
(28, 28, 12, 0.9),
(29, 29, 1, 0.8),
(30, 30, 9, 0.75),
(31, 31, 12, 0.9),
(32, 32, 13, 0.85),
(33, 33, 1, 0.8),
(34, 34, 12, 0.9),
(35, 35, 8, 0.85),
(36, 36, 9, 0.75),
(37, 37, 16, 0.85),
(38, 38, 17, 0.9),
(39, 39, 5, 0.85),
(40, 40, 17, 0.95),
(41, 41, 16, 0.85),
(42, 42, 16, 0.9),
(43, 43, 17, 0.85),
(44, 44, 1, 0.8),
(45, 45, 2, 0.9),
(46, 46, 4, 0.9),
(47, 47, 4, 0.9),
(48, 48, 1, 0.75),
(49, 49, 3, 0.9),
(50, 50, 5, 0.85),
(51, 51, 1, 0.85),
(52, 52, 8, 0.9),
(53, 53, 9, 0.75),
(54, 54, 18, 0.95),
(55, 55, 15, 0.9),
(56, 56, 14, 0.95),
(57, 57, 19, 0.9),
(58, 58, 18, 0.85),
(59, 59, 19, 0.9),
(60, 60, 15, 0.9),
(61, 61, 18, 0.85),
(62, 62, 14, 0.9),
(63, 63, 20, 0.95),
(64, 64, 21, 0.9),
(65, 65, 20, 0.85),
(66, 66, 20, 0.9),
(67, 67, 21, 0.85),
(68, 68, 20, 0.9),
(69, 69, 21, 0.8),
(70, 70, 22, 0.9),
(71, 71, 23, 0.85),
(72, 72, 22, 0.85),
(73, 73, 22, 0.85),
(74, 74, 23, 0.9),
(75, 75, 22, 0.95),
(76, 76, 23, 0.85),
(77, 77, 22, 0.85);

-- --------------------------------------------------------

--
-- Structure de la table `categories`
--

DROP TABLE IF EXISTS `categories`;
CREATE TABLE IF NOT EXISTS `categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `icon` varchar(10) COLLATE utf8mb4_unicode_ci DEFAULT 0xF09FA496,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=13 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `categories`
--

INSERT INTO `categories` (`id`, `name`, `icon`) VALUES
(1, 'Génération de texte', '📝'),
(2, 'Génération d\'images', '🎨'),
(3, 'Assistant de code', '⌨️'),
(4, 'Productivité', '⚙️'),
(5, 'Recherche', '🔍'),
(6, 'Chatbots IA', '💬'),
(7, 'Agents IA', '🤖'),
(8, 'Audio & Musique', '🎵'),
(9, 'Vidéo', '🎬'),
(10, 'Traduction', '🌐');

-- --------------------------------------------------------

--
-- Structure de la table `category_criteria`
--

DROP TABLE IF EXISTS `category_criteria`;
CREATE TABLE IF NOT EXISTS `category_criteria` (
  `id` int NOT NULL AUTO_INCREMENT,
  `category_id` int DEFAULT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `weight` float NOT NULL,
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=19 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `category_criteria`
--

INSERT INTO `category_criteria` (`id`, `category_id`, `name`, `weight`) VALUES
(1, 1, 'Qualité du texte', 0.4),
(2, 1, 'Précision factuelle', 0.35),
(3, 1, 'Contexte long', 0.25),
(4, 2, 'Qualité visuelle', 0.5),
(5, 2, 'Style artistique', 0.5),
(6, 3, 'Précision du code', 0.45),
(7, 3, 'Support IDE', 0.3),
(8, 3, 'Multi-langages', 0.25),
(9, 5, 'Sources fiables', 0.5),
(10, 5, 'Temps réel', 0.5),
(11, 6, 'Qualité dialogue', 0.4),
(12, 6, 'Mémoire contexte', 0.6),
(13, 8, 'Qualité audio', 0.5),
(14, 8, 'Génération musicale', 0.5),
(15, 9, 'Qualité vidéo', 0.6),
(16, 9, 'Effets visuels', 0.4),
(17, 10, 'Précision traduction', 0.6),
(18, 10, 'Nombre de langues', 0.4);

-- --------------------------------------------------------

--
-- Structure de la table `comments`
--

DROP TABLE IF EXISTS `comments`;
CREATE TABLE IF NOT EXISTS `comments` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `tool_id` int DEFAULT NULL,
  `parent_comment_id` int DEFAULT NULL,
  `is_flagged` tinyint(1) DEFAULT '0',
  `content` text NOT NULL,
  `rating` int DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=106 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `comments`
--

INSERT INTO `comments` (`id`, `user_id`, `tool_id`, `parent_comment_id`, `is_flagged`, `content`, `rating`, `created_at`) VALUES
(1, 2, 1, NULL, 0, 'Incroyable outil ! J\'utilise ChatGPT tous les jours pour rédiger mes emails. GPT-4o est vraiment bluffant.', 5, '2026-05-31 11:43:09'),
(2, 3, 1, NULL, 0, 'Très bon assistant IA mais la version gratuite est limitée. Le passage à Plus vaut le coup.', 4, '2026-05-24 11:43:09'),
(3, 4, 1, NULL, 0, 'Parfait pour le code ! Je l\'utilise pour déboguer mes scripts Python.', 4, '2026-05-16 11:43:09'),
(4, 2, 2, NULL, 0, 'Claude est bien meilleur pour analyser de longs documents. J\'ai soumis un rapport de 300 pages, parfaitement résumé.', 5, '2026-06-02 11:43:09'),
(5, 4, 2, NULL, 0, 'Très fiable et honnête. Excellente qualité de français.', 5, '2026-05-28 11:43:09'),
(6, 5, 2, NULL, 0, 'Bon outil mais l\'absence de recherche web est un vrai manque.', 4, '2026-05-21 11:43:09'),
(7, 3, 3, NULL, 0, 'L\'intégration avec Google Docs change tout ! Je dicte mes idées et Gemini structure mes documents.', 4, '2026-05-29 11:43:09'),
(8, 5, 3, NULL, 0, 'Bien pour une utilisation basique mais encore en retrait par rapport à GPT-4o.', 3, '2026-05-11 11:43:09'),
(9, 2, 4, NULL, 0, 'Indispensable pour mes emails professionnels. La correction en temps réel est irremplaçable.', 5, '2026-06-01 11:43:09'),
(10, 3, 4, NULL, 0, 'Très efficace en anglais, un peu moins pour le français. Mais reste excellent.', 4, '2026-05-26 11:43:09'),
(11, 5, 5, NULL, 0, 'Canva a révolutionné ma façon de créer des visuels. Même sans expérience, les résultats sont pros.', 5, '2026-05-30 11:43:09'),
(12, 2, 5, NULL, 0, 'La suppression de fond IA est magique ! J\'adore aussi le générateur de texte en image.', 5, '2026-05-22 11:43:09'),
(13, 3, 6, NULL, 0, 'Notion est mon cerveau externalisé. L\'IA intégrée pour résumer mes notes est un vrai plus.', 5, '2026-05-27 11:43:09'),
(14, 4, 6, NULL, 0, 'Outil puissant mais la courbe d\'apprentissage est réelle. L\'IA aide beaucoup pour démarrer.', 4, '2026-05-18 11:43:09'),
(16, 5, 7, NULL, 0, 'Vraiment pratique pour trouver des infos fiables rapidement. Je l\'utilise tous les jours.', 4, '2026-05-25 11:43:09'),
(17, 3, 8, NULL, 0, 'Bien meilleur que Google Translate pour le français et l\'espagnol. Les traductions sont naturelles.', 5, '2026-05-31 11:43:09'),
(18, 4, 8, NULL, 0, 'La limite de 500 caractères en gratuit est frustrante mais la qualité justifie l\'abonnement.', 4, '2026-05-20 11:43:09'),
(19, 2, 9, NULL, 0, 'Génère du contenu marketing correct mais il faut toujours retoucher. Bien pour débloquer.', 3, '2026-05-28 11:43:09'),
(20, 5, 9, NULL, 0, 'Bon pour les emails de prospection. Les 90 templates font gagner du temps.', 4, '2026-05-14 11:43:09'),
(21, 3, 10, NULL, 0, 'La référence pour les modèles open-source. Les Spaces sont incroyables pour tester des démos.', 5, '2026-05-29 11:43:09'),
(22, 4, 10, NULL, 0, 'Essentiel pour tout développeur IA. Les datasets et modèles disponibles sont une mine d\'or.', 5, '2026-05-17 11:43:09'),
(23, 2, 11, NULL, 0, 'Pratique pour résumer des emails dans Outlook. Pas aussi puissant que ChatGPT mais intégré à mes outils.', 4, '2026-05-30 11:43:09'),
(24, 5, 11, NULL, 0, 'Bien pour la suite Office mais limité en dehors. La version gratuite reste utile.', 3, '2026-05-16 11:43:09'),
(25, 3, 12, NULL, 0, 'Pratique d\'avoir l\'IA directement dans WhatsApp. La génération d\'images est amusante.', 3, '2026-05-27 11:43:09'),
(26, 2, 12, NULL, 0, 'Fonctionnalités basiques mais le fait d\'être dans mes apps quotidiennes est un avantage.', 3, '2026-05-11 11:43:09'),
(27, 4, 13, NULL, 0, 'Excellent modèle gratuit ! La rapidité et la qualité des réponses sont impressionnantes pour un open-source.', 4, '2026-06-01 11:43:09'),
(28, 3, 13, NULL, 0, 'Fier d\'utiliser un modèle français ! Très bon pour un usage quotidien, respectueux de la vie privée.', 5, '2026-05-23 11:43:09'),
(29, 4, 14, NULL, 0, 'Révolutionnaire ! Faire tourner Llama en local sans internet ni abonnement, c\'est incroyable.', 5, '2026-06-02 11:43:09'),
(30, 5, 14, NULL, 0, 'Un peu technique à configurer mais une fois lancé, c\'est très stable. Parfait pour les données sensibles.', 4, '2026-05-19 11:43:09'),
(31, 2, 15, NULL, 0, 'L\'interface la plus simple pour utiliser des LLMs en local. Je recommande à tous les débutants.', 4, '2026-05-30 11:43:09'),
(32, 3, 15, NULL, 0, 'Pratique pour tester différents modèles. Le serveur API local est un vrai plus pour les développeurs.', 5, '2026-05-15 11:43:09'),
(33, 4, 16, NULL, 0, 'Parfait pour prototyper des apps avec Gemini gratuitement. Le playground multi-modal est excellent.', 4, '2026-05-31 11:43:09'),
(34, 5, 16, NULL, 0, 'Très bon pour tester les capacités de l\'API avant de payer. Documentation claire.', 4, '2026-05-22 11:43:09'),
(35, 3, 17, NULL, 0, 'Super pour tester les derniers modèles expérimentaux. On voit vraiment l\'évolution de l\'IA.', 4, '2026-05-28 11:43:09'),
(36, 2, 17, NULL, 0, 'Intéressant mais les modèles sont parfois instables. À réserver aux passionnés.', 3, '2026-05-13 11:43:09'),
(37, 4, 18, NULL, 0, 'Le tier gratuit est très généreux pour commencer. Les modèles Mistral sont rapides et précis.', 5, '2026-06-01 11:43:09'),
(38, 5, 18, NULL, 0, 'Excellente alternative à OpenAI pour les développeurs soucieux du coût et de la vie privée.', 4, '2026-05-21 11:43:09'),
(39, 2, 19, NULL, 0, 'Incroyable d\'avoir des suggestions de code IA gratuitement en tant qu\'étudiant !', 5, '2026-05-29 11:43:09'),
(40, 3, 19, NULL, 0, 'Limite de 2000 complétions atteinte rapidement mais c\'est déjà très utile pour débuter.', 4, '2026-05-18 11:43:09'),
(41, 4, 20, NULL, 0, 'Parfait correcteur open-source. Supporte le français bien mieux que beaucoup de concurrents.', 4, '2026-05-30 11:43:09'),
(42, 5, 20, NULL, 0, 'Excellente extension navigateur. Je l\'utilise dans tous mes éditeurs de texte.', 4, '2026-05-16 11:43:09'),
(43, 2, 21, NULL, 0, 'Très bon contrôle sur la génération avec les paramètres avancés. Qualité SDXL impressionnante.', 4, '2026-05-31 11:43:09'),
(44, 3, 21, NULL, 0, 'Les crédits partent vite mais la qualité est au rendez-vous. Meilleur que les interfaces gratuites.', 4, '2026-05-20 11:43:09'),
(45, 2, 22, NULL, 0, 'Les images générées sont absolument époustouflantes. Mes clients sont bluffés.', 5, '2026-06-03 11:43:09'),
(46, 3, 22, NULL, 0, 'Qualité incroyable mais l\'interface Discord est peu pratique. Le site web améliore l\'expérience.', 4, '2026-05-26 11:43:09'),
(47, 4, 22, NULL, 0, 'Meilleur outil de génération d\'images du marché. V6 est un chef-d\'œuvre.', 5, '2026-05-18 11:43:09'),
(48, 3, 23, NULL, 0, 'Les voix sont tellement réalistes que mes auditeurs pensent que je parle vraiment !', 5, '2026-06-01 11:43:09'),
(49, 5, 23, NULL, 0, 'Le clonage de voix en une minute est bluffant. Révolutionnaire pour les créateurs de contenu.', 5, '2026-05-24 11:43:09'),
(50, 3, 24, NULL, 0, 'Copilot a littéralement doublé ma productivité. Les suggestions sont pertinentes 80% du temps.', 5, '2026-06-01 11:43:09'),
(51, 5, 24, NULL, 0, 'Indispensable pour tout développeur sérieux. Le prix est largement justifié.', 5, '2026-05-22 11:43:09'),
(52, 2, 24, NULL, 0, 'Très bon pour Python et TypeScript. Moins performant sur les langages rares.', 4, '2026-05-14 11:43:09'),
(53, 2, 25, NULL, 0, 'Parfait pour mes projets Photoshop. Le remplissage génératif est magique pour les retouches.', 5, '2026-05-31 11:43:09'),
(54, 4, 25, NULL, 0, 'Très bien intégré à la Creative Cloud. Rassurant de savoir que les images sont commercialement sûres.', 4, '2026-05-19 11:43:09'),
(55, 3, 26, NULL, 0, 'Gen-3 est impressionnant. La qualité vidéo IA a fait un bond énorme.', 5, '2026-06-02 11:43:09'),
(56, 5, 26, NULL, 0, 'Les crédits se consomment vite mais les effets sont vraiment cinématographiques.', 4, '2026-05-23 11:43:09'),
(57, 2, 27, NULL, 0, 'Simple et efficace pour animer des images. Parfait pour mes reels Instagram.', 4, '2026-05-30 11:43:09'),
(58, 3, 27, NULL, 0, 'Moins puissant que Runway mais plus accessible. Bon pour débuter avec la vidéo IA.', 3, '2026-05-17 11:43:09'),
(59, 4, 28, NULL, 0, 'J\'ai créé une chanson complète en 30 secondes. La qualité est vraiment surprenante.', 5, '2026-06-03 11:43:09'),
(60, 2, 28, NULL, 0, 'Amusant et créatif. Le plan gratuit avec 50 crédits/jour est très généreux.', 4, '2026-05-25 11:43:09'),
(61, 3, 29, NULL, 0, 'Qualité musicale légèrement supérieure à Suno sur certains genres. Interface à améliorer.', 4, '2026-05-29 11:43:09'),
(62, 5, 29, NULL, 0, 'Très bon pour la musique orchestrale et ambiante. Le contrôle sur les instruments est excellent.', 4, '2026-05-15 11:43:09'),
(63, 2, 30, NULL, 0, 'Efficace pour maintenir la cohérence de notre marque sur tous nos contenus marketing.', 4, '2026-05-27 11:43:09'),
(64, 4, 30, NULL, 0, 'Prix élevé mais justifié pour les grandes équipes. La voix de marque personnalisable est un vrai plus.', 4, '2026-05-12 11:43:09'),
(65, 3, 31, NULL, 0, 'Bon pour les articles SEO. Chatsonic avec accès web est utile pour les sujets d\'actualité.', 4, '2026-05-28 11:43:09'),
(66, 5, 31, NULL, 0, 'Qualité variable mais les templates font gagner du temps. Bien pour les débutants en SEO.', 3, '2026-05-14 11:43:09'),
(67, 2, 32, NULL, 0, 'Révolutionnaire pour le podcast. Supprimer les euh et ah en un clic, c\'est magique.', 5, '2026-05-31 11:43:09'),
(68, 4, 32, NULL, 0, 'L\'édition vidéo par texte change tout. Gain de temps énorme sur mes vidéos YouTube.', 5, '2026-05-20 11:43:09'),
(69, 3, 33, NULL, 0, 'L\'API la plus complète du marché. GPT-4o via API est indispensable pour mes projets.', 5, '2026-06-01 11:43:09'),
(70, 5, 33, NULL, 0, 'Les coûts peuvent surprendre avec un fort volume mais la qualité justifie l\'investissement.', 4, '2026-05-21 11:43:09'),
(71, 2, 34, NULL, 0, 'Révolutionnaire ! J\'uploade mes cours et je pose des questions dessus. Parfait pour réviser.', 5, '2026-06-02 11:43:09'),
(72, 4, 34, NULL, 0, 'La fonction podcast à partir de documents est bluffante. Nouveau favori pour la veille.', 5, '2026-05-24 11:43:09'),
(73, 3, 35, NULL, 0, 'Bien pratique d\'avoir GPT-4 gratuitement dans Edge. Idéal pour les recherches rapides.', 4, '2026-05-29 11:43:09'),
(74, 5, 35, NULL, 0, 'Limite par session frustrante mais pour les questions simples c\'est très bien.', 3, '2026-05-13 11:43:09'),
(75, 2, 36, NULL, 0, 'Expliquer du code hérité en quelques secondes grâce à Copilot Chat est inestimable.', 5, '2026-05-31 11:43:09'),
(76, 4, 36, NULL, 0, 'Parfait pour les code reviews rapides. Détecte les problèmes que je ne vois plus à force.', 4, '2026-05-19 11:43:09'),
(77, 3, 37, NULL, 0, 'Impossible de battre le rapport qualité/prix : gratuit et très personnalisable.', 4, '2026-05-28 11:43:09'),
(78, 5, 37, NULL, 0, 'Moins artistique que Midjourney mais gratuit et sans limite. Parfait pour expérimenter.', 4, '2026-05-12 11:43:09'),
(79, 2, 38, NULL, 0, 'Les images DALL-E 3 sont très fidèles à mes descriptions. Intégration dans ChatGPT pratique.', 4, '2026-05-30 11:43:09'),
(80, 4, 38, NULL, 0, 'Moins artistique que Midjourney mais plus précis sur les textes dans les images.', 4, '2026-05-17 11:43:09'),
(81, 3, 39, NULL, 0, '10 minutes suffisent pour tester la qualité. Les voix sont vraiment réalistes.', 4, '2026-06-01 11:43:09'),
(82, 5, 39, NULL, 0, 'Quota atteint trop vite mais la qualité donne envie de passer au plan payant.', 4, '2026-05-22 11:43:09'),
(83, 2, 40, NULL, 0, 'Transcription gratuite très précise. Je coupe mes podcasts beaucoup plus vite.', 4, '2026-05-29 11:43:09'),
(84, 4, 40, NULL, 0, 'Bien pour tester avant de payer. La limitation d\'1h/mois pousse vite à l\'abonnement.', 3, '2026-05-15 11:43:09'),
(85, 3, 41, NULL, 0, '25 images pour découvrir Midjourney c\'est suffisant pour être convaincu !', 5, '2026-05-31 11:43:09'),
(86, 5, 41, NULL, 0, 'La qualité des images d\'essai m\'a immédiatement convaincu de m\'abonner.', 5, '2026-05-21 11:43:09'),
(87, 2, 42, NULL, 0, '125 crédits pour découvrir la vidéo IA. Gen-2 est impressionnant même en gratuit.', 4, '2026-05-30 11:43:09'),
(88, 4, 42, NULL, 0, 'Le filigrane est présent mais pour tester les fonctionnalités c\'est parfait.', 3, '2026-05-16 11:43:09'),
(89, 3, 43, NULL, 0, '50 crédits par jour pour créer de la musique gratuitement, c\'est incroyablement généreux !', 5, '2026-06-02 11:43:09'),
(90, 5, 43, NULL, 0, 'J\'utilise Suno tous les jours pour créer des musiques de fond. La qualité est bluffante.', 5, '2026-05-23 11:43:09'),
(91, 2, 44, NULL, 0, 'Notion gratuit couvre 90% de mes besoins. Pages illimitées et bases de données, que demander de plus ?', 5, '2026-06-01 11:43:09'),
(92, 4, 44, NULL, 0, 'Indispensable pour organiser ma vie étudiante. Les templates communautaires sont excellents.', 5, '2026-05-20 11:43:09'),
(93, 3, 45, NULL, 0, 'Traductions incomparablement meilleures que Google Translate. La limite de 500 caractères suffit souvent.', 5, '2026-05-29 11:43:09'),
(94, 5, 45, NULL, 0, 'Parfait pour les traductions courtes du quotidien. Extension navigateur très pratique.', 4, '2026-05-14 11:43:09'),
(95, 2, 46, NULL, 0, 'Canva gratuit est suffisant pour 95% de mes besoins. Les templates sont magnifiques.', 5, '2026-05-31 11:43:09'),
(96, 4, 46, NULL, 0, 'Révolutionné ma façon de créer des supports pour mon association. Tout est simple.', 5, '2026-05-19 11:43:09'),
(97, 3, 47, NULL, 0, 'Recherche IA gratuite et illimitée avec sources ? Difficile de faire mieux.', 5, '2026-06-02 11:43:09'),
(98, 5, 47, NULL, 0, 'Remplacé Google par Perplexity pour mes recherches quotidiennes. Beaucoup plus efficace.', 5, '2026-05-24 11:43:09'),
(99, 2, 48, NULL, 0, 'Llama 3 est impressionnant pour un modèle open-source. Les performances rivalisent avec les modèles commerciaux.', 4, '2026-05-30 11:43:09'),
(100, 4, 48, NULL, 0, 'Excellent pour déployer un LLM souverain en entreprise sans dépendre d\'OpenAI.', 4, '2026-05-17 11:43:09'),
(101, 3, 49, NULL, 0, 'GPT-4 gratuitement dans Edge, c\'est imbattable ! Idéal pour les étudiants.', 4, '2026-06-01 11:43:09'),
(102, 5, 49, NULL, 0, 'Pratique pour les questions rapides sans ouvrir ChatGPT. La limite de session est frustrante.', 3, '2026-05-21 11:43:09'),
(103, 2, 50, NULL, 0, '25 crédits/mois suffisent pour créer mes premiers articles de blog. Bien pour démarrer.', 3, '2026-05-28 11:43:09'),
(104, 4, 50, NULL, 0, 'Chatsonic avec accès web est utile même en gratuit. La qualité des articles est moyenne.', 3, '2026-05-13 11:43:09');

-- --------------------------------------------------------

--
-- Structure de la table `cons_pros`
--

DROP TABLE IF EXISTS `cons_pros`;
CREATE TABLE IF NOT EXISTS `cons_pros` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tool_id` int NOT NULL,
  `type` enum('pro','con') NOT NULL,
  `description` text NOT NULL,
  `sort_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_tool` (`tool_id`)
) ENGINE=InnoDB AUTO_INCREMENT=238 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `cons_pros`
--

INSERT INTO `cons_pros` (`id`, `tool_id`, `type`, `description`, `sort_order`) VALUES
(1, 1, 'pro', 'Interface intuitive, accessible sans compétences techniques', 1),
(2, 1, 'pro', 'Supporte plus de 50 langues dont le français natif', 2),
(3, 1, 'pro', 'Génère du code, des textes et des analyses complexes', 3),
(4, 1, 'pro', 'Accès web en temps réel avec GPT-4o (version Plus)', 4),
(5, 1, 'con', 'Version gratuite limitée en messages GPT-4', 1),
(6, 1, 'con', 'Peut inventer des faits (hallucinations)', 2),
(7, 1, 'con', 'Données envoyées aux serveurs OpenAI', 3),
(8, 2, 'pro', 'Fenêtre de contexte 200 000 tokens pour les longs documents', 1),
(9, 2, 'pro', 'Réponses honnêtes et refus des demandes problématiques', 2),
(10, 2, 'pro', 'Excellente qualité de rédaction en français et en anglais', 3),
(11, 2, 'pro', 'API accessible aux développeurs à tarifs compétitifs', 4),
(12, 2, 'con', 'Pas d\'accès internet en temps réel', 1),
(13, 2, 'con', 'Moins de plugins et intégrations que ChatGPT', 2),
(14, 2, 'con', 'Génération d\'images non disponible nativement', 3),
(15, 3, 'pro', 'Intégration native avec Gmail, Docs, Sheets et Drive', 1),
(16, 3, 'pro', 'Modèle multimodal : texte, images, audio et vidéo', 2),
(17, 3, 'pro', 'Gratuit avec un compte Google, sans abonnement', 3),
(18, 3, 'con', 'Moins performant que GPT-4o sur le raisonnement pur', 1),
(19, 3, 'con', 'Résultats parfois incohérents selon la langue', 2),
(20, 4, 'pro', 'Correction en temps réel partout sur le web', 1),
(21, 4, 'pro', 'Extension navigateur très facile à installer', 2),
(22, 4, 'pro', 'Analyse le ton et suggère des reformulations', 3),
(23, 4, 'con', 'Fonctionnalités avancées réservées au plan payant', 1),
(24, 4, 'con', 'Moins efficace sur les langues autres que l\'anglais', 2),
(25, 5, 'pro', 'Des milliers de templates professionnels gratuits', 1),
(26, 5, 'pro', 'Outils IA intégrés : génération d\'images, suppression de fond', 2),
(27, 5, 'pro', 'Collaboratif en temps réel pour les équipes', 3),
(28, 5, 'con', 'Les fonctionnalités IA avancées nécessitent un abonnement', 1),
(29, 5, 'con', 'Export en PDF/SVG limité en version gratuite', 2),
(30, 6, 'pro', 'Tout-en-un : notes, bases de données, IA intégrée', 1),
(31, 6, 'pro', 'Résume et rédige automatiquement dans vos pages', 2),
(32, 6, 'pro', 'Très personnalisable et extensible', 3),
(33, 6, 'con', 'L\'IA est une option payante en plus de l\'abonnement', 1),
(34, 6, 'con', 'Courbe d\'apprentissage pour les débutants', 2),
(35, 7, 'pro', 'Cite toujours ses sources web — très fiable', 1),
(36, 7, 'pro', 'Résultats de recherche en temps réel', 2),
(37, 7, 'pro', 'Interface simple et rapide', 3),
(38, 7, 'con', 'Moins polyvalent qu\'un chatbot généraliste', 1),
(39, 7, 'con', 'Le plan Pro est nécessaire pour les modèles avancés', 2),
(40, 8, 'pro', 'Meilleure qualité de traduction du marché sur les langues européennes', 1),
(41, 8, 'pro', 'Traductions naturelles et contextuelles', 2),
(42, 8, 'pro', 'Extension navigateur disponible', 3),
(43, 8, 'con', 'Version gratuite limitée à 500 caractères par traduction', 1),
(44, 8, 'con', 'Moins de langues supportées que Google Translate', 2),
(45, 9, 'pro', 'Plus de 90 templates pour le marketing', 1),
(46, 9, 'pro', 'Génération rapide de posts et emails', 2),
(47, 9, 'con', 'Qualité inégale selon les templates', 1),
(48, 9, 'con', 'Le plan gratuit est très limité', 2),
(49, 10, 'pro', 'Des milliers de modèles open-source accessibles gratuitement', 1),
(50, 10, 'pro', 'Plateforme de référence pour la communauté IA', 2),
(51, 10, 'pro', 'Hébergement de Spaces (démos interactives)', 3),
(52, 10, 'con', 'Interface technique, peu adaptée aux débutants', 1),
(53, 10, 'con', 'Les modèles puissants nécessitent des ressources GPU', 2),
(54, 11, 'pro', 'Intégré nativement dans Word, Excel, PowerPoint et Teams', 1),
(55, 11, 'pro', 'Basé sur GPT-4 et accessible gratuitement dans Edge', 2),
(56, 11, 'pro', 'Parfait pour les utilisateurs de l\'écosystème Microsoft', 3),
(57, 11, 'con', 'Les fonctionnalités Office nécessitent Microsoft 365', 1),
(58, 11, 'con', 'Moins performant que ChatGPT Plus sur les tâches générales', 2),
(59, 12, 'pro', 'Intégré dans WhatsApp, Instagram et Messenger', 1),
(60, 12, 'pro', 'Génération d\'images gratuite dans les apps Meta', 2),
(61, 12, 'con', 'Fonctionnalités moins avancées que les concurrents', 1),
(62, 12, 'con', 'Disponibilité géographique encore limitée', 2),
(63, 13, 'pro', 'Entièrement gratuit et open-source', 1),
(64, 13, 'pro', 'Modèles rapides respectueux de la vie privée', 2),
(65, 13, 'pro', 'Hébergé en Europe (conformité RGPD)', 3),
(66, 13, 'con', 'Moins puissant que GPT-4o sur les tâches complexes', 1),
(67, 13, 'con', 'Moins de fonctionnalités que les plateformes commerciales', 2),
(68, 14, 'pro', 'Fonctionne 100% en local, sans internet', 1),
(69, 14, 'pro', 'Gratuit, aucune limite d\'utilisation', 2),
(70, 14, 'pro', 'Supporte Llama, Mistral, Gemma et plus', 3),
(71, 14, 'con', 'Nécessite un ordinateur puissant (RAM > 8 Go)', 1),
(72, 14, 'con', 'Installation en ligne de commande, peu accessible aux débutants', 2),
(73, 15, 'pro', 'Interface graphique intuitive pour les modèles locaux', 1),
(74, 15, 'pro', 'Télécharge automatiquement les modèles depuis Hugging Face', 2),
(75, 15, 'pro', 'Serveur API local compatible OpenAI', 3),
(76, 15, 'con', 'Nécessite beaucoup de RAM et/ou GPU', 1),
(77, 15, 'con', 'Limité aux ressources matérielles de l\'utilisateur', 2),
(78, 16, 'pro', 'Accès gratuit à l\'API Gemini pour prototyper', 1),
(79, 16, 'pro', 'Interface de test multi-modal (texte, image, audio)', 2),
(80, 16, 'pro', 'Idéal pour les développeurs qui débutent', 3),
(81, 16, 'con', 'Quotas API limités en version gratuite', 1),
(82, 16, 'con', 'Interface moins intuitive que ChatGPT', 2),
(83, 17, 'pro', 'Accès à des modèles IA expérimentaux gratuitement', 1),
(84, 17, 'pro', 'Idéal pour tester les dernières avancées IA', 2),
(85, 17, 'con', 'Modèles instables ou incomplets', 1),
(86, 17, 'con', 'Pas adapté à une utilisation en production', 2),
(87, 18, 'pro', 'Accès API aux modèles Mistral avec un quota généreux', 1),
(88, 18, 'pro', 'Latence très faible, modèles optimisés', 2),
(89, 18, 'pro', 'Documentation claire et SDKs disponibles', 3),
(90, 18, 'con', 'Quota limité sur le tier gratuit', 1),
(91, 18, 'con', 'Moins de modèles disponibles que l\'API OpenAI', 2),
(92, 19, 'pro', 'Autocomplétion IA gratuite pour étudiants et open-source', 1),
(93, 19, 'pro', 'Intégration native dans VS Code', 2),
(94, 19, 'con', 'Limité à 2 000 complétions par mois', 1),
(95, 19, 'con', 'Moins de fonctionnalités que la version payante', 2),
(96, 20, 'pro', 'Open-source et disponible hors ligne', 1),
(97, 20, 'pro', 'Supporte plus de 30 langues', 2),
(98, 20, 'pro', 'Extension navigateur gratuite', 3),
(99, 20, 'con', 'Moins précis que Grammarly sur l\'anglais', 1),
(100, 20, 'con', 'Interface vieillissante', 2),
(101, 21, 'pro', 'Contrôle fin sur la génération (prompt négatif, steps, CFG)', 1),
(102, 21, 'pro', 'Basé sur Stable Diffusion XL, qualité pro', 2),
(103, 21, 'con', 'Modèle à crédits, coût peut s\'accumuler', 1),
(104, 21, 'con', 'Moins artistique que Midjourney', 2),
(105, 22, 'pro', 'Qualité artistique inégalée pour la génération d\'images IA', 1),
(106, 22, 'pro', 'Style unique, apprécié par les professionnels créatifs', 2),
(107, 22, 'pro', 'Communauté active sur Discord avec exemples inspirants', 3),
(108, 22, 'pro', 'Mises à jour fréquentes avec de nouveaux modèles', 4),
(109, 22, 'con', 'Fonctionne uniquement via Discord — peu intuitif', 1),
(110, 22, 'con', 'Aucun plan gratuit disponible', 2),
(111, 22, 'con', 'Contrôle limité sur les détails précis', 3),
(112, 23, 'pro', 'Voix ultra-réalistes en 29 langues', 1),
(113, 23, 'pro', 'Clonage de voix en 1 minute d\'audio', 2),
(114, 23, 'pro', 'API disponible pour intégrer dans vos apps', 3),
(115, 23, 'con', 'Le clonage de voix nécessite un abonnement payant', 1),
(116, 23, 'con', 'Quotas de minutes limités selon le plan', 2),
(117, 24, 'pro', 'Autocomplétion intelligente qui accélère le développement', 1),
(118, 24, 'pro', 'Intégration dans VS Code, JetBrains, Neovim et plus', 2),
(119, 24, 'pro', 'Supporte Python, JS, TypeScript, Go, Rust et plus', 3),
(120, 24, 'pro', 'Copilot Chat explique et débogue le code', 4),
(121, 24, 'con', 'Abonnement payant après essai (10 $/mois)', 1),
(122, 24, 'con', 'Peut suggérer du code avec des bugs subtils', 2),
(123, 24, 'con', 'Nécessite une connexion internet permanente', 3),
(124, 25, 'pro', 'Intégré directement dans Photoshop et Illustrator', 1),
(125, 25, 'pro', 'Images commercialement sûres (données d\'entraînement licenciées)', 2),
(126, 25, 'pro', 'Idéal pour les utilisateurs Creative Cloud existants', 3),
(127, 25, 'con', 'Nécessite un abonnement Adobe Creative Cloud', 1),
(128, 25, 'con', 'Moins créatif que Midjourney sur le style artistique', 2),
(129, 26, 'pro', 'Génération vidéo IA de référence (Gen-2, Gen-3)', 1),
(130, 26, 'pro', 'Effets cinématographiques avancés', 2),
(131, 26, 'pro', 'Interface web simple sans installation', 3),
(132, 26, 'con', 'Crédits consommés rapidement pour les vidéos longues', 1),
(133, 26, 'con', 'Qualité encore imparfaite sur les mouvements complexes', 2),
(134, 27, 'pro', 'Génération vidéo rapide à partir de texte ou image', 1),
(135, 27, 'pro', 'Interface simple et accessible', 2),
(136, 27, 'con', 'Vidéos courtes uniquement (quelques secondes)', 1),
(137, 27, 'con', 'Qualité inférieure à Runway sur les scènes complexes', 2),
(138, 28, 'pro', 'Génère des chansons complètes (paroles + musique) en 30 secondes', 1),
(139, 28, 'pro', 'Tous les genres musicaux supportés', 2),
(140, 28, 'pro', 'Plan gratuit généreux (50 crédits/jour)', 3),
(141, 28, 'con', 'Contrôle limité sur les arrangements musicaux', 1),
(142, 28, 'con', 'Droits d\'utilisation commerciale réservés aux plans payants', 2),
(143, 29, 'pro', 'Qualité musicale très élevée', 1),
(144, 29, 'pro', 'Contrôle sur le style, les instruments et le tempo', 2),
(145, 29, 'con', 'Interface moins intuitive que Suno', 1),
(146, 29, 'con', 'Plan gratuit plus limité', 2),
(147, 30, 'pro', 'Adapté à la voix et au style de votre marque', 1),
(148, 30, 'pro', 'Templates spécialisés marketing et SEO', 2),
(149, 30, 'pro', 'Intégration avec Surfer SEO', 3),
(150, 30, 'con', 'Prix élevé pour les petites structures', 1),
(151, 30, 'con', 'Moins polyvalent que ChatGPT pour les usages non-marketing', 2),
(152, 31, 'pro', 'Génère du contenu SEO optimisé automatiquement', 1),
(153, 31, 'pro', 'Chatsonic (chatbot intégré) avec accès web', 2),
(154, 31, 'con', 'Qualité variable selon les templates', 1),
(155, 31, 'con', 'Interface parfois complexe', 2),
(156, 32, 'pro', 'Éditez l\'audio/vidéo comme un document texte', 1),
(157, 32, 'pro', 'Transcription automatique précise', 2),
(158, 32, 'pro', 'Suppression des mots de remplissage automatique', 3),
(159, 32, 'con', 'Les fonctionnalités avancées nécessitent un abonnement', 1),
(160, 32, 'con', 'Export limité en version gratuite', 2),
(161, 33, 'pro', 'Accès à GPT-4o, DALL-E 3 et Whisper via API', 1),
(162, 33, 'pro', 'Documentation exhaustive et SDKs pour tous les langages', 2),
(163, 33, 'pro', 'Modèle pay-as-you-go, payez seulement ce que vous utilisez', 3),
(164, 33, 'con', 'Coûts peuvent s\'envoler avec un fort volume', 1),
(165, 33, 'con', 'Nécessite des connaissances en développement', 2),
(166, 34, 'pro', 'Posez des questions directement sur vos propres documents', 1),
(167, 34, 'pro', 'Génère des podcasts audio à partir de vos notes', 2),
(168, 34, 'pro', 'Entièrement gratuit avec un compte Google', 3),
(169, 34, 'con', 'Limité aux documents que vous uploadez', 1),
(170, 34, 'con', 'Pas adapté à la génération de contenu créatif', 2),
(171, 35, 'pro', 'Gratuit et intégré dans Edge et Windows', 1),
(172, 35, 'pro', 'Accès à GPT-4 sans abonnement', 2),
(173, 35, 'pro', 'Recherche web en temps réel intégrée', 3),
(174, 35, 'con', 'Limité à quelques échanges par session', 1),
(175, 35, 'con', 'Moins fiable que ChatGPT Plus sur les longues tâches', 2),
(176, 36, 'pro', 'Posez des questions sur votre code directement dans l\'IDE', 1),
(177, 36, 'pro', 'Explique, débogue et propose des refactorisations', 2),
(178, 36, 'con', 'Nécessite un abonnement Copilot (10 $/mois)', 1),
(179, 36, 'con', 'Parfois imprécis sur des bases de code très spécifiques', 2),
(180, 37, 'pro', '100% gratuit via les interfaces web communautaires', 1),
(181, 37, 'pro', 'Très personnalisable avec les modèles de la communauté', 2),
(182, 37, 'con', 'Qualité inférieure à Midjourney par défaut', 1),
(183, 37, 'con', 'Interface parfois peu stable selon le serveur', 2),
(184, 38, 'pro', 'Images très fidèles aux descriptions textuelles', 1),
(185, 38, 'pro', 'Intégré à ChatGPT Plus, pas besoin d\'outil séparé', 2),
(186, 38, 'con', 'Inclus dans l\'abonnement ChatGPT Plus (20 $/mois)', 1),
(187, 38, 'con', 'Moins artistique que Midjourney', 2),
(188, 39, 'pro', '10 minutes de génération audio gratuite par mois', 1),
(189, 39, 'pro', 'Accès à plus de 10 voix IA naturelles', 2),
(190, 39, 'con', 'Quota de 10 min/mois très vite atteint', 1),
(191, 39, 'con', 'Clonage de voix non disponible en version gratuite', 2),
(192, 40, 'pro', 'Transcription et découpage vidéo gratuits', 1),
(193, 40, 'pro', 'Parfait pour tester avant de s\'abonner', 2),
(194, 40, 'con', 'Limité à 1h de transcription par mois', 1),
(195, 40, 'con', 'Export avec filigrane en version gratuite', 2),
(196, 41, 'pro', '25 images offertes pour tester la qualité', 1),
(197, 41, 'pro', 'Accès complet aux fonctionnalités de base', 2),
(198, 41, 'con', 'Seulement 25 images, non renouvelables', 1),
(199, 41, 'con', 'Toutes les images générées sont publiques', 2),
(200, 42, 'pro', '125 crédits gratuits à l\'inscription', 1),
(201, 42, 'pro', 'Accès à Gen-2 pour créer vos premières vidéos IA', 2),
(202, 42, 'con', 'Crédits non renouvelables en version gratuite', 1),
(203, 42, 'con', 'Filigrane Runway sur les vidéos gratuites', 2),
(204, 43, 'pro', '50 crédits par jour (~10 chansons) sans carte bancaire', 1),
(205, 43, 'pro', 'Accès à tous les genres musicaux', 2),
(206, 43, 'con', 'Usage commercial non autorisé en version gratuite', 1),
(207, 43, 'con', 'Crédits non cumulables d\'un jour à l\'autre', 2),
(208, 44, 'pro', 'Pages et bases de données illimitées gratuitement', 1),
(209, 44, 'pro', 'Templates communautaires très riches', 2),
(210, 44, 'pro', 'Application mobile disponible', 3),
(211, 44, 'con', 'L\'IA est une option payante supplémentaire', 1),
(212, 44, 'con', 'Partage avancé limité en version gratuite', 2),
(213, 45, 'pro', 'Traduction de haute qualité gratuite', 1),
(214, 45, 'pro', 'Disponible en extension navigateur', 2),
(215, 45, 'con', 'Limité à 500 caractères par traduction', 1),
(216, 45, 'con', 'Téléversement de documents non disponible', 2),
(217, 46, 'pro', '250 000 templates gratuits', 1),
(218, 46, 'pro', '100 Go de stockage cloud inclus', 2),
(219, 46, 'pro', 'Collaboration en temps réel', 3),
(220, 46, 'con', 'Éléments premium nécessitent un abonnement', 1),
(221, 46, 'con', 'Export haute résolution limité', 2),
(222, 47, 'pro', 'Recherche web IA illimitée gratuitement', 1),
(223, 47, 'pro', 'Sources toujours citées', 2),
(224, 47, 'con', 'Modèle de base moins puissant que la version Pro', 1),
(225, 47, 'con', 'Nombre de questions Pro limitées par jour', 2),
(226, 48, 'pro', 'Modèle open-source puissant et gratuit', 1),
(227, 48, 'pro', 'Utilisable pour des projets commerciaux', 2),
(228, 48, 'con', 'Nécessite des compétences techniques pour l\'utiliser', 1),
(229, 48, 'con', 'Interface moins conviviale que ChatGPT', 2),
(230, 49, 'pro', 'GPT-4 gratuit dans Edge et Windows 11', 1),
(231, 49, 'pro', 'Accès web en temps réel', 2),
(232, 49, 'con', 'Limité en nombre d\'échanges par session', 1),
(233, 49, 'con', 'Moins d\'options de personnalisation', 2),
(234, 50, 'pro', '25 crédits offerts chaque mois', 1),
(235, 50, 'pro', 'Accès à Chatsonic (alternatif ChatGPT)', 2),
(236, 50, 'con', 'Fonctionnalités avancées SEO bloquées', 1),
(237, 50, 'con', 'Qualité du contenu inférieure aux plans payants', 2);

-- --------------------------------------------------------

--
-- Structure de la table `favorites`
--

DROP TABLE IF EXISTS `favorites`;
CREATE TABLE IF NOT EXISTS `favorites` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tool_id` int DEFAULT NULL,
  `user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_favorite` (`tool_id`,`user_id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=16 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `favorites`
--

INSERT INTO `favorites` (`id`, `tool_id`, `user_id`) VALUES
(1, 1, 2),
(11, 1, 7),
(2, 2, 2),
(12, 2, 7),
(3, 3, 5),
(6, 5, 2),
(15, 5, 7),
(7, 7, 5),
(8, 13, 1),
(4, 22, 4),
(5, 24, 3),
(14, 24, 7),
(9, 27, 6),
(10, 27, 7);

-- --------------------------------------------------------

--
-- Structure de la table `features`
--

DROP TABLE IF EXISTS `features`;
CREATE TABLE IF NOT EXISTS `features` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tool_id` int DEFAULT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `description` text COLLATE utf8mb4_unicode_ci,
  `type` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `tool_id` (`tool_id`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `features`
--

INSERT INTO `features` (`id`, `tool_id`, `name`, `description`, `type`) VALUES
(1, 1, 'GPT-4o Avancé', 'Raisonnement profond et compréhension contextuelle.', 'capability'),
(2, 1, 'Mode Agent', 'Exécute des tâches en plusieurs étapes automatiquement.', 'capability'),
(3, 1, 'Recherche Web', 'Accède à internet en temps réel.', 'capability'),
(4, 2, 'Contexte 200K', 'Analyse de très longs documents en une fois.', 'capability'),
(5, 2, 'IA Fiable', 'Réponses honnêtes, refus de mentir.', 'capability'),
(6, 3, 'Intégration Google', 'Fonctionne dans Gmail, Docs, Sheets nativement.', 'capability'),
(7, 3, 'Multimodal', 'Comprend images, audio et vidéo.', 'capability'),
(8, 13, 'Open-source', 'Modèle transparent, libre et gratuit.', 'capability'),
(9, 13, 'Rapide', 'Très rapide, idéal pour un usage quotidien.', 'capability'),
(10, 22, 'Style Artistique', 'Images de niveau professionnel, style unique.', 'capability'),
(11, 22, 'Qualité Visuelle', 'Résolution ultra haute, réalisme ou art.', 'capability'),
(12, 24, 'Autocomplétion Code', 'Complète votre code en temps réel dans l\'IDE.', 'capability'),
(13, 24, 'Multilangage', 'Supporte Python, JS, Java, Go, Rust et plus.', 'capability'),
(14, 23, 'Clonage de Voix', 'Clonez votre propre voix avec 1 minute d\'audio.', 'capability'),
(15, 23, 'Voix Naturelles', 'Voix ultra-réalistes en 29 langues.', 'capability'),
(16, 7, 'Sources Citées', 'Cite toujours ses sources web.', 'capability'),
(17, 7, 'Temps Réel', 'Résultats de recherche actualisés en temps réel.', 'capability'),
(18, 28, 'Génération Musicale', 'Crée chansons complètes paroles+musique.', 'capability'),
(19, 28, 'Multi-genres', 'Tous styles : pop, rap, classique, électro...', 'capability'),
(20, 26, 'Génération Vidéo', 'Crée des vidéos IA à partir de texte ou image.', 'capability'),
(21, 26, 'Effets Visuels', 'Effets cinématographiques IA avancés.', 'capability'),
(22, 8, 'Traduction Précise', 'Meilleure qualité de traduction du marché.', 'capability'),
(23, 8, 'Multi-langues', 'Supporte 31 langues européennes et asiatiques.', 'capability'),
(24, 4, 'Correction Auto', 'Corrige orthographe et grammaire en temps réel.', 'capability'),
(25, 4, 'Amélioration Style', 'Suggère des reformulations plus claires.', 'capability');

-- --------------------------------------------------------

--
-- Structure de la table `help_replies`
--

DROP TABLE IF EXISTS `help_replies`;
CREATE TABLE IF NOT EXISTS `help_replies` (
  `id` int NOT NULL AUTO_INCREMENT,
  `ticket_id` int NOT NULL,
  `message` text NOT NULL,
  `is_admin` tinyint(1) NOT NULL DEFAULT '0',
  `admin_id` int DEFAULT NULL,
  `read_by_user` tinyint(1) NOT NULL DEFAULT '0',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_ticket` (`ticket_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `help_replies`
--


-- --------------------------------------------------------

--
-- Structure de la table `help_tickets`
--

DROP TABLE IF EXISTS `help_tickets`;
CREATE TABLE IF NOT EXISTS `help_tickets` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `guest_name` varchar(120) DEFAULT NULL,
  `guest_email` varchar(255) DEFAULT NULL,
  `type` varchar(50) NOT NULL DEFAULT 'Autre',
  `subject` varchar(200) NOT NULL,
  `description` text NOT NULL,
  `status` enum('open','pending','resolved','closed') NOT NULL DEFAULT 'open',
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `tool_name` varchar(200) DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_user` (`user_id`),
  KEY `idx_status` (`status`),
  KEY `idx_date` (`created_at`)
) ENGINE=InnoDB AUTO_INCREMENT=12 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `help_tickets`
--


-- --------------------------------------------------------

--
-- Structure de la table `notifications`
--

DROP TABLE IF EXISTS `notifications`;
CREATE TABLE IF NOT EXISTS `notifications` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `type` varchar(60) COLLATE utf8mb4_unicode_ci NOT NULL,
  `title` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `link` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `read_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_user_unread` (`user_id`,`read_at`),
  KEY `idx_date` (`created_at`)
) ENGINE=MyISAM AUTO_INCREMENT=8 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

--
-- Déchargement des données de la table `notifications`
--


-- --------------------------------------------------------

--
-- Structure de la table `providers`
--

DROP TABLE IF EXISTS `providers`;
CREATE TABLE IF NOT EXISTS `providers` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `user_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `user_id` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `providers`
--

INSERT INTO `providers` (`id`, `name`, `user_id`) VALUES
(1, 'OpenAI', 3),
(2, 'Anthropic', 3),
(3, 'Google', 1),
(4, 'Mistral AI', 3),
(5, 'Stability AI', 3),
(6, 'Midjourney', 3),
(7, 'GitHub', 3),
(8, 'Perplexity AI', 3),
(9, 'ElevenLabs', 3),
(10, 'Notion', 3),
(11, 'Canva', 3),
(12, 'Adobe', 3),
(13, 'Runway', 3),
(14, 'Grammarly', 3),
(15, 'DeepL', 3),
(16, 'Hugging Face', 3),
(17, 'Meta AI', 3),
(18, 'Microsoft', 3),
(19, 'Pika Labs', 3),
(20, 'Suno', 3),
(21, 'Udio', 3),
(22, 'Copy.ai', 3),
(23, 'Jasper', 3),
(24, 'Writesonic', 3),
(25, 'Descript', 3);

-- --------------------------------------------------------

--
-- Structure de la table `questions`
--

DROP TABLE IF EXISTS `questions`;
CREATE TABLE IF NOT EXISTS `questions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `category_id` int DEFAULT NULL,
  `order_index` int DEFAULT NULL,
  `content` text COLLATE utf8mb4_unicode_ci NOT NULL,
  `criterion_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `category_id` (`category_id`),
  KEY `criterion_id` (`criterion_id`)
) ENGINE=InnoDB AUTO_INCREMENT=29 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `questions`
--

INSERT INTO `questions` (`id`, `category_id`, `order_index`, `content`, `criterion_id`) VALUES
(1, 1, 1, 'Pour quoi avez-vous besoin de générer du texte ?', 1),
(2, 1, 2, 'Quelle est la longueur habituelle de vos textes ?', 3),
(3, 1, 3, 'Est-ce que la précision des informations est importante pour vous ?', 2),
(4, 1, 4, 'Quel est votre niveau en informatique ?', 1),
(5, 2, 1, 'Quel type d\'images voulez-vous créer ?', 4),
(6, 2, 2, 'Quel style visuel vous attire le plus ?', 5),
(7, 2, 3, 'À quoi serviront vos images ?', 4),
(8, 2, 4, 'Avez-vous besoin d\'un contrôle précis sur le résultat ?', 5),
(9, 3, 1, 'Êtes-vous développeur ou débutant en programmation ?', 6),
(10, 3, 2, 'Quel outil utilisez-vous pour coder ?', 7),
(11, 3, 3, 'Quel type d\'aide en code cherchez-vous ?', 8),
(12, 3, 4, 'Votre budget pour un outil de code ?', 6),
(13, 5, 1, 'Pourquoi cherchez-vous des informations ?', 9),
(14, 5, 2, 'Avez-vous besoin d\'informations très récentes (dernières heures) ?', 10),
(15, 5, 3, 'La fiabilité des sources est-elle essentielle ?', 9),
(16, 6, 1, 'À quoi va vous servir ce chatbot IA ?', 11),
(17, 6, 2, 'Est-ce que vous avez souvent de longues conversations avec l\'IA ?', 12),
(18, 6, 3, 'Voulez-vous un assistant qui peut faire des recherches sur internet ?', 12),
(19, 6, 4, 'Quel est votre budget mensuel pour un chatbot ?', 11),
(20, 8, 1, 'Qu\'est-ce que vous souhaitez créer avec l\'IA ?', 13),
(21, 8, 2, 'Quel genre de musique ou de son voulez-vous ?', 14),
(22, 8, 3, 'Pour quelle utilisation ?', 13),
(23, 9, 1, 'Quel type de vidéo voulez-vous créer ?', 15),
(24, 9, 2, 'Quelle durée de vidéo vous convient ?', 16),
(25, 9, 3, 'Quel est votre budget pour la création vidéo ?', 15),
(26, 10, 1, 'Quelles langues avez-vous besoin de traduire ?', 17),
(27, 10, 2, 'Quelle quantité de texte traduisez-vous habituellement ?', 18),
(28, 10, 3, 'Pour quel usage ?', 17);

-- --------------------------------------------------------

--
-- Structure de la table `roles`
--

DROP TABLE IF EXISTS `roles`;
CREATE TABLE IF NOT EXISTS `roles` (
  `id` int NOT NULL AUTO_INCREMENT,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `roles`
--

INSERT INTO `roles` (`id`, `name`) VALUES
(1, 'admin'),
(2, 'user'),
(3, 'partner'),
(4, 'moderator'),
(5, 'reviewer');

-- --------------------------------------------------------

--
-- Structure de la table `tarifs`
--

DROP TABLE IF EXISTS `tarifs`;
CREATE TABLE IF NOT EXISTS `tarifs` (
  `id` int NOT NULL AUTO_INCREMENT,
  `plan` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `price` float NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB AUTO_INCREMENT=6 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `tarifs`
--

INSERT INTO `tarifs` (`id`, `plan`, `price`) VALUES
(1, 'free', 0),
(2, 'starter', 9.99),
(3, 'pro', 29.99),
(4, 'business', 79.99),
(5, 'enterprise', 199.99);

-- --------------------------------------------------------

--
-- Structure de la table `tools`
--

DROP TABLE IF EXISTS `tools`;
CREATE TABLE IF NOT EXISTS `tools` (
  `id` int NOT NULL AUTO_INCREMENT,
  `provider_id` int DEFAULT NULL,
  `name` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `status` varchar(50) COLLATE utf8mb4_unicode_ci DEFAULT 'active',
  `description` text COLLATE utf8mb4_unicode_ci,
  `long_description` text COLLATE utf8mb4_unicode_ci,
  `url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `release_date` date DEFAULT NULL,
  `logo_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `pricing_model` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `pricing_label` varchar(100) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `is_featured` tinyint(1) DEFAULT '0',
  `saves` int DEFAULT '0',
  `average_rating` float DEFAULT '0',
  `review_count` int DEFAULT '0',
  `updated_at` datetime DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  `submitted_by` int DEFAULT NULL,
  `tarif_id` int DEFAULT NULL,
  `reliability_score` int DEFAULT NULL,
  `is_verified` tinyint(1) DEFAULT '0',
  `has_https` tinyint(1) DEFAULT '0',
  `has_privacy_policy` tinyint(1) DEFAULT '0',
  `company_info` tinyint(1) DEFAULT '0',
  `support_available` tinyint(1) DEFAULT '0',
  `last_checked` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `provider_id` (`provider_id`),
  KEY `submitted_by` (`submitted_by`),
  KEY `tarif_id` (`tarif_id`)
) ENGINE=InnoDB AUTO_INCREMENT=52 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `tools`
--

INSERT INTO `tools` (`id`, `provider_id`, `name`, `status`, `description`, `long_description`, `url`, `release_date`, `logo_url`, `created_at`, `pricing_model`, `pricing_label`, `is_featured`, `saves`, `average_rating`, `review_count`, `updated_at`, `submitted_by`, `tarif_id`, `reliability_score`, `is_verified`, `has_https`, `has_privacy_policy`, `company_info`, `support_available`, `last_checked`) VALUES
(1, 1, 'ChatGPT', 'active', 'Le chatbot IA le plus populaire au monde. Rédige, résume, répond à tout.', 'ChatGPT est propulsé par GPT-4o. Excellent pour la rédaction, le résumé, le code et la recherche.', 'https://chat.openai.com', '2022-11-30', 'https://www.google.com/s2/favicons?domain=openai.com&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / 20 $/mois', 1, 6387, 4, 4, '2026-06-13 09:04:57', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(2, 2, 'Claude', 'active', 'Assistant IA ultra-fiable pour analyser de longs documents et rédiger avec précision.', 'Claude d\'Anthropic se distingue par sa fenêtre de contexte de 200K tokens et sa fiabilité.', 'https://claude.ai', '2023-03-14', 'https://www.google.com/s2/favicons?domain=anthropic.com&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / 20 $/mois', 1, 4980, 4.7, 3, '2026-06-05 11:30:52', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(3, 3, 'Gemini', 'rejected', 'L\'assistant IA de Google, intégré à Gmail, Docs et toute la suite Google.', 'Gemini comprend texte, images, audio et vidéo. Parfait si vous utilisez les outils Google.', 'https://gemini.google.com', '2023-12-06', 'https://www.google.com/s2/favicons?domain=google.com&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / 19,99 $/mois', 1, 3100, 3.5, 2, '2026-06-13 16:25:39', 1, 1, NULL, 0, 0, 0, 0, 0, NULL),
(4, 14, 'Grammarly', 'active', 'Corrige votre orthographe, grammaire et style en temps réel partout sur le web.', 'Grammarly s\'intègre à votre navigateur et améliore vos écrits automatiquement.', 'https://grammarly.com', '2009-07-01', 'https://www.google.com/s2/favicons?domain=grammarly.com&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / 12 $/mois', 1, 2800, 4.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(5, 11, 'Canva AI', 'active', 'Créez des designs professionnels, présentations et visuels avec l\'aide de l\'IA.', 'Canva intègre des outils IA pour générer des images, supprimer les fonds et créer des designs.', 'https://canva.com', '2013-08-01', 'https://www.google.com/s2/favicons?domain=canva.com&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / 15 $/mois', 1, 5200, 5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(6, 10, 'Notion AI', 'active', 'Votre espace de travail avec IA intégrée pour écrire, résumer et organiser vos notes.', 'Notion AI aide à rédiger, résumer des pages, générer des tableaux et brainstormer.', 'https://notion.so', '2016-03-01', 'https://www.google.com/s2/favicons?domain=notion.so&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / 10 $/mois', 1, 4100, 4.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(7, 8, 'Perplexity AI', 'active', 'Moteur de recherche IA qui répond à vos questions avec des sources vérifiées.', 'Perplexity cherche le web en temps réel et cite ses sources. Idéal pour la recherche.', 'https://perplexity.ai', '2022-08-01', 'https://www.google.com/s2/favicons?domain=perplexity.ai&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / 20 $/mois', 1, 3800, 4.5, 2, '2026-06-05 11:43:09', 1, 1, NULL, 0, 0, 0, 0, 0, NULL),
(8, 15, 'DeepL', 'active', 'Traducteur IA ultra-précis, meilleur que Google Translate pour les langues européennes.', 'DeepL utilise des réseaux de neurones pour des traductions naturelles et contextuelles.', 'https://deepl.com', '2017-08-28', 'https://www.google.com/s2/favicons?domain=deepl.com&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / 10,49 $/mois', 0, 2900, 4.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(9, 22, 'Copy.ai', 'active', 'Génère des textes marketing, posts réseaux sociaux et emails en quelques secondes.', 'Copy.ai possède plus de 90 templates pour créer rapidement du contenu marketing.', 'https://copy.ai', '2020-10-01', 'https://www.google.com/s2/favicons?domain=copy.ai&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / 49 $/mois', 0, 1800, 3.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(10, 16, 'Hugging Face', 'active', 'La plateforme des développeurs IA : modèles open-source, datasets et démos.', 'Hugging Face héberge des milliers de modèles IA open-source accessibles gratuitement.', 'https://huggingface.co', '2018-01-01', 'https://www.google.com/s2/favicons?domain=huggingface.co&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / 9 $/mois', 0, 3400, 5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(11, 18, 'Microsoft Copilot', 'active', 'L\'assistant IA de Microsoft intégré à Windows, Edge et la suite Office 365.', 'Copilot est disponible dans Word, Excel, PowerPoint et Teams pour automatiser les tâches.', 'https://copilot.microsoft.com', '2023-11-01', 'https://www.google.com/s2/favicons?domain=microsoft.com&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / 20 $/mois', 0, 2600, 3.5, 2, '2026-06-05 11:43:09', 1, 1, NULL, 0, 0, 0, 0, 0, NULL),
(12, 17, 'Meta AI', 'active', 'L\'assistant IA de Meta disponible dans WhatsApp, Instagram et Messenger.', 'Meta AI est intégré aux applications Meta pour répondre à vos questions et créer des images.', 'https://meta.ai', '2024-04-18', 'https://www.google.com/s2/favicons?domain=meta.ai&sz=128', '2026-06-05 01:46:24', 'freemium', 'Gratuit / Gratuit+', 0, 1900, 3, 2, '2026-06-05 11:43:09', 1, 1, NULL, 0, 0, 0, 0, 0, NULL),
(13, 4, 'Mistral Chat', 'active', 'Chatbot IA gratuit et open-source de la startup française Mistral AI.', 'Mistral Chat donne accès aux modèles open-weight de Mistral. Rapide et respectueux de la vie privée.', 'https://chat.mistral.ai', '2024-01-15', 'https://www.google.com/s2/favicons?domain=mistral.ai&sz=128', '2026-06-05 01:46:24', 'free', 'Entièrement gratuit', 1, 2100, 4.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(14, 16, 'Ollama', 'active', 'Faites tourner des modèles IA (Llama, Mistral, Gemma) directement sur votre ordinateur.', 'Ollama permet d\'exécuter des LLMs en local sans connexion internet ni coût.', 'https://ollama.ai', '2023-11-01', 'https://www.google.com/s2/favicons?domain=ollama.ai&sz=128', '2026-06-05 01:46:24', 'free', 'Entièrement gratuit', 0, 1600, 4.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(15, 16, 'LM Studio', 'active', 'Interface graphique pour découvrir et utiliser des modèles IA en local sur PC/Mac.', 'LM Studio offre une interface simple pour télécharger et utiliser des modèles comme Llama.', 'https://lmstudio.ai', '2023-05-01', 'https://www.google.com/s2/favicons?domain=lmstudio.ai&sz=128', '2026-06-05 01:46:24', 'free', 'Entièrement gratuit', 0, 1200, 4.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(16, 3, 'Google AI Studio', 'active', 'Testez Gemini et créez des applications IA gratuitement avec l\'API Google.', 'Google AI Studio permet d\'accéder à l\'API Gemini gratuitement pour prototyper des apps IA.', 'https://aistudio.google.com', '2023-12-13', 'https://www.google.com/s2/favicons?domain=google.com&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit (quota API)', 0, 980, 4, 2, '2026-06-05 11:43:09', 1, 1, NULL, 0, 0, 0, 0, 0, NULL),
(17, 8, 'Perplexity Labs', 'active', 'Accédez gratuitement à des modèles IA expérimentaux de Perplexity.', 'Perplexity Labs propose des prototypes de modèles IA en accès libre.', 'https://labs.perplexity.ai', '2023-06-01', 'https://www.google.com/s2/favicons?domain=perplexity.ai&sz=128', '2026-06-05 01:46:24', 'free', 'Entièrement gratuit', 0, 760, 3.5, 2, '2026-06-05 11:43:09', 1, 1, NULL, 0, 0, 0, 0, 0, NULL),
(18, 4, 'Mistral API Free', 'active', 'API gratuite pour développeurs : accédez aux modèles Mistral sans frais (quota limité).', 'Mistral offre un tier gratuit pour tester ses modèles via API avec des quotas généreux.', 'https://console.mistral.ai', '2024-02-01', 'https://www.google.com/s2/favicons?domain=mistral.ai&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit (tier API)', 0, 890, 4.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(19, 7, 'GitHub Copilot Free', 'active', 'Autocomplétion IA gratuite dans VS Code pour les étudiants et open-source.', 'GitHub Copilot propose un plan gratuit pour les étudiants et contributeurs open-source.', 'https://github.com/features/copilot', '2024-12-18', 'https://www.google.com/s2/favicons?domain=github.com&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit (limité)', 0, 2400, 4.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(20, 14, 'LanguageTool', 'active', 'Correcteur orthographique et grammatical open-source disponible partout.', 'LanguageTool supporte plus de 30 langues et fonctionne hors ligne. Extension navigateur gratuite.', 'https://languagetool.org', '2010-01-01', 'https://www.google.com/s2/favicons?domain=languagetool.org&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit (open-source)', 0, 1100, 4, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(21, 5, 'DreamStudio', 'active', 'Générez des images photoréalistes avec Stable Diffusion. Qualité professionnelle.', 'DreamStudio par Stability AI offre un contrôle fin sur la génération d\'images via SDXL.', 'https://dreamstudio.ai', '2022-08-22', 'https://www.google.com/s2/favicons?domain=stability.ai&sz=128', '2026-06-05 01:46:24', 'paid', 'Payant (crédits)', 0, 2800, 4, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(22, 6, 'Midjourney', 'active', 'Le meilleur outil de génération d\'images IA pour des créations artistiques uniques.', 'Midjourney produit des images époustouflantes via Discord. Référence pour les artistes et designers.', 'https://midjourney.com', '2022-07-12', 'https://www.google.com/s2/favicons?domain=midjourney.com&sz=128', '2026-06-05 01:46:24', 'paid', 'Dès 10 $/mois', 1, 8900, 4.7, 3, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(23, 9, 'ElevenLabs', 'active', 'Clonez votre voix et convertissez du texte en audio ultra-réaliste avec l\'IA.', 'ElevenLabs génère des voix naturelles en 29 langues. Idéal pour podcasts et audiobooks.', 'https://elevenlabs.io', '2023-01-23', 'https://www.google.com/s2/favicons?domain=elevenlabs.io&sz=128', '2026-06-05 01:46:24', 'paid', 'Dès 5 $/mois', 1, 3600, 5, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(24, 7, 'GitHub Copilot', 'active', 'L\'assistant de code IA le plus utilisé par les développeurs professionnels.', 'GitHub Copilot s\'intègre à VS Code, IntelliJ et plus. Suggère du code ligne par ligne.', 'https://github.com/features/copilot', '2022-06-21', 'https://www.google.com/s2/favicons?domain=github.com&sz=128', '2026-06-05 01:46:24', 'paid', '10 $/mois', 1, 7200, 4.7, 3, '2026-06-05 11:30:52', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(25, 12, 'Adobe Firefly', 'active', 'Générez des images et effets visuels directement dans Photoshop et Illustrator.', 'Adobe Firefly est intégré à la Creative Cloud. Génération d\'images commercialement sûre.', 'https://firefly.adobe.com', '2023-03-21', 'https://www.google.com/s2/favicons?domain=adobe.com&sz=128', '2026-06-05 01:46:24', 'paid', 'Inclus dans Creative Cloud', 0, 2400, 4.5, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(26, 13, 'Runway ML', 'active', 'Créez des vidéos générées par IA, éditez et ajoutez des effets visuels.', 'Runway propose Gen-2 pour la génération vidéo IA. Révolutionne la post-production.', 'https://runwayml.com', '2023-03-20', 'https://www.google.com/s2/favicons?domain=runwayml.com&sz=128', '2026-06-05 01:46:24', 'paid', 'Dès 15 $/mois', 1, 4100, 4.5, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(27, 19, 'Pika Labs', 'active', 'Transformez vos idées en vidéos IA courtes et animées en quelques secondes.', 'Pika génère des vidéos courtes à partir de texte ou d\'images avec des styles variés.', 'https://pika.art', '2023-12-01', 'https://www.google.com/s2/favicons?domain=pika.art&sz=128', '2026-06-05 01:46:24', 'paid', 'Dès 8 $/mois', 0, 1900, 3.5, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(28, 20, 'Suno AI', 'active', 'Créez des chansons complètes (paroles + musique) avec l\'IA en 30 secondes.', 'Suno génère de la musique originale dans tous les genres à partir d\'une simple description.', 'https://suno.ai', '2023-12-20', 'https://www.google.com/s2/favicons?domain=suno.ai&sz=128', '2026-06-05 01:46:24', 'paid', 'Dès 10 $/mois', 1, 3200, 4.5, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(29, 21, 'Udio', 'active', 'Concurrent de Suno : générez de la musique professionnelle avec l\'IA.', 'Udio crée de la musique de haute qualité avec contrôle sur le style, les instruments et le tempo.', 'https://udio.com', '2024-04-10', 'https://www.google.com/s2/favicons?domain=udio.com&sz=128', '2026-06-05 01:46:24', 'paid', 'Dès 10 $/mois', 0, 1400, 4, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(30, 23, 'Jasper AI', 'active', 'Plateforme de rédaction IA pour les équipes marketing et les grandes entreprises.', 'Jasper AI génère du contenu long format, des campagnes et s\'adapte à la voix de votre marque.', 'https://jasper.ai', '2021-01-01', 'https://www.google.com/s2/favicons?domain=jasper.ai&sz=128', '2026-06-05 01:46:24', 'paid', 'Dès 49 $/mois', 0, 1600, 4, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(31, 24, 'Writesonic', 'active', 'Créez des articles de blog, pages de vente et publicités optimisés SEO avec l\'IA.', 'Writesonic génère du contenu SEO optimisé avec Chatsonic, son chatbot intégré.', 'https://writesonic.com', '2021-01-01', 'https://www.google.com/s2/favicons?domain=writesonic.com&sz=128', '2026-06-05 01:46:24', 'paid', 'Dès 20 $/mois', 0, 1200, 3.5, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(32, 25, 'Descript', 'active', 'Éditez vos vidéos et podcasts comme un document texte grâce à l\'IA.', 'Descript transcrit, édite et améliore vos enregistrements audio/vidéo automatiquement.', 'https://descript.com', '2019-06-01', 'https://www.google.com/s2/favicons?domain=descript.com&sz=128', '2026-06-05 01:46:24', 'paid', 'Dès 24 $/mois', 0, 1800, 5, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(33, 1, 'OpenAI API', 'active', 'Accédez directement aux modèles GPT-4 pour créer vos propres applications IA.', 'L\'API OpenAI permet d\'intégrer GPT-4o, DALL-E et Whisper dans n\'importe quelle app.', 'https://platform.openai.com', '2020-06-11', 'https://www.google.com/s2/favicons?domain=openai.com&sz=128', '2026-06-05 01:46:24', 'paid', 'Pay-as-you-go', 0, 4500, 4.5, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(34, 3, 'NotebookLM', 'active', 'Téléchargez vos documents et posez des questions dessus directement avec Gemini.', 'NotebookLM de Google transforme vos PDFs et notes en base de connaissances interactive.', 'https://notebooklm.google.com', '2023-07-12', 'https://www.google.com/s2/favicons?domain=google.com&sz=128', '2026-06-05 01:46:24', 'free', 'Entièrement gratuit', 1, 2800, 5, 2, '2026-06-05 11:43:09', 1, 1, NULL, 0, 0, 0, 0, 0, NULL),
(35, 18, 'Bing AI (Copilot)', 'active', 'Le moteur de recherche de Microsoft amélioré avec l\'IA GPT-4.', 'Bing AI intègre GPT-4 dans la recherche web pour des réponses contextuelles.', 'https://bing.com/chat', '2023-02-07', 'https://www.google.com/s2/favicons?domain=bing.com&sz=128', '2026-06-05 01:46:24', 'free', 'Entièrement gratuit', 0, 1700, 3.5, 2, '2026-06-05 11:43:09', 1, 1, NULL, 0, 0, 0, 0, 0, NULL),
(36, 7, 'GitHub Copilot Chat', 'active', 'Posez des questions sur votre code directement dans VS Code et obtenez des explications.', 'Copilot Chat explique, débogue et améliore votre code via une interface de chat dans l\'IDE.', 'https://github.com/features/copilot', '2023-07-20', 'https://www.google.com/s2/favicons?domain=github.com&sz=128', '2026-06-05 01:46:24', 'paid', '10 $/mois', 0, 2100, 4.5, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(37, 16, 'Stable Diffusion (Web)', 'active', 'Générez des images IA gratuitement via les interfaces web communautaires.', 'Accédez à Stable Diffusion gratuitement via Hugging Face Spaces ou des interfaces web.', 'https://stablediffusionweb.com', '2022-08-22', 'https://www.google.com/s2/favicons?domain=stablediffusionweb.com&sz=128', '2026-06-05 01:46:24', 'free', 'Entièrement gratuit', 0, 1500, 4, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(38, 1, 'DALL-E 3', 'active', 'Générez des images détaillées et précises à partir d\'une description textuelle.', 'DALL-E 3 est intégré à ChatGPT Plus et génère des images haute qualité fidèles au prompt.', 'https://openai.com/dall-e-3', '2023-10-01', 'https://www.google.com/s2/favicons?domain=openai.com&sz=128', '2026-06-05 01:46:24', 'paid', 'Inclus dans ChatGPT Plus', 0, 2300, 4, 2, '2026-06-05 11:43:09', 3, 2, NULL, 0, 0, 0, 0, 0, NULL),
(39, 9, 'ElevenLabs Free', 'active', 'Convertissez 10 minutes de texte en audio gratuit chaque mois avec des voix naturelles.', 'Le plan gratuit d\'ElevenLabs offre accès à 10+ voix IA et 10 min de génération/mois.', 'https://elevenlabs.io', '2023-01-23', 'https://www.google.com/s2/favicons?domain=elevenlabs.io&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit (10 min/mois)', 0, 1400, 4, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(40, 25, 'Descript Free', 'active', 'Éditez vos vidéos et podcasts gratuitement (limité à 1 heure de transcription/mois).', 'Le plan gratuit de Descript inclut la transcription, le découpage et les effets de base.', 'https://descript.com', '2019-06-01', 'https://www.google.com/s2/favicons?domain=descript.com&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit (1h/mois)', 0, 890, 3.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(41, 22, 'Midjourney Free Trial', 'active', 'Essayez Midjourney gratuitement avec 25 images offertes à la création de compte.', 'Midjourney offre 25 images gratuites aux nouveaux utilisateurs pour tester la génération.', 'https://midjourney.com', '2022-07-12', 'https://www.google.com/s2/favicons?domain=midjourney.com&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit (25 images)', 0, 2100, 5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(42, 13, 'Runway Free', 'active', 'Générez vos premières vidéos IA gratuitement avec 125 crédits offerts.', 'Runway offre 125 crédits gratuits à l\'inscription pour créer des vidéos IA Gen-2.', 'https://runwayml.com', '2023-03-20', 'https://www.google.com/s2/favicons?domain=runwayml.com&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit (125 crédits)', 0, 1100, 3.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(43, 20, 'Suno Free', 'active', 'Créez 10 chansons IA par jour gratuitement avec Suno. Aucune carte bancaire requise.', 'Le plan gratuit de Suno permet de créer 50 crédits/jour (environ 10 chansons).', 'https://suno.ai', '2023-12-20', 'https://www.google.com/s2/favicons?domain=suno.ai&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit (50 crédits/jour)', 0, 1800, 5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(44, 10, 'Notion (gratuit)', 'active', 'Organisez vos notes et projets gratuitement avec les fonctionnalités de base de Notion.', 'Le plan gratuit de Notion inclut les pages illimitées, bases de données et blocs basiques.', 'https://notion.so', '2016-03-01', 'https://www.google.com/s2/favicons?domain=notion.so&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit', 0, 3200, 5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(45, 15, 'DeepL Free', 'active', 'Traduisez vos textes gratuitement (500 caractères à la fois) avec DeepL.', 'DeepL propose des traductions gratuites limitées à 500 caractères par traduction.', 'https://deepl.com', '2017-08-28', 'https://www.google.com/s2/favicons?domain=deepl.com&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit (500 car/trad)', 0, 2100, 4.5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(46, 11, 'Canva Free', 'active', 'Créez des designs graphiques professionnels gratuitement avec des milliers de templates.', 'Canva gratuit donne accès à 250 000 templates, 100 Go de stockage et 5 GB de media.', 'https://canva.com', '2013-08-01', 'https://www.google.com/s2/favicons?domain=canva.com&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit', 0, 4800, 5, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL),
(47, 8, 'Perplexity Free', 'active', 'Recherchez sur le web avec l\'IA gratuitement. Réponses sourcées et précises.', 'La version gratuite de Perplexity permet une recherche IA illimitée avec le modèle de base.', 'https://perplexity.ai', '2022-08-01', 'https://www.google.com/s2/favicons?domain=perplexity.ai&sz=128', '2026-06-05 01:46:24', 'free', 'Entièrement gratuit', 0, 3100, 5, 2, '2026-06-05 11:43:09', 1, 1, NULL, 0, 0, 0, 0, 0, NULL),
(48, 17, 'Meta Llama (via Hugging Face)', 'active', 'Accédez aux modèles Llama 3 de Meta gratuitement via Hugging Face.', 'Meta Llama 3 est disponible gratuitement sur Hugging Face pour usage personnel et commercial.', 'https://huggingface.co/meta-llama', '2024-04-18', 'https://www.google.com/s2/favicons?domain=huggingface.co&sz=128', '2026-06-05 01:46:24', 'free', 'Entièrement gratuit', 0, 1600, 4, 2, '2026-06-05 11:43:09', 1, 1, NULL, 0, 0, 0, 0, 0, NULL),
(49, 18, 'Copilot Free', 'active', 'L\'assistant IA de Microsoft est gratuit dans Windows 11 et le navigateur Edge.', 'Microsoft Copilot gratuit utilise GPT-4 dans Edge, Windows et l\'app mobile.', 'https://copilot.microsoft.com', '2023-11-01', 'https://www.google.com/s2/favicons?domain=microsoft.com&sz=128', '2026-06-05 01:46:24', 'free', 'Entièrement gratuit', 0, 2000, 3.5, 2, '2026-06-05 11:43:09', 1, 1, NULL, 0, 0, 0, 0, 0, NULL),
(50, 24, 'Writesonic Free', 'active', 'Rédigez du contenu marketing gratuitement avec 25 crédits offerts chaque mois.', 'Le plan gratuit de Writesonic inclut Chatsonic (ChatGPT alternatif) et 25 articles/mois.', 'https://writesonic.com', '2021-01-01', 'https://www.google.com/s2/favicons?domain=writesonic.com&sz=128', '2026-06-05 01:46:24', 'free', 'Gratuit (25 crédits/mois)', 0, 890, 3, 2, '2026-06-05 11:43:09', 3, 1, NULL, 0, 0, 0, 0, 0, NULL);

-- --------------------------------------------------------

--
-- Structure de la table `tool_categories`
--

DROP TABLE IF EXISTS `tool_categories`;
CREATE TABLE IF NOT EXISTS `tool_categories` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tool_id` int DEFAULT NULL,
  `category_id` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `tool_id` (`tool_id`),
  KEY `category_id` (`category_id`)
) ENGINE=InnoDB AUTO_INCREMENT=78 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `tool_categories`
--

INSERT INTO `tool_categories` (`id`, `tool_id`, `category_id`) VALUES
(1, 1, 6),
(2, 1, 1),
(3, 1, 5),
(4, 1, 7),
(5, 2, 6),
(6, 2, 1),
(7, 2, 4),
(8, 3, 6),
(9, 3, 1),
(10, 3, 5),
(11, 4, 1),
(12, 4, 4),
(13, 5, 2),
(14, 5, 4),
(15, 6, 1),
(16, 6, 4),
(17, 7, 5),
(18, 7, 6),
(19, 8, 10),
(20, 9, 1),
(21, 10, 3),
(22, 10, 7),
(23, 11, 4),
(24, 11, 6),
(25, 12, 6),
(26, 13, 6),
(27, 13, 1),
(28, 14, 3),
(29, 14, 7),
(30, 15, 3),
(31, 16, 3),
(32, 16, 7),
(33, 17, 5),
(34, 18, 3),
(35, 18, 7),
(36, 19, 3),
(37, 20, 1),
(38, 20, 10),
(39, 21, 2),
(40, 22, 2),
(41, 23, 8),
(42, 24, 3),
(43, 25, 2),
(44, 25, 4),
(45, 26, 9),
(46, 27, 9),
(47, 28, 8),
(48, 29, 8),
(49, 30, 1),
(50, 31, 1),
(51, 32, 8),
(52, 32, 9),
(53, 33, 3),
(54, 33, 7),
(55, 34, 5),
(56, 34, 4),
(57, 35, 5),
(58, 35, 6),
(59, 36, 3),
(60, 37, 2),
(61, 38, 2),
(62, 39, 8),
(63, 40, 8),
(64, 40, 9),
(65, 41, 2),
(66, 42, 9),
(67, 43, 8),
(68, 44, 4),
(69, 45, 10),
(70, 46, 2),
(71, 46, 4),
(72, 47, 5),
(73, 48, 6),
(74, 48, 7),
(75, 49, 6),
(76, 49, 4),
(77, 50, 1);

-- --------------------------------------------------------

--
-- Structure de la table `tool_features`
--

DROP TABLE IF EXISTS `tool_features`;
CREATE TABLE IF NOT EXISTS `tool_features` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tool_id` int DEFAULT NULL,
  `feature_id` int DEFAULT NULL,
  `score` int DEFAULT NULL,
  PRIMARY KEY (`id`),
  KEY `tool_id` (`tool_id`),
  KEY `feature_id` (`feature_id`)
) ENGINE=InnoDB AUTO_INCREMENT=26 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `tool_features`
--

INSERT INTO `tool_features` (`id`, `tool_id`, `feature_id`, `score`) VALUES
(1, 1, 1, 10),
(2, 1, 2, 9),
(3, 1, 3, 8),
(4, 2, 4, 10),
(5, 2, 5, 10),
(6, 3, 6, 9),
(7, 3, 7, 9),
(8, 13, 8, 8),
(9, 13, 9, 9),
(10, 22, 10, 10),
(11, 22, 11, 10),
(12, 24, 12, 9),
(13, 24, 13, 9),
(14, 23, 14, 9),
(15, 23, 15, 10),
(16, 7, 16, 10),
(17, 7, 17, 9),
(18, 28, 18, 9),
(19, 28, 19, 9),
(20, 26, 20, 9),
(21, 26, 21, 8),
(22, 8, 22, 10),
(23, 8, 23, 9),
(24, 4, 24, 9),
(25, 4, 25, 8);

-- --------------------------------------------------------

--
-- Structure de la table `tool_plans`
--

DROP TABLE IF EXISTS `tool_plans`;
CREATE TABLE IF NOT EXISTS `tool_plans` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tool_id` int NOT NULL,
  `name` varchar(100) NOT NULL,
  `price` float DEFAULT '0',
  `price_label` varchar(100) DEFAULT NULL,
  `price_prefix` varchar(50) DEFAULT '',
  `tagline` varchar(255) DEFAULT NULL,
  `is_popular` tinyint(1) DEFAULT '0',
  `sort_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_tool` (`tool_id`)
) ENGINE=InnoDB AUTO_INCREMENT=90 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `tool_plans`
--

INSERT INTO `tool_plans` (`id`, `tool_id`, `name`, `price`, `price_label`, `price_prefix`, `tagline`, `is_popular`, `sort_order`) VALUES
(1, 1, 'Gratuit', 0, '/mois', '', 'Pour découvrir ChatGPT', 0, 1),
(2, 1, 'Plus', 20, '/mois', '', 'Pour un usage quotidien intensif', 1, 2),
(3, 1, 'Team', 30, '/mois', 'dès', 'Pour les équipes', 0, 3),
(4, 2, 'Gratuit', 0, '/mois', '', 'Pour tester Claude', 0, 1),
(5, 2, 'Pro', 20, '/mois', '', 'Pour un usage professionnel', 1, 2),
(6, 2, 'Team', 30, '/mois', 'dès', 'Pour collaborer en équipe', 0, 3),
(7, 3, 'Gratuit', 0, '/mois', '', 'Avec votre compte Google', 0, 1),
(8, 3, 'Advanced', 19.99, '/mois', '', 'Gemini 1.5 Pro + Google One', 1, 2),
(9, 4, 'Gratuit', 0, '/mois', '', 'Pour les corrections de base', 0, 1),
(10, 4, 'Premium', 12, '/mois', '', 'Pour les professionnels', 1, 2),
(11, 4, 'Business', 15, '/mois', 'dès', 'Pour les équipes', 0, 3),
(12, 5, 'Gratuit', 0, '/mois', '', 'Pour débuter', 0, 1),
(13, 5, 'Pro', 15, '/mois', '', 'Pour les créatifs', 1, 2),
(14, 5, 'Teams', 10, '/mois', 'dès', 'Pour les équipes', 0, 3),
(15, 6, 'Gratuit', 0, '/mois', '', 'Pour un usage personnel', 0, 1),
(16, 6, 'Plus', 10, '/mois', '', 'Tout Notion + IA', 1, 2),
(17, 6, 'Business', 18, '/mois', 'dès', 'Pour les équipes', 0, 3),
(18, 7, 'Gratuit', 0, '/mois', '', 'Pour la recherche de base', 0, 1),
(19, 7, 'Pro', 20, '/mois', '', 'Pour les modèles avancés', 1, 2),
(20, 8, 'Gratuit', 0, '/mois', '', 'Pour les traductions courtes', 0, 1),
(21, 8, 'Starter', 8.99, '/mois', '', 'Pour un usage régulier', 0, 2),
(22, 8, 'Advanced', 28.99, '/mois', '', 'Pour les professionnels', 1, 3),
(23, 9, 'Gratuit', 0, '/mois', '', 'Pour tester', 0, 1),
(24, 9, 'Pro', 49, '/mois', '', 'Pour les marketeurs', 1, 2),
(25, 10, 'Gratuit', 0, '/mois', '', 'Accès communautaire', 0, 1),
(26, 10, 'Pro', 9, '/mois', '', 'Pour les développeurs', 1, 2),
(27, 11, 'Gratuit', 0, '/mois', '', 'Dans Edge et Windows', 0, 1),
(28, 11, 'Pro', 20, '/mois', '', 'Pour Microsoft 365', 1, 2),
(29, 12, 'Gratuit', 0, '/mois', '', 'Dans les apps Meta', 0, 1),
(30, 13, 'Gratuit', 0, '/mois', '', 'Entièrement gratuit', 0, 1),
(31, 14, 'Gratuit', 0, '/mois', '', 'Open-source gratuit', 0, 1),
(32, 15, 'Gratuit', 0, '/mois', '', 'Open-source gratuit', 0, 1),
(33, 16, 'Gratuit', 0, '/mois', '', 'Quota API offert', 0, 1),
(34, 17, 'Gratuit', 0, '/mois', '', 'Accès expérimental gratuit', 0, 1),
(35, 18, 'Gratuit', 0, '/mois', '', 'Tier API gratuit', 0, 1),
(36, 18, 'Pay-as-you-go', 0, '/million tokens', 'à partir de', 'Pour la production', 1, 2),
(37, 19, 'Gratuit', 0, '/mois', '', 'Pour étudiants et open-source', 0, 1),
(38, 20, 'Gratuit', 0, '/mois', '', 'Open-source gratuit', 0, 1),
(39, 20, 'Premium', 5.99, '/mois', '', 'Corrections avancées', 1, 2),
(40, 21, 'Crédits', 10, '/100 crédits', '', 'Pay-as-you-go', 1, 1),
(41, 22, 'Basic', 10, '/mois', '', 'Pour débuter', 0, 1),
(42, 22, 'Standard', 30, '/mois', '', 'Pour les créatifs actifs', 1, 2),
(43, 22, 'Pro', 60, '/mois', '', 'Pour les professionnels', 0, 3),
(44, 23, 'Gratuit', 0, '/mois', '', '10 min/mois', 0, 1),
(45, 23, 'Starter', 5, '/mois', '', 'Pour les créateurs', 1, 2),
(46, 23, 'Creator', 22, '/mois', '', 'Pour les pros', 0, 3),
(47, 24, 'Gratuit', 0, '/mois', '', 'Pour étudiants et open-source', 0, 1),
(48, 24, 'Individual', 10, '/mois', '', 'Pour les développeurs', 1, 2),
(49, 24, 'Business', 19, '/mois', 'dès', 'Pour les équipes', 0, 3),
(50, 25, 'Inclus Creative Cloud', 54.99, '/mois', '', 'Tous les apps Adobe inclus', 1, 1),
(51, 26, 'Gratuit', 0, '/mois', '', '125 crédits offerts', 0, 1),
(52, 26, 'Standard', 15, '/mois', '', 'Pour les créateurs', 1, 2),
(53, 26, 'Pro', 35, '/mois', '', 'Pour les professionnels', 0, 3),
(54, 27, 'Gratuit', 0, '/mois', '', '250 crédits offerts', 0, 1),
(55, 27, 'Standard', 8, '/mois', '', 'Pour les créateurs', 1, 2),
(56, 28, 'Gratuit', 0, '/mois', '', '50 crédits/jour', 0, 1),
(57, 28, 'Pro', 10, '/mois', '', 'Pour les musiciens', 1, 2),
(58, 28, 'Premier', 30, '/mois', '', 'Pour les professionnels', 0, 3),
(59, 29, 'Gratuit', 0, '/mois', '', 'Crédits offerts', 0, 1),
(60, 29, 'Standard', 10, '/mois', '', 'Pour les musiciens', 1, 2),
(61, 30, 'Creator', 49, '/mois', '', 'Pour un utilisateur', 1, 1),
(62, 30, 'Teams', 125, '/mois', 'dès', 'Pour 3 utilisateurs', 0, 2),
(63, 31, 'Gratuit', 0, '/mois', '', '25 crédits/mois', 0, 1),
(64, 31, 'Individual', 20, '/mois', '', 'Pour les blogueurs', 1, 2),
(65, 31, 'Teams', 30, '/mois', 'dès', 'Pour les équipes', 0, 3),
(66, 32, 'Gratuit', 0, '/mois', '', '1h/mois', 0, 1),
(67, 32, 'Hobbyist', 24, '/mois', '', 'Pour les créateurs', 1, 2),
(68, 32, 'Creator', 40, '/mois', '', 'Pour les pros', 0, 3),
(69, 33, 'Pay-as-you-go', 0, '/million tokens', 'à partir de 0,50 $', 'Pour les développeurs', 1, 1),
(70, 34, 'Gratuit', 0, '/mois', '', 'Entièrement gratuit', 0, 1),
(71, 34, 'Plus', 20, '/mois', '', 'Fonctionnalités avancées', 1, 2),
(72, 35, 'Gratuit', 0, '/mois', '', 'Dans Edge et Windows', 0, 1),
(73, 36, 'Individual', 10, '/mois', '', 'Inclus dans Copilot', 1, 1),
(74, 37, 'Gratuit', 0, '/mois', '', 'Entièrement gratuit', 0, 1),
(75, 38, 'ChatGPT Plus', 20, '/mois', '', 'Inclus dans ChatGPT Plus', 1, 1),
(76, 39, 'Gratuit', 0, '/mois', '', '10 min/mois', 0, 1),
(77, 40, 'Gratuit', 0, '/mois', '', '1h/mois', 0, 1),
(78, 41, 'Essai gratuit', 0, '/mois', '', '25 images offertes', 0, 1),
(79, 42, 'Gratuit', 0, '/mois', '', '125 crédits offerts', 0, 1),
(80, 43, 'Gratuit', 0, '/mois', '', '50 crédits/jour', 0, 1),
(81, 44, 'Gratuit', 0, '/mois', '', 'Pages illimitées', 0, 1),
(82, 44, 'Plus', 10, '/mois', '', 'Avec l\'IA Notion', 1, 2),
(83, 45, 'Gratuit', 0, '/mois', '', '500 car/traduction', 0, 1),
(84, 46, 'Gratuit', 0, '/mois', '', '250 000 templates', 0, 1),
(85, 46, 'Pro', 15, '/mois', '', 'Éléments premium illimités', 1, 2),
(86, 47, 'Gratuit', 0, '/mois', '', 'Recherche illimitée', 0, 1),
(87, 48, 'Gratuit', 0, '/mois', '', 'Open-source et gratuit', 0, 1),
(88, 49, 'Gratuit', 0, '/mois', '', 'Dans Edge et Windows', 0, 1),
(89, 50, 'Gratuit', 0, '/mois', '', '25 crédits/mois', 0, 1);

-- --------------------------------------------------------

--
-- Structure de la table `tool_plan_features`
--

DROP TABLE IF EXISTS `tool_plan_features`;
CREATE TABLE IF NOT EXISTS `tool_plan_features` (
  `id` int NOT NULL AUTO_INCREMENT,
  `plan_id` int NOT NULL,
  `description` text NOT NULL,
  `sort_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_plan` (`plan_id`)
) ENGINE=InnoDB AUTO_INCREMENT=258 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `tool_plan_features`
--

INSERT INTO `tool_plan_features` (`id`, `plan_id`, `description`, `sort_order`) VALUES
(1, 1, 'Accès à GPT-3.5 illimité', 1),
(2, 1, 'Accès limité à GPT-4o', 2),
(3, 1, 'Génération d\'images DALL-E (limité)', 3),
(4, 2, 'Accès illimité à GPT-4o', 1),
(5, 2, 'Accès web en temps réel', 2),
(6, 2, 'Génération d\'images DALL-E 3 incluse', 3),
(7, 2, 'Mode vocal avancé', 4),
(8, 2, 'GPTs personnalisés', 5),
(9, 3, 'Tout du plan Plus', 1),
(10, 3, 'Espace de travail partagé', 2),
(11, 3, 'Données non utilisées pour l\'entraînement', 3),
(12, 4, 'Accès à Claude Haiku', 1),
(13, 4, 'Conversations avec quota quotidien', 2),
(14, 4, 'Contexte jusqu\'à 100K tokens', 3),
(15, 5, 'Accès prioritaire à Claude Opus & Sonnet', 1),
(16, 5, 'Contexte 200K tokens', 2),
(17, 5, '5x plus de messages qu\'en gratuit', 3),
(18, 5, 'Nouvelles fonctionnalités en avant-première', 4),
(19, 6, 'Tout du plan Pro', 1),
(20, 6, 'Espace de travail d\'équipe', 2),
(21, 6, 'Données non utilisées pour l\'entraînement', 3),
(22, 7, 'Gemini 1.0 Pro gratuit', 1),
(23, 7, 'Intégration Gmail & Docs', 2),
(24, 7, 'Génération d\'images de base', 3),
(25, 8, 'Gemini 1.5 Pro (modèle avancé)', 1),
(26, 8, 'Google One 2 To inclus', 2),
(27, 8, 'Intégration complète Google Workspace', 3),
(28, 8, 'Analyse de fichiers PDF et images', 4),
(29, 9, 'Corrections orthographiques de base', 1),
(30, 9, 'Détection des fautes grammaticales', 2),
(31, 10, 'Suggestions de style avancées', 1),
(32, 10, 'Détection du ton et de la clarté', 2),
(33, 10, 'Vérification du plagiat', 3),
(34, 10, 'Assistant de rédaction IA', 4),
(35, 11, 'Tout du plan Premium', 1),
(36, 11, 'Console d\'administration équipe', 2),
(37, 11, 'Statistiques d\'utilisation', 3),
(38, 12, '250 000 templates gratuits', 1),
(39, 12, '100 Go de stockage cloud', 2),
(40, 12, 'Collaboration en temps réel', 3),
(41, 13, 'Éléments et photos premium illimités', 1),
(42, 13, 'Suppression de fond IA', 2),
(43, 13, 'Redimensionnement magique', 3),
(44, 13, 'Générateur d\'images IA (Text to Image)', 4),
(45, 14, 'Tout du plan Pro', 1),
(46, 14, 'Dossiers partagés et brand kit', 2),
(47, 15, 'Pages illimitées', 1),
(48, 15, '5 espaces de travail invités', 2),
(49, 15, 'Blocs basiques', 3),
(50, 16, 'Tout en illimité', 1),
(51, 16, 'IA Notion intégrée', 2),
(52, 16, 'Historique de versions illimité', 3),
(53, 17, 'Tout du plan Plus', 1),
(54, 17, 'Permissions avancées', 2),
(55, 17, 'Intégrations SAML SSO', 3),
(56, 18, 'Recherche web IA illimitée', 1),
(57, 18, 'Sources toujours citées', 2),
(58, 18, 'Modèle de base', 3),
(59, 19, 'Accès à GPT-4o, Claude et Gemini', 1),
(60, 19, '300 requêtes Pro par jour', 2),
(61, 19, 'Chargement de fichiers', 3),
(62, 19, 'Mode Focus pour la recherche approfondie', 4),
(63, 20, '500 caractères par traduction', 1),
(64, 20, '31 langues supportées', 2),
(65, 21, 'Textes illimités jusqu\'à 5 Mo', 1),
(66, 21, '3 documents/mois traduits', 2),
(67, 22, 'Documents illimités', 1),
(68, 22, 'API disponible', 2),
(69, 22, 'Glossaire personnalisé', 3),
(70, 23, '2 000 mots/mois', 1),
(71, 23, 'Accès à 90+ templates', 2),
(72, 24, 'Mots illimités', 1),
(73, 24, 'Voix de marque personnalisée', 2),
(74, 24, 'Projets et dossiers illimités', 3),
(75, 25, 'Accès à tous les modèles publics', 1),
(76, 25, 'Spaces communautaires', 2),
(77, 25, 'Datasets et benchmarks', 3),
(78, 26, 'ZeroGPU pour inférences accélérées', 1),
(79, 26, 'Spaces privés', 2),
(80, 27, 'GPT-4 dans Edge et Bing', 1),
(81, 27, 'Génération d\'images Bing Image Creator', 2),
(82, 28, 'Copilot dans Word, Excel, PowerPoint', 1),
(83, 28, 'Copilot dans Teams et Outlook', 2),
(84, 28, 'Résumés de réunions automatiques', 3),
(85, 29, 'Assistant dans WhatsApp et Instagram', 1),
(86, 29, 'Génération d\'images Imagine', 2),
(87, 29, 'Recherche web intégrée', 3),
(88, 30, 'Accès à tous les modèles Mistral', 1),
(89, 30, 'Hébergé en Europe (RGPD)', 2),
(90, 30, 'Contexte jusqu\'à 32K tokens', 3),
(91, 31, 'Modèles Llama, Mistral, Gemma...', 1),
(92, 31, 'Exécution 100% locale', 2),
(93, 31, 'API REST locale compatible OpenAI', 3),
(94, 31, 'Aucune limite d\'utilisation', 4),
(95, 32, 'Interface graphique intuitive', 1),
(96, 32, 'Téléchargement automatique depuis Hugging Face', 2),
(97, 32, 'Serveur API local compatible OpenAI', 3),
(98, 33, 'Accès à l\'API Gemini (quota mensuel)', 1),
(99, 33, 'Playground multi-modal', 2),
(100, 33, 'Export vers Google Cloud', 3),
(101, 34, 'Accès aux modèles expérimentaux', 1),
(102, 34, 'Test des dernières IA de Perplexity', 2),
(103, 35, 'Accès à Mistral 7B et Mixtral', 1),
(104, 35, '1 million de tokens offerts/mois', 2),
(105, 36, 'Mistral Large et Mistral Medium', 1),
(106, 36, 'Tarification à l\'usage', 2),
(107, 36, 'SLA de disponibilité garanti', 3),
(108, 37, '2 000 complétions de code par mois', 1),
(109, 37, '50 messages Copilot Chat par mois', 2),
(110, 37, 'Accès dans VS Code', 3),
(111, 38, 'Correction de 30+ langues', 1),
(112, 38, 'Extension navigateur gratuite', 2),
(113, 39, 'Détection de ponctuation avancée', 1),
(114, 39, 'Style et suggestions de reformulation', 2),
(115, 39, 'Détection du registre de langage', 3),
(116, 40, 'Accès à Stable Diffusion XL', 1),
(117, 40, 'Paramètres avancés (steps, CFG, seed)', 2),
(118, 40, 'Styles et modèles communautaires', 3),
(119, 41, '200 images par mois (Fast)', 1),
(120, 41, 'Accès à toutes les versions du modèle', 2),
(121, 42, '15h de génération Fast par mois', 1),
(122, 42, 'Mode Relax illimité', 2),
(123, 42, 'Usage commercial inclus', 3),
(124, 43, '30h de génération Fast par mois', 1),
(125, 43, 'Mode Stealth (images privées)', 2),
(126, 43, '12 générations en parallèle', 3),
(127, 44, '10 minutes de génération par mois', 1),
(128, 44, 'Accès à 10+ voix prédéfinies', 2),
(129, 45, '30 minutes par mois', 1),
(130, 45, 'Clonage de voix instantané', 2),
(131, 46, '100 minutes par mois', 1),
(132, 46, '30 voix clonées', 2),
(133, 46, '29 langues', 3),
(134, 47, '2 000 complétions par mois', 1),
(135, 47, '50 messages Copilot Chat', 2),
(136, 48, 'Complétions illimitées', 1),
(137, 48, 'Copilot Chat dans tous les IDEs', 2),
(138, 48, 'Support multi-langages avancé', 3),
(139, 49, 'Tout du plan Individual', 1),
(140, 49, 'Console d\'administration équipe', 2),
(141, 49, 'Politique de confidentialité renforcée', 3),
(142, 50, 'Générateur d\'images dans Photoshop', 1),
(143, 50, 'Remplissage génératif dans Illustrator', 2),
(144, 50, 'Images commercialement sûres', 3),
(145, 50, 'Accès à tous les apps Adobe Creative', 4),
(146, 51, '125 crédits offerts', 1),
(147, 51, 'Génération vidéo Gen-2', 2),
(148, 52, '625 crédits/mois', 1),
(149, 52, 'Vidéos sans filigrane', 2),
(150, 52, 'Résolution HD', 3),
(151, 53, '2 250 crédits/mois', 1),
(152, 53, 'Effets avancés Gen-3', 2),
(153, 53, 'Vidéos 4K', 3),
(154, 54, '250 crédits offerts', 1),
(155, 54, 'Génération vidéo courte', 2),
(156, 55, '700 crédits/mois', 1),
(157, 55, 'Vidéos sans filigrane', 2),
(158, 55, 'Styles vidéo avancés', 3),
(159, 56, '50 crédits par jour (~10 chansons)', 1),
(160, 56, 'Accès à tous les genres', 2),
(161, 57, '2 500 crédits/mois', 1),
(162, 57, 'Usage commercial autorisé', 2),
(163, 57, 'Génération sans file d\'attente', 3),
(164, 58, '10 000 crédits/mois', 1),
(165, 58, 'Priorité maximale', 2),
(166, 58, 'Téléchargement en haute qualité', 3),
(167, 59, 'Crédits offerts à l\'inscription', 1),
(168, 59, 'Accès à tous les styles musicaux', 2),
(169, 60, '1 200 crédits/mois', 1),
(170, 60, 'Usage commercial autorisé', 2),
(171, 60, 'Téléchargements illimités', 3),
(172, 61, '1 utilisateur', 1),
(173, 61, 'Génération de contenu long format', 2),
(174, 61, '50+ templates marketing', 3),
(175, 61, 'Voix de marque personnalisée', 4),
(176, 62, 'Jusqu\'à 3 utilisateurs', 1),
(177, 62, 'Espaces de travail partagés', 2),
(178, 62, 'Collaboration en temps réel', 3),
(179, 63, '25 crédits/mois', 1),
(180, 63, 'Accès à Chatsonic', 2),
(181, 64, 'Crédits illimités', 1),
(182, 64, 'Articles SEO longs format', 2),
(183, 64, 'Intégration Surfer SEO', 3),
(184, 65, 'Tout du plan Individual', 1),
(185, 65, 'Espaces de travail partagés', 2),
(186, 66, '1h de transcription par mois', 1),
(187, 66, 'Découpage vidéo basique', 2),
(188, 67, '10h de transcription par mois', 1),
(189, 67, 'Suppression des mots de remplissage', 2),
(190, 67, 'Export sans filigrane', 3),
(191, 68, 'Transcription illimitée', 1),
(192, 68, 'Studio voix IA', 2),
(193, 68, 'Effets vidéo avancés', 3),
(194, 69, 'GPT-4o : 5 $/million de tokens (input)', 1),
(195, 69, 'GPT-4o mini : 0,15 $/million de tokens', 2),
(196, 69, 'DALL-E 3 : 0,04 $/image', 3),
(197, 69, 'Whisper (transcription) inclus', 4),
(198, 70, 'Upload de vos propres documents', 1),
(199, 70, 'Questions sur vos PDFs et notes', 2),
(200, 70, 'Génération de podcasts audio', 3),
(201, 71, 'Notebooks plus volumineux', 1),
(202, 71, 'Partage et collaboration', 2),
(203, 71, 'Fonctionnalités avancées d\'analyse', 3),
(204, 72, 'GPT-4 dans Bing et Edge', 1),
(205, 72, 'Génération d\'images gratuite', 2),
(206, 72, 'Résumés de pages web', 3),
(207, 73, 'Chat avec votre code dans VS Code', 1),
(208, 73, 'Explications et débogage IA', 2),
(209, 73, 'Génération de tests unitaires', 3),
(210, 74, 'Stable Diffusion XL via interfaces web', 1),
(211, 74, 'Paramètres de génération avancés', 2),
(212, 74, 'Modèles communautaires variés', 3),
(213, 75, 'DALL-E 3 dans ChatGPT', 1),
(214, 75, 'Descriptions textuelles précises', 2),
(215, 75, 'Styles variés (photo, illustration...)', 3),
(216, 76, '10 minutes de génération audio/mois', 1),
(217, 76, '10+ voix prédéfinies', 2),
(218, 76, '29 langues supportées', 3),
(219, 77, '1h de transcription par mois', 1),
(220, 77, 'Découpage vidéo par texte', 2),
(221, 77, 'Export avec filigrane', 3),
(222, 78, '25 images de haute qualité', 1),
(223, 78, 'Accès à toutes les fonctionnalités', 2),
(224, 78, 'Images publiques dans la galerie', 3),
(225, 79, '125 crédits offerts à l\'inscription', 1),
(226, 79, 'Génération vidéo Gen-2', 2),
(227, 79, 'Filigrane Runway présent', 3),
(228, 80, '50 crédits par jour', 1),
(229, 80, 'Tous les genres musicaux', 2),
(230, 80, 'Usage non commercial uniquement', 3),
(231, 81, 'Pages et bases de données illimitées', 1),
(232, 81, '100 Mo de stockage fichiers', 2),
(233, 81, '5 espaces invités', 3),
(234, 82, 'Tout illimité', 1),
(235, 82, 'IA Notion intégrée', 2),
(236, 82, 'Historique de versions illimité', 3),
(237, 83, '500 caractères par traduction', 1),
(238, 83, '31 langues supportées', 2),
(239, 83, 'Extension navigateur gratuite', 3),
(240, 84, '250 000 templates gratuits', 1),
(241, 84, '100 Go de stockage', 2),
(242, 84, 'Collaboration en temps réel', 3),
(243, 85, 'Éléments et photos premium illimités', 1),
(244, 85, 'Suppression de fond IA', 2),
(245, 85, 'Redimensionnement magique', 3),
(246, 86, 'Recherche IA illimitée', 1),
(247, 86, 'Sources toujours citées', 2),
(248, 86, '5 recherches Pro par jour', 3),
(249, 87, 'Modèle Llama 3 (8B et 70B)', 1),
(250, 87, 'Licence open-source commerciale', 2),
(251, 87, 'Déploiement local ou cloud possible', 3),
(252, 88, 'GPT-4 dans Edge et Windows', 1),
(253, 88, 'Génération d\'images Bing', 2),
(254, 88, 'Résumés de pages web', 3),
(255, 89, '25 crédits par mois', 1),
(256, 89, 'Accès à Chatsonic', 2),
(257, 89, '10 articles/mois', 3);

-- --------------------------------------------------------

--
-- Structure de la table `tool_social_links`
--

DROP TABLE IF EXISTS `tool_social_links`;
CREATE TABLE IF NOT EXISTS `tool_social_links` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tool_id` int NOT NULL,
  `label` varchar(100) NOT NULL,
  `url` varchar(500) NOT NULL,
  PRIMARY KEY (`id`),
  KEY `idx_tool` (`tool_id`)
) ENGINE=InnoDB AUTO_INCREMENT=103 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `tool_social_links`
--

INSERT INTO `tool_social_links` (`id`, `tool_id`, `label`, `url`) VALUES
(1, 1, 'Twitter / X', 'https://twitter.com/OpenAI'),
(2, 1, 'YouTube', 'https://youtube.com/@OpenAI'),
(3, 1, 'LinkedIn', 'https://linkedin.com/company/openai'),
(4, 2, 'Twitter / X', 'https://twitter.com/AnthropicAI'),
(5, 2, 'LinkedIn', 'https://linkedin.com/company/anthropicresearch'),
(6, 2, 'GitHub', 'https://github.com/anthropics'),
(7, 3, 'Twitter / X', 'https://twitter.com/GoogleDeepMind'),
(8, 3, 'YouTube', 'https://youtube.com/@Google'),
(9, 4, 'Twitter / X', 'https://twitter.com/Grammarly'),
(10, 4, 'LinkedIn', 'https://linkedin.com/company/grammarly'),
(11, 4, 'YouTube', 'https://youtube.com/@Grammarly'),
(12, 5, 'Twitter / X', 'https://twitter.com/canva'),
(13, 5, 'Instagram', 'https://instagram.com/canva'),
(14, 5, 'YouTube', 'https://youtube.com/@canva'),
(15, 6, 'Twitter / X', 'https://twitter.com/NotionHQ'),
(16, 6, 'YouTube', 'https://youtube.com/@notion'),
(17, 7, 'Twitter / X', 'https://twitter.com/perplexity_ai'),
(18, 7, 'LinkedIn', 'https://linkedin.com/company/perplexity-ai'),
(19, 8, 'Twitter / X', 'https://twitter.com/DeepLcom'),
(20, 8, 'LinkedIn', 'https://linkedin.com/company/deepl'),
(21, 9, 'Twitter / X', 'https://twitter.com/copy_ai'),
(22, 9, 'YouTube', 'https://youtube.com/@copyai'),
(23, 10, 'Twitter / X', 'https://twitter.com/huggingface'),
(24, 10, 'GitHub', 'https://github.com/huggingface'),
(25, 10, 'LinkedIn', 'https://linkedin.com/company/huggingface'),
(26, 11, 'Twitter / X', 'https://twitter.com/Microsoft'),
(27, 11, 'YouTube', 'https://youtube.com/@Microsoft'),
(28, 12, 'Twitter / X', 'https://twitter.com/MetaAI'),
(29, 12, 'Instagram', 'https://instagram.com/metaai'),
(30, 13, 'Twitter / X', 'https://twitter.com/MistralAI'),
(31, 13, 'GitHub', 'https://github.com/mistralai'),
(32, 13, 'LinkedIn', 'https://linkedin.com/company/mistral-ai'),
(33, 14, 'Twitter / X', 'https://twitter.com/ollama_ai'),
(34, 14, 'GitHub', 'https://github.com/jmorganca/ollama'),
(35, 15, 'Twitter / X', 'https://twitter.com/LMStudioAI'),
(36, 15, 'GitHub', 'https://github.com/lmstudio-ai'),
(37, 16, 'Twitter / X', 'https://twitter.com/GoogleDeepMind'),
(38, 16, 'GitHub', 'https://github.com/google-deepmind'),
(39, 17, 'Twitter / X', 'https://twitter.com/perplexity_ai'),
(40, 18, 'Twitter / X', 'https://twitter.com/MistralAI'),
(41, 18, 'GitHub', 'https://github.com/mistralai'),
(42, 19, 'Twitter / X', 'https://twitter.com/github'),
(43, 19, 'YouTube', 'https://youtube.com/@GitHub'),
(44, 20, 'Twitter / X', 'https://twitter.com/LanguageTool'),
(45, 20, 'GitHub', 'https://github.com/languagetool-org'),
(46, 21, 'Twitter / X', 'https://twitter.com/StabilityAI'),
(47, 21, 'GitHub', 'https://github.com/Stability-AI'),
(48, 22, 'Twitter / X', 'https://twitter.com/midjourney'),
(49, 22, 'Discord', 'https://discord.gg/midjourney'),
(50, 22, 'Instagram', 'https://instagram.com/midjourney'),
(51, 23, 'Twitter / X', 'https://twitter.com/elevenlabsio'),
(52, 23, 'LinkedIn', 'https://linkedin.com/company/eleven-labs'),
(53, 23, 'YouTube', 'https://youtube.com/@ElevenLabsio'),
(54, 24, 'Twitter / X', 'https://twitter.com/github'),
(55, 24, 'YouTube', 'https://youtube.com/@GitHub'),
(56, 24, 'LinkedIn', 'https://linkedin.com/company/github'),
(57, 25, 'Twitter / X', 'https://twitter.com/Adobe'),
(58, 25, 'Instagram', 'https://instagram.com/adobe'),
(59, 25, 'YouTube', 'https://youtube.com/@Adobe'),
(60, 26, 'Twitter / X', 'https://twitter.com/runwayml'),
(61, 26, 'Instagram', 'https://instagram.com/runwayml'),
(62, 26, 'YouTube', 'https://youtube.com/@runwayml'),
(63, 27, 'Twitter / X', 'https://twitter.com/pika_labs'),
(64, 27, 'Instagram', 'https://instagram.com/pika.art'),
(65, 28, 'Twitter / X', 'https://twitter.com/suno_ai_'),
(66, 28, 'Discord', 'https://discord.gg/suno'),
(67, 29, 'Twitter / X', 'https://twitter.com/udiomusic'),
(68, 29, 'Discord', 'https://discord.gg/udio'),
(69, 30, 'Twitter / X', 'https://twitter.com/JasperAI'),
(70, 30, 'LinkedIn', 'https://linkedin.com/company/heyjasperai'),
(71, 30, 'YouTube', 'https://youtube.com/@JasperAI'),
(72, 31, 'Twitter / X', 'https://twitter.com/WriteSonic'),
(73, 31, 'YouTube', 'https://youtube.com/@WriteSonic'),
(74, 32, 'Twitter / X', 'https://twitter.com/DescriptApp'),
(75, 32, 'YouTube', 'https://youtube.com/@Descript'),
(76, 33, 'Twitter / X', 'https://twitter.com/OpenAI'),
(77, 33, 'GitHub', 'https://github.com/openai'),
(78, 34, 'Twitter / X', 'https://twitter.com/GoogleDeepMind'),
(79, 34, 'YouTube', 'https://youtube.com/@Google'),
(80, 35, 'Twitter / X', 'https://twitter.com/Microsoft'),
(81, 36, 'Twitter / X', 'https://twitter.com/github'),
(82, 36, 'YouTube', 'https://youtube.com/@GitHub'),
(83, 37, 'Twitter / X', 'https://twitter.com/StabilityAI'),
(84, 37, 'GitHub', 'https://github.com/Stability-AI/stablediffusion'),
(85, 38, 'Twitter / X', 'https://twitter.com/OpenAI'),
(86, 39, 'Twitter / X', 'https://twitter.com/elevenlabsio'),
(87, 40, 'Twitter / X', 'https://twitter.com/DescriptApp'),
(88, 41, 'Twitter / X', 'https://twitter.com/midjourney'),
(89, 41, 'Discord', 'https://discord.gg/midjourney'),
(90, 42, 'Twitter / X', 'https://twitter.com/runwayml'),
(91, 43, 'Twitter / X', 'https://twitter.com/suno_ai_'),
(92, 43, 'Discord', 'https://discord.gg/suno'),
(93, 44, 'Twitter / X', 'https://twitter.com/NotionHQ'),
(94, 44, 'YouTube', 'https://youtube.com/@notion'),
(95, 45, 'Twitter / X', 'https://twitter.com/DeepLcom'),
(96, 46, 'Twitter / X', 'https://twitter.com/canva'),
(97, 46, 'Instagram', 'https://instagram.com/canva'),
(98, 47, 'Twitter / X', 'https://twitter.com/perplexity_ai'),
(99, 48, 'Twitter / X', 'https://twitter.com/MetaAI'),
(100, 48, 'GitHub', 'https://github.com/meta-llama'),
(101, 49, 'Twitter / X', 'https://twitter.com/Microsoft'),
(102, 50, 'Twitter / X', 'https://twitter.com/WriteSonic');

-- --------------------------------------------------------

--
-- Structure de la table `tool_suggestions`
--

DROP TABLE IF EXISTS `tool_suggestions`;
CREATE TABLE IF NOT EXISTS `tool_suggestions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int DEFAULT NULL,
  `name_outil` varchar(200) NOT NULL,
  `tool_url` varchar(500) NOT NULL,
  `description` text,
  `category` varchar(255) DEFAULT NULL,
  `pricing` varchar(100) DEFAULT NULL,
  `status` varchar(50) NOT NULL DEFAULT 'pending',
  `ai_score` int DEFAULT NULL,
  `ai_verdict` varchar(50) DEFAULT NULL,
  `ai_reason` text,
  `ai_real_desc` text,
  `ai_sources` text,
  `ai_checked_at` datetime DEFAULT NULL,
  `reviewed_by` int DEFAULT NULL,
  `reviewed_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `agent_analysis` longtext,
  `agent_score` int DEFAULT NULL,
  `agent_recommendation` varchar(20) DEFAULT NULL,
  `agent_analyzed_at` datetime DEFAULT NULL,
  `submitter_name` varchar(150) DEFAULT NULL,
  `submitter_email` varchar(150) DEFAULT NULL,
  `long_description` text,
  PRIMARY KEY (`id`),
  KEY `reviewed_by` (`reviewed_by`),
  KEY `idx_status` (`status`),
  KEY `idx_user` (`user_id`)
) ENGINE=InnoDB AUTO_INCREMENT=4 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `tool_suggestions`
--


-- --------------------------------------------------------

--
-- Structure de la table `tool_weekly_stats`
--

DROP TABLE IF EXISTS `tool_weekly_stats`;
CREATE TABLE IF NOT EXISTS `tool_weekly_stats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tool_id` int NOT NULL,
  `week` date NOT NULL,
  `views` int DEFAULT '0',
  `saves` int DEFAULT '0',
  `rating` float DEFAULT '0',
  PRIMARY KEY (`id`),
  UNIQUE KEY `unique_tool_week` (`tool_id`,`week`)
) ENGINE=InnoDB AUTO_INCREMENT=51 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `tool_weekly_stats`
--

INSERT INTO `tool_weekly_stats` (`id`, `tool_id`, `week`, `views`, `saves`, `rating`) VALUES
(1, 1, '2026-06-01', 2442, 256, 4.4),
(2, 33, '2026-06-01', 3768, 175, 4.7),
(3, 38, '2026-06-01', 1542, 497, 4.5),
(4, 2, '2026-06-01', 3676, 491, 3.5),
(5, 3, '2026-06-01', 2486, 248, 4.2),
(6, 16, '2026-06-01', 1637, 518, 4.7),
(7, 34, '2026-06-01', 1882, 167, 3.7),
(8, 13, '2026-06-01', 4365, 265, 3.9),
(9, 18, '2026-06-01', 4408, 111, 4.5),
(10, 21, '2026-06-01', 782, 194, 3.8),
(11, 22, '2026-06-01', 1604, 398, 4.5),
(12, 19, '2026-06-01', 1236, 528, 3.8),
(13, 24, '2026-06-01', 1588, 388, 4.3),
(14, 36, '2026-06-01', 3674, 187, 5),
(15, 7, '2026-06-01', 1110, 437, 4.1),
(16, 17, '2026-06-01', 3611, 362, 4.7),
(17, 47, '2026-06-01', 914, 114, 4),
(18, 23, '2026-06-01', 1627, 253, 3.8),
(19, 39, '2026-06-01', 3486, 125, 4.3),
(20, 6, '2026-06-01', 983, 79, 4.9),
(21, 44, '2026-06-01', 2522, 408, 3.6),
(22, 5, '2026-06-01', 1227, 405, 3.5),
(23, 46, '2026-06-01', 4118, 300, 4.7),
(24, 25, '2026-06-01', 2338, 510, 3.8),
(25, 26, '2026-06-01', 1916, 100, 4.2),
(26, 42, '2026-06-01', 4192, 189, 4.4),
(27, 4, '2026-06-01', 1612, 311, 4.7),
(28, 20, '2026-06-01', 1797, 193, 4.2),
(29, 8, '2026-06-01', 2248, 453, 4.6),
(30, 45, '2026-06-01', 1365, 498, 4.8),
(31, 10, '2026-06-01', 2505, 545, 4.2),
(32, 14, '2026-06-01', 1597, 61, 3.9),
(33, 15, '2026-06-01', 2109, 113, 4.1),
(34, 37, '2026-06-01', 3605, 343, 4.4),
(35, 12, '2026-06-01', 1521, 283, 4.4),
(36, 48, '2026-06-01', 2340, 341, 4.3),
(37, 11, '2026-06-01', 4181, 50, 3.9),
(38, 35, '2026-06-01', 1354, 219, 3.6),
(39, 49, '2026-06-01', 1435, 60, 4.1),
(40, 27, '2026-06-01', 4266, 303, 4.6),
(41, 28, '2026-06-01', 577, 536, 4.7),
(42, 43, '2026-06-01', 1005, 151, 4.5),
(43, 29, '2026-06-01', 2863, 66, 4.1),
(44, 9, '2026-06-01', 3908, 95, 4.8),
(45, 41, '2026-06-01', 1375, 249, 4),
(46, 30, '2026-06-01', 2480, 280, 4.7),
(47, 31, '2026-06-01', 3292, 71, 3.7),
(48, 50, '2026-06-01', 2396, 54, 4.4),
(49, 32, '2026-06-01', 874, 347, 4.5),
(50, 40, '2026-06-01', 3239, 221, 4.5);

-- --------------------------------------------------------

--
-- Structure de la table `tool_who_is_using`
--

DROP TABLE IF EXISTS `tool_who_is_using`;
CREATE TABLE IF NOT EXISTS `tool_who_is_using` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tool_id` int NOT NULL,
  `title` varchar(200) NOT NULL,
  `description` text,
  `is_uncommon` tinyint(1) DEFAULT '0',
  `sort_order` int DEFAULT '0',
  PRIMARY KEY (`id`),
  KEY `idx_tool` (`tool_id`)
) ENGINE=InnoDB AUTO_INCREMENT=158 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

--
-- Déchargement des données de la table `tool_who_is_using`
--

INSERT INTO `tool_who_is_using` (`id`, `tool_id`, `title`, `description`, `is_uncommon`, `sort_order`) VALUES
(1, 1, 'Rédacteurs & Copywriters', 'Génèrent articles, emails et contenus marketing en quelques secondes.', 0, 1),
(2, 1, 'Développeurs', 'Déboguent, expliquent et génèrent du code.', 0, 2),
(3, 1, 'Étudiants & Chercheurs', 'Résument des documents et préparent leurs travaux.', 0, 3),
(4, 1, 'Entrepreneurs', 'Rédigent business plans, pitchs et emails professionnels.', 0, 4),
(5, 1, 'Avocats & Juristes', 'Analysent des contrats et rédigent des courriers juridiques.', 1, 5),
(6, 2, 'Analystes & Consultants', 'Analysent de longs rapports et extraient des insights clés.', 0, 1),
(7, 2, 'Auteurs & Romanciers', 'Rédigent et retravaillent de longs manuscrits.', 0, 2),
(8, 2, 'Équipes Legal & Compliance', 'Analysent des contrats complexes et rédigent des documents juridiques.', 0, 3),
(9, 2, 'Développeurs IA', 'Intègrent Claude via API pour des applications fiables.', 1, 4),
(10, 3, 'Utilisateurs Google Workspace', 'Intègrent l\'IA directement dans leur flux Gmail et Docs.', 0, 1),
(11, 3, 'Créateurs de contenu', 'Génèrent idées, scripts et descriptions pour YouTube.', 0, 2),
(12, 3, 'Enseignants', 'Créent des supports pédagogiques et des quiz automatiquement.', 0, 3),
(13, 3, 'Chercheurs', 'Analysent des données multimodales (texte + images).', 1, 4),
(14, 4, 'Professionnels en entreprise', 'Améliorent leurs emails, rapports et présentations.', 0, 1),
(15, 4, 'Étudiants', 'Vérifient et améliorent leurs dissertations et travaux.', 0, 2),
(16, 4, 'Blogueurs & Auteurs', 'Corrigent et perfectionnent leurs articles avant publication.', 0, 3),
(17, 4, 'Non-anglophones', 'Renforcent leur maîtrise de l\'anglais écrit.', 1, 4),
(18, 5, 'Petits Entrepreneurs', 'Créent des visuels professionnels sans designer.', 0, 1),
(19, 5, 'Community Managers', 'Produisent des posts réseaux sociaux rapidement.', 0, 2),
(20, 5, 'Enseignants', 'Conçoivent des présentations et supports visuels.', 0, 3),
(21, 5, 'Étudiants', 'Réalisent des présentations soignées pour leurs cours.', 0, 4),
(22, 6, 'Startups & PME', 'Centralisent documentation, projets et notes d\'équipe.', 0, 1),
(23, 6, 'Freelances', 'Gèrent leurs projets, clients et factures en un seul endroit.', 0, 2),
(24, 6, 'Étudiants', 'Organisent leurs notes de cours et plannings.', 0, 3),
(25, 6, 'Chefs de projet', 'Suivent les tâches et créent des roadmaps facilement.', 1, 4),
(26, 7, 'Journalistes', 'Vérifient les faits et trouvent des sources fiables rapidement.', 0, 1),
(27, 7, 'Chercheurs', 'Obtiennent des réponses sourcées sur des sujets complexes.', 0, 2),
(28, 7, 'Étudiants', 'Trouvent des informations fiables pour leurs travaux.', 0, 3),
(29, 7, 'Curieux & autodidactes', 'Apprennent sur n\'importe quel sujet avec des sources vérifiées.', 1, 4),
(30, 8, 'Traducteurs professionnels', 'Accélèrent leur travail avec des traductions de qualité.', 0, 1),
(31, 8, 'Entreprises internationales', 'Traduisent des documents internes et commerciaux.', 0, 2),
(32, 8, 'Étudiants en langues', 'Traduisent des textes complexes pour apprendre.', 0, 3),
(33, 8, 'Développeurs', 'Intègrent DeepL API dans leurs applications.', 1, 4),
(34, 9, 'Marketeurs', 'Génèrent des textes publicitaires et posts en quelques clics.', 0, 1),
(35, 9, 'Entrepreneurs', 'Créent rapidement des pages de vente et emails de prospection.', 0, 2),
(36, 9, 'Agences de communication', 'Produisent du contenu en volume pour leurs clients.', 1, 3),
(37, 10, 'Chercheurs en IA', 'Partagent et testent leurs modèles open-source.', 0, 1),
(38, 10, 'Développeurs ML', 'Accèdent à des milliers de modèles prêts à l\'emploi.', 0, 2),
(39, 10, 'Étudiants en IA', 'Apprennent le machine learning sur des modèles réels.', 0, 3),
(40, 10, 'Entreprises Tech', 'Intègrent des modèles open-source dans leurs produits.', 1, 4),
(41, 11, 'Utilisateurs Microsoft 365', 'Automatisent tâches dans Word, Excel et PowerPoint.', 0, 1),
(42, 11, 'Professionnels en entreprise', 'Rédigent des emails et résumés de réunions dans Teams.', 0, 2),
(43, 11, 'PME sous Windows', 'Profitent de l\'IA sans changer d\'outils.', 0, 3),
(44, 12, 'Utilisateurs WhatsApp', 'Posent des questions à l\'IA directement dans leurs chats.', 0, 1),
(45, 12, 'Utilisateurs Instagram', 'Génèrent des images IA dans les stories et DMs.', 0, 2),
(46, 12, 'Grand public', 'Accèdent à l\'IA sans créer de nouveau compte.', 0, 3),
(47, 13, 'Développeurs soucieux de la vie privée', 'Utilisent un chatbot open-source sans tracking.', 0, 1),
(48, 13, 'Entreprises européennes', 'Profitent d\'un modèle hébergé en Europe (RGPD).', 0, 2),
(49, 13, 'Chercheurs', 'Testent les modèles Mistral directement.', 0, 3),
(50, 14, 'Développeurs', 'Intègrent des LLMs locaux dans leurs applications.', 0, 1),
(51, 14, 'Professionnels de la sécurité', 'Utilisent l\'IA sans envoyer de données sensibles.', 0, 2),
(52, 14, 'Passionnés de technologie', 'Expérimentent les derniers modèles open-source.', 0, 3),
(53, 15, 'Développeurs débutants en IA', 'Découvrent les LLMs avec une interface graphique.', 0, 1),
(54, 15, 'Créateurs de contenu', 'Utilisent l\'IA localement sans coût ni abonnement.', 0, 2),
(55, 15, 'Chercheurs', 'Testent différents modèles rapidement.', 1, 3),
(56, 16, 'Développeurs', 'Prototypent des apps IA avec l\'API Gemini gratuite.', 0, 1),
(57, 16, 'Étudiants en informatique', 'Apprennent à intégrer des LLMs dans leurs projets.', 0, 2),
(58, 16, 'Makers & Indie hackers', 'Construisent des outils IA sans budget API.', 0, 3),
(59, 17, 'Passionnés d\'IA', 'Testent les derniers modèles expérimentaux.', 0, 1),
(60, 17, 'Chercheurs', 'Évaluent les capacités des nouveaux modèles.', 0, 2),
(61, 18, 'Startups', 'Construisent des produits IA avec un budget limité.', 0, 1),
(62, 18, 'Développeurs freelance', 'Intègrent l\'IA dans leurs projets clients.', 0, 2),
(63, 18, 'Étudiants en informatique', 'Apprennent l\'intégration d\'API IA.', 0, 3),
(64, 19, 'Étudiants en programmation', 'Bénéficient de suggestions de code intelligentes gratuitement.', 0, 1),
(65, 19, 'Contributeurs open-source', 'Accélèrent leurs contributions grâce à l\'IA.', 0, 2),
(66, 20, 'Étudiants', 'Corrigent leurs travaux dans toutes les langues.', 0, 1),
(67, 20, 'Professionnels multilingues', 'Rédigent correctement en plusieurs langues.', 0, 2),
(68, 20, 'Blogueurs & Auteurs', 'Publient des textes sans fautes.', 0, 3),
(69, 21, 'Designers Graphiques', 'Génèrent des images de référence et des concepts.', 0, 1),
(70, 21, 'Développeurs', 'Intègrent Stable Diffusion via l\'API DreamStudio.', 0, 2),
(71, 21, 'Créateurs de contenu', 'Produisent des visuels originaux pour leurs projets.', 1, 3),
(72, 22, 'Designers Graphiques', 'Créent des visuels et illustrations uniques.', 0, 1),
(73, 22, 'Directeurs Artistiques', 'Génèrent des moodboards et concepts pour leurs clients.', 0, 2),
(74, 22, 'Game Designers', 'Conçoivent des personnages et environnements de jeux.', 0, 3),
(75, 22, 'Marketeurs', 'Produisent des visuels pour publicités et réseaux sociaux.', 0, 4),
(76, 22, 'Architectes', 'Visualisent des concepts architecturaux.', 1, 5),
(77, 23, 'Podcasteurs', 'Créent des narrations audio ultra-réalistes.', 0, 1),
(78, 23, 'Créateurs YouTube', 'Génèrent des voix-off pour leurs vidéos.', 0, 2),
(79, 23, 'Développeurs', 'Intègrent la synthèse vocale dans leurs applications.', 0, 3),
(80, 23, 'Éditeurs de contenu', 'Produisent des audiobooks rapidement.', 1, 4),
(81, 24, 'Développeurs Full-Stack', 'Accélèrent leur développement avec l\'autocomplétion IA.', 0, 1),
(82, 24, 'Développeurs Junior', 'Apprennent les bonnes pratiques en temps réel.', 0, 2),
(83, 24, 'Data Scientists', 'Génèrent du code Python pour l\'analyse et le ML.', 0, 3),
(84, 24, 'Développeurs Solo', 'Compensent l\'absence de code review.', 1, 4),
(85, 25, 'Graphistes professionnels', 'Génèrent des images directement dans Photoshop.', 0, 1),
(86, 25, 'Photographes', 'Étendent et retouchent leurs photos avec l\'IA.', 0, 2),
(87, 25, 'Équipes marketing', 'Produisent des visuels publicitaires conformes aux droits.', 0, 3),
(88, 25, 'Agences créatives', 'Accélèrent la production de contenu visuel.', 1, 4),
(89, 26, 'Cinéastes indépendants', 'Ajoutent des effets visuels IA à leurs films.', 0, 1),
(90, 26, 'Créateurs YouTube', 'Génèrent des séquences vidéo IA pour enrichir leurs vidéos.', 0, 2),
(91, 26, 'Agences créatives', 'Produisent des vidéos publicitaires innovantes.', 0, 3),
(92, 27, 'Créateurs de contenu', 'Animent des images statiques en vidéos courtes.', 0, 1),
(93, 27, 'Marketeurs réseaux sociaux', 'Créent des courtes vidéos pour TikTok et Instagram.', 0, 2),
(94, 28, 'Créateurs de contenu', 'Ajoutent de la musique originale à leurs vidéos.', 0, 1),
(95, 28, 'Marketeurs', 'Créent des jingles et musiques de marque.', 0, 2),
(96, 28, 'Musiciens amateurs', 'Explorent la création musicale sans instruments.', 0, 3),
(97, 29, 'Musiciens professionnels', 'Prototypent des arrangements musicaux rapidement.', 0, 1),
(98, 29, 'Producteurs de podcasts', 'Créent des génériques et musiques de fond.', 0, 2),
(99, 29, 'Développeurs de jeux', 'Génèrent des musiques originales pour leurs jeux.', 1, 3),
(100, 30, 'Équipes marketing', 'Créent des campagnes de contenu à grande échelle.', 0, 1),
(101, 30, 'Grandes entreprises', 'Maintiennent une cohérence de marque dans tous les textes.', 0, 2),
(102, 30, 'Agences de contenu', 'Augmentent leur capacité de production.', 1, 3),
(103, 31, 'Blogueurs SEO', 'Génèrent des articles optimisés pour Google.', 0, 1),
(104, 31, 'E-commerçants', 'Rédigent des fiches produits et descriptions.', 0, 2),
(105, 31, 'Marketeurs digitaux', 'Créent des publicités et landing pages.', 1, 3),
(106, 32, 'Podcasteurs', 'Éditent leurs épisodes comme un document texte.', 0, 1),
(107, 32, 'YouTubeurs', 'Transcrivent et éditent leurs vidéos facilement.', 0, 2),
(108, 32, 'Journalistes', 'Retranscrivent et éditent des interviews.', 1, 3),
(109, 33, 'Développeurs & Startups', 'Construisent des applications IA avec GPT-4.', 0, 1),
(110, 33, 'Chercheurs en IA', 'Expérimentent avec les derniers modèles OpenAI.', 0, 2),
(111, 33, 'Grandes entreprises', 'Intègrent l\'IA dans leurs produits existants.', 0, 3),
(112, 34, 'Étudiants', 'Interrogent leurs cours et polycopiés directement.', 0, 1),
(113, 34, 'Chercheurs', 'Analysent des articles et documents de recherche.', 0, 2),
(114, 34, 'Professionnels', 'Extraient des insights de longs rapports.', 0, 3),
(115, 34, 'Podcasteurs', 'Génèrent des podcasts à partir de leurs notes.', 1, 4),
(116, 35, 'Utilisateurs Windows', 'Accèdent à l\'IA GPT-4 sans abonnement.', 0, 1),
(117, 35, 'Chercheurs web', 'Obtiennent des résumés IA des pages web.', 0, 2),
(118, 35, 'Grand public', 'Découvrent l\'IA sans créer de nouveau compte.', 0, 3),
(119, 36, 'Développeurs', 'Obtiennent des explications et corrections directement dans l\'IDE.', 0, 1),
(120, 36, 'Développeurs Junior', 'Apprennent en interrogeant leur propre code.', 0, 2),
(121, 37, 'Passionnés d\'IA', 'Expérimentent la génération d\'images sans coût.', 0, 1),
(122, 37, 'Artistes numériques', 'Utilisent des modèles communautaires spécialisés.', 0, 2),
(123, 37, 'Développeurs', 'Testent les capacités de Stable Diffusion gratuitement.', 1, 3),
(124, 38, 'Utilisateurs ChatGPT Plus', 'Génèrent des images directement dans leur conversation.', 0, 1),
(125, 38, 'Marketeurs', 'Créent des visuels fidèles à leurs descriptions.', 0, 2),
(126, 38, 'Développeurs', 'Intègrent DALL-E 3 via l\'API OpenAI.', 1, 3),
(127, 39, 'Créateurs débutants', 'Testent la génération vocale IA gratuitement.', 0, 1),
(128, 39, 'Développeurs', 'Évaluent la qualité avant de passer au plan payant.', 0, 2),
(129, 40, 'Podcasters débutants', 'Découpent et transcrivent leurs premiers épisodes.', 0, 1),
(130, 40, 'Créateurs YouTube', 'Testent l\'édition vidéo par texte.', 0, 2),
(131, 41, 'Curieux de la génération d\'images', 'Découvrent la qualité Midjourney avant de s\'abonner.', 0, 1),
(132, 41, 'Designers', 'Évaluent l\'outil pour leurs projets professionnels.', 0, 2),
(133, 42, 'Créateurs débutants', 'Testent la génération vidéo IA sans frais.', 0, 1),
(134, 42, 'Étudiants en arts numériques', 'Expérimentent avec la vidéo IA.', 0, 2),
(135, 43, 'Musiciens amateurs', 'Créent de la musique IA gratuitement chaque jour.', 0, 1),
(136, 43, 'Créateurs de contenu', 'Ajoutent de la musique à leurs vidéos sans droits d\'auteur.', 0, 2),
(137, 44, 'Étudiants', 'Organisent leurs notes et plannings de cours.', 0, 1),
(138, 44, 'Freelances', 'Gèrent leurs projets et clients sans frais.', 0, 2),
(139, 44, 'Particuliers', 'Centralisent leurs tâches et idées personnelles.', 0, 3),
(140, 45, 'Particuliers', 'Traduisent des phrases et courts textes gratuitement.', 0, 1),
(141, 45, 'Étudiants', 'Comprennent des textes en langues étrangères.', 0, 2),
(142, 45, 'Voyageurs', 'Traduisent des menus et panneaux à l\'étranger.', 0, 3),
(143, 46, 'Petits entrepreneurs', 'Créent des visuels professionnels sans budget.', 0, 1),
(144, 46, 'Étudiants', 'Réalisent des présentations visuelles soignées.', 0, 2),
(145, 46, 'Associations', 'Conçoivent des flyers et affiches événementielles.', 0, 3),
(146, 46, 'Community Managers', 'Produisent des posts réseaux sociaux en série.', 1, 4),
(147, 47, 'Curieux', 'Cherchent des réponses fiables sur n\'importe quel sujet.', 0, 1),
(148, 47, 'Étudiants', 'Trouvent des informations sourcées pour leurs travaux.', 0, 2),
(149, 47, 'Journalistes', 'Vérifient rapidement des faits et trouvent des sources.', 1, 3),
(150, 48, 'Chercheurs en IA', 'Étudient et comparent les capacités des modèles open-source.', 0, 1),
(151, 48, 'Développeurs', 'Construisent des apps IA avec un modèle puissant et gratuit.', 0, 2),
(152, 48, 'Entreprises', 'Déploient un LLM souverain sans frais de licence.', 1, 3),
(153, 49, 'Grand public Windows', 'Profitent de GPT-4 gratuitement dans leur navigateur.', 0, 1),
(154, 49, 'Collégiens & Lycéens', 'Utilisent l\'IA pour leurs devoirs sans abonnement.', 0, 2),
(155, 49, 'Employés Microsoft 365', 'Complètent leur usage avec Copilot dans Edge.', 0, 3),
(156, 50, 'Blogueurs débutants', 'Rédigent leurs premiers articles SEO gratuitement.', 0, 1),
(157, 50, 'Créateurs de contenu', 'Testent la génération automatique avant d\'investir.', 0, 2);

-- --------------------------------------------------------

--
-- Structure de la table `users`
--

DROP TABLE IF EXISTS `users`;
CREATE TABLE IF NOT EXISTS `users` (
  `id` int NOT NULL AUTO_INCREMENT,
  `role_id` int DEFAULT NULL,
  `username` varchar(100) COLLATE utf8mb4_unicode_ci NOT NULL,
  `is_active` tinyint(1) DEFAULT '1',
  `email` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `password_hash` varchar(255) COLLATE utf8mb4_unicode_ci NOT NULL,
  `avatar_url` varchar(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `email_verified_at` datetime DEFAULT NULL,
  `created_at` datetime DEFAULT CURRENT_TIMESTAMP,
  `reset_code` varchar(6) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
  `reset_code_expires_at` datetime DEFAULT NULL,
  `reset_code_verified_at` datetime DEFAULT NULL,
  PRIMARY KEY (`id`),
  UNIQUE KEY `username` (`username`),
  UNIQUE KEY `email` (`email`),
  KEY `role_id` (`role_id`)
) ENGINE=InnoDB AUTO_INCREMENT=9 DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

--
-- Déchargement des données de la table `users`
--

INSERT INTO `users` (`id`, `role_id`, `username`, `is_active`, `email`, `password_hash`, `avatar_url`, `email_verified_at`, `created_at`, `reset_code`, `reset_code_expires_at`, `reset_code_verified_at`) VALUES
(1, 1, 'alice_admin', 1, 'user1@example.com', '$2y$10$xfCGlcG6Gw8j4bI9vNMKZ.ejFfBYutuEH2YvAkQlktFnrAu/klOUe', NULL, '2026-06-05 01:46:24', '2026-06-05 01:46:24', NULL, NULL, NULL),
(2, 2, 'bob_user', 1, 'user2@example.com', '$2y$10$xfCGlcG6Gw8j4bI9vNMKZ.ejFfBYutuEH2YvAkQlktFnrAu/klOUe', NULL, '2026-06-05 01:46:24', '2026-06-05 01:46:24', NULL, NULL, NULL),
(3, 3, 'carol_partner', 1, 'user3@example.com', '$2y$10$xfCGlcG6Gw8j4bI9vNMKZ.ejFfBYutuEH2YvAkQlktFnrAu/klOUe', NULL, '2026-06-05 01:46:24', '2026-06-05 01:46:24', NULL, NULL, NULL),
(4, 4, 'dave_mod', 1, 'user4@example.com', '$2y$10$xfCGlcG6Gw8j4bI9vNMKZ.ejFfBYutuEH2YvAkQlktFnrAu/klOUe', NULL, '2026-06-05 01:46:24', '2026-06-05 01:46:24', NULL, NULL, NULL),
(5, 2, 'eva_user', 1, 'user5@example.com', '$2y$10$xfCGlcG6Gw8j4bI9vNMKZ.ejFfBYutuEH2YvAkQlktFnrAu/klOUe', NULL, '2026-06-05 01:46:24', '2026-06-05 01:46:24', NULL, NULL, NULL),
(6, 2, 'Ali', 1, 'Ali@example.com', '$2y$10$xfCGlcG6Gw8j4bI9vNMKZ.ejFfBYutuEH2YvAkQlktFnrAu/klOUe', NULL, NULL, '2026-06-05 01:50:51', NULL, NULL, NULL),
(7, 2, 'Ali1', 1, 'Ali1@example.com', '$2y$10$xfCGlcG6Gw8j4bI9vNMKZ.ejFfBYutuEH2YvAkQlktFnrAu/klOUe', NULL, NULL, '2026-06-05 08:57:11', NULL, NULL, NULL),
(8, 1, 'admin', 1, 'user6@example.com', '$2y$10$xfCGlcG6Gw8j4bI9vNMKZ.ejFfBYutuEH2YvAkQlktFnrAu/klOUe', NULL, NULL, '2026-06-11 00:12:00', NULL, NULL, NULL);



-- --------------------------------------------------------
-- Tables ajoutees pour compatibilite avec le backend actuel
-- --------------------------------------------------------

DROP TABLE IF EXISTS `partner_subscriptions`;
CREATE TABLE IF NOT EXISTS `partner_subscriptions` (
  `id` int NOT NULL AUTO_INCREMENT,
  `user_id` int NOT NULL,
  `tarif_id` int DEFAULT NULL,
  `sub_status` enum('active','pending','expired','cancelled') COLLATE utf8mb4_unicode_ci NOT NULL DEFAULT 'active',
  `started_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `expires_at` datetime DEFAULT NULL,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_partner_subscriptions_user` (`user_id`),
  KEY `idx_partner_subscriptions_tarif` (`tarif_id`),
  KEY `idx_partner_subscriptions_status` (`sub_status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

INSERT INTO `partner_subscriptions` (`user_id`, `tarif_id`, `sub_status`, `started_at`, `expires_at`)
SELECT u.id, 3, 'active', NOW(), DATE_ADD(NOW(), INTERVAL 1 YEAR)
FROM `users` u
WHERE u.role_id = 3;

DROP TABLE IF EXISTS `tool_stats`;
CREATE TABLE IF NOT EXISTS `tool_stats` (
  `id` int NOT NULL AUTO_INCREMENT,
  `tool_id` int NOT NULL,
  `views` int NOT NULL DEFAULT 0,
  `clicks` int NOT NULL DEFAULT 0,
  `favorite_count` int NOT NULL DEFAULT 0,
  `created_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uniq_tool_stats_tool` (`tool_id`),
  KEY `idx_tool_stats_views` (`views`),
  KEY `idx_tool_stats_clicks` (`clicks`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci ROW_FORMAT=DYNAMIC;

INSERT INTO `tool_stats` (`tool_id`, `views`, `clicks`, `favorite_count`)
SELECT `id`, COALESCE(`saves`, 0), 0, 0
FROM `tools`;

--
-- Contraintes pour les tables déchargées
--

--
-- Contraintes pour la table `answers`
--
ALTER TABLE `answers`
  ADD CONSTRAINT `answers_ibfk_1` FOREIGN KEY (`question_id`) REFERENCES `questions` (`id`),
  ADD CONSTRAINT `answers_ibfk_2` FOREIGN KEY (`feature_id`) REFERENCES `features` (`id`);

--
-- Contraintes pour la table `answer_feature_weights`
--
ALTER TABLE `answer_feature_weights`
  ADD CONSTRAINT `answer_feature_weights_ibfk_1` FOREIGN KEY (`answer_id`) REFERENCES `answers` (`id`),
  ADD CONSTRAINT `answer_feature_weights_ibfk_2` FOREIGN KEY (`feature_id`) REFERENCES `features` (`id`);

--
-- Contraintes pour la table `category_criteria`
--
ALTER TABLE `category_criteria`
  ADD CONSTRAINT `category_criteria_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`);

--
-- Contraintes pour la table `favorites`
--
ALTER TABLE `favorites`
  ADD CONSTRAINT `favorites_ibfk_1` FOREIGN KEY (`tool_id`) REFERENCES `tools` (`id`),
  ADD CONSTRAINT `favorites_ibfk_2` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `features`
--
ALTER TABLE `features`
  ADD CONSTRAINT `features_ibfk_1` FOREIGN KEY (`tool_id`) REFERENCES `tools` (`id`);

--
-- Contraintes pour la table `help_replies`
--
ALTER TABLE `help_replies`
  ADD CONSTRAINT `help_replies_ibfk_1` FOREIGN KEY (`ticket_id`) REFERENCES `help_tickets` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `help_tickets`
--
ALTER TABLE `help_tickets`
  ADD CONSTRAINT `help_tickets_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Contraintes pour la table `providers`
--
ALTER TABLE `providers`
  ADD CONSTRAINT `providers_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`);

--
-- Contraintes pour la table `questions`
--
ALTER TABLE `questions`
  ADD CONSTRAINT `questions_ibfk_1` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`),
  ADD CONSTRAINT `questions_ibfk_2` FOREIGN KEY (`criterion_id`) REFERENCES `category_criteria` (`id`);

--
-- Contraintes pour la table `tools`
--
ALTER TABLE `tools`
  ADD CONSTRAINT `tools_ibfk_1` FOREIGN KEY (`provider_id`) REFERENCES `providers` (`id`),
  ADD CONSTRAINT `tools_ibfk_2` FOREIGN KEY (`submitted_by`) REFERENCES `users` (`id`),
  ADD CONSTRAINT `tools_ibfk_3` FOREIGN KEY (`tarif_id`) REFERENCES `tarifs` (`id`);

--
-- Contraintes pour la table `tool_categories`
--
ALTER TABLE `tool_categories`
  ADD CONSTRAINT `tool_categories_ibfk_1` FOREIGN KEY (`tool_id`) REFERENCES `tools` (`id`),
  ADD CONSTRAINT `tool_categories_ibfk_2` FOREIGN KEY (`category_id`) REFERENCES `categories` (`id`);

--
-- Contraintes pour la table `tool_features`
--
ALTER TABLE `tool_features`
  ADD CONSTRAINT `tool_features_ibfk_1` FOREIGN KEY (`tool_id`) REFERENCES `tools` (`id`),
  ADD CONSTRAINT `tool_features_ibfk_2` FOREIGN KEY (`feature_id`) REFERENCES `features` (`id`);

--
-- Contraintes pour la table `tool_suggestions`
--
ALTER TABLE `tool_suggestions`
  ADD CONSTRAINT `tool_suggestions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE SET NULL,
  ADD CONSTRAINT `tool_suggestions_ibfk_2` FOREIGN KEY (`reviewed_by`) REFERENCES `users` (`id`) ON DELETE SET NULL;

--
-- Contraintes pour la table `tool_weekly_stats`
--
ALTER TABLE `tool_weekly_stats`
  ADD CONSTRAINT `tool_weekly_stats_ibfk_1` FOREIGN KEY (`tool_id`) REFERENCES `tools` (`id`) ON DELETE CASCADE;



--
-- Contraintes pour la table `partner_subscriptions`
--
ALTER TABLE `partner_subscriptions`
  ADD CONSTRAINT `partner_subscriptions_ibfk_1` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
  ADD CONSTRAINT `partner_subscriptions_ibfk_2` FOREIGN KEY (`tarif_id`) REFERENCES `tarifs` (`id`) ON DELETE SET NULL;

--
-- Contraintes pour la table `tool_stats`
--
ALTER TABLE `tool_stats`
  ADD CONSTRAINT `tool_stats_ibfk_1` FOREIGN KEY (`tool_id`) REFERENCES `tools` (`id`) ON DELETE CASCADE;

--
-- Contraintes pour la table `users`
--
ALTER TABLE `users`
  ADD CONSTRAINT `users_ibfk_1` FOREIGN KEY (`role_id`) REFERENCES `roles` (`id`);
SET FOREIGN_KEY_CHECKS = 1;
COMMIT;

/*!40101 SET CHARACTER_SET_CLIENT=@OLD_CHARACTER_SET_CLIENT */;
/*!40101 SET CHARACTER_SET_RESULTS=@OLD_CHARACTER_SET_RESULTS */;
/*!40101 SET COLLATION_CONNECTION=@OLD_COLLATION_CONNECTION */;

-- Colonne attendue par l'API (note tirée de la documentation de l'outil)
ALTER TABLE `tools` ADD COLUMN IF NOT EXISTS `documentation_rating` DECIMAL(2,1) NULL;

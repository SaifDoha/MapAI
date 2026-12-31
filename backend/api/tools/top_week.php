<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Content-Type: application/json; charset=utf-8");

// Si le navigateur envoie une requête OPTIONS (pre-flight CORS), on répond OK et on arrête
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../../config/db.php';
$sql_top = "
    SELECT
        t.id,
        t.name,
        t.description,
        t.url,
        t.logo_url,
        t.pricing_model,
        t.pricing_label,
        t.average_rating,
        t.documentation_rating,
        t.review_count,
        t.saves,
        t.is_featured,

        -- On récupère les stats de la semaine courante
        w.views  AS week_views,
        w.saves  AS week_saves,
        w.rating AS week_rating,

        -- Calcul du score pondéré :
        -- views  → poids 0.3 (divisé par 100 pour normaliser l'échelle)
        -- saves  → poids 0.4 (divisé par 50)
        -- rating → poids 0.3 (déjà sur 5, on garde tel quel)
        ROUND(
            (w.views / 100 * 0.3) + (w.saves / 50 * 0.4) + (w.rating * 0.3),
            2
        ) AS week_score,

        -- Catégories de l'outil (on concatène en une seule chaîne)
        GROUP_CONCAT(DISTINCT c.name ORDER BY c.name SEPARATOR ', ') AS categories

    FROM tools t

    -- Jointure avec les stats de la semaine courante
    -- LEFT JOIN : si un outil n'a pas de stats cette semaine, il apparaît quand même (avec des 0)
    LEFT JOIN tool_weekly_stats w
        ON w.tool_id = t.id
        AND w.week = DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY)

    -- Jointure avec les catégories
    LEFT JOIN tool_categories tc ON tc.tool_id = t.id
    LEFT JOIN categories c ON c.id = tc.category_id

    -- Seulement les outils actifs
    WHERE t.status = 'active'

    -- GROUP BY obligatoire car on utilise GROUP_CONCAT
    GROUP BY t.id

    -- Tri par score décroissant → les meilleurs en premier
    ORDER BY week_score DESC

    -- Limite à 6 outils
    LIMIT 6
";

try {
    // --- Exécution de la requête ---
    // query() suffit ici car il n'y a pas de paramètre utilisateur (pas de risque d'injection SQL)
    $stmt = $pdo->query($sql_top);

    // fetchAll() récupère TOUS les résultats d'un coup dans un tableau PHP
    $outils = $stmt->fetchAll();

    // --- Formatage des données ---
    // On transforme chaque outil pour que le frontend reçoive des données propres
    $result = [];
    foreach ($outils as $outil) {
        $result[] = [
            'id'            => (int) $outil['id'],
            'name'          => $outil['name'],
            'description'   => $outil['description'],
            'url'           => $outil['url'],
            'logo_url'      => $outil['logo_url'],
            'pricing_model' => $outil['pricing_model'],
            'pricing_label' => $outil['pricing_label'],
            'rating'              => (float) $outil['average_rating'],
            'documentation_rating'=> $outil['documentation_rating'] !== null ? (float)$outil['documentation_rating'] : null,
            'review_count'  => (int) $outil['review_count'],
            'saves'         => (int) $outil['saves'],
            'is_featured'   => (bool) $outil['is_featured'],
            'categories'    => $outil['categories'] ?? '',
            'week_score'    => (float) $outil['week_score'],  // score calculé pour info
            'week_views'    => (int) ($outil['week_views'] ?? 0),
            'week_saves'    => (int) ($outil['week_saves'] ?? 0),
        ];
    }

    // --- Réponse JSON ---
    echo json_encode([
        'success' => true,
        'week'    => date('Y-m-d', strtotime('last monday')), // info : semaine concernée
        'count'   => count($result),
        'data'    => $result
    ]);

} catch (PDOException $e) {
    // En cas d'erreur SQL, on retourne un message d'erreur propre
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de la récupération des top outils.',
        'error'   => $e->getMessage()
    ]);
}
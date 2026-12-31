<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once '../../config/db.php';

$sql_latest = "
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
        t.created_at,

        -- Catégories de l'outil
        GROUP_CONCAT(DISTINCT c.name ORDER BY c.name SEPARATOR ', ') AS categories

    FROM tools t
    LEFT JOIN tool_categories tc ON tc.tool_id = t.id
    LEFT JOIN categories c ON c.id = tc.category_id

    -- Seulement les outils actifs
    WHERE t.status = 'active'

    GROUP BY t.id

    -- Les plus récents en premier
    ORDER BY t.created_at DESC

    LIMIT 6
";

try {
    $stmt  = $pdo->query($sql_latest);
    $outils = $stmt->fetchAll();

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
            // On formate la date pour que React l'affiche facilement
            'created_at'    => $outil['created_at'],
        ];
    }

    echo json_encode([
        'success' => true,
        'count'   => count($result),
        'data'    => $result
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erreur lors de la récupération des derniers outils.',
        'error'   => $e->getMessage()
    ]);
}
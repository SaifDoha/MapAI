<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once '../../config/db.php';

$q        = trim($_GET['q']        ?? '');
$category = trim($_GET['category'] ?? '');
$pricing  = trim($_GET['pricing']  ?? '');


$allowed_pricing = ['free', 'freemium', 'paid'];
if ($pricing !== '' && !in_array($pricing, $allowed_pricing)) {
    $pricing = ''; // valeur invalide â†’ on ignore
}

$sql = "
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
        GROUP_CONCAT(DISTINCT c.name ORDER BY c.name SEPARATOR ', ') AS categories
    FROM tools t
    LEFT JOIN tool_categories tc ON tc.tool_id = t.id
    LEFT JOIN categories c ON c.id = tc.category_id
    WHERE t.status = 'active'
";

$params = [];

// Filtre texte : nom ou description
if ($q !== '') {
    $sql .= " AND (t.name LIKE ? OR t.description LIKE ?)";
    $params[] = "%$q%";
    $params[] = "%$q%";
}

// ================================================================
// CORRECTION FILTRE PRICING :
// On compare pricing_model (colonne exacte) avec la valeur.
// Valeurs possibles en base : 'free', 'freemium', 'paid'
// ================================================================
if ($pricing !== '') {
    $sql .= " AND t.pricing_model = ?";
    $params[] = $pricing;
}

// Filtre catÃ©gorie
if ($category !== '' && $category !== 'Tous') {
    $sql .= " AND t.id IN (
        SELECT tc2.tool_id
        FROM tool_categories tc2
        JOIN categories c2 ON c2.id = tc2.category_id
        WHERE c2.name = ?
    )";
    $params[] = $category;
}

$sql .= "
    GROUP BY t.id
    ORDER BY t.is_featured DESC, COALESCE(t.documentation_rating, 0) DESC, t.average_rating DESC, t.saves DESC
    LIMIT 100
";

try {
    $stmt = $pdo->prepare($sql);
    $stmt->execute($params);
    $outils = $stmt->fetchAll();

    $result = [];
    foreach ($outils as $outil) {
        $result[] = [
            'id'            => (int)$outil['id'],
            'name'          => $outil['name'],
            'description'   => $outil['description'],
            'url'           => $outil['url'],
            'logo_url'      => $outil['logo_url'],
            'pricing_model' => $outil['pricing_model'],
            'pricing_label' => $outil['pricing_label'],
            'rating'              => $outil['documentation_rating'] !== null ? (float)$outil['documentation_rating'] : null,
            'user_rating'         => (float)$outil['average_rating'],
            'documentation_rating'=> $outil['documentation_rating'] !== null ? (float)$outil['documentation_rating'] : null,
            'review_count'  => (int)$outil['review_count'],
            'saves'         => (int)$outil['saves'],
            'is_featured'   => (bool)$outil['is_featured'],
            'categories'    => $outil['categories'] ?? '',
        ];
    }

    echo json_encode([
        'success' => true,
        'count'   => count($result),
        'data'    => $result,
        // Debug info (retirer en production)
        '_debug'  => [
            'q'       => $q,
            'pricing' => $pricing,
            'category'=> $category,
        ],
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode([
        'success' => false,
        'message' => 'Erreur SQL',
        'error'   => $e->getMessage(),
    ]);
}


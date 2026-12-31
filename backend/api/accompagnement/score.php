<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') { http_response_code(405); exit; }

require_once '../../config/db.php';

$body        = json_decode(file_get_contents('php://input'), true);
$category_id = intval($body['category_id'] ?? 0);
$answers     = array_filter(array_map('intval', $body['answers'] ?? []), fn($id) => $id > 0);

if ($category_id <= 0 || empty($answers)) {
    http_response_code(400); echo json_encode(['success'=>false,'message'=>'category_id et answers requis.']); exit;
}

try {
    // Récupérer les poids des réponses choisies
    $placeholders = implode(',', array_fill(0, count($answers), '?'));
    $stmtPoids = $pdo->prepare("
        SELECT afw.feature_id, afw.weight AS reponse_weight, COALESCE(cc.weight, 1.0) AS critere_weight
        FROM answer_feature_weights afw
        LEFT JOIN answers a ON a.id = afw.answer_id
        LEFT JOIN category_criteria cc ON cc.category_id = ? AND cc.id = a.question_id
        WHERE afw.answer_id IN ($placeholders)
    ");
    $stmtPoids->execute(array_merge([$category_id], array_values($answers)));
    $poids = $stmtPoids->fetchAll();

    // Map feature_id → score pondéré
    $feature_scores = [];
    foreach ($poids as $row) {
        $fid   = (int)$row['feature_id'];
        $score = (float)$row['reponse_weight'] * (float)$row['critere_weight'];
        $feature_scores[$fid] = ($feature_scores[$fid] ?? 0) + $score;
    }

    if (empty($feature_scores)) {
        echo json_encode(['success'=>true,'data'=>[]]); exit;
    }

    // Récupérer tous les outils avec leurs features
    $stmtOutils = $pdo->query("
        SELECT t.id, t.name, t.description, t.url, t.logo_url,
               t.pricing_model, t.pricing_label, t.average_rating, t.review_count, t.saves,
               GROUP_CONCAT(DISTINCT c.name SEPARATOR ', ') AS categories,
               GROUP_CONCAT(DISTINCT tf.feature_id) AS tool_feature_ids
        FROM tools t
        LEFT JOIN tool_features tf ON tf.tool_id = t.id
        LEFT JOIN tool_categories tc ON tc.tool_id = t.id
        LEFT JOIN categories c ON c.id = tc.category_id
        WHERE t.status = 'active'
        GROUP BY t.id
    ");
    $tous_outils = $stmtOutils->fetchAll();

    // Calcul du score pour chaque outil
    $scores = [];
    foreach ($tous_outils as $outil) {
        $outil_features = $outil['tool_feature_ids'] ? array_map('intval', explode(',', $outil['tool_feature_ids'])) : [];
        $score = 0.0;
        foreach ($feature_scores as $fid => $poids_val) {
            if (in_array($fid, $outil_features)) $score += $poids_val;
        }
        if ($score > 0) {
            $scores[] = [
                'id'            => (int)$outil['id'],
                'name'          => $outil['name'],
                'description'   => $outil['description'],
                'url'           => $outil['url'],
                'logo_url'      => $outil['logo_url'],
                'pricing_model' => $outil['pricing_model'],
                'pricing_label' => $outil['pricing_label'],
                'rating'        => (float)$outil['average_rating'],
                'review_count'  => (int)$outil['review_count'],
                'saves'         => (int)$outil['saves'],
                'categories'    => $outil['categories'] ?? '',
                'score'         => round($score, 3),
            ];
        }
    }

    usort($scores, fn($a, $b) => $b['score'] <=> $a['score']);
    echo json_encode(['success'=>true,'count'=>count($scores),'data'=>array_slice($scores, 0, 10)]);

} catch (PDOException $e) {
    http_response_code(500); echo json_encode(['success'=>false,'message'=>$e->getMessage()]);
}

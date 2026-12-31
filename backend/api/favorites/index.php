<?php
// GET  → liste des favoris de l'utilisateur connecté
// POST → ajouter/retirer un favori (toggle)
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=utf-8");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

session_start();
require_once '../../config/db.php';

// Vérification : utilisateur connecté
if (!isset($_SESSION['user_id'])) {
    http_response_code(401);
    echo json_encode(['success'=>false,'message'=>'Non connecté.']);
    exit;
}
$user_id = (int)$_SESSION['user_id'];

// ── GET : liste des favoris ──
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->prepare("
        SELECT t.id, t.name, t.description, t.url, t.logo_url,
               t.pricing_model, t.pricing_label, t.average_rating, t.documentation_rating, t.review_count,
               GROUP_CONCAT(DISTINCT c.name SEPARATOR ', ') AS categories
        FROM favorites f
        JOIN tools t ON t.id = f.tool_id
        LEFT JOIN tool_categories tc ON tc.tool_id = t.id
        LEFT JOIN categories c ON c.id = tc.category_id
        WHERE f.user_id = ? AND t.status = 'active'
        GROUP BY t.id
        ORDER BY f.id DESC
    ");
    $stmt->execute([$user_id]);
    $favs = $stmt->fetchAll();

    $result = array_map(fn($t) => [
        'id'            => (int)$t['id'],
        'name'          => $t['name'],
        'description'   => $t['description'],
        'url'           => $t['url'],
        'logo_url'      => $t['logo_url'],
        'pricing_model' => $t['pricing_model'],
        'pricing_label' => $t['pricing_label'],
        'rating'              => (float)$t['average_rating'],
        'documentation_rating'=> $t['documentation_rating'] !== null ? (float)$t['documentation_rating'] : null,
        'review_count'  => (int)$t['review_count'],
        'categories'    => $t['categories'] ?? '',
    ], $favs);

    echo json_encode(['success'=>true,'count'=>count($result),'data'=>$result]);
    exit;
}

// ── POST : toggle favori ──
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $body    = json_decode(file_get_contents('php://input'), true);
    $tool_id = (int)($body['tool_id'] ?? 0);
    if ($tool_id <= 0) { http_response_code(400); echo json_encode(['success'=>false,'message'=>'tool_id requis.']); exit; }

    // Vérifier si déjà en favori
    $stmt = $pdo->prepare("SELECT id FROM favorites WHERE user_id=? AND tool_id=?");
    $stmt->execute([$user_id, $tool_id]);
    $exists = $stmt->fetch();

    if ($exists) {
        // Retirer
        $pdo->prepare("DELETE FROM favorites WHERE user_id=? AND tool_id=?")->execute([$user_id, $tool_id]);
        echo json_encode(['success'=>true,'action'=>'removed','tool_id'=>$tool_id]);
    } else {
        // Ajouter
        $pdo->prepare("INSERT INTO favorites (user_id, tool_id) VALUES (?,?)")->execute([$user_id, $tool_id]);
        echo json_encode(['success'=>true,'action'=>'added','tool_id'=>$tool_id]);
    }
    exit;
}
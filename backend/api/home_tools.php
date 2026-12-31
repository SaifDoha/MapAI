<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }


require_once 'db.php';

$type = isset($_GET['type']) ? $_GET['type'] : 'top';

if ($type === 'top') {
    $sql = "
        SELECT t.id, t.name, t.description, t.logo_url,
               t.pricing_label AS pricing, t.average_rating AS rating, t.documentation_rating
        FROM tools t
        WHERE t.status = 'active'
        ORDER BY t.saves DESC, t.average_rating DESC
      
    ";
} else {
    $sql = "
        SELECT t.id, t.name, t.description, t.logo_url,
               t.pricing_label AS pricing, t.average_rating AS rating, t.documentation_rating
        FROM tools t
        WHERE t.status = 'active'
        ORDER BY t.created_at DESC
        
    ";
}

$stmt = $pdo->query($sql);
$tools = $stmt->fetchAll(PDO::FETCH_ASSOC);

foreach ($tools as &$t) {
    $t['id']      = (int)   $t['id'];
    $t['rating']  = (float) $t['rating'];
    $t['documentation_rating'] = $t['documentation_rating'] !== null ? (float)$t['documentation_rating'] : null;
    $t['emoji']   = '🤖';
    $t['trending'] = true;

    $stmtTags = $pdo->prepare("SELECT c.name FROM tool_categories tc JOIN categories c ON c.id = tc.category_id WHERE tc.tool_id = ? LIMIT 3");
    $stmtTags->execute([$t['id']]);
    $t['tags'] = array_column($stmtTags->fetchAll(PDO::FETCH_ASSOC), 'name');
}

echo json_encode($tools, JSON_UNESCAPED_UNICODE);
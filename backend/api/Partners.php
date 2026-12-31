<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }


require_once 'db.php';

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->query("
        SELECT p.id, p.name, u.email, u.username,
               ps.sub_status, ps.started_at, ps.expires_at,
               t.plan AS tarif_plan, t.price AS tarif_price
        FROM providers p
        LEFT JOIN users u ON p.user_id = u.id
        LEFT JOIN partner_subscriptions ps ON ps.user_id = u.id
        LEFT JOIN tarifs t ON ps.tarif_id = t.id
        ORDER BY p.id ASC
    ");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $id = $data['id'];
    $action = $data['action'];

    if ($action === 'delete') {
        $stmt = $pdo->prepare("DELETE FROM providers WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true]);
    }
}
?>
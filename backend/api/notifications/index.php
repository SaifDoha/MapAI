<?php
/**
 * API Notifications - /api/notifications/index.php
 * GET  -> liste notifications de l'utilisateur connecte
 * POST {action:'mark_read', id}        -> marquer une notif lue
 * POST {action:'mark_all_read'}        -> marquer toutes lues
 * POST {action:'delete', id}            -> supprimer une notification
 */

require_once __DIR__ . '/../db.php';
require_once __DIR__ . '/../auth.php';

header('Content-Type: application/json');
header('Access-Control-Allow-Origin: http://localhost:5173');
header('Access-Control-Allow-Credentials: true');
header('Access-Control-Allow-Headers: Content-Type');
header('Access-Control-Allow-Methods: GET, POST, OPTIONS');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(204); exit; }

$user = session_user();
if (!$user) { echo json_encode([]); exit; }

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $hasBody = false;
    try {
        $check = $pdo->query("SHOW COLUMNS FROM notifications LIKE 'body'");
        $hasBody = (bool)$check->fetch();
    } catch (Exception $e) {
        $hasBody = false;
    }

    $select = $hasBody
        ? 'SELECT id, type, title, body, link, read_at, created_at'
        : 'SELECT id, type, title, "" AS body, link, read_at, created_at';

    $stmt = $pdo->prepare("$select
        FROM notifications
        WHERE user_id = ?
        ORDER BY created_at DESC
        LIMIT 30
    ");
    $stmt->execute([$user['id']]);
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    exit;
}

$body   = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $body['action'] ?? '';

if ($action === 'mark_read') {
    $id = (int)($body['id'] ?? 0);
    $pdo->prepare('UPDATE notifications SET read_at = NOW() WHERE id = ? AND user_id = ?')
        ->execute([$id, $user['id']]);
    echo json_encode(['success' => true]);
    exit;
}

if ($action === 'mark_all_read') {
    $pdo->prepare('UPDATE notifications SET read_at = NOW() WHERE user_id = ? AND read_at IS NULL')
        ->execute([$user['id']]);
    echo json_encode(['success' => true]);
    exit;
}


if ($action === 'delete') {
    $id = (int)($body['id'] ?? 0);
    if ($id <= 0) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Notification invalide.']);
        exit;
    }

    $pdo->prepare('DELETE FROM notifications WHERE id = ? AND user_id = ?')
        ->execute([$id, $user['id']]);
    echo json_encode(['success' => true]);
    exit;
}

http_response_code(400);
echo json_encode(['error' => 'Bad request']);

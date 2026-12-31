<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=utf-8");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once __DIR__ . '/../../config/bootstrap.php';

$body = json_decode(file_get_contents('php://input'), true);
$email = trim($body['email'] ?? '');
$code = trim($body['code'] ?? '');

if (!$email || !$code) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Données manquantes.']);
    exit;
}

try {
    $stmt = $pdo->prepare("
        SELECT id, reset_code, reset_code_expires_at
        FROM users
        WHERE email = ? AND is_active = 1
        LIMIT 1
    ");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !$user['reset_code']) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Aucun code actif pour cet email.']);
        exit;
    }

    if (!hash_equals((string) $user['reset_code'], (string) $code)) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Code invalide.']);
        exit;
    }

    if (strtotime($user['reset_code_expires_at']) < time()) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Code expiré.']);
        exit;
    }

    $stmt = $pdo->prepare("UPDATE users SET reset_code_verified_at = NOW() WHERE id = ?");
    $stmt->execute([$user['id']]);

    echo json_encode(['success' => true]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur serveur.']);
}
?>

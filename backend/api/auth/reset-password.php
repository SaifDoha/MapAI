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
$password = trim($body['password'] ?? '');

if (!$email || !$password) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Données manquantes.']);
    exit;
}

if (strlen($password) < 8) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Le mot de passe doit faire au moins 8 caractères.']);
    exit;
}

try {
    $stmt = $pdo->prepare("
        SELECT id, reset_code_verified_at
        FROM users
        WHERE email = ? AND is_active = 1
        LIMIT 1
    ");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !$user['reset_code_verified_at']) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Code non vérifié.']);
        exit;
    }

    if (strtotime($user['reset_code_verified_at']) < time() - 900) {
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Session de réinitialisation expirée.']);
        exit;
    }

    $hash = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $pdo->prepare("
        UPDATE users
        SET password_hash = ?, reset_code = NULL, reset_code_expires_at = NULL, reset_code_verified_at = NULL
        WHERE id = ?
    ");
    $stmt->execute([$hash, $user['id']]);

    echo json_encode(['success' => true]);
} catch (Throwable $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur serveur.']);
}
?>

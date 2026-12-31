<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=utf-8");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once __DIR__ . '/../../config/bootstrap.php';

function ensureResetColumns(PDO $pdo): void {
    $columns = [
        'reset_code' => "ALTER TABLE users ADD COLUMN reset_code VARCHAR(10) NULL",
        'reset_code_expires_at' => "ALTER TABLE users ADD COLUMN reset_code_expires_at DATETIME NULL",
        'reset_code_verified_at' => "ALTER TABLE users ADD COLUMN reset_code_verified_at DATETIME NULL",
    ];

    foreach ($columns as $column => $sql) {
        $stmt = $pdo->prepare("
            SELECT 1
            FROM INFORMATION_SCHEMA.COLUMNS
            WHERE TABLE_SCHEMA = DATABASE()
              AND TABLE_NAME = 'users'
              AND COLUMN_NAME = ?
            LIMIT 1
        ");
        $stmt->execute([$column]);
        if (!$stmt->fetch()) {
            $pdo->exec($sql);
        }
    }
}

$body = json_decode(file_get_contents('php://input'), true);
$email = trim($body['email'] ?? '');

if (!$email) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email requis.']);
    exit;
}

try {
    ensureResetColumns($pdo);

    $stmt = $pdo->prepare("SELECT id FROM users WHERE email = ? AND is_active = 1 LIMIT 1");
    $stmt->execute([$email]);
    if (!$stmt->fetch()) {
        http_response_code(404);
        echo json_encode(['success' => false, 'message' => 'Aucun compte associé à cet email.']);
        exit;
    }

    $code = (string) random_int(100000, 999999);
    $stmt = $pdo->prepare("
        UPDATE users
        SET reset_code = ?, reset_code_expires_at = DATE_ADD(NOW(), INTERVAL 15 MINUTE), reset_code_verified_at = NULL
        WHERE email = ?
    ");
    $stmt->execute([$code, $email]);

    echo json_encode([
        'success' => true,
        'message' => 'Code de réinitialisation généré.',
        'dev_code' => $code,
    ]);
} catch (Throwable $e) {
    error_log('[forgot-password] ' . $e->getMessage());
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur serveur.']);
}
?>

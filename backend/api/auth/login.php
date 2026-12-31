<?php
// ============================================================
// api/auth/login.php — Connexion
// ============================================================

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

// bootstrap démarre la session avec cookie_path='/' et charge le .env + PDO
require_once __DIR__ . '/../../config/bootstrap.php';

$body     = json_decode(file_get_contents('php://input'), true);
$email    = trim($body['email']    ?? '');
$password = trim($body['password'] ?? '');

if (!$email || !$password) {
    http_response_code(400);
    echo json_encode(['success' => false, 'message' => 'Email et mot de passe requis.']);
    exit;
}

try {
    $stmt = $pdo->prepare("SELECT id, username, email, password_hash, role_id, is_active FROM users WHERE email = ? LIMIT 1");
    $stmt->execute([$email]);
    $user = $stmt->fetch();

    if (!$user || !password_verify($password, $user['password_hash'])) {
        http_response_code(401);
        echo json_encode(['success' => false, 'message' => 'Email ou mot de passe incorrect.']);
        exit;
    }
    if (!$user['is_active']) {
        http_response_code(403);
        echo json_encode(['success' => false, 'message' => 'Votre compte est désactivé.']);
        exit;
    }

    $_SESSION['user_id']   = $user['id'];
    $_SESSION['username']  = $user['username'];
    $_SESSION['email']     = $user['email'];
    $_SESSION['role_id']   = $user['role_id'];
    // Compatibilité avec l'ancienne vérification par user_role string
    $_SESSION['user_role'] = ($user['role_id'] === 1) ? 'admin' : 'user';

    echo json_encode([
        'success' => true,
        'message' => 'Connexion réussie.',
        'user'    => [
            'id'       => (int)$user['id'],
            'username' => $user['username'],
            'email'    => $user['email'],
            'role_id'  => (int)$user['role_id'],
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => 'Erreur serveur.']);
}

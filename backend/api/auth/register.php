<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=utf-8");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

session_start();
require_once '../../config/db.php';

$body     = json_decode(file_get_contents('php://input'), true);
$username = trim($body['username'] ?? '');
$email    = trim($body['email']    ?? '');
$password = trim($body['password'] ?? '');

if (!$username || !$email || !$password) {
    http_response_code(400); echo json_encode(['success'=>false,'message'=>'Tous les champs sont requis.']); exit;
}
if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
    http_response_code(400); echo json_encode(['success'=>false,'message'=>'Email invalide.']); exit;
}
if (strlen($password) < 8) {
    http_response_code(400); echo json_encode(['success'=>false,'message'=>'Mot de passe trop court (8 caractères min).']); exit;
}

try {
    $stmt = $pdo->prepare("SELECT id FROM users WHERE email=? OR username=? LIMIT 1");
    $stmt->execute([$email, $username]);
    if ($stmt->fetch()) {
        http_response_code(409);
        echo json_encode(['success'=>false,'message'=>'Email ou nom d\'utilisateur déjà utilisé.']); exit;
    }

    $hash = password_hash($password, PASSWORD_BCRYPT);
    $stmt = $pdo->prepare("INSERT INTO users (role_id, username, email, password_hash, is_active, created_at) VALUES (2,?,?,?,1,NOW())");
    $stmt->execute([$username, $email, $hash]);
    $user_id = $pdo->lastInsertId();

    $_SESSION['user_id']  = $user_id;
    $_SESSION['username'] = $username;
    $_SESSION['email']    = $email;
    $_SESSION['role_id']  = 2;

    echo json_encode(['success'=>true,'user'=>['id'=>(int)$user_id,'username'=>$username,'email'=>$email,'role_id'=>2]]);
} catch (PDOException $e) {
    http_response_code(500); echo json_encode(['success'=>false,'message'=>'Erreur serveur.']);
}

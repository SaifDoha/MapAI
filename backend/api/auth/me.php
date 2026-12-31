<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=utf-8");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once __DIR__ . '/../../config/bootstrap.php';

if (isset($_SESSION['user_id'])) {
    echo json_encode(['success' => true, 'authenticated' => true, 'user' => [
        'id'       => (int)$_SESSION['user_id'],
        'username' => $_SESSION['username'],
        'email'    => $_SESSION['email'],
        'role_id'  => (int)$_SESSION['role_id'],
    ]]);
} else {
    echo json_encode(['success' => true, 'authenticated' => false, 'user' => null]);
}

<?php
$origin = $_SERVER['HTTP_ORIGIN'] ?? 'http://localhost:5173';
$allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:5174',
    'http://localhost:5175',
    'http://127.0.0.1:5173',
    'http://127.0.0.1:5174',
    'http://127.0.0.1:5175',
];
if (in_array($origin, $allowedOrigins, true)) {
    header("Access-Control-Allow-Origin: $origin");
} else {
    header("Access-Control-Allow-Origin: http://localhost:5173");
}
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/auth.php';

function send_json(array $payload, int $status = 200): void {
    http_response_code($status);
    echo json_encode($payload);
    exit;
}

try {
    if ($_SERVER['REQUEST_METHOD'] === 'GET') {
        $stmt = $pdo->query("
            SELECT c.id, c.name,
                   COUNT(tc.tool_id) AS tool_count
            FROM categories c
            LEFT JOIN tool_categories tc ON tc.category_id = c.id
            GROUP BY c.id
            ORDER BY c.id ASC
        ");
        echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
        exit;
    }

    if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
        send_json(['success' => false, 'message' => 'Methode non autorisee.'], 405);
    }

    if (!is_admin()) {
        send_json(['success' => false, 'message' => 'Acces reserve aux administrateurs.'], 403);
    }

    $data = json_decode(file_get_contents('php://input'), true);
    if (!is_array($data)) {
        send_json(['success' => false, 'message' => 'Requete JSON invalide.'], 400);
    }

    $action = $data['action'] ?? '';

    if ($action === 'add') {
        $name = trim($data['name'] ?? '');
        if ($name === '') {
            send_json(['success' => false, 'message' => 'Le nom de la categorie est requis.'], 400);
        }

        $exists = $pdo->prepare("SELECT id FROM categories WHERE LOWER(name) = LOWER(?) LIMIT 1");
        $exists->execute([$name]);
        if ($exists->fetch()) {
            send_json(['success' => false, 'message' => 'Cette categorie existe deja.'], 409);
        }

        $stmt = $pdo->prepare("INSERT INTO categories (name) VALUES (?)");
        $stmt->execute([$name]);

        send_json([
            'success' => true,
            'id' => (int)$pdo->lastInsertId(),
            'name' => $name,
        ]);
    }

    if ($action === 'delete') {
        $id = (int)($data['id'] ?? 0);
        if ($id <= 0) {
            send_json(['success' => false, 'message' => 'ID de categorie invalide.'], 400);
        }

        $stmt = $pdo->prepare("DELETE FROM categories WHERE id = ?");
        $stmt->execute([$id]);
        send_json(['success' => true]);
    }

    if ($action === 'edit') {
        $id = (int)($data['id'] ?? 0);
        $name = trim($data['name'] ?? '');
        if ($id <= 0 || $name === '') {
            send_json(['success' => false, 'message' => 'Donnees de categorie invalides.'], 400);
        }

        $stmt = $pdo->prepare("UPDATE categories SET name = ? WHERE id = ?");
        $stmt->execute([$name, $id]);
        send_json(['success' => true]);
    }

    send_json(['success' => false, 'message' => 'Action invalide.'], 400);
} catch (PDOException $e) {
    send_json(['success' => false, 'message' => 'Erreur base de donnees.'], 500);
}

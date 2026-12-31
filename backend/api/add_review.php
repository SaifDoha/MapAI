<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Accept");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(["error" => "Méthode non autorisée"]);
    exit;
}

$data = json_decode(file_get_contents("php://input"), true);

$tool_id = isset($data['tool_id']) ? (int)$data['tool_id'] : 0;
$author  = isset($data['author'])  ? trim($data['author'])  : '';
$rating  = isset($data['rating'])  ? (int)$data['rating']   : 0;
$content = isset($data['content']) ? trim($data['content']) : '';

if ($tool_id <= 0 || $rating < 1 || $rating > 5 || empty($author) || empty($content)) {
    http_response_code(400);
    echo json_encode(["error" => "Données invalides"]);
    exit;
}

require_once __DIR__ . '/../config/bootstrap.php';

try {
    // Déterminer l'user_id : session > POST > anonyme
    $user_id = null;

    if (isset($_SESSION['user_id'])) {
        $user_id = (int)$_SESSION['user_id'];
        // Récupérer le username de la session pour l'affichage
        $stmt = $pdo->prepare("SELECT username FROM users WHERE id = ? LIMIT 1");
        $stmt->execute([$user_id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if ($row) $author = $row['username'];
    } else {
        // Cherche ou crée un user anonyme avec ce nom
        $stmt = $pdo->prepare("SELECT id FROM users WHERE username = ? LIMIT 1");
        $stmt->execute([$author]);
        $user_row = $stmt->fetch(PDO::FETCH_ASSOC);

        if ($user_row) {
            $user_id = $user_row['id'];
        } else {
            $stmt = $pdo->prepare("
                INSERT INTO users (role_id, username, is_active, email, password_hash)
                VALUES (2, ?, 1, ?, 'anonymous')
            ");
            $anon_email = strtolower(str_replace(' ', '_', $author)) . '_' . time() . '@anonymous.com';
            $stmt->execute([$author, $anon_email]);
            $user_id = $pdo->lastInsertId();
        }
    }

    // Insérer le commentaire
    $stmt = $pdo->prepare("
        INSERT INTO comments (user_id, tool_id, content, rating, created_at)
        VALUES (?, ?, ?, ?, NOW())
    ");
    $stmt->execute([$user_id, $tool_id, $content, $rating]);

    // Recalculer la moyenne
    $stmt = $pdo->prepare("
        SELECT AVG(rating) AS avg_rating, COUNT(*) AS cnt
        FROM comments WHERE tool_id = ? AND rating IS NOT NULL AND is_flagged = 0
    ");
    $stmt->execute([$tool_id]);
    $stats = $stmt->fetch(PDO::FETCH_ASSOC);

    // Met à jour UNIQUEMENT la note utilisateurs — ne touche pas documentation_rating
    $pdo->prepare("UPDATE tools SET average_rating = ?, review_count = ? WHERE id = ?")
        ->execute([round($stats['avg_rating'], 1), $stats['cnt'], $tool_id]);

    echo json_encode([
        "success" => true,
        "review"  => [
            "author" => $author,
            "rating" => $rating,
            "date"   => date('M Y'),
            "text"   => $content
        ]
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => $e->getMessage()]);
}
?>
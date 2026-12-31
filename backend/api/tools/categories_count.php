<?php
// ============================================================
// BackEnd/api/tools/categories_count.php
// Retourne chaque catégorie avec le vrai nombre d'outils depuis la DB
// GET /api/tools/categories_count.php
// ============================================================
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Content-Type: application/json; charset=utf-8");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once '../../config/db.php';

try {
    $stmt = $pdo->query("
        SELECT
            c.id,
            c.name,
            c.icon,
            COUNT(DISTINCT tc.tool_id) AS tool_count
        FROM categories c
        LEFT JOIN tool_categories tc ON tc.category_id = c.id
        LEFT JOIN tools t ON t.id = tc.tool_id AND t.status = 'active'
        GROUP BY c.id
        ORDER BY c.id ASC
    ");
    $categories = $stmt->fetchAll();

    // Compte total tous outils confondus
    $total = $pdo->query("SELECT COUNT(*) FROM tools WHERE status = 'active'")->fetchColumn();

    $result = [];
    foreach ($categories as $cat) {
        $result[] = [
            'id'         => (int) $cat['id'],
            'name'       => $cat['name'],
            'icon'       => $cat['icon'],
            'tool_count' => (int) $cat['tool_count'],
        ];
    }

    echo json_encode([
        'success'     => true,
        'total_tools' => (int) $total,
        'data'        => $result,
    ]);

} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(['success' => false, 'message' => $e->getMessage()]);
}

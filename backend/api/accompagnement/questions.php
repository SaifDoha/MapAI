<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once '../../config/db.php';
$category_id = intval($_GET['category_id'] ?? 0);
if ($category_id <= 0) { http_response_code(400); echo json_encode(['success'=>false,'message'=>'category_id requis.']); exit; }

try {
    $cat = $pdo->prepare("SELECT id, name, icon FROM categories WHERE id=?");
    $cat->execute([$category_id]);
    $categorie = $cat->fetch();
    if (!$categorie) { http_response_code(404); echo json_encode(['success'=>false,'message'=>'Catégorie introuvable.']); exit; }

    $stmtQ = $pdo->prepare("SELECT id, content, order_index FROM questions WHERE category_id=? ORDER BY order_index ASC LIMIT 10");
    $stmtQ->execute([$category_id]);
    $questions = $stmtQ->fetchAll();

    $stmtA = $pdo->prepare("
        SELECT a.id AS answer_id, f.id AS feature_id, COALESCE(a.label, f.name) AS label 
        FROM answers a
        JOIN features f ON f.id = a.feature_id
        WHERE a.question_id = ?
        ORDER BY f.name ASC
    ");

    $result = [];
    foreach ($questions as $q) {
        $stmtA->execute([$q['id']]);
        $reponses = $stmtA->fetchAll();
        $result[] = [
            'question_id' => (int)$q['id'],
            'question'    => $q['content'],
            'order'       => (int)$q['order_index'],
            'type'        => 'unique',   // choix unique
            'reponses'    => array_map(fn($r) => [
                'answer_id'  => (int)$r['answer_id'],
                'feature_id' => (int)$r['feature_id'],
                'label'      => $r['label'],
            ], $reponses),
        ];
    }

    echo json_encode([
        'success'        => true,
        'category_id'    => (int)$category_id,
        'categorie_name' => $categorie['name'],
        'icon'           => $categorie['icon'],
        'questions'      => $result,
    ]);
} catch (PDOException $e) {
    http_response_code(500); echo json_encode(['success'=>false,'message'=>$e->getMessage()]);
}

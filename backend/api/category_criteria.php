<?php
// ============================================================
// category_criteria.php
// Gestion admin : questions, réponses (answer_feature_weights)
// et critères (category_criteria) par catégorie
// ============================================================

$origin = $_SERVER['HTTP_ORIGIN'] ?? 'http://localhost:5173';
$allowedOrigins = [
    'http://localhost:5173', 'http://localhost:5174', 'http://localhost:5175',
    'http://127.0.0.1:5173', 'http://127.0.0.1:5174', 'http://127.0.0.1:5175',
];
header("Access-Control-Allow-Origin: " . (in_array($origin, $allowedOrigins, true) ? $origin : 'http://localhost:5173'));
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/auth.php';

function sjson(array $p, int $s = 200): void {
    http_response_code($s);
    echo json_encode($p);
    exit;
}

if (!is_admin()) {
    sjson(['success' => false, 'message' => 'Accès réservé aux administrateurs.'], 403);
}

// ── GET ──────────────────────────────────────────────────────
// ?category_id=X  → questions + réponses + critères de la catégorie
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $cat_id = intval($_GET['category_id'] ?? 0);
    if ($cat_id <= 0) sjson(['success' => false, 'message' => 'category_id requis.'], 400);

    try {
        // Questions
        $qStmt = $pdo->prepare("
            SELECT q.id, q.content, q.order_index,
                   COALESCE(cc.weight, 1.0) AS critere_weight,
                   cc.id AS critere_id
            FROM questions q
            LEFT JOIN category_criteria cc ON cc.category_id = ? AND cc.id = q.id
            WHERE q.category_id = ?
            ORDER BY q.order_index ASC
        ");
        $qStmt->execute([$cat_id, $cat_id]);
        $questions = $qStmt->fetchAll();

        // Pour chaque question → ses réponses + poids features
        $aStmt = $pdo->prepare("
            SELECT a.id AS answer_id, a.question_id, a.feature_id,
                   COALESCE(a.label, f.name) AS feature_name,
                   COALESCE(afw.weight, 1.0) AS weight,
                   afw.id AS afw_id
            FROM answers a
            JOIN features f ON f.id = a.feature_id
            LEFT JOIN answer_feature_weights afw ON afw.answer_id = a.id
            WHERE a.question_id = ?
            ORDER BY f.name ASC
        ");

        $result = [];
        foreach ($questions as $q) {
            $aStmt->execute([$q['id']]);
            $answers = $aStmt->fetchAll();
            $result[] = [
                'id'             => (int)$q['id'],
                'content'        => $q['content'],
                'order_index'    => (int)$q['order_index'],
                'critere_weight' => (float)$q['critere_weight'],
                'critere_id'     => $q['critere_id'] ? (int)$q['critere_id'] : null,
                'answers'        => array_map(fn($a) => [
                    'answer_id'    => (int)$a['answer_id'],
                    'feature_id'   => (int)$a['feature_id'],
                    'feature_name' => $a['feature_name'],
                    'weight'       => (float)$a['weight'],
                    'afw_id'       => $a['afw_id'] ? (int)$a['afw_id'] : null,
                ], $answers),
            ];
        }

        // Liste features disponibles pour ajout de réponses
        $features = $pdo->query("SELECT id, name FROM features ORDER BY name ASC")->fetchAll();

        sjson(['success' => true, 'questions' => $result, 'features' => $features]);

    } catch (PDOException $e) {
        sjson(['success' => false, 'message' => $e->getMessage()], 500);
    }
}

// ── POST ─────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] !== 'POST') sjson(['success' => false, 'message' => 'Méthode non autorisée.'], 405);

$data   = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $data['action'] ?? '';

try {

    // ── QUESTIONS ────────────────────────────────────────────

    if ($action === 'add_question') {
        $cat_id  = intval($data['category_id'] ?? 0);
        $content = trim($data['content'] ?? '');
        $order   = intval($data['order_index'] ?? 0);
        if (!$cat_id || !$content) sjson(['success' => false, 'message' => 'category_id et content requis.'], 400);

        $pdo->prepare("INSERT INTO questions (category_id, content, order_index) VALUES (?, ?, ?)")
            ->execute([$cat_id, $content, $order]);
        $newId = (int)$pdo->lastInsertId();

        // Créer aussi le critère par défaut (weight = 1.0)
        $pdo->prepare("INSERT IGNORE INTO category_criteria (category_id, id, weight) VALUES (?, ?, 1.0)")
            ->execute([$cat_id, $newId]);

        sjson(['success' => true, 'id' => $newId]);
    }

    if ($action === 'edit_question') {
        $id      = intval($data['id'] ?? 0);
        $content = trim($data['content'] ?? '');
        $order   = intval($data['order_index'] ?? 0);
        if (!$id || !$content) sjson(['success' => false, 'message' => 'id et content requis.'], 400);

        $pdo->prepare("UPDATE questions SET content = ?, order_index = ? WHERE id = ?")
            ->execute([$content, $order, $id]);
        sjson(['success' => true]);
    }

    if ($action === 'delete_question') {
        $id = intval($data['id'] ?? 0);
        if (!$id) sjson(['success' => false, 'message' => 'id requis.'], 400);

        // Supprimer en cascade manuellement : afw → answers → criteria → question
        $answers = $pdo->prepare("SELECT id FROM answers WHERE question_id = ?");
        $answers->execute([$id]);
        foreach ($answers->fetchAll() as $a) {
            $pdo->prepare("DELETE FROM answer_feature_weights WHERE answer_id = ?")->execute([$a['id']]);
        }
        $pdo->prepare("DELETE FROM answers WHERE question_id = ?")->execute([$id]);
        $pdo->prepare("DELETE FROM category_criteria WHERE id = ?")->execute([$id]);
        $pdo->prepare("DELETE FROM questions WHERE id = ?")->execute([$id]);
        sjson(['success' => true]);
    }

    // ── RÉPONSES ─────────────────────────────────────────────

    if ($action === 'add_answer') {
        $question_id = intval($data['question_id'] ?? 0);
        $feature_id  = intval($data['feature_id'] ?? 0);
        $weight      = floatval($data['weight'] ?? 1.0);
        if (!$question_id || !$feature_id) sjson(['success' => false, 'message' => 'question_id et feature_id requis.'], 400);

        // Vérifie que la réponse n'existe pas déjà
        $check = $pdo->prepare("SELECT id FROM answers WHERE question_id = ? AND feature_id = ?");
        $check->execute([$question_id, $feature_id]);
        if ($check->fetch()) sjson(['success' => false, 'message' => 'Cette réponse existe déjà pour cette question.'], 409);

        $pdo->prepare("INSERT INTO answers (question_id, feature_id) VALUES (?, ?)")
            ->execute([$question_id, $feature_id]);
        $answerId = (int)$pdo->lastInsertId();

        // Créer le poids dans answer_feature_weights
        $pdo->prepare("INSERT INTO answer_feature_weights (answer_id, feature_id, weight) VALUES (?, ?, ?)")
            ->execute([$answerId, $feature_id, $weight]);

        sjson(['success' => true, 'answer_id' => $answerId]);
    }

    if ($action === 'edit_answer_weight') {
        $afw_id = intval($data['afw_id'] ?? 0);
        $weight = floatval($data['weight'] ?? 1.0);
        if (!$afw_id) sjson(['success' => false, 'message' => 'afw_id requis.'], 400);

        $pdo->prepare("UPDATE answer_feature_weights SET weight = ? WHERE id = ?")
            ->execute([$weight, $afw_id]);
        sjson(['success' => true]);
    }

    if ($action === 'delete_answer') {
        $answer_id = intval($data['answer_id'] ?? 0);
        if (!$answer_id) sjson(['success' => false, 'message' => 'answer_id requis.'], 400);

        $pdo->prepare("DELETE FROM answer_feature_weights WHERE answer_id = ?")->execute([$answer_id]);
        $pdo->prepare("DELETE FROM answers WHERE id = ?")->execute([$answer_id]);
        sjson(['success' => true]);
    }

    // ── CRITÈRES (poids des questions) ───────────────────────

    if ($action === 'edit_critere') {
        $cat_id     = intval($data['category_id'] ?? 0);
        $question_id = intval($data['question_id'] ?? 0);
        $weight     = floatval($data['weight'] ?? 1.0);
        if (!$cat_id || !$question_id) sjson(['success' => false, 'message' => 'category_id et question_id requis.'], 400);

        // UPSERT : met à jour ou crée
        $pdo->prepare("
            INSERT INTO category_criteria (category_id, id, weight)
            VALUES (?, ?, ?)
            ON DUPLICATE KEY UPDATE weight = VALUES(weight)
        ")->execute([$cat_id, $question_id, $weight]);
        sjson(['success' => true]);
    }

    sjson(['success' => false, 'message' => "Action inconnue : $action"], 400);

} catch (PDOException $e) {
    sjson(['success' => false, 'message' => $e->getMessage()], 500);
}

<?php
ob_start();

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once 'db.php';

// ── Créer les tables manquantes si elles n'existent pas ────
$pdo->exec("
    CREATE TABLE IF NOT EXISTS cons_pros (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        tool_id     INT NOT NULL,
        type        ENUM('pro','con') NOT NULL,
        description TEXT NOT NULL,
        sort_order  INT DEFAULT 0,
        INDEX idx_tool (tool_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS tool_social_links (
        id      INT AUTO_INCREMENT PRIMARY KEY,
        tool_id INT NOT NULL,
        label   VARCHAR(100) NOT NULL,
        url     VARCHAR(500) NOT NULL,
        INDEX idx_tool (tool_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS tool_who_is_using (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        tool_id     INT NOT NULL,
        title       VARCHAR(200) NOT NULL,
        description TEXT,
        is_uncommon TINYINT(1) DEFAULT 0,
        sort_order  INT DEFAULT 0,
        INDEX idx_tool (tool_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS tool_plans (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        tool_id     INT NOT NULL,
        name        VARCHAR(100) NOT NULL,
        price       FLOAT DEFAULT 0,
        price_label VARCHAR(100),
        price_prefix VARCHAR(50) DEFAULT '',
        tagline     VARCHAR(255),
        is_popular  TINYINT(1) DEFAULT 0,
        sort_order  INT DEFAULT 0,
        INDEX idx_tool (tool_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

    CREATE TABLE IF NOT EXISTS tool_plan_features (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        plan_id     INT NOT NULL,
        description TEXT NOT NULL,
        sort_order  INT DEFAULT 0,
        INDEX idx_plan (plan_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
");

// ── Action POST : sauvegarder ──────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data    = json_decode(file_get_contents('php://input'), true);
    $tool_id = (int)($data['tool_id'] ?? 0);
    if (!$tool_id) {
        ob_end_clean();
        http_response_code(400);
        echo json_encode(['error' => 'tool_id manquant']);
        exit;
    }
    $pdo->prepare("UPDATE tools SET saves = saves + 1 WHERE id = ?")->execute([$tool_id]);
    $stmt = $pdo->prepare("SELECT saves FROM tools WHERE id = ?");
    $stmt->execute([$tool_id]);
    $row = $stmt->fetch(PDO::FETCH_ASSOC);
    ob_end_clean();
    echo json_encode(['success' => true, 'saves' => (int)$row['saves']]);
    exit;
}

// ── Paramètre id (GET) ────────────────────────────────────
$id = isset($_GET['id']) ? (int)$_GET['id'] : 0;
if ($id <= 0) {
    ob_end_clean();
    http_response_code(400);
    echo json_encode(["error" => "Paramètre id manquant ou invalide"]);
    exit;
}

// ── 1. Données principales ────────────────────────────────
$stmt = $pdo->prepare("
    SELECT
        t.id, t.name, t.description, t.long_description,
        t.url AS website, t.logo_url,
        t.pricing_label AS pricing_model,
        t.pricing_model AS pricing_type,
        t.saves, t.average_rating, t.review_count, t.updated_at,
        t.documentation_rating,
        p.name AS provider_name
    FROM tools t
    LEFT JOIN providers p ON p.id = t.provider_id
    WHERE t.id = ? AND t.status = 'active'
");
$stmt->execute([$id]);
$tool = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$tool) {
    ob_end_clean();
    http_response_code(404);
    echo json_encode(["error" => "Outil introuvable"]);
    exit;
}

$tool['updatedDate']    = $tool['updated_at'] ? date('d/m/Y', strtotime($tool['updated_at'])) : '';
$tool['id']             = (int)   $tool['id'];
$tool['saves']          = (int)   $tool['saves'];
$tool['average_rating']      = (float) $tool['average_rating'];
$tool['review_count']        = (int)   $tool['review_count'];
$tool['documentation_rating'] = $tool['documentation_rating'] !== null ? (float) $tool['documentation_rating'] : null;
unset($tool['updated_at']);

// ── 2. Catégories ─────────────────────────────────────────
$stmt = $pdo->prepare("
    SELECT c.name, tc.category_id
    FROM tool_categories tc
    JOIN categories c ON c.id = tc.category_id
    WHERE tc.tool_id = ?
");
$stmt->execute([$id]);
$catRows            = $stmt->fetchAll(PDO::FETCH_ASSOC);
$tool['categories'] = array_column($catRows, 'name');
$catIds             = array_column($catRows, 'category_id');

// ── 3. Fonctionnalités (table 'features' qui existe) ──────
try {
    $stmt = $pdo->prepare("SELECT name AS title, description AS `desc` FROM features WHERE tool_id = ?");
    $stmt->execute([$id]);
    $tool['features']     = $stmt->fetchAll(PDO::FETCH_ASSOC);
    $tool['key_features'] = $tool['features'];
} catch (Exception $e) {
    $tool['features']     = [];
    $tool['key_features'] = [];
}

// ── 4. Avantages & Inconvénients ──────────────────────────
try {
    $stmt = $pdo->prepare("SELECT type, description FROM cons_pros WHERE tool_id = ? ORDER BY type DESC");
    $stmt->execute([$id]);
    $tool['pros'] = [];
    $tool['cons'] = [];
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        if ($row['type'] === 'pro') $tool['pros'][] = $row['description'];
        else                        $tool['cons'][] = $row['description'];
    }
} catch (Exception $e) {
    $tool['pros'] = [];
    $tool['cons'] = [];
}

// ── 5. Réseaux sociaux ────────────────────────────────────
try {
    $stmt = $pdo->prepare("SELECT label, url AS href FROM tool_social_links WHERE tool_id = ?");
    $stmt->execute([$id]);
    $tool['socialLinks'] = $stmt->fetchAll(PDO::FETCH_ASSOC);
} catch (Exception $e) {
    $tool['socialLinks'] = [];
}

// ── 6. Commentaires / Avis ────────────────────────────────
try {
    $stmt = $pdo->prepare("
        SELECT u.username AS author, c.rating,
               DATE_FORMAT(c.created_at, '%b %Y') AS date,
               c.content AS text
        FROM comments c
        JOIN users u ON u.id = c.user_id
        WHERE c.tool_id = ? AND c.parent_comment_id IS NULL
          AND c.is_flagged = 0 AND c.rating IS NOT NULL
        ORDER BY c.created_at DESC
    ");
    $stmt->execute([$id]);
    $reviews = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($reviews as &$r) $r['rating'] = (int)$r['rating'];
    $tool['reviews'] = $reviews;
} catch (Exception $e) {
    $tool['reviews'] = [];
}

// ── 7. Répartition des notes ──────────────────────────────
try {
    $stmt = $pdo->prepare("
        SELECT rating, COUNT(*) AS cnt FROM comments
        WHERE tool_id = ? AND rating IS NOT NULL AND is_flagged = 0
        GROUP BY rating
    ");
    $stmt->execute([$id]);
    $breakdown = [5 => 0, 4 => 0, 3 => 0, 2 => 0, 1 => 0];
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        $breakdown[(int)$row['rating']] = (int)$row['cnt'];
    }
    $tool['ratingBreakdown'] = $breakdown;
} catch (Exception $e) {
    $tool['ratingBreakdown'] = [5 => 0, 4 => 0, 3 => 0, 2 => 0, 1 => 0];
}

// ── 8. Alternatives ───────────────────────────────────────
try {
    if (!empty($catIds)) {
        $placeholders = implode(',', array_fill(0, count($catIds), '?'));
        $stmt = $pdo->prepare("
            SELECT t.id, t.name, t.description, t.logo_url,
                   t.pricing_label AS pricing_model,
                   t.average_rating, t.review_count
            FROM tools t
            JOIN tool_categories tc ON tc.tool_id = t.id
            WHERE tc.category_id IN ($placeholders)
              AND t.id != ? AND t.status = 'active'
            GROUP BY t.id
            ORDER BY COUNT(tc.category_id) DESC, t.average_rating DESC, t.saves DESC
            LIMIT 6
        ");
        $stmt->execute(array_merge($catIds, [$id]));
        $alts = $stmt->fetchAll(PDO::FETCH_ASSOC);
        foreach ($alts as &$a) {
            $a['id']             = (int)   $a['id'];
            $a['average_rating'] = (float) $a['average_rating'];
            $a['review_count']   = (int)   $a['review_count'];
        }
        $tool['alternatives'] = $alts;
    } else {
        $tool['alternatives'] = [];
    }
} catch (Exception $e) {
    $tool['alternatives'] = [];
}

// ── 9. Plans tarifaires ───────────────────────────────────
try {
    $stmt = $pdo->prepare("
        SELECT id, name, price, price_label, price_prefix, tagline, is_popular, sort_order
        FROM tool_plans WHERE tool_id = ? ORDER BY sort_order ASC LIMIT 3
    ");
    $stmt->execute([$id]);
    $plans = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($plans as &$plan) {
        $plan['id']         = (int)   $plan['id'];
        $plan['price']      = (float) $plan['price'];
        $plan['is_popular'] = (bool)  $plan['is_popular'];
        $stmtF = $pdo->prepare("SELECT description FROM tool_plan_features WHERE plan_id = ? ORDER BY sort_order ASC");
        $stmtF->execute([$plan['id']]);
        $plan['features'] = $stmtF->fetchAll(PDO::FETCH_ASSOC);
    }
    $tool['plans'] = $plans;
} catch (Exception $e) {
    $tool['plans'] = [];
}

// ── 10. Qui utilise cet outil ─────────────────────────────
try {
    $stmt = $pdo->prepare("
        SELECT title, description, is_uncommon AS uncommon
        FROM tool_who_is_using WHERE tool_id = ? ORDER BY sort_order ASC
    ");
    $stmt->execute([$id]);
    $whoRows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($whoRows as &$w) $w['uncommon'] = (bool)$w['uncommon'];
    $tool['who_is_using'] = $whoRows;
} catch (Exception $e) {
    $tool['who_is_using'] = [];
}

ob_end_clean();
echo json_encode($tool, JSON_UNESCAPED_UNICODE | JSON_PRETTY_PRINT);
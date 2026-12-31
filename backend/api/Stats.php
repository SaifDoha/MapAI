<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once 'db.php';

$stats = [];
$stats['total_tools']      = (int)$pdo->query("SELECT COUNT(*) FROM tools")->fetchColumn();
$stats['total_users']      = (int)$pdo->query("SELECT COUNT(*) FROM users")->fetchColumn();
$stats['total_comments']   = (int)$pdo->query("SELECT COUNT(*) FROM comments")->fetchColumn();
$stats['pending_tools']    = (int)$pdo->query("SELECT COUNT(*) FROM tools WHERE status = 'pending'")->fetchColumn();
$stats['flagged_comments'] = (int)$pdo->query("SELECT COUNT(*) FROM comments WHERE is_flagged = 1")->fetchColumn();

// ── Top Tools dynamiques ──────────────────────────────────────────────────────
// Même logique que top_week.php : score calculé sur tool_weekly_stats de la semaine courante.
// Si un outil n'a pas de stats cette semaine, il tombe en bas (week_score = 0).
try {
    $topTools = $pdo->query("
        SELECT
            t.name,
            COALESCE(w.views,  0) AS views,
            COALESCE(w.saves,  0) AS favorite_count,
            COALESCE(w.rating, 0) AS week_rating,
            ROUND(
                (COALESCE(w.views,  0) / 100 * 0.3) +
                (COALESCE(w.saves,  0) / 50  * 0.4) +
                (COALESCE(w.rating, 0)        * 0.3),
                2
            ) AS week_score
        FROM tools t
        LEFT JOIN tool_weekly_stats w
            ON w.tool_id = t.id
            AND w.week = DATE_SUB(CURDATE(), INTERVAL WEEKDAY(CURDATE()) DAY)
        WHERE t.status = 'active'
        ORDER BY week_score DESC
        LIMIT 5
    ")->fetchAll(PDO::FETCH_ASSOC);
} catch (Exception $e) {
    $topTools = [];
}

$stats['top_tools'] = $topTools;

// ── New Tools dynamiques ──────────────────────────────────────────────────────
// Les 5 derniers outils actifs ajoutés à la plateforme.
try {
    $newTools = $pdo->query("
        SELECT t.name, t.created_at, t.pricing_label, t.average_rating AS rating
        FROM tools t
        WHERE t.status = 'active'
        ORDER BY t.created_at DESC
        LIMIT 5
    ")->fetchAll(PDO::FETCH_ASSOC);
} catch (Exception $e) {
    $newTools = [];
}

$stats['new_tools'] = $newTools;

echo json_encode($stats, JSON_UNESCAPED_UNICODE);
?>
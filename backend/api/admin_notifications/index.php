<?php
/**
 * admin_notifications/index.php
 * ─────────────────────────────────────────────────────────────
 * GET  → résumé des notifications admin :
 *         - soumissions en attente
 *         - tickets d'aide ouverts / en attente
 *         - commentaires signalés
 *
 * Réservé aux administrateurs.
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once __DIR__ . '/../../config/bootstrap.php';
require_once __DIR__ . '/../auth.php';

if (!is_admin()) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Accès réservé aux administrateurs.']);
    exit;
}

// ── Soumissions ───────────────────────────────────────────────
$submStats = $pdo->query("
    SELECT
        COUNT(*) AS total,
        SUM(status = 'pending')  AS pending,
        SUM(status = 'approved') AS approved,
        SUM(status = 'rejected') AS rejected,
        ROUND(AVG(COALESCE(agent_score, ai_score))) AS avg_score
    FROM tool_suggestions
")->fetch(PDO::FETCH_ASSOC);

// Dernières soumissions en attente (preview)
$pendingSubs = $pdo->query("
    SELECT ts.id, ts.name_outil, ts.tool_url, ts.category, ts.pricing,
           ts.status, ts.created_at,
           ts.agent_score, ts.agent_recommendation,
           ts.submitter_name, ts.submitter_email,
           u.username AS user_name
    FROM tool_suggestions ts
    LEFT JOIN users u ON u.id = ts.user_id
    WHERE ts.status = 'pending'
    ORDER BY ts.created_at DESC
    LIMIT 10
")->fetchAll(PDO::FETCH_ASSOC);

// ── Tickets d'aide ────────────────────────────────────────────
$tickStats = ['total' => 0, 'open' => 0, 'pending' => 0, 'resolved' => 0, 'closed' => 0];
$recentTickets = [];

try {
    $tickRow = $pdo->query("
        SELECT
            COUNT(*) AS total,
            SUM(status = 'open')     AS open_count,
            SUM(status = 'pending')  AS pending_count,
            SUM(status = 'resolved') AS resolved_count,
            SUM(status = 'closed')   AS closed_count
        FROM help_tickets
    ")->fetch(PDO::FETCH_ASSOC);

    $tickStats = [
        'total'    => (int)$tickRow['total'],
        'open'     => (int)$tickRow['open_count'],
        'pending'  => (int)$tickRow['pending_count'],
        'resolved' => (int)$tickRow['resolved_count'],
        'closed'   => (int)$tickRow['closed_count'],
    ];

    $recentTickets = $pdo->query("
        SELECT ht.id, ht.subject, ht.type, ht.status, ht.created_at,
               ht.guest_name, ht.guest_email,
               u.username AS user_name, u.email AS user_email
        FROM help_tickets ht
        LEFT JOIN users u ON u.id = ht.user_id
        WHERE ht.status IN ('open', 'pending')
        ORDER BY ht.created_at DESC
        LIMIT 10
    ")->fetchAll(PDO::FETCH_ASSOC);
} catch (Exception $e) {
    // table may not exist yet
}

// ── Commentaires signalés ─────────────────────────────────────
$flaggedComments = 0;
try {
    $flaggedComments = (int)$pdo->query("
        SELECT COUNT(*) FROM comments WHERE is_flagged = 1
    ")->fetchColumn();
} catch (Exception $e) {}

// ── Réponse ───────────────────────────────────────────────────
echo json_encode([
    'success' => true,
    'submissions' => [
        'stats'   => [
            'total'    => (int)($submStats['total']    ?? 0),
            'pending'  => (int)($submStats['pending']  ?? 0),
            'approved' => (int)($submStats['approved'] ?? 0),
            'rejected' => (int)($submStats['rejected'] ?? 0),
            'avg_score'=> $submStats['avg_score'] ? (int)$submStats['avg_score'] : null,
        ],
        'pending_preview' => $pendingSubs,
    ],
    'help_tickets' => [
        'stats'          => $tickStats,
        'active_preview' => $recentTickets,
    ],
    'flagged_comments' => $flaggedComments,
    'total_pending' => (int)($submStats['pending'] ?? 0) + $tickStats['open'] + $tickStats['pending'] + $flaggedComments,
]);

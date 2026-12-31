<?php
/**
 * ai_agent/messaging.php
 * Schéma réel mapai_db :
 *   help_tickets  : id, user_id, guest_name, guest_email, type, subject,
 *                   description, status, created_at, updated_at
 *   help_replies  : id, ticket_id, message, is_admin, admin_id,
 *                   read_by_user, created_at
 *   notifications : id, user_id, type, title, link, read_at, created_at
 *   users         : id, role_id, username, email, ...
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once __DIR__ . '/../../config/bootstrap.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../notifications/send.php';

$apiKey = getenv('OPENROUTER_API_KEY_AGENT') ?: getenv('OPENROUTER_API_KEY');
$admin  = is_admin();

function callAI(string $apiKey, string $system, string $msg, int $max = 600): ?string {
    if (!$apiKey) return null;
    $ch = curl_init('https://openrouter.ai/api/v1/chat/completions');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode([
            'model'      => getenv('OPENROUTER_MODEL') ?: 'meta-llama/llama-3.3-70b-instruct:free',
            'max_tokens' => $max,
            'messages'   => [
                ['role' => 'system', 'content' => $system],
                ['role' => 'user',   'content' => $msg],
            ],
        ]),
        CURLOPT_HTTPHEADER => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $apiKey,
            'HTTP-Referer: http://localhost',
            'X-Title: MapAI-Messaging',
        ],
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => false,
        CURLOPT_TIMEOUT        => 30,
    ]);
    $resp = curl_exec($ch);
    $http = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if (!$resp || $http !== 200) return null;
    $data = json_decode($resp, true);
    return $data['choices'][0]['message']['content'] ?? null;
}

// ════════════════════════════════════════════════════════════
// GET — détail d'un ticket + suggestion IA
// ════════════════════════════════════════════════════════════
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    if (!$admin) { http_response_code(403); echo json_encode(['success' => false]); exit; }

    $ticketId = (int)($_GET['ticket_id'] ?? 0);
    if (!$ticketId) { echo json_encode(['success' => false, 'message' => 'ticket_id requis']); exit; }

    $stmt = $pdo->prepare("
        SELECT ht.*, u.username AS user_name
        FROM help_tickets ht
        LEFT JOIN users u ON u.id = ht.user_id
        WHERE ht.id = ?
    ");
    $stmt->execute([$ticketId]);
    $ticket = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$ticket) { echo json_encode(['success' => false, 'message' => 'Ticket introuvable']); exit; }

    // Réponses — colonnes réelles : message, is_admin, admin_id, read_by_user, created_at
    $rStmt = $pdo->prepare("SELECT * FROM help_replies WHERE ticket_id = ? ORDER BY created_at ASC");
    $rStmt->execute([$ticketId]);
    $ticket['replies'] = $rStmt->fetchAll(PDO::FETCH_ASSOC);

    // Réponse IA suggérée (seulement si ticket non fermé)
    $aiSuggestion = null;
    if ($apiKey && $ticket['status'] !== 'closed') {
        $history = '';
        foreach ($ticket['replies'] as $r) {
            $who = $r['is_admin'] ? 'Admin' : 'Utilisateur';
            $history .= "$who : {$r['message']}\n";
        }
        $system = "Tu es l'assistant support de MapAI. Réponds de façon professionnelle et bienveillante en français. Sois concis (3-5 phrases). Ne commence pas par 'Bonjour' si ce n'est pas le premier échange.";
        $umsg   = "Sujet : {$ticket['subject']}\nType : {$ticket['type']}\nMessage : {$ticket['description']}"
                . ($history ? "\nHistorique :\n$history" : "");
        $aiSuggestion = callAI($apiKey, $system, $umsg);
    }

    echo json_encode(['success' => true, 'ticket' => $ticket, 'ai_suggestion' => $aiSuggestion]);
    exit;
}

// ════════════════════════════════════════════════════════════
// POST
// ════════════════════════════════════════════════════════════
$body   = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $body['action'] ?? '';

// ── generate_ai_response ─────────────────────────────────────
if ($action === 'generate_ai_response') {
    if (!$admin) { http_response_code(403); echo json_encode(['success' => false]); exit; }

    $ticketId = (int)($body['ticket_id'] ?? 0);
    $context  = trim($body['context'] ?? '');

    $stmt = $pdo->prepare("SELECT * FROM help_tickets WHERE id = ?");
    $stmt->execute([$ticketId]);
    $t = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$t) { echo json_encode(['success' => false, 'message' => 'Ticket introuvable']); exit; }

    $system = "Tu es l'assistant support de MapAI. Génère une réponse professionnelle, claire et bienveillante en français. Adapte le ton au type de demande. Sois concis (4-5 phrases max).";
    $umsg   = "Sujet : {$t['subject']}\nType : {$t['type']}\nMessage : {$t['description']}"
            . ($context ? "\nContexte admin : $context" : "");

    $ai = callAI($apiKey, $system, $umsg) ??
        "Bonjour,\n\nNous avons bien reçu votre message et nous vous remercions de nous avoir contactés. Notre équipe examine votre demande et vous répondra rapidement.\n\nCordialement,\nL'équipe MapAI";

    echo json_encode(['success' => true, 'ai_response' => trim($ai)]);
    exit;
}

// ── send_ai_response ─────────────────────────────────────────
if ($action === 'send_ai_response') {
    if (!$admin) { http_response_code(403); echo json_encode(['success' => false]); exit; }

    $ticketId = (int)($body['ticket_id'] ?? 0);
    $message  = trim($body['message'] ?? '');
    $adminId  = session_user()['id'];

    if (!$ticketId || !$message) {
        echo json_encode(['success' => false, 'message' => 'ticket_id et message requis']); exit;
    }

    // help_replies : ticket_id, message, is_admin, admin_id, read_by_user, created_at
    $pdo->prepare("
        INSERT INTO help_replies (ticket_id, message, is_admin, admin_id, read_by_user, created_at)
        VALUES (?, ?, 1, ?, 0, NOW())
    ")->execute([$ticketId, $message, $adminId]);

    // Notifier l'utilisateur si connecté
    // notifications : user_id, type, title, link, created_at  (pas "message" — c'est "title")
    $stmt = $pdo->prepare("SELECT user_id, subject FROM help_tickets WHERE id = ?");
    $stmt->execute([$ticketId]);
    $t = $stmt->fetch(PDO::FETCH_ASSOC);
    if ($t && $t['user_id']) {
        notifyUser(
            (int)$t['user_id'],
            'ticket_reply',
            "💬 L'équipe MapAI a répondu à votre demande : \"{$t['subject']}\"",
            '/Aide'
        );
    }

    // Mettre à jour le statut
    $pdo->prepare("UPDATE help_tickets SET status = 'pending', updated_at = NOW() WHERE id = ?")
        ->execute([$ticketId]);

    echo json_encode(['success' => true, 'message' => 'Réponse envoyée avec succès']);
    exit;
}

// ── visitor_message ───────────────────────────────────────────
if ($action === 'visitor_message') {
    $visitorName  = trim($body['name']    ?? 'Visiteur');
    $visitorEmail = trim($body['email']   ?? '');
    $msgContent   = trim($body['message'] ?? '');

    if (!$msgContent) { echo json_encode(['success' => false, 'message' => 'Message vide']); exit; }

    // Réponse IA automatique
    $system = "Tu es l'assistant de MapAI. Un visiteur non-inscrit t'écrit. Réponds de façon utile et professionnelle en français. Encourage-le à créer un compte pour un meilleur suivi. Sois concis (4-5 phrases).";
    $ai = callAI($apiKey, $system, "Visiteur : $visitorName\nMessage : $msgContent") ??
        "Merci pour votre message ! Notre équipe MapAI vous répondra bientôt. Pour un suivi personnalisé, nous vous invitons à créer un compte gratuit sur MapAI.";

    // Stocker dans help_tickets (sans user_id → visiteur)
    // help_tickets : user_id NULL, guest_name, guest_email, type, subject, description, status
    try {
        $pdo->prepare("
            INSERT INTO help_tickets
                (user_id, guest_name, guest_email, type, subject, description, status, created_at, updated_at)
            VALUES
                (NULL, ?, ?, 'Général', 'Message visiteur', ?, 'open', NOW(), NOW())
        ")->execute([$visitorName, $visitorEmail, $msgContent]);

        $newId = (int)$pdo->lastInsertId();

        // Stocker la réponse IA dans help_replies
        if ($newId) {
            $pdo->prepare("
                INSERT INTO help_replies (ticket_id, message, is_admin, read_by_user, created_at)
                VALUES (?, ?, 1, 0, NOW())
            ")->execute([$newId, "[Réponse IA automatique]\n\n" . $ai]);
        }
    } catch (Exception $e) {
        error_log("visitor_message error: " . $e->getMessage());
    }

    echo json_encode([
        'success'     => true,
        'ai_response' => trim($ai),
        'is_visitor'  => true,
        'message'     => 'Votre message a été reçu.',
    ]);
    exit;
}

http_response_code(400);
echo json_encode(['success' => false, 'message' => "Action inconnue : $action"]);
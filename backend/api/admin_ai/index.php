<?php
/**
 * admin_ai/index.php — Adapté au schéma réel mapai_db
 *
 * GET  → liste des tool_suggestions avec stats
 * POST { action } → generate_reject_message | enrich_tool |
 *                   get_submissions_overview | generate_ai_help_reply
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, GET, OPTIONS");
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

$apiKey = getenv('OPENROUTER_API_KEY_ADMIN') ?: getenv('OPENROUTER_API_KEY');

function callOR(string $apiKey, string $system, string $user, int $maxTokens = 1000): ?string {
    if (!$apiKey) return null;
    $ch = curl_init('https://openrouter.ai/api/v1/chat/completions');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode([
            'model'      => getenv('OPENROUTER_MODEL') ?: 'meta-llama/llama-3.3-70b-instruct:free',
            'max_tokens' => $maxTokens,
            'messages'   => [
                ['role' => 'system', 'content' => $system],
                ['role' => 'user',   'content' => $user],
            ],
        ]),
        CURLOPT_HTTPHEADER     => [
            'Content-Type: application/json',
            'Authorization: Bearer ' . $apiKey,
            'HTTP-Referer: http://localhost',
            'X-Title: MapAI-Admin',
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

// ── GET ───────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    // users.username (pas name)
    $suggestions = $pdo->query("
        SELECT
            ts.id, ts.name_outil, ts.tool_url, ts.description,
            ts.category, ts.pricing, ts.status, ts.created_at,
            ts.ai_score, ts.ai_verdict, ts.ai_reason,
            ts.agent_analysis, ts.agent_score, ts.agent_recommendation, ts.agent_analyzed_at,
            ts.submitter_name, ts.submitter_email, ts.user_id,
            ts.reviewed_by, ts.reviewed_at,
            u.username AS user_name
        FROM tool_suggestions ts
        LEFT JOIN users u ON u.id = ts.user_id
        ORDER BY ts.created_at DESC
        LIMIT 200
    ")->fetchAll(PDO::FETCH_ASSOC);

    $stats = ['total' => 0, 'pending' => 0, 'approved' => 0, 'rejected' => 0,
              'avg_score' => 0, 'needs_review' => 0, 'high_score' => 0];
    $scores = [];
    foreach ($suggestions as $s) {
        $stats['total']++;
        $st = $s['status'] ?? 'pending';
        if (isset($stats[$st])) $stats[$st]++;
        if ($s['agent_recommendation'] === 'NEED_REVIEW') $stats['needs_review']++;
        if (($s['agent_score'] ?? 0) > 40) $stats['high_score']++;
        if ($s['agent_score'] !== null) $scores[] = $s['agent_score'];
    }
    if ($scores) $stats['avg_score'] = round(array_sum($scores) / count($scores), 1);

    echo json_encode(['success' => true, 'suggestions' => $suggestions, 'stats' => $stats]);
    exit;
}

// ── POST ──────────────────────────────────────────────────────
$body   = json_decode(file_get_contents('php://input'), true) ?? [];
$action = $body['action'] ?? '';

// ── generate_reject_message ───────────────────────────────────
if ($action === 'generate_reject_message') {
    $s = $body['suggestion'] ?? [];
    $system = "Tu es le support de MapAI. Rédige un email de rejet poli, professionnel et constructif en français. Commence par 'Bonjour,' et retourne UNIQUEMENT le corps de l'email.";
    $user   = "Outil : " . ($s['name'] ?? $s['name_outil'] ?? 'N/A')
            . "\nURL : "          . ($s['url'] ?? $s['tool_url'] ?? 'N/A')
            . "\nDescription : "  . ($s['description'] ?? 'Non fournie')
            . "\nScore IA : "     . ($s['ai_score'] ?? $s['agent_score'] ?? 'N/A') . "/100"
            . "\nVerdict IA : "   . ($s['ai_verdict'] ?? $s['agent_recommendation'] ?? 'N/A')
            . "\nRaison : "       . ($s['ai_reason'] ?? '')
            . "\nSoumis par : "   . ($s['submitted_by'] ?? $s['submitter_name'] ?? $s['user_name'] ?? 'utilisateur');

    $text = callOR($apiKey, $system, $user);
    if (!$text) {
        $name = $s['name'] ?? $s['name_outil'] ?? 'votre outil';
        $text = "Bonjour,\n\nNous avons bien reçu votre proposition pour \"$name\" et vous remercions pour votre contribution.\n\nAprès examen, nous ne pouvons pas publier cet outil pour le moment. N'hésitez pas à soumettre d'autres outils ou à corriger les points soulevés.\n\nCordialement,\nL'équipe MapAI";
    }
    echo json_encode(['success' => true, 'message' => trim($text)]);
    exit;
}

// ── enrich_tool ───────────────────────────────────────────────
if ($action === 'enrich_tool') {
    $s = $body['suggestion'] ?? [];
    $suggId = (int)($s['id'] ?? 0);
    $system = "Tu es un assistant qui enrichit les données d'outils IA pour MapAI. Réponds UNIQUEMENT avec un objet JSON valide, sans markdown ni backtick. Clés exactes requises : long_description (string, 2-4 paragraphes), key_features (array of {title: string, desc: string}, 4 à 6 fonctionnalités), who_is_using (array of {title: string, description: string}, 3 à 5 profils), pros (string[], 3 à 5 avantages), cons (string[], 2 à 4 inconvénients), has_https (bool), has_privacy_policy (bool), company_info (bool), support_available (bool), reliability_score (int 0-100),documentation_rating (float 0-5), already_exists_warning (string|null). Réponds en français.";
    $user   = "Outil : "         . ($s['name'] ?? $s['name_outil'] ?? '')
            . "\nURL : "         . ($s['url'] ?? $s['tool_url'] ?? '')
            . "\nDescription : " . ($s['description'] ?? '')
            . "\nCatégorie : "   . ($s['category'] ?? '')
            . "\nPricing : "     . ($s['pricing'] ?? '')
            . "\nScore : "       . ($s['ai_score'] ?? $s['agent_score'] ?? 'N/A');

    $text = callOR($apiKey, $system, $user, 1500);
    if (!$text) {
        echo json_encode(['success' => false, 'message' => 'IA indisponible.', 'data' => [
            'long_description'       => $s['description'] ?? '',
            'key_features'           => [],
            'who_is_using'           => [],
            'pros'                   => [],
            'cons'                   => [],
            'has_https'              => str_starts_with($s['url'] ?? $s['tool_url'] ?? '', 'https'),
            'has_privacy_policy'     => false,
            'company_info'           => false,
            'support_available'      => false,
            'reliability_score'      => $s['ai_score'] ?? 70,
            'already_exists_warning' => null,

        ]]);
        exit;
    }
    $clean = preg_replace(['/```json\s*/i', '/```\s*/'], '', trim($text));
    if (preg_match('/\{.*\}/s', $clean, $m)) $clean = $m[0];
    $parsed = json_decode($clean, true);
    if (!$parsed) { echo json_encode(['success' => false, 'message' => 'Réponse IA invalide.', 'data' => []]); exit; }

    // ── Sauvegarder en DB si on a un suggestion_id ───────────
    if ($suggId > 0) {
        try {
            // S'assurer que les colonnes existent
            $existingCols = [];
            foreach ($pdo->query("SHOW COLUMNS FROM tool_suggestions")->fetchAll(PDO::FETCH_ASSOC) as $col) {
                $existingCols[] = $col['Field'];
            }
            $neededCols = [
                'who_is_using'         => "TEXT",
                'key_features'         => "TEXT",
                'has_privacy_policy'   => "TINYINT(1) DEFAULT 0",
                'company_info'         => "TINYINT(1) DEFAULT 0",
                'support_available'    => "TINYINT(1) DEFAULT 0",
            ];
            foreach ($neededCols as $col => $def) {
                if (!in_array($col, $existingCols, true)) {
                    $pdo->exec("ALTER TABLE tool_suggestions ADD COLUMN `$col` $def");
                }
            }
            $pdo->prepare("
                UPDATE tool_suggestions SET
                    long_description   = COALESCE(NULLIF(?, ''), long_description),
                    key_features       = ?,
                    who_is_using       = ?,
                    pros               = COALESCE(NULLIF(?, '[]'), pros),
                    cons               = COALESCE(NULLIF(?, '[]'), cons),
                    has_https          = ?,
                    has_privacy_policy = ?,
                    company_info       = ?,
                    support_available  = ?,
                    reliability_score  = ?
                WHERE id = ?
            ")->execute([
                $parsed['long_description'] ?? '',
                json_encode($parsed['key_features'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($parsed['who_is_using']  ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($parsed['pros'] ?? [], JSON_UNESCAPED_UNICODE),
                json_encode($parsed['cons'] ?? [], JSON_UNESCAPED_UNICODE),
                (int)($parsed['has_https'] ?? 0),
                (int)($parsed['has_privacy_policy'] ?? 0),
                (int)($parsed['company_info'] ?? 0),
                (int)($parsed['support_available'] ?? 0),
                (int)($parsed['reliability_score'] ?? 70),
                $suggId,
            ]);
        } catch (Exception $e) {
            // non bloquant
        }
    }

    echo json_encode(['success' => true, 'data' => $parsed]);
    exit;
}

// ── generate_ai_help_reply ────────────────────────────────────
if ($action === 'generate_ai_help_reply') {
    $ticketId  = (int)($body['ticket_id'] ?? 0);
    $adminNote = trim($body['admin_note'] ?? '');

    $stmt = $pdo->prepare("SELECT * FROM help_tickets WHERE id = ?");
    $stmt->execute([$ticketId]);
    $ticket = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$ticket) { echo json_encode(['success' => false, 'message' => 'Ticket introuvable']); exit; }

    // help_replies : id, ticket_id, message, is_admin, admin_id, read_by_user, created_at
    $rStmt = $pdo->prepare("SELECT * FROM help_replies WHERE ticket_id = ? ORDER BY created_at ASC");
    $rStmt->execute([$ticketId]);
    $replies = $rStmt->fetchAll(PDO::FETCH_ASSOC);

    $history = '';
    foreach ($replies as $r) {
        $who = $r['is_admin'] ? 'Admin' : 'Utilisateur';
        $history .= "$who : {$r['message']}\n";
    }

    $system = "Tu es l'assistant support de MapAI. Génère une réponse professionnelle et bienveillante en français. Sois concis (3-6 phrases). Ne commence pas par 'Bonjour' si ce n'est pas le premier message.";
    $userMsg = "Ticket #{$ticketId}\nType : {$ticket['type']}\nSujet : {$ticket['subject']}\nMessage : {$ticket['description']}"
             . ($history ? "\nHistorique :\n$history" : "")
             . ($adminNote ? "\nNote admin : $adminNote" : "");

    $ai = callOR($apiKey, $system, $userMsg) ??
        "Bonjour,\n\nNous avons bien reçu votre demande et notre équipe la traite en priorité.\n\nCordialement,\nL'équipe MapAI";

    echo json_encode(['success' => true, 'ai_response' => trim($ai)]);
    exit;
}

http_response_code(400);
echo json_encode(['success' => false, 'message' => "Action inconnue : $action"]);
<?php
/**
 * ai_agent/admin_action.php
 * ============================================================
 * Adapté au schéma réel mapai_db :
 *   - notifications : (user_id, type, title, link, created_at)
 *   - users         : username (pas "name")
 *   - tool_suggestions : toutes colonnes agent déjà présentes
 *   - tools         : colonnes réelles vérifiées
 * ============================================================
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée']);
    exit;
}

require_once __DIR__ . '/../../config/bootstrap.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../notifications/send.php';

if (!is_admin()) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'Accès réservé aux administrateurs.']);
    exit;
}

$apiKey    = getenv('OPENROUTER_API_KEY_ADMIN') ?: getenv('OPENROUTER_API_KEY');
$body      = json_decode(file_get_contents('php://input'), true) ?? [];
$action    = $body['action'] ?? '';
$suggId    = (int)($body['suggestion_id'] ?? 0);
$adminNote = trim($body['admin_note'] ?? '');

if (!$suggId || !in_array($action, ['approve', 'reject'])) {
    echo json_encode(['success' => false, 'message' => 'Paramètres invalides.']);
    exit;
}

// ── Récupérer la suggestion ──────────────────────────────────
// users.username (pas name), users.email
$stmt = $pdo->prepare("
    SELECT ts.*, u.username AS user_name, u.email AS user_email, u.id AS uid
    FROM tool_suggestions ts
    LEFT JOIN users u ON u.id = ts.user_id
    WHERE ts.id = ?
");
$stmt->execute([$suggId]);
$s = $stmt->fetch(PDO::FETCH_ASSOC);

if (!$s) {
    echo json_encode(['success' => false, 'message' => 'Suggestion introuvable.']);
    exit;
}

$agentAnalysis  = !empty($s['agent_analysis']) ? json_decode($s['agent_analysis'], true) : [];
$toolName       = $s['name_outil']      ?? 'Outil inconnu';
$userId         = (int)($s['user_id']  ?? 0);
$submitterEmail = $s['submitter_email'] ?? $s['user_email']  ?? '';
$submitterName  = $s['submitter_name']  ?? $s['user_name']   ?? 'utilisateur';

// ── Appel OpenRouter ─────────────────────────────────────────
function callAI(string $apiKey, string $system, string $user, int $maxTokens = 800): ?string {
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
            'X-Title: MapAI-Agent',
        ],
        CURLOPT_SSL_VERIFYPEER => false,
        CURLOPT_SSL_VERIFYHOST => false,
        CURLOPT_TIMEOUT        => 35,
    ]);
    $resp = curl_exec($ch);
    $http = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);
    if (!$resp || $http !== 200) return null;
    $data = json_decode($resp, true);
    return $data['choices'][0]['message']['content'] ?? null;
}

$adminId = session_user()['id'];

// ════════════════════════════════════════════════════════════
// APPROVE
// ════════════════════════════════════════════════════════════
if ($action === 'approve') {

    $autoCompleted = $agentAnalysis['auto_completed'] ?? [];

    // Enrichir si vide
    if (empty($autoCompleted) && $apiKey) {
        $eSystem = "Enrichis les données d'un outil IA pour publication sur MapAI. Réponds UNIQUEMENT JSON valide, sans markdown.";
        $eUser   = "Outil : {$toolName}\nURL : {$s['tool_url']}\nDescription : {$s['description']}\nCatégorie : {$s['category']}\nPricing : {$s['pricing']}\nRetourne : {\"suggested_tags\":[],\"suggested_rating\":4.0,\"enhanced_description\":\"\",\"suggested_features\":[]}";
        $eText = callAI($apiKey, $eSystem, $eUser, 600);
        if ($eText) {
            $clean = preg_replace(['/```json\s*/i', '/```\s*/'], '', trim($eText));
            if (preg_match('/\{.*\}/s', $clean, $m)) $clean = $m[0];
            $autoCompleted = json_decode($clean, true) ?? [];
        }
    }

    // Publier dans tools
    // Colonnes réelles tools : provider_id, name, status, description, long_description,
    //   url, pricing_model, pricing_label, is_featured, saves, average_rating, review_count,
    //   submitted_by, tarif_id, reliability_score, is_verified, has_https, has_privacy_policy,
    //   company_info, support_available
    $longDesc = $autoCompleted['enhanced_description'] ?? $s['description'] ?? '';
    $rating   = (float)($autoCompleted['suggested_rating'] ?? 4.0);
    $hasHttps = str_starts_with($s['tool_url'] ?? '', 'https://') ? 1 : 0;

    $toolPublished = false;
    $toolId = null;

    try {
        $pdo->prepare("
            INSERT INTO tools
                (name, status, description, long_description, url,
                 pricing_model, documentation_rating, average_rating, review_count,
                 is_featured, saves, has_https, is_verified, created_at)
            VALUES
                (?, 'active', ?, ?, ?,
                 ?, ?, 0, 0,
                 0, 0, ?, 0, NOW())
        ")->execute([
            $toolName,
            $s['description'] ?? '',
            $longDesc,
            $s['tool_url']    ?? '',
            $s['pricing']     ?? 'Freemium',
            $rating,        // → documentation_rating (note officielle de l'agent)
            $hasHttps,
        ]);
        $toolId = $pdo->lastInsertId();
        $toolPublished = true;

        // Lier catégorie si elle existe
        if (!empty($s['category']) && $toolId) {
            $catRow = $pdo->prepare("SELECT id FROM categories WHERE name = ? LIMIT 1");
            $catRow->execute([$s['category']]);
            $cat = $catRow->fetch();
            if ($cat) {
                $pdo->prepare("INSERT IGNORE INTO tool_categories (tool_id, category_id) VALUES (?, ?)")
                    ->execute([$toolId, $cat['id']]);
            }
        }
    } catch (Exception $e) {
        error_log("Error publishing tool: " . $e->getMessage());
    }

    // Mettre à jour la suggestion
    $pdo->prepare("
        UPDATE tool_suggestions
        SET status = 'approved', reviewed_by = ?, reviewed_at = NOW(),
            agent_recommendation = 'APPROVE'
        WHERE id = ?
    ")->execute([$adminId, $suggId]);

    // Message de confirmation IA
    $cSystem = "Tu es le support de MapAI. Rédige un email de confirmation chaleureux en français pour informer l'utilisateur que son outil a été approuvé. Commence par 'Bonjour,' et mentionne un lien vers la section 'Nouveaux outils'. Retourne UNIQUEMENT le corps de l'email.";
    $cUser   = "Outil approuvé : $toolName\nSoumis par : $submitterName\nNote attribuée : $rating/5";
    $confirmMsg = callAI($apiKey, $cSystem, $cUser) ??
        "Bonjour $submitterName,\n\nVotre outil \"$toolName\" a été approuvé et est maintenant disponible sur MapAI !\n\nConsultez la section 'Nouveaux outils' pour le retrouver.\n\nMerci pour votre contribution !\n\nL'équipe MapAI";

    // Notification (title = colonne réelle, pas message)
    if ($userId) {
        notifyUser($userId, 'suggestion_approved',
            "🎉 Votre outil \"$toolName\" a été approuvé et publié sur MapAI !",
            '/explorer',
            trim($confirmMsg));
    }

    echo json_encode([
        'success'           => true,
        'action'            => 'approved',
        'tool_id'           => $toolId,
        'tool_published'    => $toolPublished,
        'user_message'      => trim($confirmMsg),
        'auto_completed'    => $autoCompleted,
        'notification_sent' => $userId > 0,
    ]);
    exit;
}

// ════════════════════════════════════════════════════════════
// REJECT
// ════════════════════════════════════════════════════════════
if ($action === 'reject') {

    $score      = $agentAnalysis['score']     ?? $s['agent_score'] ?? $s['ai_score'] ?? 'N/A';
    $negatives  = is_array($agentAnalysis['negatives'] ?? null)
                    ? implode('; ', $agentAnalysis['negatives'])
                    : ($s['ai_reason'] ?? 'Critères de qualité non atteints');
    $missing    = is_array($agentAnalysis['missing_fields'] ?? null)
                    ? implode(', ', $agentAnalysis['missing_fields'])
                    : '';
    $feedbackSum = $agentAnalysis['feedback_summary'] ?? '';

    $rSystem = "Tu es le support de MapAI. Rédige un email de rejet poli, professionnel et constructif en français. Remercie la personne, explique les raisons, donne des conseils d'amélioration et encourage à resoumettre. Commence par 'Bonjour,' et retourne UNIQUEMENT le corps de l'email.";
    $rUser   = "Outil : $toolName\nURL : {$s['tool_url']}\nDescription : {$s['description']}\nScore : $score/100\nProblèmes : $negatives\nChamps manquants : $missing\nRésumé : $feedbackSum\nNote admin : $adminNote\nSoumis par : $submitterName";

    $rejectMsg = callAI($apiKey, $rSystem, $rUser) ??
        "Bonjour $submitterName,\n\nNous avons examiné votre soumission \"$toolName\" et ne pouvons pas la publier pour le moment.\n\nScore de qualité : $score/100. Points à améliorer : $negatives.\n\nNous vous encourageons à corriger ces points et resoumettre.\n\nCordialement,\nL'équipe MapAI";

    $pdo->prepare("
        UPDATE tool_suggestions
        SET status = 'rejected', reviewed_by = ?, reviewed_at = NOW(),
            agent_recommendation = 'REJECT'
        WHERE id = ?
    ")->execute([$adminId, $suggId]);

    if ($userId) {
        notifyUser($userId, 'suggestion_rejected',
            "❌ Votre soumission \"$toolName\" a été refusée. Consultez les détails pour améliorer votre dossier.",
            '/notifications',
            trim($rejectMsg));
    }

    echo json_encode([
        'success'           => true,
        'action'            => 'rejected',
        'user_message'      => trim($rejectMsg),
        'notification_sent' => $userId > 0,
    ]);
    exit;
}
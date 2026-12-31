<?php
// ============================================================
// tool_suggestions.php
// GET  â†’ returns all suggestions with AI verdicts (for admin)
// POST action=submit  â†’ user submits a new tool (triggers AI)
// POST action=approve â†’ admin approves â†’ moves to tools table
// POST action=reject  â†’ admin rejects
// POST action=delete  â†’ admin deletes
// ============================================================

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

require_once 'db.php';
require_once 'verify_tool.php';
require_once 'notifications/send.php';
require_once __DIR__ . '/ai_agent/submission_analysis_lib.php';

function ensure_tool_rating_columns(PDO $pdo): void {
    try {
        $stmt = $pdo->query("SHOW COLUMNS FROM tools LIKE 'documentation_rating'");
        if (!$stmt->fetch()) {
            $pdo->exec("ALTER TABLE tools ADD COLUMN documentation_rating DECIMAL(2,1) NULL AFTER reliability_score");
        }
    } catch (Exception $e) { /* ignore */ }
}


// â”€â”€ GET: list all suggestions for admin â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
if ($_SERVER['REQUEST_METHOD'] === 'GET') {

    // ── GET ?id=X : single suggestion ────────────────────────
    if (!empty($_GET['id'])) {
        $id = intval($_GET['id']);

        // Vérifier quelles colonnes existent (migration safe)
        $existingCols = [];
        try {
            foreach ($pdo->query("SHOW COLUMNS FROM tool_suggestions")->fetchAll(PDO::FETCH_ASSOC) as $col) {
                $existingCols[] = $col['Field'];
            }
        } catch (Exception $e) {}

        $col = function(string $name, string $alias = '', string $fallback = 'NULL') use ($existingCols): string {
            $as = $alias ?: $name;
            return in_array($name, $existingCols) ? "ts.`$name` AS `$as`," : "$fallback AS `$as`,";
        };

        $logoCol         = $col('logo_url',         'logo_url',         "''");
        $keyFeaturesCol  = $col('key_features',     'key_features',     "NULL");
        $whoIsUsingCol   = $col('who_is_using',     'who_is_using',     "NULL");
        $prosCol         = $col('pros',             'pros',             "NULL");
        $consCol         = $col('cons',             'cons',             "NULL");
        $providerCol     = $col('provider_name',    'provider_name',    "NULL");
        $hasHttpsCol     = $col('has_https',        'has_https',        "0");
        $privacyCol      = $col('has_privacy_policy','has_privacy_policy',"0");
        $companyCol      = $col('company_info',     'company_info',     "0");
        $supportCol      = $col('support_available','support_available', "0");
        $reliabilityCol  = $col('reliability_score','reliability_score', "0");
        $featuresCol     = $col('features',         'features',         "NULL");
        $longDescCol     = $col('long_description', 'long_description', "NULL");

        $stmt = $pdo->prepare("
            SELECT
                ts.id,
                ts.name_outil       AS name,
                ts.tool_url         AS url,
                ts.description,
                $longDescCol
                ts.category,
                ts.pricing,
                $logoCol
                $featuresCol
                $keyFeaturesCol
                $whoIsUsingCol
                $prosCol
                $consCol
                $providerCol
                $hasHttpsCol
                $privacyCol
                $companyCol
                $supportCol
                $reliabilityCol
                ts.status,
                ts.ai_score,
                ts.ai_verdict,
                ts.ai_reason,
                ts.ai_real_desc,
                ts.ai_sources,
                ts.ai_checked_at,
                ts.agent_analysis,
                ts.agent_score,
                ts.agent_recommendation,
                ts.agent_analyzed_at,
                ts.created_at,
                ts.user_id,
                ts.submitter_name,
                ts.submitter_email,
                u.username          AS submitted_by,
                u.email             AS user_email,
                r.username          AS reviewed_by_name
            FROM tool_suggestions ts
            LEFT JOIN users u  ON ts.user_id     = u.id
            LEFT JOIN users r  ON ts.reviewed_by = r.id
            WHERE ts.id = ?
        ");
        $stmt->execute([$id]);
        $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$row) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Soumission introuvable.']);
        } else {
            echo json_encode(['success' => true, 'data' => $row]);
        }
        exit();
    }

    // ── GET all ───────────────────────────────────────────────
    $stmt = $pdo->query("
        SELECT
            ts.id,
            ts.name_outil       AS name,
            ts.tool_url         AS url,
            ts.description,
            ts.long_description,
            ts.category,
            ts.pricing,
            ts.status,
            ts.ai_score,
            ts.ai_verdict,
            ts.ai_reason,
            ts.ai_real_desc,
            ts.ai_sources,
            ts.ai_checked_at,
            ts.agent_analysis,
            ts.agent_score,
            ts.agent_recommendation,
            ts.agent_analyzed_at,
            ts.created_at,
            ts.user_id,
            ts.submitter_name,
            ts.submitter_email,
            u.username          AS submitted_by,
            u.email             AS user_email,
            r.username          AS reviewed_by_name
        FROM tool_suggestions ts
        LEFT JOIN users u  ON ts.user_id     = u.id
        LEFT JOIN users r  ON ts.reviewed_by = r.id
        ORDER BY ts.created_at DESC
    ");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
    exit();
}

// â”€â”€ POST â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data   = json_decode(file_get_contents('php://input'), true);
    $action = $data['action'] ?? '';

    // â”€â”€ action: submit (called from main site suggestion form) â”€
    if ($action === 'submit') {
        $userId      = (int)($data['user_id']     ?? 0);
        $name        = trim($data['name']          ?? '');
        $url         = trim($data['url']           ?? '');
        $description = trim($data['description']   ?? '');
        $category    = trim($data['category']      ?? '');
        $pricing     = trim($data['pricing']       ?? '');

        if (!$name || !$url) {
            echo json_encode(['success' => false, 'error' => 'Name and URL are required']);
            exit();
        }

        // â”€â”€ Run AI verification â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        $aiResult = verifyToolWithAI([
            'name'        => $name,
            'url'         => $url,
            'description' => $description,
            'category'    => $category,
            'pricing'     => $pricing
        ]);

        $aiScore    = $aiResult['trust_score']      ?? null;
        $aiVerdict  = $aiResult['verdict']          ?? 'flagged';
        $aiReason   = $aiResult['reason']           ?? null;
        $aiRealDesc = $aiResult['real_description'] ?? null;
        $aiSources  = isset($aiResult['sources'])
                        ? json_encode($aiResult['sources'])
                        : null;

        // â”€â”€ Save to database â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        $stmt = $pdo->prepare("
            INSERT INTO tool_suggestions
                (user_id, name_outil, tool_url, description, category, pricing,
                 status, ai_score, ai_verdict, ai_reason, ai_real_desc,
                 ai_sources, ai_checked_at, created_at)
            VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?, ?, ?, NOW(), NOW())
        ");
        $stmt->execute([
            $userId ?: null,
            $name,
            $url,
            $description,
            $category,
            $pricing,
            $aiScore,
            $aiVerdict,
            $aiReason,
            $aiRealDesc,
            $aiSources
        ]);

        $newId = $pdo->lastInsertId();

        $analysis = analyzeSubmissionContent([
            'name_outil' => $name,
            'tool_url' => $url,
            'description' => $description,
            'category' => $category,
            'pricing' => $pricing,
        ]);
        $autoRejected = ((int)$analysis['score']) > 40;

        $pdo->prepare("
            UPDATE tool_suggestions
            SET status = ?,
                agent_analysis = ?,
                agent_score = ?,
                agent_recommendation = ?,
                agent_analyzed_at = NOW(),
                reviewed_at = CASE WHEN ? = 1 THEN NOW() ELSE reviewed_at END
            WHERE id = ?
        ")->execute([
            $autoRejected ? 'rejected' : 'pending',
            json_encode($analysis, JSON_UNESCAPED_UNICODE),
            $analysis['score'],
            $analysis['recommendation'],
            $autoRejected ? 1 : 0,
            $newId,
        ]);

        if ($autoRejected && $userId) {
            notifyUser($userId, 'suggestion_rejected',
                "Votre soumission \"$name\" a ete refusee automatiquement.",
                '/notifications',
                $analysis['feedback_summary'] . "\n\nPoints a corriger : " . implode('; ', $analysis['negatives']));
        }

        echo json_encode([
            'success'    => true,
            'id'         => $newId,
            'ai_verdict' => $aiVerdict,
            'ai_score'   => $aiScore,
            'ai_reason'  => $aiReason,
            'agent_score' => $analysis['score'] ?? null,
            'agent_recommendation' => $analysis['recommendation'] ?? null,
            'agent_analysis' => $analysis,
            'auto_rejected' => !empty($autoRejected),
            'message' => $autoRejected
                ? "Soumission refusee automatiquement : score de risque " . $analysis['score'] . "/100."
                : "Soumission recue. Score de risque " . $analysis['score'] . "/100."
        ]);
        exit();
    }

    // â”€â”€ action: approve (admin finalizes â€” moves to tools table) â”€
    if ($action === 'approve') {
        ensure_tool_rating_columns($pdo);
        $id         = (int)$data['id'];
        $reviewerId = (int)($data['reviewer_id'] ?? 1);
        $enriched   = $data['enriched_data'] ?? [];
        $metrics    = $data['metrics']       ?? [];

        // Fetch the suggestion
        $stmt = $pdo->prepare("SELECT * FROM tool_suggestions WHERE id = ?");
        $stmt->execute([$id]);
        $suggestion = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$suggestion) {
            echo json_encode(['success' => false, 'error' => 'Suggestion not found']);
            exit();
        }
        $longDescription = trim($enriched['long_description'] ?? '') ?: ($suggestion['long_description'] ?: $suggestion['description']);
        $reliability     = isset($metrics['reliability_score']) ? max(0, min(100, (int)$metrics['reliability_score'])) : (int)($suggestion['ai_score'] ?? 70);
        $documentationRating = isset($metrics['documentation_rating']) && $metrics['documentation_rating'] !== ''
            ? max(0, min(5, round((float)$metrics['documentation_rating'], 1)))
            : max(0, min(5, round($reliability / 20, 1)));

        // L'outil est publie directement. La note officielle est separee
        // des avis utilisateurs, qui commencent a 0.
        $stmt = $pdo->prepare("
            INSERT INTO tools
                (name, url, description, long_description, pricing_model, status,
                 submitted_by, reliability_score, documentation_rating, average_rating,
                 review_count, created_at)
            VALUES (?, ?, ?, ?, ?, 'active', ?, ?, ?, 0, 0, NOW())
        ");
        $stmt->execute([
            $suggestion['name_outil'],
            $suggestion['tool_url'],
            $suggestion['description'],
            $longDescription,
            $suggestion['pricing'] ?: 'free',
            $suggestion['user_id'] ?: null,
            $reliability,
            $documentationRating,
        ]);

        $newToolId = (int)$pdo->lastInsertId();

        // â”€â”€ Associer les catÃ©gories (best-effort) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        if (!empty($suggestion['category'])) {
            $catNames = array_map('trim', explode(',', $suggestion['category']));
            foreach ($catNames as $catName) {
                if (!$catName) continue;
                $stmt = $pdo->prepare("SELECT id FROM categories WHERE name LIKE ? LIMIT 1");
                $stmt->execute(['%' . $catName . '%']);
                $catId = $stmt->fetchColumn();
                if ($catId) {
                    $pdo->prepare("INSERT INTO tool_categories (tool_id, category_id) VALUES (?, ?)")
                        ->execute([$newToolId, $catId]);
                }
            }
        }

        // Update suggestion status
        $stmt = $pdo->prepare("
            UPDATE tool_suggestions
            SET status = 'approved', reviewed_by = ?, reviewed_at = NOW()
            WHERE id = ?
        ");
        $stmt->execute([$reviewerId, $id]);

        // â”€â”€ Notifier le soumetteur â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        $toolName = $suggestion['name_outil'];
        $rejectMsg = $rejectMessage ?: (
            "Bonjour,\n\nNous avons bien recu votre proposition pour l'outil \"$toolName\" et nous vous remercions pour votre contribution a MapAI.\n\nApres examen, nous ne sommes pas en mesure de publier cet outil pour le moment.\n\nVous pouvez corriger les points souleves et soumettre une nouvelle version.\n\nCordialement,\nL'equipe MapAI"
        );
        if (!empty($suggestion['user_id'])) {
            notifyUser((int)$suggestion['user_id'], 'suggestion_approved',
                "Votre outil \"$toolName\" a Ã©tÃ© approuvÃ© et publiÃ© sur MapAI !", '/explorer');
        } elseif (!empty($suggestion['submitter_email'])) {
            require_once 'send_email.php';
            $approveMsg = $data['approve_message'] ?? (
                "Bonjour,\n\nBonne nouvelle ! Votre outil \"$toolName\" a Ã©tÃ© approuvÃ© et est maintenant publiÃ© sur MapAI.\n\nMerci pour votre contribution Ã  la communautÃ©.\n\nCordialement,\nL'Ã©quipe MapAI"
            );
            sendEmailToUser($suggestion['submitter_email'], "Votre outil \"$toolName\" a Ã©tÃ© approuvÃ© â€” MapAI", $approveMsg);
        }

        echo json_encode(['success' => true]);
        exit();
    }

    // â”€â”€ action: reject â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
    if ($action === 'reject') {
        $id         = (int)$data['id'];
        $reviewerId = (int)($data['reviewer_id'] ?? 1);
        $rejectMessage = trim($data['reject_message'] ?? '');

        $stmt = $pdo->prepare("SELECT * FROM tool_suggestions WHERE id = ?");
        $stmt->execute([$id]);
        $suggestion = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$suggestion) {
            echo json_encode(['success' => false, 'error' => 'Suggestion not found']);
            exit();
        }

        $stmt = $pdo->prepare("
            UPDATE tool_suggestions
            SET status = 'rejected', reviewed_by = ?, reviewed_at = NOW()
            WHERE id = ?
        ");
        $stmt->execute([$reviewerId, $id]);

        $toolName = $suggestion['name_outil'];
        $rejectMsg = $rejectMessage ?: (
            "Bonjour,

Nous avons bien recu votre proposition pour l'outil \"$toolName\" et nous vous remercions pour votre contribution a MapAI.

Apres examen, nous ne sommes malheureusement pas en mesure de publier cet outil sur notre plateforme pour le moment.

N'hesitez pas a soumettre d'autres outils ou a corriger les points souleves.

Cordialement,
L'equipe MapAI"
        );

        // â”€â”€ Notifier le soumetteur â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
        if (!empty($suggestion['user_id'])) {
            notifyUser((int)$suggestion['user_id'], 'suggestion_rejected',
                "Votre soumission \"$toolName\" n'a pas ete retenue.",
                '/notifications',
                $rejectMsg);
        }
        if (!empty($suggestion['submitter_email'])) {
            require_once 'send_email.php';
            $rejectMsg = $rejectMessage ?: (
                "Bonjour,\n\nNous avons bien reÃ§u votre proposition pour l'outil \"$toolName\" et nous vous remercions pour votre contribution Ã  MapAI.\n\nAprÃ¨s examen, nous ne sommes malheureusement pas en mesure de publier cet outil sur notre plateforme pour le moment.\n\nN'hÃ©sitez pas Ã  soumettre d'autres outils ou Ã  corriger les points soulevÃ©s.\n\nCordialement,\nL'Ã©quipe MapAI"
            );
            sendEmailToUser($suggestion['submitter_email'], "Ã€ propos de votre soumission \"$toolName\" â€” MapAI", $rejectMsg);
        }

        echo json_encode(['success' => true]);
        exit();
    }

    if ($action === 'delete') {
        $id = (int)$data['id'];
        $stmt = $pdo->prepare("DELETE FROM tool_suggestions WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true]);
        exit();
    }

    echo json_encode(['success' => false, 'error' => 'Unknown action']);
}
?>
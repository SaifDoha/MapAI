<?php
// ============================================================
// soumettre_outil.php
// L'utilisateur soumet nom + URL (minimum)
// L'Agent IA complète TOUT le formulaire
// L'admin voit la fiche complète et valide ou rejette
// ============================================================

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST')    { http_response_code(405); echo json_encode(['erreur' => 'Méthode non autorisée.']); exit; }

session_start();

$donnees = json_decode(file_get_contents('php://input'), true);
if (!$donnees) { http_response_code(400); echo json_encode(['erreur' => 'Données invalides.']); exit; }

$nom           = trim($donnees['name']            ?? '');
$website       = trim($donnees['website']         ?? '');
$description   = trim($donnees['description']     ?? '');
$email         = trim($donnees['submitter_email'] ?? '');
$submitterName = trim($donnees['submitter_name']  ?? '');

// Seuls nom + URL sont vraiment obligatoires — l'IA complète le reste
if (!$nom)     { http_response_code(400); echo json_encode(['erreur' => "Le nom de l'outil est requis."]); exit; }
if (!$website) { http_response_code(400); echo json_encode(['erreur' => "L'URL du site est requise."]); exit; }
if (!$email)   { http_response_code(400); echo json_encode(['erreur' => "Votre email est requis."]); exit; }

// Champs optionnels fournis par l'utilisateur
$long_description = trim($donnees['long_description'] ?? '');
$pricing          = trim($donnees['pricing_model']    ?? '');
$categories       = $donnees['categories'] ?? [];
$category         = is_array($categories) ? implode(', ', $categories) : '';
$provider_name    = trim($donnees['provider_name']    ?? '');
$logo_url         = trim($donnees['logo_url']         ?? '');
$features         = $donnees['features']     ?? [];
$pros             = $donnees['pros']         ?? [];
$cons             = $donnees['cons']         ?? [];
$socialLinks      = $donnees['socialLinks']  ?? [];
$submitter_note   = trim($donnees['submitter_note']   ?? '');

$userId = isset($_SESSION['user_id']) ? (int)$_SESSION['user_id'] : null;

require_once 'db.php';
require_once __DIR__ . '/ai_agent/submission_analysis_lib.php';

// ════════════════════════════════════════════════════════════════
// AGENT IA — Complète TOUT le formulaire à partir de nom + URL
// ════════════════════════════════════════════════════════════════
function agentCompleteForm(string $nom, string $website, string $description, string $category, string $pricing, string $provider, string $longDesc, array $features, array $pros, array $cons): array {
    $apiKey = getenv('OPENROUTER_API_KEY_AGENT') ?: getenv('OPENROUTER_API_KEY');
    if (!$apiKey) return ['success' => false, 'data' => []];

    // Construire le contexte de ce que l'utilisateur a déjà fourni
    $userProvided = [];
    if ($description)  $userProvided[] = "Description courte : $description";
    if ($category)     $userProvided[] = "Catégorie(s) : $category";
    if ($pricing)      $userProvided[] = "Tarification : $pricing";
    if ($provider)     $userProvided[] = "Éditeur : $provider";
    if ($longDesc)     $userProvided[] = "Description longue : $longDesc";
    if (!empty($features)) $userProvided[] = "Fonctionnalités : " . implode(', ', array_column($features, 'title'));
    if (!empty($pros)) $userProvided[] = "Avantages fournis : " . implode(', ', array_filter($pros));
    if (!empty($cons)) $userProvided[] = "Inconvénients fournis : " . implode(', ', array_filter($cons));

    $context = empty($userProvided) ? "Aucune information supplémentaire fournie." : implode("\n", $userProvided);

    $system = 'Tu es un expert en intelligence artificielle travaillant pour MapAI, un annuaire d\'outils IA.'
            . ' Ta mission : à partir du NOM et de l\'URL d\'un outil IA, compléter TOUTE la fiche de cet outil.'
            . ' Si l\'utilisateur a déjà fourni certaines données, tu peux les améliorer mais ne les ignore pas.'
            . ' Réponds UNIQUEMENT avec un JSON valide, sans markdown, sans texte avant ou après.'
            . ' Structure JSON exacte requise :'
            . ' {'
            . '   "description": "string (phrase courte accrocheuse, max 150 car)",'
            . '   "long_description": "string (200-400 car, factuelle et détaillée)",'
            . '   "category": "string (une valeur parmi : Chatbot, Image, Vidéo, Code, Audio, Traduction, Design, Automatisation, Productivité, Autre)",'
            . '   "pricing": "string (une valeur parmi : free, freemium, paid, open_source)",'
            . '   "provider_name": "string (nom de l\'entreprise ou développeur)",'
            . '   "features": [{"title": "string", "desc": "string"}, ...] (3 à 5 fonctionnalités clés),'
            . '   "who_is_using": [{"title": "string", "description": "string"}, ...] (3 à 5 profils d\'utilisateurs typiques),'
            . '   "pros": ["string", ...] (3 à 5 avantages concrets),'
            . '   "cons": ["string", ...] (2 à 3 inconvénients honnêtes),'
            . '   "has_https": true|false,'
            . '   "reliability_score": int (0-100, basé sur la réputation et la qualité de l\'outil),'
            . '   "ai_completed_fields": ["liste des champs que tu as complétés ou enrichis"]'
            . ' }'
            . ' RÈGLES : Sois factuel. Ne pas inventer. Si tu ne connais pas l\'outil, base-toi sur l\'URL et le nom.';

    $userMsg = "Nom de l'outil : $nom\nURL : $website\n\nDonnées fournies par l'utilisateur :\n$context";

    $ch = curl_init('https://openrouter.ai/api/v1/chat/completions');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode([
            'model'      => getenv('OPENROUTER_MODEL') ?: 'meta-llama/llama-3.3-70b-instruct:free',
            'max_tokens' => 1200,
            'messages'   => [
                ['role' => 'system', 'content' => $system],
                ['role' => 'user',   'content' => $userMsg],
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
        CURLOPT_TIMEOUT        => 30,
    ]);
    $resp = curl_exec($ch);
    $http = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    $curlErr = curl_error($ch);
    curl_close($ch);

    if (!$resp || $http !== 200) {
        @file_put_contents(__DIR__ . '/ai_debug.log',
            date('Y-m-d H:i:s') . " | agentCompleteForm HTTP $http | $curlErr\n", FILE_APPEND);
        return ['success' => false, 'data' => []];
    }

    $data   = json_decode($resp, true);
    $text   = trim($data['choices'][0]['message']['content'] ?? '');
    $text   = preg_replace(['/```json\s*/i', '/```\s*/'], '', $text);
    if (preg_match('/\{.*\}/s', $text, $m)) $text = $m[0];
    $result = json_decode($text, true);

    @file_put_contents(__DIR__ . '/ai_debug.log',
        date('Y-m-d H:i:s') . ' | agentCompleteForm fields: ' . json_encode($result['ai_completed_fields'] ?? []) . "\n",
        FILE_APPEND);

    return is_array($result) ? ['success' => true, 'data' => $result] : ['success' => false, 'data' => []];
}

// ── Appel Agent ───────────────────────────────────────────────
$agentResult = agentCompleteForm($nom, $website, $description, $category, $pricing, $provider_name, $long_description, $features, $pros, $cons);
$agentData   = $agentResult['data'];

// Fusionner : données utilisateur prioritaires, IA complète ce qui manque
$final_description    = $description    ?: ($agentData['description']    ?? '');
$final_long_desc      = $long_description ?: ($agentData['long_description'] ?? '');
$final_category       = $category       ?: ($agentData['category']       ?? '');
$final_pricing        = $pricing        ?: ($agentData['pricing']        ?? '');
$final_provider       = $provider_name  ?: ($agentData['provider_name']  ?? '');
$final_features       = !empty($features) ? $features : ($agentData['features'] ?? []);
$final_who_is_using   = $agentData['who_is_using'] ?? [];
$final_pros           = !empty(array_filter($pros)) ? array_filter($pros) : ($agentData['pros'] ?? []);
$final_cons           = !empty(array_filter($cons)) ? array_filter($cons) : ($agentData['cons'] ?? []);
$final_has_https      = str_starts_with($website, 'https://') ? 1 : 0;
$final_reliability    = (int)($agentData['reliability_score'] ?? 70);
$ai_completed_fields  = $agentData['ai_completed_fields'] ?? [];

// ── Créer / migrer la table tool_suggestions ──────────────────
try {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS tool_suggestions (
            id         INT AUTO_INCREMENT PRIMARY KEY,
            name_outil VARCHAR(200) NOT NULL,
            tool_url   VARCHAR(255) NOT NULL,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
    ");
} catch (Exception $e) {
    @file_put_contents(__DIR__ . '/ai_debug.log',
        date('Y-m-d H:i:s') . " | CREATE TABLE: " . $e->getMessage() . "\n", FILE_APPEND);
}

try {
    $existingCols = [];
    foreach ($pdo->query("SHOW COLUMNS FROM tool_suggestions")->fetchAll(PDO::FETCH_ASSOC) as $col) {
        $existingCols[] = $col['Field'];
    }
    $needed = [
        'description'          => "TEXT",
        'long_description'     => "TEXT",
        'category'             => "VARCHAR(255)",
        'pricing'              => "VARCHAR(100)",
        'provider_name'        => "VARCHAR(200)",
        'logo_url'             => "VARCHAR(500)",
        'features'             => "TEXT",
        'who_is_using'         => "TEXT",
        'pros'                 => "TEXT",
        'cons'                 => "TEXT",
        'social_links'         => "TEXT",
        'submitter_note'       => "TEXT",
        'status'               => "VARCHAR(50) DEFAULT 'pending'",
        'ai_score'             => "INT",
        'ai_verdict'           => "VARCHAR(50)",
        'ai_reason'            => "TEXT",
        'ai_real_desc'         => "TEXT",
        'ai_sources'           => "TEXT",
        'ai_checked_at'        => "DATETIME",
        'agent_analysis'       => "TEXT",
        'agent_score'          => "INT",
        'agent_recommendation' => "VARCHAR(50)",
        'agent_analyzed_at'    => "DATETIME",
        'user_id'              => "INT NULL",
        'submitter_name'       => "VARCHAR(150)",
        'submitter_email'      => "VARCHAR(255)",
        'reviewed_by'          => "INT NULL",
        'reviewed_at'          => "DATETIME NULL",
        'has_https'            => "TINYINT(1) DEFAULT 0",
        'reliability_score'    => "INT DEFAULT 0",
        'ai_completed_fields'  => "TEXT",
    ];
    foreach ($needed as $col => $def) {
        if (!in_array($col, $existingCols, true)) {
            $pdo->exec("ALTER TABLE tool_suggestions ADD COLUMN `$col` $def");
        }
    }
} catch (Exception $e) {
    @file_put_contents(__DIR__ . '/ai_debug.log',
        date('Y-m-d H:i:s') . " | ALTER: " . $e->getMessage() . "\n", FILE_APPEND);
}

// ── Calcul score qualité (sur données finales enrichies) ──────
$scoreData = analyzeSubmissionContent([
    'name_outil' => $nom,
    'tool_url'   => $website,
    'description'=> $final_description,
    'category'   => $final_category,
    'pricing'    => $final_pricing,
]);

// Rejet auto UNIQUEMENT si même l'IA n'a pas pu compléter les champs essentiels
// (score < 30 = données vraiment inexistantes)
$autoRejected = ((int)$scoreData['score']) < 30 && !$agentResult['success'];

// ── INSERT ────────────────────────────────────────────────────
try {
    $pdo->prepare("
        INSERT INTO tool_suggestions
            (user_id, name_outil, tool_url, logo_url,
             description, long_description, category, pricing,
             provider_name, features, who_is_using, pros, cons, social_links,
             submitter_name, submitter_email, submitter_note,
             status, has_https, reliability_score, ai_completed_fields,
             agent_score, agent_recommendation, agent_analyzed_at, created_at)
        VALUES (?, ?, ?, ?,  ?, ?, ?, ?,  ?, ?, ?, ?, ?, ?,  ?, ?, ?,
                ?, ?, ?, ?,  ?, ?, NOW(), NOW())
    ")->execute([
        $userId,
        $nom,
        $website,
        $logo_url ?: null,
        $final_description,
        $final_long_desc,
        $final_category,
        $final_pricing,
        $final_provider,
        json_encode($final_features, JSON_UNESCAPED_UNICODE),
        json_encode(array_values($final_who_is_using), JSON_UNESCAPED_UNICODE),
        json_encode(array_values(array_filter($final_pros)), JSON_UNESCAPED_UNICODE),
        json_encode(array_values(array_filter($final_cons)), JSON_UNESCAPED_UNICODE),
        !empty($socialLinks) ? json_encode($socialLinks, JSON_UNESCAPED_UNICODE) : null,
        $submitterName ?: null,
        $email,
        $submitter_note ?: null,
        $autoRejected ? 'rejected' : 'pending',
        $final_has_https,
        $final_reliability,
        json_encode($ai_completed_fields, JSON_UNESCAPED_UNICODE),
        $scoreData['score'],
        $scoreData['recommendation'],
    ]);
    $newId = $pdo->lastInsertId();
} catch (PDOException $e) {
    @file_put_contents(__DIR__ . '/ai_debug.log',
        date('Y-m-d H:i:s') . " | INSERT: " . $e->getMessage() . "\n", FILE_APPEND);
    http_response_code(500);
    echo json_encode(['success' => false, 'erreur' => "Erreur serveur lors de l'enregistrement."]);
    exit;
}

// ── Notifier l'utilisateur ────────────────────────────────────
if ($userId) {
    try {
        require_once 'notifications/send.php';
        if ($autoRejected) {
            notifyUser($userId, 'suggestion_rejected',
                "Votre soumission \"$nom\" a été refusée (données insuffisantes même après analyse IA).",
                '/notifications',
                "Raisons : " . implode('; ', $scoreData['negatives'] ?? [])
            );
        } else {
            notifyUser($userId, 'suggestion_pending',
                "Votre outil \"$nom\" a été reçu. L'agent IA a complété la fiche — en attente de validation admin.",
                '/notifications',
                "L'agent a complété les champs : " . (empty($ai_completed_fields) ? 'néant (vos données étaient complètes)' : implode(', ', $ai_completed_fields))
            );
        }
    } catch (Exception $e) { /* ne bloque pas */ }
}

echo json_encode([
    'success'              => true,
    'id'                   => $newId,
    'auto_rejected'        => $autoRejected,
    'ai_completed'         => $agentResult['success'],
    'ai_completed_fields'  => $ai_completed_fields,
    'message'              => $autoRejected
        ? "Soumission refusée : données insuffisantes ({$scoreData['score']}/100)."
        : "Outil soumis ! L'agent IA a complété la fiche (" . count($ai_completed_fields) . " champ(s) enrichi(s)). En attente de validation par l'équipe MapAI.",
]);
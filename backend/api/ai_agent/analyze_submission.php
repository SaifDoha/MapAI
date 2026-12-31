<?php
/**
 * ai_agent/analyze_submission.php
 * 
 * CORRECTION CRITIQUE : Le score doit Ã©valuer le contenu RÃ‰EL soumis par l'utilisateur
 * et non les donnÃ©es auto-complÃ©tÃ©es ou ajoutÃ©es par les outils IA.
 * 
 * Colonnes tool_suggestions :
 *   id, user_id, name_outil, tool_url, description, category, pricing, status,
 *   ai_score, ai_verdict, ai_reason, ai_real_desc, ai_sources, ai_checked_at,
 *   reviewed_by, reviewed_at, created_at, agent_analysis, agent_score,
 *   agent_recommendation, agent_analyzed_at, submitter_name, submitter_email
 */

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }
if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'MÃ©thode non autorisÃ©e']);
    exit;
}

require_once __DIR__ . '/../../config/bootstrap.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/submission_analysis_lib.php';

if (!is_admin()) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'AccÃ¨s rÃ©servÃ© aux administrateurs.']);
    exit;
}

$apiKey = getenv('OPENROUTER_API_KEY_ADMIN') ?: getenv('OPENROUTER_API_KEY');
$body   = json_decode(file_get_contents('php://input'), true) ?? [];
$suggId = (int)($body['suggestion_id'] ?? 0);

if (!$suggId) {
    echo json_encode(['success' => false, 'message' => 'suggestion_id requis.']);
    exit;
}

$stmt = $pdo->prepare("
    SELECT ts.*, u.username AS user_name, u.email AS user_email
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

function calcLocalScore(array $s): array {
    $score = 0; $details = []; $negatives = []; $positives = [];

    // 1. Nom (0-3)
    $name = trim($s['name_outil'] ?? '');
    $nameScore = 0;
    if (strlen($name) >= 2) {
        $nameScore = 3;
        $positives[] = "Nom de l'outil fourni";
    } else {
        $negatives[] = "Nom de l'outil manquant";
    }
    $details['nom'] = $nameScore;
    $score += $nameScore;

    // 2. URL (0-2)
    $url = trim($s['tool_url'] ?? '');
    $urlScore = 0;
    if (!empty($url) && filter_var($url, FILTER_VALIDATE_URL)) {
        $urlScore = 2;
        $positives[] = "URL valide fournie";
    } else {
        $negatives[] = "URL manquante ou invalide";
    }
    $details['url'] = $urlScore;
    $score += $urlScore;

    // 3. Catégorie (0-2)
    $category = trim($s['category'] ?? '');
    $catScore = 0;
    if (!empty($category)) {
        $catScore = 2;
        $positives[] = "Catégorie renseignée : $category";
    } else {
        $negatives[] = "Catégorie non renseignée";
    }
    $details['categorie'] = $catScore;
    $score += $catScore;

    // 4. Tarification (0-2)
    $pricing = trim($s['pricing'] ?? '');
    $priceScore = 0;
    if (!empty($pricing)) {
        $priceScore = 2;
        $positives[] = "Tarification indiquée : $pricing";
    } else {
        $negatives[] = "Tarification non renseignée";
    }
    $details['tarification'] = $priceScore;
    $score += $priceScore;

    // 5. Description — CONTENU RÉEL (0-91)
    $desc = trim($s['description'] ?? '');
    $descLen = strlen($desc);
    $descScore = 0;

    if ($descLen === 0) {
        $negatives[] = "Description manquante";
    } elseif ($descLen < 20) {
        $descScore = 5;
        $negatives[] = "Description beaucoup trop courte";
    } elseif ($descLen < 50) {
        $descScore = 15;
        $negatives[] = "Description insuffisante (moins de 50 caractères)";
    } elseif ($descLen < 100) {
        $descScore = 30;
        $negatives[] = "Description trop courte pour évaluer la qualité";
    } elseif ($descLen < 200) {
        $descScore = 55;
        $positives[] = "Description présente";
        $negatives[] = "Description pourrait être plus détaillée";
    } elseif ($descLen < 400) {
        $descScore = 75;
        $positives[] = "Bonne description";
    } else {
        $descScore = 91;
        $positives[] = "Description complète et détaillée";
    }
    $details['description'] = $descScore;
    $score += $descScore;

    return [
        'total'     => min(100, max(0, $score)),
        'details'   => $details,
        'positives' => $positives,
        'negatives' => $negatives,
    ];
}
function callAIAnalysis(string $apiKey, array $s): ?array {
    if (!$apiKey) return null;

    // Passer uniquement les donnÃ©es saisies par l'utilisateur, PAS les auto-completions
    $system = <<<SYS
Tu es un expert en validation d'outils d'intelligence artificielle pour MapAI.

RÃˆGLE CRITIQUE : Tu dois Ã©valuer UNIQUEMENT ce que l'utilisateur a saisi lui-mÃªme.
Ne pas tenir compte des descriptions gÃ©nÃ©rÃ©es par IA, ni des donnÃ©es auto-complÃ©tÃ©es.
Si un champ est vide ou manquant, le noter comme absent et baisser le score.
Un contenu vide ou insuffisant DOIT donner un score bas (< 50).

Ã‰value ces critÃ¨res sur les donnÃ©es ORIGINALES soumises :
1. QualitÃ© et pertinence de la DESCRIPTION Ã©crite par l'utilisateur (pas l'IA)
2. ValiditÃ© de l'URL
3. Pertinence du nom de l'outil
4. CohÃ©rence catÃ©gorie/tarification avec ce qui est dÃ©crit

Score 0-100 oÃ¹ :
- 0-30 : Soumission incomplÃ¨te ou de mauvaise qualitÃ©
- 31-50 : Contenu minimal, amÃ©lioration requise
- 51-70 : Contenu correct mais perfectible
- 71-100 : Soumission complÃ¨te et de qualitÃ©

RÃ©ponds UNIQUEMENT avec un JSON valide, sans markdown :
{
  "ai_score": int,
  "recommendation": "APPROVE|REJECT|NEED_REVIEW",
  "score_breakdown": {"description_quality":int,"completeness":int,"relevance":int,"coherence":int},
  "positives": ["string"],
  "negatives": ["string"],
  "missing_fields": ["string"],
  "feedback_summary": "string",
  "auto_completed": {
    "suggested_tags": ["string"],
    "suggested_rating": float,
    "enhanced_description": "string"
  }
}

IMPORTANT pour "suggested_rating" :
- Il s'agit de la NOTE OFFICIELLE LLM (0.0 à 5.0) que tu attribues à cet outil en tant qu'expert IA.
- Cette note sera affichée publiquement comme "Note officielle" — distincte des avis utilisateurs.
- Base-toi sur : réputation connue de l'outil, qualité générale, fiabilité, utilité réelle.
- Si tu ne connais pas l'outil, mets 0.0 (null). Ne jamais inventer une note sans connaissance réelle.
- Exemples : ChatGPT → 4.8, Notion AI → 4.2, outil inconnu → 0.0
SYS;

    // IMPORTANT : on envoie UNIQUEMENT les champs originaux de l'utilisateur
    $userContent = "=== DONNÃ‰ES ORIGINALES SOUMISES PAR L'UTILISATEUR ===\n"
        . "Nom de l'outil : "    . (trim($s['name_outil']     ?? '') ?: '[VIDE]')
        . "\nURL : "              . (trim($s['tool_url']       ?? '') ?: '[VIDE]')
        . "\nDescription : "     . (trim($s['description']    ?? '') ?: '[VIDE â€” non renseignÃ©]')
        . "\nCatÃ©gorie : "       . (trim($s['category']       ?? '') ?: '[VIDE]')
        . "\nTarification : "    . (trim($s['pricing']        ?? '') ?: '[VIDE]')
        . "\nSoumetteur : "      . (trim($s['submitter_name'] ?? $s['user_name'] ?? '') ?: 'Visiteur')
        . "\n\n=== NE PAS Ã‰VALUER (donnÃ©es auto-gÃ©nÃ©rÃ©es Ã  ignorer) ==="
        . "\nDescription IA : [ignorÃ©e volontairement]"
        . "\nSources IA : [ignorÃ©es volontairement]";

    $ch = curl_init('https://openrouter.ai/api/v1/chat/completions');
    curl_setopt_array($ch, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_POST           => true,
        CURLOPT_POSTFIELDS     => json_encode([
            'model'      => getenv('OPENROUTER_MODEL') ?: 'meta-llama/llama-3.3-70b-instruct:free',
            'max_tokens' => 1200,
            'messages'   => [
                ['role' => 'system', 'content' => $system],
                ['role' => 'user',   'content' => $userContent],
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
        CURLOPT_TIMEOUT        => 45,
    ]);
    $resp = curl_exec($ch);
    $http = curl_getinfo($ch, CURLINFO_HTTP_CODE);
    curl_close($ch);

    if (!$resp || $http !== 200) return null;

    $data = json_decode($resp, true);
    $text = $data['choices'][0]['message']['content'] ?? '';
    $text = preg_replace(['/```json\s*/i', '/```\s*/'], '', trim($text));
    if (preg_match('/\{.*\}/s', $text, $m)) $text = $m[0];
    $result = json_decode($text, true);
    
    // Log pour debug
    error_log("[AI ANALYSIS] suggId result: " . json_encode(['score' => $result['ai_score'] ?? null, 'rec' => $result['recommendation'] ?? null]));
    
    return $result;
}

// â”€â”€ Calcul â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
$local    = analyzeSubmissionContent($s);
$aiResult = callAIAnalysis($apiKey, $s);
if (!$aiResult) {
    // Pas d'IA disponible : score de qualité local uniquement
    $qualityScore    = $local['quality_score'];
    $recommendation  = $qualityScore >= 60 ? 'APPROVE' : ($qualityScore >= 40 ? 'NEED_REVIEW' : 'REJECT');
    $analysis = [
        'score'           => $qualityScore,
        'quality_score'   => $qualityScore,
        'recommendation'  => $recommendation,
        'score_details'   => $local['score_details'],
        'positives'       => $local['positives'],
        'negatives'       => array_merge($local['negatives'], ['Analyse IA indisponible - score basé sur les données saisies']),
        'missing_fields'  => $local['missing_fields'],
        'feedback_summary'=> $qualityScore >= 60
            ? "Score qualité {$qualityScore}/100 : soumission acceptable."
            : ($qualityScore >= 40
                ? "Score qualité {$qualityScore}/100 : soumission à examiner par l'administration."
                : "Score qualité {$qualityScore}/100 : soumission insuffisante, corrections requises."),
        'auto_completed'  => null,
        'source'          => 'local',
    ];
} else {
    // Score de qualité IA (0-100, haut = bon contenu)
    $aiQuality    = max(0, min(100, (int)($aiResult['ai_score'] ?? $local['quality_score'])));

    // Score final = 60% local + 40% IA (tous deux en qualité, haut = bon)
    $finalQuality = (int)round(($local['quality_score'] * 0.6) + ($aiQuality * 0.4));

    // Seuils : >= 60 → APPROVE, 40-59 → NEED_REVIEW, < 40 → REJECT
    $recommendation = $finalQuality >= 60 ? 'APPROVE' : ($finalQuality >= 40 ? 'NEED_REVIEW' : 'REJECT');

    $allPositives = array_values(array_unique(array_merge($local['positives'], $aiResult['positives'] ?? [])));
    $allNegatives = array_values(array_unique(array_merge($local['negatives'], $aiResult['negatives'] ?? [])));

    $analysis = [
        'score'           => $finalQuality,
        'quality_score'   => $finalQuality,
        'recommendation'  => $recommendation,
        'score_details'   => array_merge($local['score_details'], $aiResult['score_breakdown'] ?? []),
        'positives'       => $allPositives,
        'negatives'       => $allNegatives,
        'missing_fields'  => $aiResult['missing_fields'] ?? $local['missing_fields'],
        'feedback_summary'=> $finalQuality >= 60
            ? "Score qualité {$finalQuality}/100 : soumission approuvée automatiquement."
            : ($finalQuality >= 40
                ? "Score qualité {$finalQuality}/100 : soumission à examiner par l'administration."
                : "Score qualité {$finalQuality}/100 : soumission insuffisante, corrections requises avant publication."),
        'auto_completed'  => $aiResult['auto_completed'] ?? null,
        'source'          => 'ai',
        'local_quality'   => $local['quality_score'],
        'ai_quality'      => $aiQuality,
    ];
}

$pdo->prepare("
    UPDATE tool_suggestions
    SET agent_analysis       = ?,
        agent_score          = ?,
        agent_recommendation = ?,
        agent_analyzed_at    = NOW(),
        status               = CASE WHEN ? < 50 THEN 'rejected' ELSE status END,
        reviewed_at          = CASE WHEN ? < 50 THEN NOW() ELSE reviewed_at END
    WHERE id = ?
")->execute([
    json_encode($analysis),
    $analysis['score'],
    $analysis['recommendation'],
    $analysis['score'],
    $analysis['score'],
    $suggId,
]);

echo json_encode(['success' => true, 'analysis' => $analysis, 'suggestion_id' => $suggId]);
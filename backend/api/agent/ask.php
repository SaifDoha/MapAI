<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    echo json_encode(['success' => false, 'message' => 'Méthode non autorisée']);
    exit;
}

/* =========================
   BOOTSTRAP (env + session + PDO)
========================= */
require_once __DIR__ . '/../../config/bootstrap.php';

/* =========================
   CONFIG OPENROUTER
========================= */
$apiKey = getenv('OPENROUTER_API_KEY_AGENT') ?: getenv('OPENROUTER_API_KEY');

if (!$apiKey) {
    echo json_encode(['success' => false, 'message' => 'Clé API non configurée. Ajoutez OPENROUTER_API_KEY_AGENT dans votre .env ou vhost Apache.']);
    exit;
}

define('API_URL',   'https://openrouter.ai/api/v1/chat/completions');
// Modèle gratuit disponible sur OpenRouter en juin 2026
define('MODEL',     getenv('OPENROUTER_MODEL') ?: 'meta-llama/llama-3.3-70b-instruct:free');
define('MAX_TOKENS', 800);


/* =========================
   INPUT
========================= */
$body   = json_decode(file_get_contents('php://input'), true);
$prompt = trim($body['prompt'] ?? '');

if ($prompt === '') {
    echo json_encode(['success' => false, 'message' => 'Prompt vide']);
    exit;
}

/* =========================
   DB TOOLS
========================= */
$stmt = $pdo->query("
    SELECT
        t.id, t.name, t.description,
        t.pricing_model, t.average_rating,
        t.logo_url, t.url, t.pricing_label,
        t.review_count, t.saves,
        GROUP_CONCAT(DISTINCT c.name) AS categories
    FROM tools t
    LEFT JOIN tool_categories tc ON tc.tool_id = t.id
    LEFT JOIN categories c ON c.id = tc.category_id
    WHERE t.status = 'active'
    GROUP BY t.id
    LIMIT 80
");

$tools = $stmt->fetchAll();

$tools_for_ai = [];
foreach ($tools as $t) {
    $tools_for_ai[] = [
        'id'          => (int)$t['id'],
        'name'        => $t['name'],
        'description' => $t['description'],
        'rating'      => (float)$t['average_rating'],
    ];
}

/* =========================
   PROMPT
========================= */
$system_prompt = "Tu es un assistant de MapAI qui sélectionne les meilleurs outils IA selon la demande. Réponds UNIQUEMENT en JSON valide, sans markdown.";

$user_message = "Outils disponibles :\n" . json_encode($tools_for_ai) . "\n\nDemande utilisateur : $prompt\n\nRéponds UNIQUEMENT avec ce JSON (rien d'autre) :\n{\"results\": [{\"id\": 1, \"score\": 9, \"raison\": \"court texte\"}]}";

/* =========================
   OPENROUTER REQUEST
========================= */
$payload = json_encode([
    "model"      => MODEL,
    "messages"   => [
        ["role" => "system", "content" => $system_prompt],
        ["role" => "user",   "content" => $user_message],
    ],
    "max_tokens" => MAX_TOKENS,
]);

$ch = curl_init(API_URL);
curl_setopt_array($ch, [
    CURLOPT_RETURNTRANSFER => true,
    CURLOPT_POST           => true,
    CURLOPT_POSTFIELDS     => $payload,
    CURLOPT_HTTPHEADER     => [
        "Content-Type: application/json",
        "Authorization: Bearer " . $apiKey,
        "HTTP-Referer: http://localhost",
        "X-Title: MapAI",
    ],
    CURLOPT_SSL_VERIFYPEER => false,
    CURLOPT_SSL_VERIFYHOST => false,
    CURLOPT_TIMEOUT        => 30,
]);

$response = curl_exec($ch);
$http     = curl_getinfo($ch, CURLINFO_HTTP_CODE);
$error    = curl_error($ch);
curl_close($ch);

if ($response === false || $error) {
    echo json_encode(['success' => false, 'message' => 'Erreur réseau IA', 'error' => $error]);
    exit;
}

if ($http !== 200) {
    $decoded = json_decode($response, true);
    $errMsg  = $decoded['error']['message'] ?? "HTTP $http";
    echo json_encode(['success' => false, 'message' => "Erreur API OpenRouter : $errMsg"]);
    exit;
}

/* =========================
   PARSE IA
========================= */
$data = json_decode($response, true);
$text = $data['choices'][0]['message']['content'] ?? '';
$text = preg_replace('/```json\s*/i', '', trim($text));
$text = preg_replace('/```\s*/', '', $text);

// Extrait le premier objet/tableau JSON valide
if (preg_match('/\{.*\}/s', $text, $m)) {
    $text = $m[0];
}

$result = json_decode($text, true);

if (!isset($result['results'])) {
    echo json_encode(['success' => false, 'message' => 'JSON IA invalide', 'raw' => $text]);
    exit;
}

/* =========================
   MATCH DB
========================= */
$index = [];
foreach ($tools as $t) $index[$t['id']] = $t;

$final = [];
foreach ($result['results'] as $r) {
    $id = (int)$r['id'];
    if (!isset($index[$id])) continue;
    $t = $index[$id];
    $final[] = [
        "id"            => $id,
        "name"          => $t['name'],
        "description"   => $t['description'],
        "url"           => $t['url'],
        "logo_url"      => $t['logo_url'],
        "pricing_model" => $t['pricing_model'],
        "pricing_label" => $t['pricing_label'],
        "rating"        => $t['average_rating'],
        "agent_score"   => $r['score'],
        "agent_raison"  => $r['raison'],
    ];
}

usort($final, fn($a, $b) => $b['agent_score'] <=> $a['agent_score']);

echo json_encode([
    "success" => true,
    "count"   => count($final),
    "data"    => $final,
]);

<?php
// ============================================================
// verify_tool.php — Vérification IA d'un outil soumis
//
// Fournit verifyToolWithAI(array $tool): array
// Retourne :
//   [
//     'trust_score'      => int|null   (0-100)
//     'verdict'          => 'approved' | 'flagged' | 'rejected'
//     'reason'           => string|null
//     'real_description' => string|null
//     'sources'          => array
//   ]
//
// Utilise la clé "agent" (utilisateurs / visiteurs) car ce fichier
// est appelé lors de la soumission d'un outil par un utilisateur.
// Si la clé API n'est pas configurée ou que l'appel échoue, retourne
// un résultat neutre ('flagged') sans bloquer la soumission.
// ============================================================

if (!function_exists('verifyToolWithAI')) {

    function verifyToolWithAI(array $tool): array {

        $fallback = [
            'trust_score'      => null,
            'verdict'          => 'flagged',
            'reason'           => 'Vérification IA indisponible — à examiner manuellement.',
            'real_description' => null,
            'sources'          => [],
        ];

        $apiKey = getenv('OPENROUTER_API_KEY_AGENT') ?: getenv('OPENROUTER_API_KEY');
        if (!$apiKey) {
            return $fallback;
        }

        $model = getenv('OPENROUTER_MODEL') ?: 'meta-llama/llama-3.3-70b-instruct:free';

        $name        = $tool['name']        ?? '';
        $url         = $tool['url']         ?? '';
        $description = $tool['description'] ?? '';
        $category    = $tool['category']    ?? '';
        $pricing     = $tool['pricing']     ?? '';

        $system = "Tu es un assistant de modération pour un annuaire d'outils IA (MapAI). "
                . "Analyse l'outil soumis et réponds UNIQUEMENT en JSON valide, sans texte avant ou après, "
                . "avec exactement ces clés : "
                . '{"trust_score": <entier 0-100>, "verdict": "approved"|"flagged"|"rejected", '
                . '"reason": "<courte justification en français>", '
                . '"real_description": "<description factuelle courte de l\'outil>", '
                . '"sources": []}';

        $userMsg = "Nom : $name\nURL : $url\nDescription fournie : $description\n"
                 . "Catégorie : $category\nModèle de prix : $pricing\n\n"
                 . "Évalue si cet outil semble légitime, fonctionnel et pertinent pour un annuaire d'outils IA. "
                 . "Donne un score de confiance, un verdict, une raison et une description factuelle.";

        try {
            $ch = curl_init('https://openrouter.ai/api/v1/chat/completions');
            curl_setopt_array($ch, [
                CURLOPT_RETURNTRANSFER => true,
                CURLOPT_POST           => true,
                CURLOPT_TIMEOUT        => 30,
                CURLOPT_POSTFIELDS     => json_encode([
                    'model'      => $model,
                    'max_tokens' => 500,
                    'messages'   => [
                        ['role' => 'system', 'content' => $system],
                        ['role' => 'user',   'content' => $userMsg],
                    ],
                ]),
                CURLOPT_HTTPHEADER => [
                    'Content-Type: application/json',
                    'Authorization: Bearer ' . $apiKey,
                ],
            ]);

            $response = curl_exec($ch);
            $httpCode = curl_getinfo($ch, CURLINFO_HTTP_CODE);
            $curlErr  = curl_error($ch);
            curl_close($ch);

            if ($curlErr || $httpCode >= 400 || !$response) {
                @file_put_contents(__DIR__ . '/ai_debug.log',
                    date('Y-m-d H:i:s') . " | verifyToolWithAI HTTP $httpCode | $curlErr | $response\n",
                    FILE_APPEND);
                return $fallback;
            }

            $data = json_decode($response, true);
            $content = $data['choices'][0]['message']['content'] ?? null;
            if (!$content) {
                return $fallback;
            }

            // Extraire le bloc JSON (au cas où le modèle ajoute du texte autour)
            $content = trim($content);
            $content = preg_replace('/^```json\s*|\s*```$/m', '', $content);

            $parsed = json_decode($content, true);
            if (!is_array($parsed)) {
                // tente d'extraire la première accolade { ... } trouvée
                if (preg_match('/\{.*\}/s', $content, $m)) {
                    $parsed = json_decode($m[0], true);
                }
            }

            if (!is_array($parsed)) {
                return $fallback;
            }

            $verdict = $parsed['verdict'] ?? 'flagged';
            if (!in_array($verdict, ['approved', 'flagged', 'rejected'], true)) {
                $verdict = 'flagged';
            }

            return [
                'trust_score'      => isset($parsed['trust_score']) ? (int)$parsed['trust_score'] : null,
                'verdict'          => $verdict,
                'reason'           => $parsed['reason']           ?? null,
                'real_description' => $parsed['real_description'] ?? null,
                'sources'          => is_array($parsed['sources'] ?? null) ? $parsed['sources'] : [],
            ];

        } catch (\Throwable $e) {
            @file_put_contents(__DIR__ . '/ai_debug.log',
                date('Y-m-d H:i:s') . " | verifyToolWithAI exception: " . $e->getMessage() . "\n",
                FILE_APPEND);
            return $fallback;
        }
    }
}

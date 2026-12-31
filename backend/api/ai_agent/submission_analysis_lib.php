<?php
/**
 * Shared submission analysis helpers.
 * The score exposed here is a risk score: higher means more likely to reject.
 */

if (!function_exists('analyzeSubmissionContent')) {
    function analyzeSubmissionContent(array $s): array {
        $quality = 0;
        $details = [];
        $positives = [];
        $negatives = [];
        $missing = [];

        $name = trim($s['name_outil'] ?? $s['name'] ?? '');
        $desc = trim($s['description'] ?? '');
        $url = trim($s['tool_url'] ?? $s['url'] ?? $s['website'] ?? '');
        $category = trim($s['category'] ?? '');
        $pricing = trim($s['pricing'] ?? $s['pricing_model'] ?? '');

        $nameScore = 0;
        if (mb_strlen($name) >= 2) {
            $nameScore += 6;
            $positives[] = "Nom de l'outil fourni";
        } else {
            $missing[] = "nom de l'outil";
            $negatives[] = "Nom de l'outil manquant ou trop court";
        }
        if (mb_strlen($name) >= 5 && mb_strlen($name) <= 80) $nameScore += 9;
        if (mb_strlen($name) > 80) $negatives[] = "Nom trop long";
        $details['nom'] = $nameScore;
        $quality += $nameScore;

        $descLen = mb_strlen($desc);
        $descScore = 0;
        if ($descLen === 0) {
            $missing[] = "description";
            $negatives[] = "Description manquante";
        } elseif ($descLen < 30) {
            $descScore = 4;
            $negatives[] = "Description trop courte";
        } elseif ($descLen < 80) {
            $descScore = 14;
            $negatives[] = "Description insuffisamment detaillee";
        } elseif ($descLen < 180) {
            $descScore = 26;
            $positives[] = "Description exploitable";
        } else {
            $descScore = 35;
            $positives[] = "Description complete et detaillee";
        }
        $details['description'] = $descScore;
        $quality += $descScore;

        $urlScore = 0;
        if (!$url) {
            $missing[] = "url";
            $negatives[] = "URL manquante";
        } elseif (!filter_var($url, FILTER_VALIDATE_URL)) {
            $urlScore = 2;
            $negatives[] = "URL invalide";
        } else {
            $urlScore = 10;
            $positives[] = "URL valide";
            if (str_starts_with($url, 'https://')) {
                $urlScore += 10;
                $positives[] = "URL securisee en HTTPS";
            } else {
                $negatives[] = "URL non securisee en HTTPS";
            }
        }
        $details['url'] = $urlScore;
        $quality += $urlScore;

        $catScore = $category ? 15 : 0;
        if ($category) $positives[] = "Categorie renseignee";
        else {
            $missing[] = "categorie";
            $negatives[] = "Categorie non renseignee";
        }
        $details['categorie'] = $catScore;
        $quality += $catScore;

        $pricingScore = $pricing ? 15 : 0;
        if ($pricing) $positives[] = "Tarification indiquee";
        else {
            $missing[] = "tarification";
            $negatives[] = "Tarification non renseignee";
        }
        $details['tarification'] = $pricingScore;
        $quality += $pricingScore;

        $quality = min(100, max(0, (int)$quality));
        // Seuils de qualité : >= 60 APPROVE, 40-59 NEED_REVIEW, < 40 REJECT
        $recommendation = $quality >= 60 ? 'APPROVE' : ($quality >= 40 ? 'NEED_REVIEW' : 'REJECT');

        return [
            'score'           => $quality,   // score de QUALITE (haut = bon)
            'quality_score'   => $quality,
            'recommendation'  => $recommendation,
            'score_details'   => $details,
            'positives'       => array_values(array_unique($positives)),
            'negatives'       => array_values(array_unique($negatives)),
            'missing_fields'  => array_values(array_unique($missing)),
            'feedback_summary'=> $quality >= 60
                ? "Score qualité {$quality}/100 : soumission acceptable."
                : ($quality >= 40
                    ? "Score qualité {$quality}/100 : soumission à examiner par l'administration."
                    : "Score qualité {$quality}/100 : soumission insuffisante, corrections requises."),
            'source'          => 'local_content',
        ];
    }
}
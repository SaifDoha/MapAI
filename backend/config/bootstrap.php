<?php
// ============================================================
// config/bootstrap.php — Point d'entrée UNIQUE
// Inclure en PREMIER dans TOUS les fichiers PHP de l'API.
//
// Fait 3 choses dans le bon ordre :
//   1. Charge le .env (OPENROUTER_API_KEY, etc.)
//   2. Démarre la session PHP avec cookie_path='/' pour que
//      le cookie soit partagé entre tous les sous-chemins
//      (/api/auth/, /api/help/, /api/agent/, etc.)
//   3. Connecte PDO à la base de données
// ============================================================

// ── 1. Charger le .env ──────────────────────────────────────
if (!defined('ENV_LOADED')) {
    define('ENV_LOADED', true);
    $envPath = __DIR__ . '/../.env';
    if (file_exists($envPath)) {
        foreach (file($envPath, FILE_IGNORE_NEW_LINES | FILE_SKIP_EMPTY_LINES) as $line) {
            $line = trim($line);
            if ($line === '' || $line[0] === '#') continue;
            if (strpos($line, '=') !== false) {
                [$key, $value] = explode('=', $line, 2);
                $key   = trim($key);
                $value = trim(trim($value), '"\'');
                if (!getenv($key)) {
                    putenv("$key=$value");
                    $_ENV[$key]    = $value;
                    $_SERVER[$key] = $value;
                }
            }
        }
    }
}

// ── 2. Session partagée ─────────────────────────────────────
if (session_status() === PHP_SESSION_NONE) {
    session_set_cookie_params([
        'lifetime' => 0,
        'path'     => '/',       // ← clé : partage le cookie sur tout le domaine
        'samesite' => 'Lax',
    ]);
    session_start();
}

// ── 3. Connexion PDO ────────────────────────────────────────
if (!isset($pdo)) {
    $host    = getenv('DB_HOST') ?: 'localhost';
    $dbname  = getenv('DB_NAME') ?: 'mapai_db';
    $dbuser  = getenv('DB_USER') ?: 'root';
    $dbpass  = getenv('DB_PASS') ?: '';
    $charset = 'utf8mb4';

    $dsn = "mysql:host=$host;dbname=$dbname;charset=$charset";
    $options = [
        PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
        PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
        PDO::ATTR_EMULATE_PREPARES   => false,
    ];
    try {
        $pdo = new PDO($dsn, $dbuser, $dbpass, $options);
    } catch (PDOException $e) {
        http_response_code(500);
        header('Content-Type: application/json');
        echo json_encode(['success' => false, 'message' => 'Erreur connexion DB.']);
        exit;
    }
}

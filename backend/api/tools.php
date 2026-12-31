<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Content-Type: application/json; charset=utf-8");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }

require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/auth.php';

function send_json($payload, int $status = 200): void {
    http_response_code($status);
    echo json_encode($payload, JSON_UNESCAPED_UNICODE);
    exit;
}

function ensure_admin_tool_tables(PDO $pdo): void {
    $pdo->exec("
        CREATE TABLE IF NOT EXISTS features (
            id INT AUTO_INCREMENT PRIMARY KEY,
            tool_id INT NULL,
            name VARCHAR(100) NOT NULL,
            description TEXT NULL,
            type VARCHAR(100) NULL,
            INDEX idx_tool (tool_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS cons_pros (
            id INT AUTO_INCREMENT PRIMARY KEY,
            tool_id INT NOT NULL,
            type ENUM('pro','con') NOT NULL,
            description TEXT NOT NULL,
            sort_order INT DEFAULT 0,
            INDEX idx_tool (tool_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS tool_social_links (
            id INT AUTO_INCREMENT PRIMARY KEY,
            tool_id INT NOT NULL,
            label VARCHAR(100) NOT NULL,
            url VARCHAR(500) NOT NULL,
            INDEX idx_tool (tool_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS tool_who_is_using (
            id INT AUTO_INCREMENT PRIMARY KEY,
            tool_id INT NOT NULL,
            title VARCHAR(200) NOT NULL,
            description TEXT NULL,
            is_uncommon TINYINT(1) DEFAULT 0,
            sort_order INT DEFAULT 0,
            INDEX idx_tool (tool_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS tool_plans (
            id INT AUTO_INCREMENT PRIMARY KEY,
            tool_id INT NOT NULL,
            name VARCHAR(100) NOT NULL,
            price FLOAT DEFAULT 0,
            price_label VARCHAR(100) NULL,
            price_prefix VARCHAR(50) DEFAULT '',
            tagline VARCHAR(255) NULL,
            is_popular TINYINT(1) DEFAULT 0,
            sort_order INT DEFAULT 0,
            INDEX idx_tool (tool_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

        CREATE TABLE IF NOT EXISTS tool_plan_features (
            id INT AUTO_INCREMENT PRIMARY KEY,
            plan_id INT NOT NULL,
            description TEXT NOT NULL,
            sort_order INT DEFAULT 0,
            INDEX idx_plan (plan_id)
        ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
    ");

    ensure_admin_tool_columns($pdo);
}

function ensure_admin_tool_columns(PDO $pdo): void {
    $stmt = $pdo->query("SHOW COLUMNS FROM tools");
    $existing = array_flip(array_map('strtolower', $stmt->fetchAll(PDO::FETCH_COLUMN)));
    $columns = [
        'provider_id' => "INT NULL",
        'status' => "VARCHAR(50) NOT NULL DEFAULT 'active'",
        'description' => "TEXT NULL",
        'long_description' => "TEXT NULL",
        'url' => "VARCHAR(500) NULL",
        'release_date' => "DATE NULL",
        'logo_url' => "VARCHAR(500) NULL",
        'pricing_model' => "VARCHAR(50) NOT NULL DEFAULT 'freemium'",
        'pricing_label' => "VARCHAR(100) NULL",
        'is_featured' => "TINYINT(1) NOT NULL DEFAULT 0",
        'reliability_score' => "INT NULL",
        'documentation_rating' => "DECIMAL(2,1) NULL",
        'is_verified' => "TINYINT(1) NOT NULL DEFAULT 0",
        'has_https' => "TINYINT(1) NOT NULL DEFAULT 0",
        'has_privacy_policy' => "TINYINT(1) NOT NULL DEFAULT 0",
        'company_info' => "TINYINT(1) NOT NULL DEFAULT 0",
        'support_available' => "TINYINT(1) NOT NULL DEFAULT 0",
        'created_at' => "DATETIME NULL",
        'updated_at' => "DATETIME NULL",
    ];

    foreach ($columns as $name => $definition) {
        if (!isset($existing[strtolower($name)])) {
            $pdo->exec("ALTER TABLE tools ADD COLUMN `$name` $definition");
        }
    }
}

function clean_string($value): string {
    return trim((string)($value ?? ''));
}

function clean_list($value): array {
    return is_array($value) ? $value : [];
}

function bool_int($value): int {
    return !empty($value) ? 1 : 0;
}

function provider_id(PDO $pdo, string $name): ?int {
    $name = trim($name);
    if ($name === '') return null;

    $stmt = $pdo->prepare("SELECT id FROM providers WHERE name = ? LIMIT 1");
    $stmt->execute([$name]);
    $id = $stmt->fetchColumn();
    if ($id) return (int)$id;

    $stmt = $pdo->prepare("INSERT INTO providers (name) VALUES (?)");
    $stmt->execute([$name]);
    return (int)$pdo->lastInsertId();
}

function save_tool_relations(PDO $pdo, int $toolId, array $data): void {
    // Récupérer les IDs des features existantes avant suppression
    $oldFeatureIds = $pdo->prepare("SELECT id FROM features WHERE tool_id = ?");
    $oldFeatureIds->execute([$toolId]);
    $featureIds = $oldFeatureIds->fetchAll(PDO::FETCH_COLUMN);
    // Supprimer d'abord toutes les dépendances (answers, answer_feature_weights, tool_features référencent features.id)
    if ($featureIds) {
        $placeholders = implode(',', array_fill(0, count($featureIds), '?'));
        $pdo->prepare("DELETE FROM answer_feature_weights WHERE feature_id IN ($placeholders)")
            ->execute(array_map('intval', $featureIds));
        $pdo->prepare("DELETE FROM answers WHERE feature_id IN ($placeholders)")
            ->execute(array_map('intval', $featureIds));
        $pdo->prepare("DELETE FROM tool_features WHERE feature_id IN ($placeholders)")
            ->execute(array_map('intval', $featureIds));
    }
    $pdo->prepare("DELETE FROM features WHERE tool_id = ?")->execute([$toolId]);
    $featureStmt = $pdo->prepare("INSERT INTO features (tool_id, name, description, type) VALUES (?, ?, ?, 'capability')");
    foreach (clean_list($data['key_features'] ?? []) as $feature) {
        $name = clean_string($feature['name'] ?? $feature['title'] ?? '');
        $description = clean_string($feature['description'] ?? $feature['desc'] ?? '');
        if ($name !== '') $featureStmt->execute([$toolId, $name, $description]);
    }

    $pdo->prepare("DELETE FROM cons_pros WHERE tool_id = ?")->execute([$toolId]);
    $cpStmt = $pdo->prepare("INSERT INTO cons_pros (tool_id, type, description, sort_order) VALUES (?, ?, ?, ?)");
    foreach (['pros' => 'pro', 'cons' => 'con'] as $key => $type) {
        $order = 1;
        foreach (clean_list($data[$key] ?? []) as $item) {
            $description = clean_string($item);
            if ($description !== '') $cpStmt->execute([$toolId, $type, $description, $order++]);
        }
    }

    $pdo->prepare("DELETE FROM tool_social_links WHERE tool_id = ?")->execute([$toolId]);
    $socialStmt = $pdo->prepare("INSERT INTO tool_social_links (tool_id, label, url) VALUES (?, ?, ?)");
    foreach (clean_list($data['social_links'] ?? []) as $link) {
        $label = clean_string($link['label'] ?? '');
        $url = clean_string($link['url'] ?? $link['href'] ?? '');
        if ($label !== '' && $url !== '') $socialStmt->execute([$toolId, $label, $url]);
    }

    $pdo->prepare("DELETE FROM tool_who_is_using WHERE tool_id = ?")->execute([$toolId]);
    $whoStmt = $pdo->prepare("INSERT INTO tool_who_is_using (tool_id, title, description, is_uncommon, sort_order) VALUES (?, ?, ?, ?, ?)");
    $order = 1;
    foreach (clean_list($data['who_is_using'] ?? []) as $item) {
        $title = clean_string($item['title'] ?? '');
        $description = clean_string($item['description'] ?? '');
        if ($title !== '') $whoStmt->execute([$toolId, $title, $description, bool_int($item['is_uncommon'] ?? $item['uncommon'] ?? false), $order++]);
    }

    $oldPlanIds = $pdo->prepare("SELECT id FROM tool_plans WHERE tool_id = ?");
    $oldPlanIds->execute([$toolId]);
    $ids = $oldPlanIds->fetchAll(PDO::FETCH_COLUMN);
    if ($ids) {
        $placeholders = implode(',', array_fill(0, count($ids), '?'));
        $pdo->prepare("DELETE FROM tool_plan_features WHERE plan_id IN ($placeholders)")->execute(array_map('intval', $ids));
    }
    $pdo->prepare("DELETE FROM tool_plans WHERE tool_id = ?")->execute([$toolId]);

    $planStmt = $pdo->prepare("
        INSERT INTO tool_plans (tool_id, name, price, price_label, price_prefix, tagline, is_popular, sort_order)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ");
    $planFeatureStmt = $pdo->prepare("INSERT INTO tool_plan_features (plan_id, description, sort_order) VALUES (?, ?, ?)");
    $order = 1;
    foreach (clean_list($data['plans'] ?? []) as $plan) {
        $name = clean_string($plan['name'] ?? '');
        if ($name === '') continue;
        $planStmt->execute([
            $toolId,
            $name,
            (float)($plan['price'] ?? 0),
            clean_string($plan['price_label'] ?? ''),
            clean_string($plan['price_prefix'] ?? ''),
            clean_string($plan['tagline'] ?? ''),
            bool_int($plan['is_popular'] ?? false),
            $order++,
        ]);
        $planId = (int)$pdo->lastInsertId();
        $featureOrder = 1;
        foreach (clean_list($plan['features'] ?? []) as $feature) {
            $description = is_array($feature) ? clean_string($feature['description'] ?? '') : clean_string($feature);
            if ($description !== '') $planFeatureStmt->execute([$planId, $description, $featureOrder++]);
        }
    }

    $pdo->prepare("DELETE FROM tool_categories WHERE tool_id = ?")->execute([$toolId]);
    $catStmt = $pdo->prepare("INSERT INTO tool_categories (tool_id, category_id) VALUES (?, ?)");
    foreach (clean_list($data['category_ids'] ?? []) as $catId) {
        $catId = (int)$catId;
        if ($catId > 0) $catStmt->execute([$toolId, $catId]);
    }
}

function fetch_tool_detail(PDO $pdo, int $id): ?array {
    ensure_admin_tool_tables($pdo);

    $stmt = $pdo->prepare("
        SELECT t.*, p.name AS provider_name
        FROM tools t
        LEFT JOIN providers p ON p.id = t.provider_id
        WHERE t.id = ?
    ");
    $stmt->execute([$id]);
    $tool = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$tool) return null;

    $tool['id'] = (int)$tool['id'];
    $tool['is_featured'] = !empty($tool['is_featured']);
    $tool['is_verified'] = !empty($tool['is_verified']);
    $tool['has_https'] = !empty($tool['has_https']);
    $tool['has_privacy_policy'] = !empty($tool['has_privacy_policy']);
    $tool['company_info'] = !empty($tool['company_info']);
    $tool['support_available'] = !empty($tool['support_available']);
    $tool['reliability_score'] = $tool['reliability_score'] === null ? '' : (int)$tool['reliability_score'];
    $tool['release_date'] = $tool['release_date'] ?: '';

    $stmt = $pdo->prepare("SELECT category_id FROM tool_categories WHERE tool_id = ?");
    $stmt->execute([$id]);
    $tool['category_ids'] = array_map('intval', $stmt->fetchAll(PDO::FETCH_COLUMN));

    $stmt = $pdo->prepare("SELECT name, description FROM features WHERE tool_id = ? ORDER BY id ASC");
    $stmt->execute([$id]);
    $tool['key_features'] = $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [['name' => '', 'description' => '']];

    $stmt = $pdo->prepare("SELECT type, description FROM cons_pros WHERE tool_id = ? ORDER BY sort_order ASC, id ASC");
    $stmt->execute([$id]);
    $tool['pros'] = [];
    $tool['cons'] = [];
    foreach ($stmt->fetchAll(PDO::FETCH_ASSOC) as $row) {
        if ($row['type'] === 'pro') $tool['pros'][] = $row['description'];
        if ($row['type'] === 'con') $tool['cons'][] = $row['description'];
    }
    if (!$tool['pros']) $tool['pros'] = [''];
    if (!$tool['cons']) $tool['cons'] = [''];

    $stmt = $pdo->prepare("SELECT label, url FROM tool_social_links WHERE tool_id = ? ORDER BY id ASC");
    $stmt->execute([$id]);
    $tool['social_links'] = $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [['label' => '', 'url' => '']];

    $stmt = $pdo->prepare("SELECT title, description, is_uncommon FROM tool_who_is_using WHERE tool_id = ? ORDER BY sort_order ASC, id ASC");
    $stmt->execute([$id]);
    $tool['who_is_using'] = $stmt->fetchAll(PDO::FETCH_ASSOC) ?: [['title' => '', 'description' => '', 'is_uncommon' => false]];
    foreach ($tool['who_is_using'] as &$who) $who['is_uncommon'] = !empty($who['is_uncommon']);

    $stmt = $pdo->prepare("SELECT id, name, price, price_label, price_prefix, tagline, is_popular FROM tool_plans WHERE tool_id = ? ORDER BY sort_order ASC, id ASC");
    $stmt->execute([$id]);
    $plans = $stmt->fetchAll(PDO::FETCH_ASSOC);
    foreach ($plans as &$plan) {
        $plan['is_popular'] = !empty($plan['is_popular']);
        $plan['price'] = $plan['price'] === null ? '' : (float)$plan['price'];
        $featureStmt = $pdo->prepare("SELECT description FROM tool_plan_features WHERE plan_id = ? ORDER BY sort_order ASC, id ASC");
        $featureStmt->execute([(int)$plan['id']]);
        $plan['features'] = $featureStmt->fetchAll(PDO::FETCH_COLUMN) ?: [''];
    }
    $tool['plans'] = $plans ?: [[
        'name' => '', 'price' => '', 'price_prefix' => '', 'price_label' => '',
        'tagline' => '', 'is_popular' => false, 'features' => [''],
    ]];
    $tool['criteria_scores'] = new stdClass();

    return $tool;
}

function save_full_tool(PDO $pdo, array $data, ?int $id = null): int {
    ensure_admin_tool_tables($pdo);

    $name = clean_string($data['name'] ?? '');
    $url = clean_string($data['url'] ?? '');
    $description = clean_string($data['description'] ?? '');
    $longDescription = clean_string($data['long_description'] ?? '');
    $status = clean_string($data['status'] ?? 'active');
    $allowedStatuses = ['active', 'pending', 'rejected'];
    if (!in_array($status, $allowedStatuses, true)) $status = 'active';

    if ($name === '' || $url === '') {
        throw new \InvalidArgumentException('Le nom et l\'URL sont requis.');
    }

    $providerId = provider_id($pdo, clean_string($data['provider_name'] ?? ''));
    $releaseDate = clean_string($data['release_date'] ?? '');
    $releaseDate = $releaseDate !== '' ? $releaseDate : null;
    $reliability = clean_string($data['reliability_score'] ?? '');
    $reliability = $reliability !== '' ? max(0, min(100, (int)$reliability)) : null;
    $documentationRating = clean_string($data['documentation_rating'] ?? '');
    $documentationRating = $documentationRating !== '' ? max(0, min(5, round((float)$documentationRating, 1))) : null;

    if ($id) {
        $exists = $pdo->prepare("SELECT id FROM tools WHERE id = ? LIMIT 1");
        $exists->execute([$id]);
        if (!$exists->fetchColumn()) {
            throw new \InvalidArgumentException('Outil introuvable.');
        }

        $stmt = $pdo->prepare("
            UPDATE tools
            SET provider_id = ?, name = ?, status = ?, description = ?, long_description = ?,
                url = ?, release_date = ?, logo_url = ?, pricing_model = ?, pricing_label = ?,
                is_featured = ?, reliability_score = ?, documentation_rating = ?, is_verified = ?, has_https = ?,
                has_privacy_policy = ?, company_info = ?, support_available = ?, updated_at = NOW()
            WHERE id = ?
        ");
        $stmt->execute([
            $providerId, $name, $status, $description, $longDescription,
            $url, $releaseDate, clean_string($data['logo_url'] ?? ''),
            clean_string($data['pricing_model'] ?? 'freemium'),
            clean_string($data['pricing_label'] ?? ''),
            bool_int($data['is_featured'] ?? false), $reliability,
            $documentationRating, // note officielle (fixe, ne jamais écraser avec les avis users)
            bool_int($data['is_verified'] ?? false), bool_int($data['has_https'] ?? false),
            bool_int($data['has_privacy_policy'] ?? false), bool_int($data['company_info'] ?? false),
            bool_int($data['support_available'] ?? false), $id,
        ]);
        $toolId = $id;
    } else {
        $stmt = $pdo->prepare("
            INSERT INTO tools
                (provider_id, name, status, description, long_description, url, release_date, logo_url,
                 pricing_model, pricing_label, is_featured, reliability_score, documentation_rating, is_verified, has_https,
                 has_privacy_policy, company_info, support_available, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())
        ");
        $stmt->execute([
            $providerId, $name, $status, $description, $longDescription,
            $url, $releaseDate, clean_string($data['logo_url'] ?? ''),
            clean_string($data['pricing_model'] ?? 'freemium'),
            clean_string($data['pricing_label'] ?? ''),
            bool_int($data['is_featured'] ?? false), $reliability,
            $documentationRating, // note officielle (fixe, ne jamais écraser avec les avis users)
            bool_int($data['is_verified'] ?? false), bool_int($data['has_https'] ?? false),
            bool_int($data['has_privacy_policy'] ?? false), bool_int($data['company_info'] ?? false),
            bool_int($data['support_available'] ?? false),
        ]);
        $toolId = (int)$pdo->lastInsertId();
    }

    save_tool_relations($pdo, $toolId, $data);
    return $toolId;
}

$method = $_SERVER['REQUEST_METHOD'];

if ($method === 'GET') {
    if (isset($_GET['id'])) {
        $id = (int)$_GET['id'];
        if ($id <= 0) send_json(['success' => false, 'message' => 'ID invalide.'], 400);
        $tool = fetch_tool_detail($pdo, $id);
        if (!$tool) send_json(['success' => false, 'message' => 'Outil introuvable.'], 404);
        send_json(['success' => true, 'tool' => $tool]);
    }

    $stmt = $pdo->query("
        SELECT t.id, t.name, t.description, t.url, t.status,
               t.pricing_model, t.pricing_label, t.logo_url, t.created_at,
               p.name AS provider
        FROM tools t
        LEFT JOIN providers p ON p.id = t.provider_id
        ORDER BY t.created_at DESC
    ");
    send_json($stmt->fetchAll(PDO::FETCH_ASSOC));
}

if ($method === 'POST') {
    if (!is_admin()) {
        send_json(['success' => false, 'message' => 'Acces reserve aux administrateurs.'], 403);
    }

    $data = json_decode(file_get_contents('php://input'), true) ?? [];
    $action = $data['action'] ?? '';
    $id = (int)($data['id'] ?? 0);

    if ($action === 'add_full') {
        try {
            $pdo->beginTransaction();
            $newId = save_full_tool($pdo, $data, null);
            $pdo->commit();
            send_json(['success' => true, 'id' => $newId]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            send_json(['success' => false, 'message' => 'Erreur lors de la creation: ' . $e->getMessage()], 500);
        }
    }

    if ($action === 'update_full') {
        if ($id <= 0) send_json(['success' => false, 'message' => 'ID requis pour modifier un outil.'], 400);
        try {
            $pdo->beginTransaction();
            $toolId = save_full_tool($pdo, $data, $id);
            $pdo->commit();
            send_json(['success' => true, 'id' => $toolId]);
        } catch (Throwable $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            send_json(['success' => false, 'message' => 'Erreur lors de la modification: ' . $e->getMessage()], 500);
        }
    }

    if ($action === 'add') {
        $newId = save_full_tool($pdo, $data, null);
        send_json(['success' => true, 'id' => $newId]);
    }

    if ($action === 'approve') {
        $pdo->prepare("UPDATE tools SET status = 'active', updated_at = NOW() WHERE id = ?")->execute([$id]);
        send_json(['success' => true]);
    }

    if ($action === 'reject') {
        $pdo->prepare("UPDATE tools SET status = 'rejected', updated_at = NOW() WHERE id = ?")->execute([$id]);
        send_json(['success' => true]);
    }

    if ($action === 'update') {
        if ($id <= 0) send_json(['success' => false, 'message' => 'ID requis pour modifier un outil.'], 400);

        $name = clean_string($data['name'] ?? '');
        $url = clean_string($data['url'] ?? '');
        if ($name === '' || $url === '') {
            send_json(['success' => false, 'message' => 'ID, nom et URL sont requis.'], 400);
        }

        $status = clean_string($data['status'] ?? 'active');
        $allowedStatuses = ['active', 'pending', 'rejected'];
        if (!in_array($status, $allowedStatuses, true)) $status = 'active';

        $stmt = $pdo->prepare("
            UPDATE tools
            SET name = ?, description = ?, url = ?, pricing_model = ?,
                pricing_label = ?, status = ?, updated_at = NOW()
            WHERE id = ?
        ");
        $stmt->execute([
            $name,
            clean_string($data['description'] ?? ''),
            $url,
            clean_string($data['pricing_model'] ?? 'freemium'),
            clean_string($data['pricing_label'] ?? ''),
            $status,
            $id,
        ]);
        send_json(['success' => true, 'id' => $id]);
    }

    if ($action === 'delete') {
        $pdo->prepare("DELETE FROM tools WHERE id = ?")->execute([$id]);
        send_json(['success' => true]);
    }

    send_json(['success' => false, 'message' => 'Action inconnue.'], 400);
}
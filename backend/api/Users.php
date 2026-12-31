<?php
header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST");
header("Access-Control-Allow-Headers: Content-Type");
header("Content-Type: application/json");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') { http_response_code(200); exit; }


require_once __DIR__ . '/../config/bootstrap.php';
require_once __DIR__ . '/auth.php';

if (!is_admin()) {
    http_response_code(403);
    echo json_encode(['success' => false, 'message' => 'AccÃ¨s rÃ©servÃ© aux administrateurs.']);
    exit;
}

if ($_SERVER['REQUEST_METHOD'] === 'GET') {
    $stmt = $pdo->query("
        SELECT u.id, u.username, u.email, u.is_active, u.avatar_url, u.created_at,
               r.name AS role
        FROM users u
        LEFT JOIN roles r ON u.role_id = r.id
        ORDER BY u.id ASC
    ");
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    $data = json_decode(file_get_contents('php://input'), true);
    $id = $data['id'];
    $action = $data['action'];

    if ($action === 'suspend') {
        $stmt = $pdo->prepare("UPDATE users SET is_active = 0 WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true]);
    } elseif ($action === 'activate') {
        $stmt = $pdo->prepare("UPDATE users SET is_active = 1 WHERE id = ?");
        $stmt->execute([$id]);
        echo json_encode(['success' => true]);
    } elseif ($action === 'delete') {
        $currentUser = session_user();
        if ($currentUser && (int)$currentUser['id'] === (int)$id) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Vous ne pouvez pas supprimer votre propre compte admin.']);
            exit;
        }

        $roleStmt = $pdo->prepare("SELECT role_id FROM users WHERE id = ? LIMIT 1");
        $roleStmt->execute([$id]);
        $roleId = $roleStmt->fetchColumn();
        if (!$roleId) {
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Utilisateur introuvable.']);
            exit;
        }
        if ((int)$roleId === 1) {
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'La suppression directe d un administrateur est bloquee.']);
            exit;
        }

        try {
            $pdo->beginTransaction();
            foreach ([
                "DELETE FROM favorites WHERE user_id = ?",
                "DELETE FROM notifications WHERE user_id = ?",
                "DELETE FROM partner_subscriptions WHERE user_id = ?",
            ] as $sql) {
                try { $pdo->prepare($sql)->execute([$id]); } catch (Exception $e) {}
            }
            foreach ([
                "UPDATE comments SET user_id = NULL WHERE user_id = ?",
                "UPDATE tools SET submitted_by = NULL WHERE submitted_by = ?",
                "UPDATE providers SET user_id = NULL WHERE user_id = ?",
                "UPDATE tool_suggestions SET user_id = NULL WHERE user_id = ?",
                "UPDATE tool_suggestions SET reviewed_by = NULL WHERE reviewed_by = ?",
                "UPDATE help_tickets SET user_id = NULL WHERE user_id = ?",
            ] as $sql) {
                try { $pdo->prepare($sql)->execute([$id]); } catch (Exception $e) {}
            }
            $stmt = $pdo->prepare("DELETE FROM users WHERE id = ?");
            $stmt->execute([$id]);
            $pdo->commit();
            echo json_encode(['success' => true]);
        } catch (Exception $e) {
            if ($pdo->inTransaction()) $pdo->rollBack();
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Suppression impossible: ' . $e->getMessage()]);
        }
    }
}
?>

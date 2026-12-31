<?php
// ============================================================
// help/index.php — MapAI HelpPage API
//
// GET  /help/index.php                → liste des tickets de l'utilisateur connecté
// GET  /help/index.php?admin=1        → (admin) liste de TOUS les tickets
// GET  /help/index.php?id=ID          → (admin) détail d'un ticket (avec réponses)
// POST /help/index.php                → créer un ticket
//   - visiteur : { name, email, message, guest: true }
//   - connecté : { type, subject, desc, name, email, tool_name }
//   - réponse utilisateur : { action: 'user_reply', ticket_id, message }
//   - réponse admin       : { action: 'reply', ticket_id, message }
//   - changer statut (admin) : { action: 'update_status', ticket_id, status }
//   - supprimer ticket     : { action: 'delete_ticket', ticket_id }
// ============================================================

ob_start();

header("Access-Control-Allow-Origin: http://localhost:5173");
header("Access-Control-Allow-Credentials: true");
header("Access-Control-Allow-Methods: GET, POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Accept");
header("Content-Type: application/json; charset=utf-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

require_once __DIR__ . '/../../config/bootstrap.php';
require_once __DIR__ . '/../auth.php';
require_once __DIR__ . '/../notifications/send.php';

// ── Création des tables si elles n'existent pas ───────────────
$pdo->exec("
    CREATE TABLE IF NOT EXISTS help_tickets (
        id          INT AUTO_INCREMENT PRIMARY KEY,
        user_id     INT NULL,
        guest_name  VARCHAR(120) NULL,
        guest_email VARCHAR(255) NULL,
        type        VARCHAR(50)  NOT NULL DEFAULT 'Autre',
        subject     VARCHAR(200) NOT NULL,
        description TEXT         NOT NULL,
        tool_name   VARCHAR(200) NULL,
        status      ENUM('open','pending','resolved','closed') NOT NULL DEFAULT 'open',
        created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX idx_user   (user_id),
        INDEX idx_status (status),
        INDEX idx_date   (created_at)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
");

// Ajoute la colonne tool_name si la table existait déjà sans elle
// (compatible avec toutes les versions MySQL/MariaDB — certaines
//  ne supportent pas ADD COLUMN IF NOT EXISTS)
try {
    $existingCols = [];
    $colStmt = $pdo->query("SHOW COLUMNS FROM help_tickets");
    foreach ($colStmt->fetchAll(PDO::FETCH_ASSOC) as $col) {
        $existingCols[] = $col['Field'];
    }
    if (!in_array('tool_name', $existingCols, true)) {
        $pdo->exec("ALTER TABLE help_tickets ADD COLUMN tool_name VARCHAR(200) NULL");
    }
} catch (Exception $e) { /* ignore */ }

$pdo->exec("
    CREATE TABLE IF NOT EXISTS help_replies (
        id           INT AUTO_INCREMENT PRIMARY KEY,
        ticket_id    INT          NOT NULL,
        message      TEXT         NOT NULL,
        is_admin     TINYINT(1)   NOT NULL DEFAULT 0,
        admin_id     INT          NULL,
        read_by_user TINYINT(1)   NOT NULL DEFAULT 0,
        created_at   DATETIME     NOT NULL DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_ticket (ticket_id)
    ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4
");

$user   = session_user();
$userId = $user ? $user['id'] : null;
$admin  = is_admin();

// Helper : récupère les réponses pour une liste de tickets
function fetchReplies(PDO $pdo, array $ids): array {
    if (!$ids) return [];
    $placeholders = implode(',', array_fill(0, count($ids), '?'));
    $stmt = $pdo->prepare("
        SELECT ticket_id, message, is_admin, admin_id, read_by_user, created_at
        FROM help_replies
        WHERE ticket_id IN ($placeholders)
        ORDER BY created_at ASC
    ");
    $stmt->execute($ids);
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $byTicket = [];
    foreach ($rows as $r) {
        $byTicket[$r['ticket_id']][] = $r;
    }
    return $byTicket;
}

// ────────────────────────────────────────────────────────────
// GET
// ────────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'GET') {

    // ── Admin : détail d'un ticket précis ──────────────────────
    if ($admin && isset($_GET['id'])) {
        $id = (int)$_GET['id'];
        $stmt = $pdo->prepare("
            SELECT t.*, u.username AS user_name, u.email AS user_email
            FROM help_tickets t
            LEFT JOIN users u ON t.user_id = u.id
            WHERE t.id = ?
        ");
        $stmt->execute([$id]);
        $ticket = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$ticket) {
            ob_end_clean();
            http_response_code(404);
            echo json_encode(['success' => false, 'message' => 'Ticket introuvable.']);
            exit;
        }

        $repliesByTicket = fetchReplies($pdo, [$id]);
        $replies = $repliesByTicket[$id] ?? [];

        $ticket['id']      = (int)$ticket['id'];
        $ticket['replies'] = array_map(fn($r) => [
            'message'    => $r['message'],
            'is_admin'   => (bool)$r['is_admin'],
            'created_at' => $r['created_at'],
        ], $replies);

        ob_end_clean();
        echo json_encode($ticket, JSON_UNESCAPED_UNICODE);
        exit;
    }

    // ── Admin : liste de TOUS les tickets ──────────────────────
    if ($admin && isset($_GET['admin'])) {
        $stmt = $pdo->query("
            SELECT t.*, u.username AS user_name, u.email AS user_email
            FROM help_tickets t
            LEFT JOIN users u ON t.user_id = u.id
            ORDER BY t.created_at DESC
        ");
        $tickets = $stmt->fetchAll(PDO::FETCH_ASSOC);

        if ($tickets) {
            $ids = array_column($tickets, 'id');
            $repliesByTicket = fetchReplies($pdo, $ids);

            foreach ($tickets as &$t) {
                $tid = (int)$t['id'];
                $t['id'] = $tid;
                $replies = $repliesByTicket[$tid] ?? [];
                $t['reply_count'] = count($replies);
                $t['replies'] = array_map(fn($r) => [
                    'message'    => $r['message'],
                    'is_admin'   => (bool)$r['is_admin'],
                    'created_at' => $r['created_at'],
                ], $replies);
            }
        }

        ob_end_clean();
        echo json_encode($tickets, JSON_UNESCAPED_UNICODE);
        exit;
    }

    // ── Visiteur non connecté : pas de tickets ─────────────────
    if (!$userId) {
        ob_end_clean();
        echo json_encode([]);
        exit;
    }

    // ── Utilisateur connecté : ses propres tickets ─────────────
    try {
        $stmt = $pdo->prepare("
            SELECT id, type, subject, description, status, created_at
            FROM help_tickets
            WHERE user_id = ?
            ORDER BY created_at DESC
        ");
        $stmt->execute([$userId]);
        $tickets = $stmt->fetchAll(PDO::FETCH_ASSOC);

        if ($tickets) {
            $ids = array_column($tickets, 'id');
            $repliesByTicket = fetchReplies($pdo, $ids);

            foreach ($tickets as &$t) {
                $tid = (int)$t['id'];
                $t['id'] = $tid;
                $replies = $repliesByTicket[$tid] ?? [];

                $t['replies'] = array_map(fn($r) => [
                    'message'    => $r['message'],
                    'is_admin'   => (bool)$r['is_admin'],
                    'created_at' => $r['created_at'],
                ], $replies);
                $t['reply_count'] = count($replies);

                $hasUnread = false;
                foreach ($replies as $r) {
                    if ((int)$r['is_admin'] === 1 && (int)$r['read_by_user'] === 0) {
                        $hasUnread = true;
                        break;
                    }
                }
                $t['has_unread_reply'] = $hasUnread;
            }
        }

        ob_end_clean();
        echo json_encode($tickets, JSON_UNESCAPED_UNICODE);
    } catch (PDOException $e) {
        ob_end_clean();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Erreur serveur : ' . $e->getMessage()]);
    }
    exit;
}

// ────────────────────────────────────────────────────────────
// POST
// ────────────────────────────────────────────────────────────
if ($_SERVER['REQUEST_METHOD'] === 'POST') {

    $data = json_decode(file_get_contents('php://input'), true);
    if (!$data) {
        ob_end_clean();
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Données invalides.']);
        exit;
    }

    $action = $data['action'] ?? '';

    // ── Réponse de l'utilisateur à un ticket existant ──────────
    if ($action === 'user_reply') {
        if (!$userId) {
            ob_end_clean();
            http_response_code(401);
            echo json_encode(['success' => false, 'message' => 'Vous devez être connecté.']);
            exit;
        }

        $ticketId = (int)($data['ticket_id'] ?? 0);
        $message  = trim($data['message'] ?? '');

        if (!$ticketId || !$message) {
            ob_end_clean();
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Message requis.']);
            exit;
        }

        try {
            $stmt = $pdo->prepare("SELECT id FROM help_tickets WHERE id = ? AND user_id = ?");
            $stmt->execute([$ticketId, $userId]);
            if (!$stmt->fetch()) {
                ob_end_clean();
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Ticket introuvable.']);
                exit;
            }

            $stmt = $pdo->prepare("
                INSERT INTO help_replies (ticket_id, message, is_admin, read_by_user)
                VALUES (?, ?, 0, 1)
            ");
            $stmt->execute([$ticketId, $message]);

            $pdo->prepare("UPDATE help_tickets SET status = 'open', updated_at = NOW() WHERE id = ?")
                ->execute([$ticketId]);

            ob_end_clean();
            echo json_encode(['success' => true, 'message' => 'Réponse envoyée.']);
        } catch (PDOException $e) {
            ob_end_clean();
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Erreur serveur : ' . $e->getMessage()]);
        }
        exit;
    }

    // ── Réponse de l'admin à un ticket (notifie / email) ───────
    if ($action === 'reply') {
        if (!$admin) {
            ob_end_clean();
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Accès réservé aux administrateurs.']);
            exit;
        }

        $ticketId = (int)($data['ticket_id'] ?? 0);
        $message  = trim($data['message'] ?? '');

        if (!$ticketId || !$message) {
            ob_end_clean();
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Message requis.']);
            exit;
        }

        try {
            $stmt = $pdo->prepare("SELECT * FROM help_tickets WHERE id = ?");
            $stmt->execute([$ticketId]);
            $ticket = $stmt->fetch(PDO::FETCH_ASSOC);

            if (!$ticket) {
                ob_end_clean();
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Ticket introuvable.']);
                exit;
            }

            $stmt = $pdo->prepare("
                INSERT INTO help_replies (ticket_id, message, is_admin, admin_id, read_by_user)
                VALUES (?, ?, 1, ?, 0)
            ");
            $stmt->execute([$ticketId, $message, $user['id']]);

            $pdo->prepare("UPDATE help_tickets SET status = 'pending', updated_at = NOW() WHERE id = ?")
                ->execute([$ticketId]);

            // ── Notifier le demandeur ────────────────────────
            if (!empty($ticket['user_id'])) {
                notifyUser((int)$ticket['user_id'], 'ticket_reply',
                    "L'équipe MapAI a répondu à votre ticket \"{$ticket['subject']}\"", '/Aide');
            } elseif (!empty($ticket['guest_email'])) {
                require_once '../send_email.php';
                $body = "Bonjour {$ticket['guest_name']},\n\n"
                      . "Vous avez reçu une réponse à votre message \"{$ticket['subject']}\" sur MapAI :\n\n"
                      . $message
                      . "\n\nCordialement,\nL'équipe MapAI";
                sendEmailToUser($ticket['guest_email'], "Réponse à votre message — MapAI", $body);
            }

            ob_end_clean();
            echo json_encode(['success' => true, 'message' => 'Réponse envoyée.']);
        } catch (PDOException $e) {
            ob_end_clean();
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Erreur serveur : ' . $e->getMessage()]);
        }
        exit;
    }

    // ── Changer le statut d'un ticket (admin) ──────────────────
    if ($action === 'update_status') {
        if (!$admin) {
            ob_end_clean();
            http_response_code(403);
            echo json_encode(['success' => false, 'message' => 'Accès réservé aux administrateurs.']);
            exit;
        }

        $ticketId = (int)($data['ticket_id'] ?? 0);
        $status   = trim($data['status'] ?? '');

        $allowed = ['open', 'pending', 'resolved', 'closed'];
        if (!$ticketId || !in_array($status, $allowed, true)) {
            ob_end_clean();
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Statut invalide.']);
            exit;
        }

        $stmt = $pdo->prepare("SELECT * FROM help_tickets WHERE id = ?");
        $stmt->execute([$ticketId]);
        $ticket = $stmt->fetch(PDO::FETCH_ASSOC);

        $pdo->prepare("UPDATE help_tickets SET status = ?, updated_at = NOW() WHERE id = ?")
            ->execute([$status, $ticketId]);

        if ($ticket && !empty($ticket['user_id']) && in_array($status, ['resolved', 'closed'], true)) {
            $label = $status === 'resolved' ? 'résolu' : 'fermé';
            notifyUser(
                (int)$ticket['user_id'],
                'ticket_reply',
                "Votre ticket \"{$ticket['subject']}\" a été $label.",
                '/Aide/mes-tickets',
                "L'équipe MapAI a marqué votre demande comme $label. Si le problème n'est pas réglé, vous pouvez répondre dans votre espace d'aide pour rouvrir la discussion."
            );
        }

        ob_end_clean();
        echo json_encode(['success' => true]);
        exit;
    }

    // ── Création d'un nouveau ticket ───────────────────────────
    // Supprimer un ticket (admin ou proprietaire du ticket)
    if ($action === 'delete_ticket') {
        $ticketId = (int)($data['ticket_id'] ?? 0);
        if (!$ticketId) {
            ob_end_clean();
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Ticket invalide.']);
            exit;
        }

        try {
            if ($admin) {
                $stmt = $pdo->prepare("DELETE FROM help_tickets WHERE id = ?");
                $stmt->execute([$ticketId]);
            } else {
                if (!$userId) {
                    ob_end_clean();
                    http_response_code(401);
                    echo json_encode(['success' => false, 'message' => 'Vous devez etre connecte.']);
                    exit;
                }
                $stmt = $pdo->prepare("DELETE FROM help_tickets WHERE id = ? AND user_id = ?");
                $stmt->execute([$ticketId, $userId]);
            }

            if ($stmt->rowCount() === 0) {
                ob_end_clean();
                http_response_code(404);
                echo json_encode(['success' => false, 'message' => 'Ticket introuvable.']);
                exit;
            }

            ob_end_clean();
            echo json_encode(['success' => true]);
        } catch (PDOException $e) {
            ob_end_clean();
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Erreur serveur : ' . $e->getMessage()]);
        }
        exit;
    }

    $isGuest = !empty($data['guest']) || !$userId;

    if ($isGuest) {
        $name    = trim($data['name']    ?? '');
        $email   = trim($data['email']   ?? '');
        $message = trim($data['message'] ?? '');

        if (!$name || !$email || !$message) {
            ob_end_clean();
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Veuillez remplir tous les champs.']);
            exit;
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            ob_end_clean();
            http_response_code(400);
            echo json_encode(['success' => false, 'message' => 'Email invalide.']);
            exit;
        }

        try {
            $stmt = $pdo->prepare("
                INSERT INTO help_tickets (user_id, guest_name, guest_email, type, subject, description, status)
                VALUES (NULL, ?, ?, 'Autre', ?, ?, 'open')
            ");
            $subject = mb_substr($message, 0, 60);
            $stmt->execute([$name, $email, $subject, $message]);

            ob_end_clean();
            echo json_encode(['success' => true, 'message' => 'Votre message a été envoyé !']);
        } catch (PDOException $e) {
            ob_end_clean();
            http_response_code(500);
            echo json_encode(['success' => false, 'message' => 'Erreur serveur : ' . $e->getMessage()]);
        }
        exit;
    }

    // ── Utilisateur connecté ────────────────────────────────────
    $type     = trim($data['type']    ?? '');
    $subject  = trim($data['subject'] ?? '');
    $desc     = trim($data['desc']    ?? '');
    $name     = trim($data['name']    ?? '');
    $email    = trim($data['email']   ?? '');
    $toolName = trim($data['tool_name'] ?? '');

    if (!$type || !$subject || !$desc) {
        ob_end_clean();
        http_response_code(400);
        echo json_encode(['success' => false, 'message' => 'Veuillez remplir les champs obligatoires.']);
        exit;
    }

    try {
        $stmt = $pdo->prepare("
            INSERT INTO help_tickets (user_id, guest_name, guest_email, type, subject, description, tool_name, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, 'open')
        ");
        $stmt->execute([$userId, $name ?: null, $email ?: null, $type, $subject, $desc, $toolName ?: null]);

        ob_end_clean();
        echo json_encode(['success' => true, 'message' => 'Votre demande a été envoyée !']);
    } catch (PDOException $e) {
        ob_end_clean();
        http_response_code(500);
        echo json_encode(['success' => false, 'message' => 'Erreur serveur : ' . $e->getMessage()]);
    }
    exit;
}

// Méthode non supportée
ob_end_clean();
http_response_code(405);
echo json_encode(['success' => false, 'message' => 'Méthode non autorisée.']);

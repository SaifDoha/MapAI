<?php
// notifications/send.php - Helper notifyUser()

if (!function_exists('notifyUser')) {
    function notifyUser(int $userId, string $type, string $title, string $link = '', string $body = ''): void {
        global $pdo;
        try {
            $hasBody = false;
            try {
                $check = $pdo->query("SHOW COLUMNS FROM notifications LIKE 'body'");
                $hasBody = (bool)$check->fetch();
                if (!$hasBody) {
                    $pdo->exec("ALTER TABLE notifications ADD COLUMN body TEXT NULL AFTER title");
                    $hasBody = true;
                }
            } catch (Exception $e) {
                $hasBody = false;
            }

            if ($hasBody) {
                $pdo->prepare("
                    INSERT INTO notifications (user_id, type, title, body, link, created_at)
                    VALUES (?, ?, ?, ?, ?, NOW())
                ")->execute([$userId, $type, $title, $body, $link]);
            } else {
                $pdo->prepare("
                    INSERT INTO notifications (user_id, type, title, link, created_at)
                    VALUES (?, ?, ?, ?, NOW())
                ")->execute([$userId, $type, $title, $link]);
            }
        } catch (Exception $e) {
            error_log('Notification error: ' . $e->getMessage());
        }
    }
}

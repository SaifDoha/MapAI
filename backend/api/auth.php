<?php
// ============================================================
// api/auth.php — Helpers de session (session_user, is_admin)
// La session est déjà démarrée par bootstrap.php
// ============================================================

require_once __DIR__ . '/../config/bootstrap.php';

if (!function_exists('session_user')) {
    function session_user(): ?array {
        if (!isset($_SESSION['user_id'])) return null;
        return [
            'id'       => (int)$_SESSION['user_id'],
            'username' => $_SESSION['username']  ?? null,
            'email'    => $_SESSION['email']     ?? null,
            'role_id'  => isset($_SESSION['role_id']) ? (int)$_SESSION['role_id'] : null,
        ];
    }
}

if (!function_exists('is_admin')) {
    function is_admin(): bool {
        $u = session_user();
        return $u !== null && $u['role_id'] === 1;
    }
}

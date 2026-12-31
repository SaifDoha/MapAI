<?php
// ============================================================
// api/send_email.php — Helper d'envoi d'email simple
//
// Sur un serveur local (WAMP/XAMPP) sans serveur SMTP configuré,
// mail() échoue silencieusement. Dans ce cas, le message est
// tout de même journalisé dans api/email_outbox.log pour pouvoir
// être consulté/débuggé pendant le développement.
// ============================================================

function sendEmailToUser(string $to, string $subject, string $body): bool {
    if (!filter_var($to, FILTER_VALIDATE_EMAIL)) {
        return false;
    }

    $headers  = "MIME-Version: 1.0\r\n";
    $headers .= "Content-Type: text/plain; charset=utf-8\r\n";
    $headers .= "From: MapAI <no-reply@mapai.io>\r\n";

    $sent = @mail($to, $subject, $body, $headers);

    // Journalisation locale (toujours utile en dev, et comme trace)
    try {
        @file_put_contents(
            __DIR__ . '/email_outbox.log',
            "==== " . date('Y-m-d H:i:s') . " | to: $to | subject: $subject | sent: " . ($sent ? 'yes' : 'no') . " ====\n"
            . $body . "\n\n",
            FILE_APPEND
        );
    } catch (\Throwable $e) {
        // ignore les erreurs de log
    }

    return $sent;
}

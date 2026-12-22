<?php
/**
 * Change expiry date and download limit of a transfer (POST only, no HTML output)
 */

umask(0077);
ini_set('display_errors', 0);

require_once dirname(dirname(__DIR__)) . '/functions/bootstrap.php';

auth_session_start();
auth_check();

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    header('Allow: POST');
    exit;
}

csrf_verify();

$token = $_POST['token'] ?? '';
$date  = $_POST['expires_date'] ?? '';
$limit = $_POST['max_downloads'] ?? '';

if (!is_string($token) || !is_string($date) || !is_string($limit)) {
    $result = ['error' => 'Invalid input.'];
} else {
    $limit = trim($limit);
    if ($limit !== '' && (!ctype_digit($limit) || (int)$limit < 1 || (int)$limit > 9999)) {
        $result = ['error' => 'Maximum downloads must be between 1 and 9999 (empty = unlimited).'];
    } else {
        $result = transfer_update($token, $date, $limit === '' ? null : (int)$limit);
    }
}

if (isset($result['error'])) {
    flash_set('error', $result['error']);
} elseif (!$result['changes']) {
    flash_set('warning', 'Nothing was changed.');
} else {
    log_event('transfer_updated', ['pfx' => substr($token, 0, 8)] + $result['changes']);
    flash_set('success', 'Transfer has been updated (valid until ' . date('Y-m-d', strtotime($result['meta']['expires_at'])) . ').');
}

header('Location: ' . APP_URL . '/admin/dashboard.php');
exit;

<?php
/**
 * Check the file type before uploading: receives name and beginning of the file, stores nothing.
 * The final check of the complete file is still done by upload_finalize.php.
 */

umask(0077);
ini_set('display_errors', 0);

require_once dirname(dirname(__DIR__)) . '/functions/bootstrap.php';

auth_session_start();

header('Content-Type: application/json');

if (empty($_SESSION['admin_logged_in'])) {
    http_response_code(401);
    die(json_encode(['error' => 'Not logged in – please reload the page and log in again.']));
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') {
    http_response_code(405);
    die(json_encode(['error' => 'Method Not Allowed']));
}

$posted_token = $_POST['csrf_token'] ?? '';
if (empty($_SESSION['csrf_token']) || !hash_equals($_SESSION['csrf_token'], $posted_token)) {
    http_response_code(403);
    die(json_encode(['error' => 'Invalid request (CSRF)']));
}

$head = $_FILES['head'] ?? null;
$name = transfer_sanitize_filename((string)($_POST['name'] ?? ''));
if (!$head || $head['error'] !== UPLOAD_ERR_OK) {
    http_response_code(400);
    die(json_encode(['error' => 'File could not be checked']));
}

if (transfer_check_extension_blacklist($name) || !transfer_check_mimetype($head['tmp_name'])) {
    http_response_code(415);
    die(json_encode(['error' => 'File type not allowed: ' . $name]));
}

echo json_encode(['ok' => true]);

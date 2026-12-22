<?php
umask(0077);
ini_set('display_errors', 0);

require_once dirname(dirname(__DIR__)) . '/functions/bootstrap.php';

auth_session_start();
auth_check();

$name = basename($_GET['file'] ?? '');

if ($name === '' || $name === '.' || $name === '..') {
    http_response_code(400);
    exit('Invalid request.');
}

if (!is_dir(STORAGE_DIR)) {
    http_response_code(404);
    exit('File not found.');
}

$real_base = realpath(STORAGE_DIR);
$candidate = STORAGE_DIR . '/' . $name;

if (!is_file($candidate)) {
    http_response_code(404);
    exit('File not found.');
}

$real_file = realpath($candidate);
if (!$real_base || !$real_file || !str_starts_with($real_file, $real_base . '/')) {
    http_response_code(403);
    exit('Access denied.');
}

$finfo = new finfo(FILEINFO_MIME_TYPE);
$mime  = $finfo->file($real_file) ?: 'application/octet-stream';

// Release the session, otherwise a large download blocks the admin interface
session_write_close();
set_time_limit(0);
if (ob_get_level() > 0) ob_end_clean();

$ascii_name = str_replace(['"', '\\'], '', $name);
transfer_send_range($real_file, $mime, 'attachment; filename="' . $ascii_name . '"; filename*=UTF-8\'\'' . rawurlencode($name));

# Changelog

## [1.4.1] — 2026-12-22

### Fixes

- **Storage: delete confirmation works again.** Since 1.4.0 a script error on the storage page made files get deleted without asking first.
- **Files with the same name are no longer lost in the ZIP:** two files called `plan.pdf` in one transfer used to overwrite each other. They are now numbered (`plan (2).pdf`), also when uploading to storage.
- **Full disk is detected:** uploads, assembled files and ZIP archives are checked for complete writes. Previously a truncated file could end up in a finished transfer.
- **Storage downloads** can be resumed and no longer block the admin interface while running.
- The upload button gets its label back after a failed upload.

### Improvement

- **More file types:** DWG, RAR, Outlook/e-mail files (.msg, .eml), XML and HEIC are now accepted.
- **File types are checked before the upload starts**, not only after the whole file has been transferred.

## [1.4.0] — 2026-12-22

### Feature

- **Edit existing transfers:** expiry date and download limit can now be changed from the dashboard after a transfer has been created. Link and password stay the same, so recipients do not need a new e-mail. Expired transfers can be reactivated until the cleanup job removes them; revoked transfers stay revoked. Changes are logged.

## [1.3.13] — 2026-11-04

### Improvement

- **PHP version warning picks up new PHP branches automatically.** Support-end dates are now read from php.net (`releases/states.php`) once a day, together with the patch check. The built-in table is only used as a fallback when php.net cannot be reached, so it no longer needs updating when a new PHP version is released.

## [1.3.12] — 2026-11-04

### Privacy

- **Fonts are now served locally.** IBM Plex Sans and JetBrains Mono are bundled in `public/assets/fonts/` (SIL Open Font License) instead of being loaded from Google Fonts, so visitors' IP addresses are no longer sent to Google. Google domains removed from the Content Security Policy.

### Feature

- **PHP version warning on the dashboard.** Admins see a warning when the server's PHP version no longer receives security updates (red), when support ends within 6 months (yellow), or when the host has not installed an available PHP patch release (yellow — after 30 days, or immediately if two or more patches behind). The patch check queries php.net at most once a day; the support-end check works offline.

## [1.3.11] — 2026-11-04

### Security

- **Rate limits can no longer be bypassed with parallel requests:** admin sign-in and transfer-password attempts are now counted atomically *before* the (slow) bcrypt check. Previously the counter was read first and only increased after a failed check, so a burst of simultaneous requests could get far more than 10 (sign-in) / 5 (transfer password) guesses per 5 minutes. A successful attempt resets the counter.
- **Dedicated key for signed download links:** links are now signed with a random 256-bit key stored in `transfer_base_path/.ticket_key` (created automatically on first use, mode 0600) instead of `rate_limit_salt`. A weak or unchanged salt from the example config can no longer be used to forge links that skip the password and download limit. Download links issued before the update (valid for max. 6 h) stop working once.

## [1.3.10] — 2026-10-23

### Feature

- **Resumable downloads:** after the password check, recipients are redirected to a time-limited (6 h), HMAC-signed download link that supports HTTP Range requests. Interrupted downloads of large files continue where they stopped; download managers can fetch in parallel segments. Resuming does not count as an additional download, so a link limited to one download stays usable after an interruption.
- ETag / Last-Modified headers so browsers can resume; HEAD support for download managers.

## [1.3.9] — 2026-10-23

### Design

- Sign-in page: subline is now "Internal area" instead of "Please sign in with the admin password." — less technical, and tells recipients who end up there that the page is not meant for them

## [1.3.8] — 2026-10-23

### Design

- Login page uses the same calm layout as the download page: header with logo, simple form, footer with © line and legal links (duplicate company name and "Secure connection" line removed)
- Storage table now uses the same table style as the dashboard
- "Copy password" and "Delete logo" are secondary/outlined buttons — strong red is reserved for confirmations

## [1.3.7] — 2026-10-23

### Improvement

- Download page language: the browser's language list is now checked in order of preference and the first supported language (German or English) wins — e.g. "Chinese, German, English" now shows German instead of English. Falls back to English if neither is listed.

## [1.3.6] — 2026-10-23

### Maintenance

- Default admin session cookie name is now `JCAPPS_FILETRANSFER` (only applies to manual installs without `session_name` in the config — setup always writes its own)
- README: requirements (PHP extensions, Apache 2.4), config table (`rate_limit_salt`, `session_name`, per-transfer size limit), config location outside the webroot, storage directory, cleanup scope and an extended security overview
- README: jcapps banner and inline screenshots

## [1.3.5] — 2026-10-23

### Bug fix

- Dashboard at medium window widths (~1200–1300 px): the table now scrolls horizontally instead of clipping the "Delete" button
- Date and size columns no longer wrap; stat cards fit in one row

## [1.3.4] — 2026-10-23

### Download page redesign

- Calm, corporate layout: header with logo, content without floating card, full-width footer with legal links
- Removed duplicate company name under the logo and the "Secure transfer" line
- File type badge, name and size for every file; "Available until" and remaining downloads as separate facts
- **Bilingual (DE/EN)** based on the browser's Accept-Language (German if preferred, otherwise English) incl. date and number formats
- Error states (expired, revoked, limit reached) in the same layout with a hint to contact the sender
- New setting **Privacy policy URL**; legal links shown on download and login page
- Empty footer text now defaults to "© year company name"

## [1.3.3] — 2026-10-23

### Bug fix

- Inline confirmation for "Revoke" / "Delete" now actually waits for "Yes" — previously the form was submitted immediately while the confirmation was shown
- "Copy link" keeps its icon after copying

### Design

- Mobile: sidebar collapses to an icon rail instead of disappearing; tables keep the actions column (icon-only) and hide secondary columns
- Row actions "Revoke" / "Delete" are now outlined and only fill on hover
- Upload form: password, max downloads and expiry in one row; quick select for expiry (1 / 7 / 14 / 30 days)
- Download page: multi-file transfers list every file with its size

## [1.3.2] — 2026-10-23

### Security hardening

- Download limit is now enforced atomically (validity check + counter increment under one lock) — parallel requests can no longer exceed `max_downloads`
- `meta.json` is written atomically (temp file + `rename()`); persistent `meta.lock` replaces the self-deleting lock file
- Revoking a transfer uses the same lock
- Rate limit for short-link lookups (`/dl/XXXXXXXX`): max. 30 misses per minute and IP
- `session.use_strict_mode` enabled
- Logout requires POST + CSRF token (sidebar button instead of link)
- Legal notice URL accepts only `http://` / `https://`

## [1.1.1] — 2026-04-18

### Bug fix

- `do_update.php`: use app root instead of `sys_get_temp_dir()` for download temp file — fixes in-app update on shared hosts where the system temp dir is not writable
- Translate remaining German strings in JS files (`admin-dashboard.js`, `admin-upload.js`)

## [1.1.0] — 2026-04-18

### Localization

- All UI text translated to English (download page, admin backend, setup/update/install wizards, error messages)
- `lang="de"` → `lang="en"` in all HTML pages
- Date format changed from `d.m.Y` to `Y-m-d` (ISO 8601)
- "Impressum" link renamed to "Legal notice"
- Default `company_name` fallback changed to "Secure File Transfer"

## [1.0.0] — 2026-04-07

### Erste öffentliche Version

- Datei-Upload mit Drag & Drop, mehrere Dateien (automatisch als ZIP)
- Sichere Download-Links mit 256-Bit-Token
- Optionaler Passwortschutz und Download-Limit
- Automatisch ablaufende Links (konfigurierbar)
- Admin-Dashboard mit Transfer-Übersicht
- Branding: Logo, Firmenname, Footer-Text
- `install.php` — Ein-Klick-Installer
- `setup.php` — Setup-Assistent
- `update.php` — Ein-Klick-Updater mit Versions-Check
- DSGVO-freundliches Logging (IP-Hashing)
- Kein MySQL, kein Composer

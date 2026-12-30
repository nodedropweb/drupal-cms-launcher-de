<?php

// Prepares a COPY of an installed site's SQLite database for a ready-made
// package. Argument: the path of that copy.
//
// Caches which store absolute paths are emptied, as are pages, logs and
// sessions. The other caches stay, so the first page of the new site is fast.
$db = new PDO('sqlite:' . $argv[1]);
$db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
// Drupal's SQLite databases use a collation which plain PDO lacks.
$db->sqliteCreateCollation('NOCASE_UTF8', static fn (string $a, string $b): int => strcasecmp($a, $b));

$existing = $db->query("SELECT name FROM sqlite_master WHERE type = 'table'")->fetchAll(PDO::FETCH_COLUMN);
$empty = [
  'cache_container', 'cache_discovery', 'cache_file_parsing',
  'cache_page', 'cache_render', 'cache_dynamic_page_cache',
  'watchdog', 'sessions', 'flood', 'semaphore',
];
$rows = 0;
foreach (array_intersect($empty, $existing) as $table) {
  $rows += $db->exec('DELETE FROM "' . $table . '"');
}
// Only the installer needs this list, and it contains paths of the build computer.
$db->exec("DELETE FROM key_value WHERE collection = 'state' AND name = 'drupal_cms_installer.applied_recipes'");
// Traces of the build computer, which the packages must not carry: temporary
// entries, the sitemap and stored mails with its address, and the hash of the
// password used while building. Each site gets a new password anyway.
foreach ($existing as $table) {
  if (preg_match('/^(cache_default|key_value_expire|simple_sitemap|easy_email(_revision)?(__.*)?)$/', $table)) {
    $rows += $db->exec('DELETE FROM "' . $table . '"');
  }
}
if (in_array('users_field_data', $existing, TRUE)) {
  $db->exec('UPDATE users_field_data SET pass = NULL');
}
$db->exec('VACUUM');

echo "Removed $rows rows.\n";

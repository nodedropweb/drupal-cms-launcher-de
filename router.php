<?php

/**
 * @file
 * Router for PHP's built-in web server, put in front of the router of Drupal.
 *
 * Drupal's .ht.router.php looks for the requested file with the still encoded
 * path, so files with spaces, parentheses or umlauts in their names are "not
 * found". The server itself decodes the path when it delivers a static file.
 *
 * The working directory of the server is the web root.
 */

$path = parse_url($_SERVER['REQUEST_URI'], PHP_URL_PATH);

if (is_string($path) && str_contains($path, '%') && is_file(getcwd() . rawurldecode($path))) {
  return FALSE;
}

return require getcwd() . '/.ht.router.php';

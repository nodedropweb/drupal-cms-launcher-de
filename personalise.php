<?php

// Makes a copy of a ready-made website this user's own: new keys, identity and
// admin password. The launcher runs it with "drush php:script" after unpacking a
// package.

use Drupal\Component\Utility\Crypt;
use Drupal\user\Entity\User;

$state = \Drupal::state();
$state->set('system.private_key', Crypt::randomBytesBase64(55));
$state->set('system.cron_key', Crypt::randomBytesBase64(55));

\Drupal::configFactory()->getEditable('system.site')
  ->set('uuid', \Drupal::service('uuid')->generate())
  ->set('mail', 'admin@example.com')
  ->save();

// Nobody needs to know this password: the launcher logs in with a one-time link.
User::load(1)
  ->setEmail('admin@example.com')
  ->set('init', 'admin@example.com')
  ->setPassword(Crypt::randomBytesBase64(32))
  ->save();

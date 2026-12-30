#!/bin/bash
# Packs an installed Drupal CMS site into a ready-made package for the launcher.
# The site is only read. Run it in Git Bash or on Linux (also WSL), from the
# root of this repository.
#
# Usage: scripts/pack-template.sh <site folder> <package.tar.gz>
set -e
site=$1
package=$2
[ -f "$site/web/sites/default/files/.ht.sqlite" ] || { echo "No installed site in $site"; exit 1; }

# The database goes in under another name, so that the launcher recognises it
# and the exclude below does not drop it.
staging="$package.db"
# On Windows the launcher's PHP and the tar of Windows are needed, because Git's
# tar cannot handle Windows paths. Linux has both tools itself.
case $(uname -s) in
  MINGW*|MSYS*) php=bin/php.exe; tar=/c/Windows/System32/tar.exe ;;
  *) php=php; tar=tar ;;
esac
database=web/sites/default/files/template.sqlite
mkdir -p "$staging/web/sites/default/files"
cp -f "$site/web/sites/default/files/.ht.sqlite" "$staging/$database"
"$php" scripts/clean-template-db.php "$staging/$database"

# settings.php holds the hash salt, so the launcher creates a new one per user.
"$tar" -czf "$package" \
  --exclude=.git \
  --exclude=./.ddev \
  --exclude=./web/sites/default/settings.php \
  --exclude=./web/sites/default/files/.ht.sqlite \
  --exclude=./web/sites/default/files/php \
  --exclude=./web/sites/default/files/css \
  --exclude=./web/sites/default/files/js \
  -C "$site" . \
  -C "$staging" "$database"
"$tar" -tzf "$package" | grep -q "$database" || { echo "The database is missing in the package!"; exit 1; }
ls -l "$package" | awk '{printf "Package: %.0f MB\n", $5/1048576}'

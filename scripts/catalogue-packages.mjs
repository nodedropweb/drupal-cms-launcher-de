// Writes address, size and checksum of the packages into the list of templates,
// so that the app can download them. Run it again after packages were rebuilt.
// Usage: node catalogue-packages.mjs <packages dir> <base url> [templates.json]
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pipeline } from 'node:stream/promises';
import { fileURLToPath } from 'node:url';

const [packages, base, file = fileURLToPath(new URL('../templates/templates.json', import.meta.url))] = process.argv.slice(2);
if (!base) {
  console.error('Usage: node catalogue-packages.mjs <packages dir> <base url> [templates.json]');
  process.exit(2);
}

const entries = JSON.parse(readFileSync(file, 'utf8'));
for (const entry of entries) {
  const archive = join(packages, `${entry.key}.tar.gz`);
  delete entry.url;
  delete entry.size;
  delete entry.sha256;
  if (!existsSync(archive)) {
    console.log(`${entry.key}: no package, not downloadable`);
    continue;
  }
  const hash = createHash('sha256');
  await pipeline(createReadStream(archive), hash);
  Object.assign(entry, {
    url: `${base.replace(/\/$/, '')}/${entry.key}.tar.gz`,
    size: statSync(archive).size,
    sha256: hash.digest('hex'),
  });
  console.log(`${entry.key}: ${(entry.size / 1048576).toFixed(0)} MB`);
}
writeFileSync(file, `${JSON.stringify(entries, null, 2)}\n`);

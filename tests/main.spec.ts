import { test, expect, _electron as electron, type ElectronApplication, type Page, type TestInfo } from '@playwright/test';
import { execFileSync, spawn } from 'node:child_process';
import { accessSync, copyFileSync, existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { PhpCommand } from '@/main/PhpCommand';
import { ComposerCommand } from '@/main/ComposerCommand';

async function launchApp(testInfo: TestInfo, ...options: string[]): Promise<[ElectronApplication, string]> {
  const root = testInfo.outputPath('drupal');

  const environment: Record<string, string> = { ...process.env } as Record<string, string>;
  // A PHP configuration of the developer's machine must not leak into the app.
  delete environment.PHPRC;

  const app = await electron.launch({
    args: [
        '.',
        // The texts asserted here are the English ones.
        '--lang=en-US',
        // Each test needs a profile of its own, or the single instance lock applies.
        `--user-data-dir=${testInfo.outputPath('user-data')}`,
        `--root=${root}`,
        `--log=${testInfo.outputPath('app.log')}`,
        `--timeout=20`,
        // Without this, a prebuilt.tar.gz lying next to the app would be unpacked
        // instead of installing the test fixture.
        ...(options.some((o) => o.startsWith('--archive=')) ? [] : [`--archive=${testInfo.outputPath('none.tar.gz')}`]),
        // And without a list of templates there is nothing to choose from.
        ...(options.some((o) => o.startsWith('--templates=')) ? [] : [`--templates=${testInfo.outputPath('no-templates')}`]),
        ...(options.some((o) => o.startsWith('--packages=')) ? [] : [`--packages=${testInfo.outputPath('no-packages')}`]),
        ...options,
    ],
    env: {
      ...environment,
      // The fixture is located in a path repository, so we want to ensure Composer
      // makes a full copy of it.
      COMPOSER_MIRROR_PATH_REPOS: '1',
      // Disable the network so we don't inadvertently test the internet.
      COMPOSER_DISABLE_NETWORK: '1',
    },
  });
  // Nobody is there to answer a question (deleting, closing during an installation),
  // so say yes, and remember what was asked.
  await app.evaluate(({ dialog }) => {
    (globalThis as any).questions = [];
    (globalThis as any).answer = 1;
    dialog.showMessageBox = (async (_: unknown, options: { message: string }) => {
      (globalThis as any).questions.push(options.message);
      return { response: (globalThis as any).answer, checkboxChecked: false };
    }) as typeof dialog.showMessageBox;
  });
  return [app, root];
}

async function visitSite (app: ElectronApplication): Promise<Page>
{
  const window = await app.firstWindow();
  const url = await window.getByText(/^http:\/\/localhost:/).textContent() as string;
  expect(typeof url).toBe('string')
  await window.goto(url);

  return window;
}

async function expectedError (window: Page, message: string): Promise<void>
{
  const errorElement = window.locator('.error');
  await expect(errorElement).toBeVisible();
  await expect(errorElement).toContainText(message);
}

function button (window: Page, name: string)
{
  return window.getByRole('button', { name, exact: true });
}

function questions (app: ElectronApplication): Promise<string[]>
{
  return app.evaluate(() => (globalThis as any).questions);
}

async function resetSite (app: ElectronApplication, window: Page): Promise<void>
{
  const deleteButton = button(window, 'Delete site');
  await expect(deleteButton).toBeVisible();

  // Clicking the Delete button should put up a confirmation dialog.
  await deleteButton.click();
  await expect.poll(() => questions(app)).toContain('Delete the website?');

  // Once the delete is done, the Drupal directory should be gone and we should have
  // a button to reinstall the site.
  await expect(window.getByRole('heading', { name: 'Website deleted' })).toBeVisible();
  await expect(button(window, 'Reinstall')).toBeVisible();
}

// Pretends that the Drupal installer has finished.
async function markInstalled (window: Page, root: string): Promise<void>
{
  const code = `$db = new PDO('sqlite:sites/default/files/.ht.sqlite');`
      + `$db->exec('CREATE TABLE key_value (collection TEXT, name TEXT, value BLOB)');`
      + `$db->exec("INSERT INTO key_value VALUES ('state', 'install_task', 's:4:\\"done\\";')");`;
  await new PhpCommand('-r', code).run({ cwd: join(root, 'web') });
  await window.evaluate(() => window.dispatchEvent(new Event('focus')));
  await expect(button(window, 'Log in')).toBeVisible();
}

// Builds a minimal pre-built archive: the fixture, plus the settings template that
// every Drupal code base has and from which the launcher creates its settings.
function prebuiltArchive (testInfo: TestInfo): string
{
  const source = testInfo.outputPath('prebuilt');
  const archive = testInfo.outputPath('prebuilt.tar.gz');
  // On Windows, another tar (e.g. from Git) may come first in the path, which
  // takes a drive letter for a host name.
  const tar = process.platform === 'win32'
      ? join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
  mkdirSync(source, { recursive: true });
  execFileSync(tar, ['-xzf', join(__dirname, 'fixtures', 'prebuilt.tar.gz'), '-C', source]);
  mkdirSync(join(source, 'web', 'sites', 'default'), { recursive: true });
  writeFileSync(join(source, 'web', 'sites', 'default', 'default.settings.php'), '<?php\n');
  writeFileSync(join(source, 'web', 'sites', 'default', 'default.services.yml'),
      "parameters:\n  session.storage.options:\n    name_suffix: ''\n");
  execFileSync(tar, ['-czf', archive, '-C', source, 'web']);
  return archive;
}

test.beforeAll(() => {
  const binDir = join(__dirname, '..', 'bin');
  PhpCommand.binary = join(binDir, process.platform == 'win32' ? 'php.exe' : 'php');
  ComposerCommand.binary = join(binDir, 'composer', 'bin', 'composer');
});

test.beforeEach(async ({}, testInfo) => {
  process.env.COMPOSER_HOME = testInfo.outputPath('composer-home');
});

test.afterEach(async ({}, testInfo) => {
  // Always attach the log, regardless of success or failure, for forensic purposes.
  // There is none if the test did not set anything up.
  if (existsSync(testInfo.outputPath('app.log'))) {
    await testInfo.attach('log', {
      path: testInfo.outputPath('app.log'),
    });
  }
});

test('delivers files with special characters in their names', async ({}, testInfo) => {
  const [app, root] = await launchApp(testInfo, '--fixture=basic');

  const page = await visitSite(app);
  const name = 'Bild (1) über uns.txt';
  writeFileSync(join(root, 'web', name), 'This file has a difficult name.');
  await page.goto(new URL(encodeURIComponent(name), page.url()).href);
  await expect(page.locator('body')).toContainText('This file has a difficult name.');
  await app.close();
});

test('happy path', async ({}, testInfo) => {
  const [app, root] = await launchApp(testInfo, '--fixture=basic');

  const page = await visitSite(app);
  await expect(page.locator('body')).toContainText('It worked! Running PHP via cli-server.');
  await app.close();

  // Confirm that launcher-specific Drupal settings are valid PHP.
  await new PhpCommand('-f', join(root, 'assert-settings.php'), '-d', 'zend.assertions=1')
      .run({ cwd: root }, (line: string): void => {
        console.debug(line);
      });

  // Confirm that a version number was recorded.
  const { stdout } = await new ComposerCommand('config', 'extra.drupal-launcher.version')
      .inDirectory(root)
      .run();
  expect(stdout.toString().trim()).toBe('1');

  // Confirm that the fixed HTML library stands in for the one core asks for.
  const composerJson = JSON.parse(readFileSync(join(root, 'composer.json'), 'utf8'));
  expect(composerJson.require['masterminds/html5']).toBe('2.13.1 as 2.12.0 || ^2.14');

  // Confirm that the German installer was added and its scripts ran, without
  // leaving a repository for it behind.
  expect(composerJson.require['drupal/dcle']).toBe('^1.0.0-alpha2');
  expect(JSON.stringify(composerJson.repositories)).not.toContain('installer');
  expect(existsSync(join(root, 'web', 'profiles', 'contrib', 'drupal_cms_installer_de', 'composer.json'))).toBe(true);
  expect(existsSync(join(root, 'theme-fix.ran'))).toBe(true);
  expect(existsSync(join(root, 'i18n-extras-fix.ran'))).toBe(true);

  // Confirm that the lock file is valid.
  const { stderr } = await new ComposerCommand('validate', '--check-lock')
      .inDirectory(root)
      .run();
  expect(stderr.toString().trim()).not.toContain('errors');

  expect(existsSync(`${root}.installing`)).toBe(false);
});

test('clean up on failed install', async ({}, testInfo) => {
  const [app, root] = await launchApp(
      testInfo,
      '--fixture=basic',
      `--composer=${join(__dirname, 'fixtures', 'composer-install-error.php')}`,
  );

  const window = await app.firstWindow();
  await expect(window.getByRole('alert')).toHaveText('The installation was aborted. Please try again.');
  await window.getByText('Technical details').click();
  await expectedError(window, 'An imaginary error occurred!');
  await expect(button(window, 'Try again')).toBeVisible();
  // Nothing is left that could be reset.
  await expect(button(window, 'Start over')).not.toBeVisible();

  // We expect access() to throw a "no such file or directory" error, because the
  // directory has been deleted.
  expect(() => accessSync(root)).toThrow();
  expect(existsSync(`${root}.installing`)).toBe(false);
  await app.close();
});

test('an interrupted installation starts over', async ({}, testInfo) => {
  const root = testInfo.outputPath('drupal');
  mkdirSync(root, { recursive: true });
  writeFileSync(join(root, 'half.txt'), '');
  writeFileSync(`${root}.installing`, '');

  const [app] = await launchApp(testInfo, '--fixture=basic');

  const window = await app.firstWindow();
  await expect(button(window, 'Set up website')).toBeVisible();
  expect(existsSync(join(root, 'half.txt'))).toBe(false);
  expect(existsSync(`${root}.installing`)).toBe(false);
  await app.close();
});

test("no clean up if server doesn't start", async ({}, testInfo) => {
  const [app, root] = await launchApp(testInfo, '--fixture=basic', '--url=not-a-valid-host');

  const window = await app.firstWindow();
  await expect(window.getByRole('alert')).toContainText('The web server did not start.', { timeout: 30_000 });
  await window.getByText('Technical details').click();
  await expectedError(window, 'The web server quit while starting.');
  await expect(button(window, 'Start over')).toBeVisible();

  // The Drupal root should still exist, because the install succeeded but
  // the server failed to start.
  try {
    accessSync(root);
  }
  finally {
    await app.close();
  }
});

test('shows the steps of the setup, with the running one marked', async ({}, testInfo) => {
  const [app] = await launchApp(
      testInfo,
      '--fixture=basic',
      `--composer=${join(__dirname, 'fixtures', 'composer-slow.php')}`,
  );
  const window = await app.firstWindow();

  await expect(window.locator('.steps li')).toHaveCount(3);
  await expect(window.locator('.steps li[aria-current=step]')).toContainText('Install packages');
  await expect(window.locator('.steps li[aria-current=step] progress')).toBeVisible();
  // The clock of the running step moves.
  await expect(window.locator('.steps li[aria-current=step] .time')).toHaveText(/^0:(0[2-9]|[1-5]\d)$/);
  // Meanwhile tips are shown, one at a time, and the user can leaf through them.
  const tips = window.getByRole('region', { name: 'Tips about Drupal' });
  await expect(tips.locator('.slide.active h3')).toHaveText('Windows is for trying things out');
  await button(window, 'Next tip').click();
  await expect(tips.locator('.slide.active h3')).toHaveText('Why not Windows?');
  await button(window, 'Previous tip').click();
  await expect(tips.locator('.slide.active h3')).toHaveText('Windows is for trying things out');
  await button(window, 'Previous tip').click();
  await expect(tips.locator('.slide.active h3')).toHaveText('Update before you go live');
  // It goes on by itself, although the mouse and the focus are still on the buttons.
  await expect(tips.locator('.slide.active h3')).toHaveText('Windows is for trying things out', { timeout: 14_000 });
  await button(window, 'Pause the tips').click();
  await expect(button(window, 'Continue the tips')).toBeVisible();
  await app.close();
});

// German texts are much longer than English ones, so the layout is checked in both.
for (const { lang, region, next, pause } of [
  { lang: 'en-US', region: 'Tips about Drupal', next: 'Next tip', pause: 'Pause the tips' },
  { lang: 'de', region: 'Tipps zu Drupal', next: 'Nächster Tipp', pause: 'Tipps anhalten' },
]) {
  test(`every tip fits into the window (${lang})`, async ({}, testInfo) => {
    const [app] = await launchApp(
        testInfo,
        `--lang=${lang}`,
        '--fixture=basic',
        `--composer=${join(__dirname, 'fixtures', 'composer-slow.php')}`,
    );
    const window = await app.firstWindow();
    const tips = window.getByRole('region', { name: region });
    await button(window, pause).click();

    const count = await tips.locator('.slide').count();
    const problems: string[] = [];
    for (let i = 0; i < count; i++) {
      // Wait until the slide has arrived.
      await window.waitForTimeout(400);
      problems.push(...await window.evaluate(async () => {
        const slide = document.querySelector('.slide.active') as HTMLElement;
        const title = slide.querySelector('h3')!.innerText;
        const found: string[] = [];
        const page = document.documentElement;
        if (page.scrollWidth > innerWidth || page.scrollHeight > innerHeight) {
          found.push(`${title}: the window scrolls (${page.scrollWidth}x${page.scrollHeight})`);
        }
        const frame = slide.getBoundingClientRect();
        for (const element of slide.querySelectorAll('h3, p')) {
          const box = element.getBoundingClientRect();
          if (box.top < frame.top || box.bottom > frame.bottom || element.scrollWidth > element.clientWidth) {
            found.push(`${title}: text is cut off in <${element.tagName.toLowerCase()}>`);
          }
        }
        for (const image of slide.querySelectorAll('img')) {
          await image.decode().catch(() => found.push(`${title}: a picture does not load`));
        }
        return found;
      }));
      await button(window, next).click();
    }
    expect(count).toBeGreaterThan(1);
    expect(problems).toEqual([]);
    await app.close();
  });
}

test('closing during the setup asks first', async ({}, testInfo) => {
  const [app, root] = await launchApp(testInfo, '--fixture=basic');

  const window = await app.firstWindow();
  await expect(button(window, 'Set up website')).toBeVisible();
  // The database exists, but the installer is not done: the setup is under way.
  writeFileSync(join(root, 'web', 'sites', 'default', 'files', '.ht.sqlite'), '');

  // Keep the window open this time.
  await app.evaluate(({ BrowserWindow }) => {
    (globalThis as any).answer = 0;
    BrowserWindow.getAllWindows()[0].close();
  });
  await expect.poll(() => questions(app)).toEqual(['Your website is not set up yet.']);
  await expect(button(window, 'Set up website')).toBeVisible();

  await app.evaluate(() => { (globalThis as any).answer = 1; });
  await app.close();
});

test('an unfinished setup can be started over', async ({}, testInfo) => {
  const [app, root] = await launchApp(testInfo, '--fixture=basic');

  const window = await app.firstWindow();
  await expect(button(window, 'Set up website')).toBeVisible();
  await expect(button(window, 'Start over')).not.toBeVisible();
  // The installer has created its database, but has not finished.
  const database = join(root, 'web', 'sites', 'default', 'files', '.ht.sqlite');
  writeFileSync(database, '');
  await window.evaluate(() => window.dispatchEvent(new Event('focus')));

  await button(window, 'Start over').click();
  await expect.poll(() => questions(app)).toContain('Delete the website?');
  await expect(button(window, 'Set up website')).toBeVisible();
  expect(existsSync(database)).toBe(false);
  await app.close();
});

test('server can be disabled', async ({}, testInfo) => {
  const [app, root] = await launchApp(testInfo, '--fixture=basic', '--no-server');

  const window = await app.firstWindow();
  await expect(window.getByText('Installation complete!')).toBeVisible();

  try {
    accessSync(root);
  }
  finally {
    await app.close();
  }
});

test('only one window can be open', async ({}, testInfo) => {
  const [app] = await launchApp(testInfo, '--fixture=basic');
  await app.firstWindow();

  const electronBinary = require('electron') as unknown as string;
  const second = spawn(electronBinary, [
    '.',
    `--user-data-dir=${testInfo.outputPath('user-data')}`,
    `--root=${testInfo.outputPath('second')}`,
  ]);
  const code = await new Promise((resolve) => second.on('exit', resolve));

  expect(code).toBe(0);
  expect(existsSync(testInfo.outputPath('second'))).toBe(false);
  await app.close();
});

test('install from a pre-built archive, also after deleting', async ({}, testInfo) => {
  const fixturesDir = join(__dirname, 'fixtures');

  const [app, root] = await launchApp(
      testInfo,
      `--archive=${prebuiltArchive(testInfo)}`,
      `--composer=${join(fixturesDir, 'composer-always-error.php')}`,
  );

  const window = await app.firstWindow();
  await expect(button(window, 'Set up website')).toBeVisible();
  await resetSite(app, window);
  await button(window, 'Reinstall').click();

  const page = await visitSite(app);
  await expect(page.locator('body')).toContainText('A prebuilt archive worked! Running PHP via cli-server.');
  // A cookie name of its own, set through cookie_domain: name_suffix would log the
  // user out when the installation finishes.
  const services = readFileSync(join(root, 'web', 'sites', 'default', 'services.yml'), 'utf8');
  expect(services).toMatch(/^    cookie_domain: 'site-[0-9a-f]{16}'$/m);
  expect(services).toContain("name_suffix: ''");
  await app.close();
});

test('reset site', async ({}, testInfo) => {
  const [app, root] = await launchApp(testInfo, '--fixture=basic');

  // Before the Drupal installer has run, there is nothing to log in to.
  const window = await app.firstWindow();
  await expect(button(window, 'Set up website')).toBeVisible();
  await expect(button(window, 'Website folder')).toBeVisible();
  await expect(button(window, 'Log in')).not.toBeVisible();
  await resetSite(app, window);
  // Confirm the site was, in fact, deleted.
  expect(() => accessSync(root)).toThrow();

  // Clicking that button should get us back up and running.
  await button(window, 'Reinstall').click();
  await expect(button(window, 'Set up website')).toBeVisible();

  await app.close();
});

test('installed site, and error during cache clear', async ({}, testInfo) => {
  const [app, root] = await launchApp(testInfo, '--fixture=basic');

  const window = await app.firstWindow();
  await expect(button(window, 'Set up website')).toBeVisible();
  await markInstalled(window, root);
  await expect(window.getByRole('heading', { name: 'Your website is ready' })).toBeVisible();
  await expect(button(window, 'Visit site')).toBeVisible();

  // The fixture has a mocked version of `rebuild_token_calculator.sh` which always fails,
  // so we can test how the UI handles an error during cache clear.
  await expect(button(window, 'Clear cache')).not.toBeVisible();
  await button(window, 'More').click();
  const clearCacheButton = button(window, 'Clear cache');
  await clearCacheButton.click();
  await expect(window.getByText('The cache could not be cleared. Please try again.')).toBeVisible();
  // The button is free again when the operation is done, even if it failed.
  await expect(clearCacheButton).toHaveAttribute('aria-disabled', 'false');
  await app.close();
});

test('offers every template of the shipped list for download', async ({}, testInfo) => {
  const shipped = join(__dirname, '..', 'templates');
  const entries: { name: string, url?: string }[] = JSON.parse(readFileSync(join(shipped, 'templates.json'), 'utf8'));
  const [app] = await launchApp(testInfo, '--fixture=basic', `--templates=${shipped}`);
  const window = await app.firstWindow();

  await expect(window.locator('.templates .size')).toHaveCount(entries.length);
  for (const { name, url } of entries) {
    expect(url).toContain('https://github.com/nodedropweb/drupal-cms-vorlagen/releases/download/');
    await expect(button(window, name)).toBeVisible();
  }
  await app.close();
});

// A list of templates, of which only the first has a package.
function templateDirectories (testInfo: TestInfo): string[]
{
  const catalogue = testInfo.outputPath('templates');
  const packages = testInfo.outputPath('packages');
  mkdirSync(catalogue, { recursive: true });
  mkdirSync(packages, { recursive: true });
  writeFileSync(join(catalogue, 'templates.json'), JSON.stringify([
    { key: 'demo', name: 'Demo template', description: { de: 'Deutsch', en: 'With a package' } },
    { key: 'absent', name: 'Absent template', description: { en: 'Without a package' } },
  ]));
  copyFileSync(prebuiltArchive(testInfo), join(packages, 'demo.tar.gz'));
  return [`--templates=${catalogue}`, `--packages=${packages}`];
}

test('choose a template, also after deleting', async ({}, testInfo) => {
  const [app] = await launchApp(
      testInfo,
      ...templateDirectories(testInfo),
      `--composer=${join(__dirname, 'fixtures', 'composer-always-error.php')}`,
  );
  const window = await app.firstWindow();
  await expect(window.getByRole('heading', { name: 'What do you want to start with?' })).toBeVisible();
  await expect(button(window, 'Demo template')).toBeVisible();
  await expect(button(window, 'Absent template')).not.toBeVisible();
  await expect(button(window, 'Set it up yourself')).toBeVisible();

  await button(window, 'Demo template').click();
  await expect(button(window, 'Set up website')).toBeVisible();
  await resetSite(app, window);
  await button(window, 'Reinstall').click();
  await button(window, 'Demo template').click();

  const page = await visitSite(app);
  await expect(page.locator('body')).toContainText('A prebuilt archive worked! Running PHP via cli-server.');
  await app.close();
});

test('visits the front page of a ready-made website before calling it ready', async ({}, testInfo) => {
  const directories = templateDirectories(testInfo);

  // Turn the package into an installed website with an image far down the page,
  // which notes every visit.
  const source = testInfo.outputPath('prebuilt');
  const files = join(source, 'web', 'sites', 'default', 'files');
  mkdirSync(files, { recursive: true });
  const code = `$db = new PDO('sqlite:.ht.sqlite');`
      + `$db->exec('CREATE TABLE key_value (collection TEXT, name TEXT, value BLOB)');`
      + `$db->exec("INSERT INTO key_value VALUES ('state', 'install_task', 's:4:\\"done\\";')");`;
  await new PhpCommand('-r', code).run({ cwd: files });
  const note = `<?php file_put_contents(__DIR__ . '/visits.txt', $_SERVER['REQUEST_URI'] . "\\n", FILE_APPEND);`;
  writeFileSync(join(source, 'web', 'index.php'),
      `${note} ?><div style="height:9000px"></div><img src="/picture.php" loading="lazy">`);
  writeFileSync(join(source, 'web', 'picture.php'), note);
  const tar = process.platform === 'win32'
      ? join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe') : 'tar';
  execFileSync(tar, ['-czf', testInfo.outputPath('packages', 'demo.tar.gz'), '-C', source, 'web']);

  const [app, root] = await launchApp(testInfo, ...directories);
  const window = await app.firstWindow();
  await button(window, 'Demo template').click();
  await expect(window.getByRole('heading', { name: 'Your website is ready' })).toBeVisible({ timeout: 60_000 });
  const visits = readFileSync(join(root, 'web', 'visits.txt'), 'utf8').split('\n');
  expect(visits).toContain('/');
  expect(visits).toContain('/picture.php');
  // The hidden window is gone again.
  expect(await app.evaluate(({ BrowserWindow }) => BrowserWindow.getAllWindows().length)).toBe(1);
  await app.close();
});

test('set it up yourself instead of choosing a template', async ({}, testInfo) => {
  const [app] = await launchApp(testInfo, '--fixture=basic', ...templateDirectories(testInfo));
  const window = await app.firstWindow();
  await button(window, 'Set it up yourself').click();

  const page = await visitSite(app);
  await expect(page.locator('body')).toContainText('Running PHP via cli-server');
  await app.close();
});

// Offers one package for download from a server on this computer. The checksum in
// the list can be made to not match, as after a damaged or exchanged package.
async function downloadableTemplate (testInfo: TestInfo, checksum?: string): Promise<{ options: string[], packages: string, requests: () => number, close: () => void }>
{
  const content = readFileSync(prebuiltArchive(testInfo));
  let requests = 0;
  const server = createServer((request, response) => {
    requests++;
    response.writeHead(200, { 'content-length': content.length });
    response.end(content);
  });
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));

  const catalogue = testInfo.outputPath('templates');
  const packages = testInfo.outputPath('packages');
  mkdirSync(catalogue, { recursive: true });
  writeFileSync(join(catalogue, 'templates.json'), JSON.stringify([{
    key: 'demo',
    name: 'Demo template',
    description: { en: 'To download' },
    url: `http://127.0.0.1:${(server.address() as AddressInfo).port}/demo.tar.gz`,
    size: content.length,
    sha256: checksum ?? createHash('sha256').update(content).digest('hex'),
  }]));
  return {
    options: [`--templates=${catalogue}`, `--packages=${packages}`],
    packages,
    requests: () => requests,
    close: () => server.close(),
  };
}

test('download a template once, and keep it', async ({}, testInfo) => {
  const offer = await downloadableTemplate(testInfo);
  const [app] = await launchApp(testInfo, ...offer.options, `--composer=${join(__dirname, 'fixtures', 'composer-always-error.php')}`);
  const window = await app.firstWindow();
  await expect(button(window, 'Demo template')).toContainText('MB to download');
  await button(window, 'Demo template').click();
  await expect(button(window, 'Set up website')).toBeVisible();
  expect(statSync(join(offer.packages, 'demo.tar.gz')).size).toBeGreaterThan(0);

  await resetSite(app, window);
  await button(window, 'Reinstall').click();
  await expect(button(window, 'Demo template')).not.toContainText('to download');
  await button(window, 'Demo template').click();
  await expect(button(window, 'Set up website')).toBeVisible();
  expect(offer.requests()).toBe(1);
  await app.close();
  offer.close();
});

test('a package which does not match its checksum is not used', async ({}, testInfo) => {
  const offer = await downloadableTemplate(testInfo, '0'.repeat(64));
  const [app, root] = await launchApp(testInfo, ...offer.options);
  const window = await app.firstWindow();
  await button(window, 'Demo template').click();
  await window.getByText('Technical details').click();
  await expectedError(window, 'the package is not the expected one');
  await expect(window.getByRole('alert')).toContainText('The template could not be downloaded.');
  expect(existsSync(join(offer.packages, 'demo.tar.gz'))).toBe(false);
  expect(existsSync(join(offer.packages, 'demo.tar.gz.part'))).toBe(false);
  expect(existsSync(root)).toBe(false);
  expect(existsSync(`${root}.installing`)).toBe(false);
  await app.close();
  offer.close();
});

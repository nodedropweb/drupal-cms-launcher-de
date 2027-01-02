import { type ChildProcess, spawn } from 'node:child_process';
import { createInterface } from 'node:readline';
import getPort, { portNumbers } from 'get-port';
import { OutputType, PhpCommand } from './PhpCommand';
import { app, type MessagePortMain } from 'electron';
import { ComposerCommand } from './ComposerCommand';
import { dirname, join } from 'node:path';
import { randomBytes } from "node:crypto";
import { existsSync } from 'node:fs';
import { access, appendFile, copyFile, mkdir, readFile, rename, rm, writeFile } from 'node:fs/promises';
import * as tar from 'tar';
import logger from 'electron-log';
import i18next from "i18next";

/**
 * A pre-built archive: its path, or a function which first gets it, for example
 * by downloading it. False or nothing means installing with Composer.
 */
export type Archive = string | false | ((signal: AbortSignal) => Promise<string>);

/**
 * Provides methods for installing and serving a Drupal code base.
 */
export class Drupal
{
    public readonly root: string;

    public url: string | null = null;

    private server: ChildProcess | null = null;

    // Whether an installation is running right now.
    public installing: boolean = false;

    // The Composer or tar process of a running installation.
    private installer: ChildProcess | null = null;

    // Ends the download of a running installation.
    private download: AbortController | null = null;

    // The German installer. A commit, so that a new version only arrives with a
    // new version of this app.
    private static readonly INSTALLER_DE_COMMIT: string = '1cd25f379893a1bec98026aeb0ba968f8ab3ed76';

    // Some site templates still ask for the previous major version of these
    // modules, while Drupal CMS only allows the newest one once it has unpacked
    // its recipes. Allow both, so that those templates can be installed.
    // Each entry: what Drupal CMS asks for, and what to ask for instead.
    private static readonly OLDER_MODULES: Record<string, [string, string]> = {
        'drupal/easy_email': ['^4', '^3.0.9 || ^4'],
        'drupal/sam': ['^2', '^1.2 || ^2'],
        'drupal/tagify': ['^2.0.4', '^1.2.55 || ^2.0.4'],
    };

    // The Composer repository that offers the German installer.
    private readonly installerDe: object;

    private readonly commands = {

        install: [
            // Create the project, but don't install dependencies yet.
            ['create-project', '--no-install', 'drupal/cms'],

            // Prevent core's scaffold plugin from trying to dynamically determine if
            // the project is a Git repository, since that will make it try to run Git,
            // which might not be installed.
            ['config', 'extra.drupal-scaffold.gitignore', 'false', '--json'],

            // Drupal core only allows masterminds/html5 2.12, and Composer refuses
            // that because of security advisories. Use the fixed release in its
            // place: it counts as 2.12.0 until core allows it, and "^2.14" lets a
            // later core release move on from the alias.
            // @todo Remove once a core release allows the fixed library.
            // @see https://www.drupal.org/project/drupal/issues/3650007
            ['require', '--no-update', 'masterminds/html5:2.13.1 as 2.12.0 || ^2.14'],

            // What the German installer needs. dcle translates the content of the
            // site templates. Only require releases: a development version has no
            // ZIP file, so Composer would need Git, which most computers lack.
            ['require', '--no-update', 'drupal/project_store:^1@beta', 'drupal/yoast_seo_i18n:^1.0', 'drupal/dcle:^1.0.0-alpha2'],

            // Finally, install dependencies. We suppress the progress bar because it
            // looks lame when streamed to the renderer.
            ['install', '--no-progress'],

            // Unpack all recipes. This would normally be done during the `create-project` command
            // if dependencies were being installed at that time.
            ['drupal:recipe-unpack'],

        ],

        update: [],

    }

    constructor (root: string, fixture?: string | null)
    {
        this.root = root;

        // Record a version number in composer.json so we can update the built project
        // later if needed. This must be done before the lock file is created (i.e.,
        // before dependencies are installed) so that `composer validate --check-lock`
        // will be happy.
        this.commands.install.splice(
            this.commands.install.findIndex(command => command[0] === 'install'),
            0,
            ['config', '--merge', '--json', 'extra.drupal-launcher', `{"version": ${this.commands.update.length + 1}}`]
        );

        if (fixture) {
            const repository = JSON.stringify({ type: 'path', url: fixture });
            // The option does not need to be escaped or quoted, because Composer is not being
            // executed through a shell.
            this.commands.install[0].push(`--repository=${repository}`);
        }

        const commit: string = Drupal.INSTALLER_DE_COMMIT;
        this.installerDe = fixture
            ? { type: 'path', url: join(fixture, '..', 'installer-de') }
            : {
                type: 'package',
                package: {
                    name: 'drupal/drupal_cms_installer_de',
                    version: '1.0.0',
                    dist: {
                        type: 'zip',
                        url: `https://git.drupalcode.org/project/dcgi/-/archive/${commit}/dcgi-${commit}.zip`,
                    },
                },
            };
    }

    // While an installation is running, this file lies next to the project. If it is
    // still there at the next start, the installation was interrupted. It is not put
    // inside the project, because Composer needs an empty directory.
    private get marker (): string
    {
        return `${this.root}.installing`;
    }

    /**
     * Whether there is no website yet, so that the user can choose what to install.
     * An interrupted installation counts as none.
     */
    public isFresh (): boolean
    {
        return !existsSync(this.root) || existsSync(this.marker);
    }

    public async install (archive?: Archive, port?: MessagePortMain): Promise<void>
    {
        if (existsSync(this.marker)) {
            logger.info('The last installation was interrupted, starting over.');
            await this.destroy();
        }
        try {
            await access(this.root);
        }
        catch {
            // The root directory doesn't exist, so we need to install Drupal.
            this.installing = true;
            try {
                await mkdir(dirname(this.root), { recursive: true });
                await writeFile(this.marker, '');
                await this.doInstall(archive, port);
                await rm(this.marker);
            }
            catch (e) {
                // Courteously try to clean up the broken site before re-throwing.
                await this.destroy();
                throw e;
            }
            finally {
                this.installing = false;
            }
        }
    }

    /**
     * Stops a running installation, so that no process keeps writing after quitting.
     */
    public abort (): void
    {
        this.download?.abort();
        this.installer?.kill();
    }

    public async destroy (): Promise<void>
    {
        logger.info('Deleting project...');
        this.stop();
        await rm(this.root, { force: true, recursive: true, maxRetries: 3 });
        await rm(this.marker, { force: true });
        logger.info('Project was deleted.');
    }

    private stop (): void
    {
        logger.debug(
            this.server?.kill() ? 'Server stopped.' : 'Server was not running, or could not be stopped.',
        );
        this.url = this.server = null;
    }

    public webRoot (): string
    {
        // @todo Determine this dynamically.
        return join(this.root, 'web');
    }

    private async doInstall (archive?: Archive, progress?: MessagePortMain): Promise<void>
    {
        progress?.postMessage({ done: 0, total: 0 });

        if (typeof archive === 'function') {
            this.download = new AbortController();
            archive = await archive(this.download.signal);
        }

        if (archive) {
            logger.debug(`Using pre-built archive: ${archive}`);
            if (existsSync(archive)) {
                await this.extractArchive(archive, progress);
                progress?.postMessage({ step: 'setup' });
                // Settings are created here and not shipped in the archive, so that
                // every site gets its own hash salt.
                await this.prepareSettings();
                return this.adoptTemplate();
            }
            logger.info('Falling back to Composer because pre-built archive does not exist.');
        }

        // We'll try to parse Composer's output to provide progress information.
        let done: number = 0;
        let total: number = 0;

        for (const command of this.commands.install) {
            await new ComposerCommand(...command)
                .inDirectory(this.root)
                .run({}, (line: string, type: OutputType, process: ChildProcess): void => {
                    this.installer = process;
                    // Progress messages are sent to STDERR, not STDOUT.
                    if (type === OutputType.Output) {
                        return;
                    }
                    // When Composer reports the number of operations it intends to do,
                    // initialize the progress information.
                    const matches = line.match(/^Package operations: ([0-9]+) installs?,\s*/);
                    if (matches) {
                        total = parseInt(matches[1]);
                    }
                    else if (total && line.includes('- Installing ')) {
                        done++;
                    }
                    // Send the output line and progress information to the renderer.
                    progress?.postMessage({ step: 'packages', done, total });
                });
        }
        progress?.postMessage({ step: 'setup' });
        await this.allowOlderModules();
        await this.addGermanInstaller();
        await this.prepareSettings();
    }

    /**
     * Widens the version constraints in OLDER_MODULES. The installed versions
     * stay, Composer only changes them when a template needs the older one.
     */
    private async allowOlderModules (): Promise<void>
    {
        const file: string = join(this.root, 'composer.json');
        const composer = JSON.parse(await readFile(file, 'utf8'));
        let changed: boolean = false;
        for (const [name, [expected, wider]] of Object.entries(Drupal.OLDER_MODULES)) {
            // Anything else comes from a newer Drupal CMS, leave that alone.
            if (composer.require?.[name] === expected) {
                composer.require[name] = wider;
                changed = true;
            }
        }
        if (!changed) {
            return;
        }
        await writeFile(file, `${JSON.stringify(composer, null, 4)}\n`);
        // The lock file records which composer.json it belongs to.
        await new ComposerCommand('update', '--lock', '--no-progress')
            .inDirectory(this.root)
            .run({}, (line: string, type: OutputType, process: ChildProcess): void => {
                this.installer = process;
            });
    }

    /**
     * Adds the German installer to a freshly built code base.
     *
     * It is no drupal.org project. Requiring it would leave a repository entry in
     * composer.json that every later Composer run depends on, so Composer only
     * downloads it. Its two scripts then patch the Drupal CMS installer.
     *
     * @see https://git.drupalcode.org/project/dcgi/-/blob/1.0.x/installer_de_patch.sh
     */
    private async addGermanInstaller (): Promise<void>
    {
        const target: string = join(this.root, 'web', 'profiles', 'contrib', 'drupal_cms_installer_de');
        const keepProcess = (line: string, type: OutputType, process: ChildProcess): void => {
            this.installer = process;
        };

        await new ComposerCommand(
            'create-project',
            '--no-install',
            `--repository=${JSON.stringify(this.installerDe)}`,
            'drupal/drupal_cms_installer_de',
        )
            .inDirectory(target)
            .run({}, keepProcess);

        for (const script of ['theme-fix.php', 'i18n-extras-fix.php']) {
            await new PhpCommand(join(target, 'scripts', script))
                .run({ cwd: this.root }, (line: string, type: OutputType, process: ChildProcess): void => {
                    keepProcess(line, type, process);
                    logger.info(line);
                });
        }
    }

    private async extractArchive (file: string, progress?: MessagePortMain): Promise<void>
    {
        let done: number = 0;
        let total: number = 0;

        // On Windows, the built-in tar.exe unpacks a Drupal code base about ten
        // times faster than the JavaScript implementation.
        const systemTar = join(process.env.SystemRoot ?? 'C:\\Windows', 'System32', 'tar.exe');
        if (process.platform === 'win32' && existsSync(systemTar)) {
            return this.extractWithSystemTar(systemTar, file, progress);
        }

        // Count the files in the archive, so we can provide accurate progress info.
        await tar.list({
            file,
            onReadEntry: (): number => total++,
        });
        logger.debug(`Extracting ${total} files.`);

        // We need to create the directory where we'll extract the files.
        await mkdir(this.root, { recursive: true });

        // Send progress information twice per second while extracting the archive.
        const interval = setInterval((): void => {
            progress?.postMessage({ step: 'unpack', done, total });
        }, 500);

        // Extract the archive and, regardless of success or failure, stop sending progress
        // information when done.
        try {
            await tar.extract({
                cwd: this.root,
                file,
                onReadEntry: (): number => done++,
            });
            logger.info('Extracted pre-built archive.');
        }
        finally {
            clearInterval(interval);
        }
    }

    private async extractWithSystemTar (tarBinary: string, file: string, progress?: MessagePortMain): Promise<void>
    {
        let done: number = 0;
        let total: number = 0;

        const runTar = (args: string[], onLine: () => void): Promise<void> => {
            return new Promise((resolve, reject): void => {
                const child = spawn(tarBinary, args, { windowsHide: true });
                this.installer = child;
                let lastLine: string = '';
                // File names go to STDOUT when listing, and to STDERR when extracting.
                for (const stream of [child.stdout, child.stderr]) {
                    createInterface({ input: stream }).on('line', (line: string): void => {
                        lastLine = line;
                        onLine();
                    });
                }
                child.on('error', reject);
                child.on('close', (code): void => {
                    code === 0 ? resolve() : reject(new Error(`tar.exe failed (${code}): ${lastLine}`));
                });
            });
        };

        await runTar(['-tf', file], (): number => total++);
        logger.debug(`Extracting ${total} files with ${tarBinary}.`);

        await mkdir(this.root, { recursive: true });
        const interval = setInterval((): void => {
            progress?.postMessage({ step: 'unpack', done, total });
        }, 500);

        try {
            await runTar(['-xvf', file, '-C', this.root], (): number => done++);
            logger.info('Extracted pre-built archive.');
        }
        finally {
            clearInterval(interval);
        }
    }

    private async prepareSettings (): Promise<void>
    {
        const siteDir: string = join(this.webRoot(), 'sites', 'default');

        // Copy our settings.local.php, which contains helpful overrides.
        const localSettings: string = join(siteDir, 'settings.local.php');
        await copyFile(
            join(app.isPackaged ? process.resourcesPath : app.getAppPath(), 'settings.local.php'),
            localSettings,
        );
        // Generate the hash salt (55 bytes).
        // @see \Drupal\Core\Installer\Form\SiteSettingsForm::submitForm()
        // @see \Drupal\Component\Utility\Crypt::randomBytesBase64()
        const hashSalt: string = randomBytes(55)
            .toString('base64')
            .replaceAll('+', '-')
            .replaceAll('/', '_')
            .replaceAll('=', '');
        await appendFile(localSettings, `\n$settings['hash_salt'] = '${hashSalt}';\n`);
        logger.debug('Created settings.local.php.');

        const settings: string = join(siteDir, 'settings.php');
        await copyFile(
            join(siteDir, 'default.settings.php'),
            settings,
        );
        await appendFile(settings, "@include __DIR__ . '/settings.local.php';\n");
        logger.debug('Created settings.php.');

        await this.setSessionCookieName(siteDir);

        // The files directory needs to exist or the installer cannot boot.
        await mkdir(join(siteDir, 'files'), { recursive: true });

    }

    /**
     * Makes the ready-made website, which an archive may contain, this user's own.
     *
     * @see scripts/pack-template.sh
     */
    private async adoptTemplate (): Promise<void>
    {
        const files: string = join(this.webRoot(), 'sites', 'default', 'files');
        const template: string = join(files, 'template.sqlite');
        if (!existsSync(template)) {
            return;
        }
        await rename(template, join(files, '.ht.sqlite'));
        await new PhpCommand(
            join(this.root, 'vendor', 'drush', 'drush', 'drush.php'),
            'php:script',
            join(app.isPackaged ? process.resourcesPath : app.getAppPath(), 'personalise.php'),
        ).run({ cwd: this.root });
        logger.info('Personalised the ready-made website.');
    }

    /**
     * Gives the website a session cookie name of its own.
     *
     * Browsers share cookies between everything on localhost, whatever the port. With
     * a cookie left over from an earlier website, the installer loses its session
     * after the first steps and answers "Access denied".
     *
     * Drupal derives the name from "cookie_domain" if that is set. A value without
     * a dot never becomes the cookie's Domain attribute, so the cookie stays bound
     * to the host. Do not use "name_suffix" instead: with it, install.php and the
     * website end up with different cookie names, and the user is logged out as
     * soon as the installation has finished.
     *
     * @see \Drupal\Core\Session\SessionConfiguration
     * @see sites/default/default.services.yml
     */
    private async setSessionCookieName (siteDir: string): Promise<void>
    {
        const defaults: string = join(siteDir, 'default.services.yml');
        if (!existsSync(defaults)) {
            return;
        }
        const services: string = await readFile(defaults, 'utf8');
        const name: string = `site-${randomBytes(8).toString('hex')}`;
        const own: string = services.replace(
            /^([ \t]*)session\.storage\.options:[ \t]*\r?$/m,
            (line: string, indent: string) => `${line.trimEnd()}\n${indent}${indent}cookie_domain: '${name}'`,
        );
        if (own === services) {
            logger.warn('No session settings found, the session cookie name stays shared.');
            return;
        }
        await writeFile(join(siteDir, 'services.yml'), own);
        logger.debug('Created services.yml.');
    }

    /**
     * Whether the Drupal installer has been used, but has not finished yet.
     */
    public async isHalfInstalled (): Promise<boolean>
    {
        return existsSync(join(this.webRoot(), 'sites/default/files/.ht.sqlite'))
            && !(await this.isInstalled());
    }

    /**
     * The address to open: the German installer until the site is installed.
     */
    public async startUrl (): Promise<string>
    {
        return await this.isInstalled()
            ? this.url!
            : `${this.url}/core/install.php?langcode=de&profile=drupal_cms_installer`;
    }

    public async isInstalled (): Promise<boolean>
    {
        // The database file already exists after the first installer page, so its
        // presence says nothing. Ask the database whether the installer finished.
        const database: string = 'sites/default/files/.ht.sqlite';
        if (!existsSync(join(this.webRoot(), database))) {
            return false;
        }
        const code: string = `$db = new PDO('sqlite:${database}');`
            + `echo $db->query("SELECT value FROM key_value WHERE collection = 'state' AND name = 'install_task'")->fetchColumn();`;
        try {
            const { stdout } = await new PhpCommand('-r', code).run({ cwd: this.webRoot() });
            return stdout.toString().includes('"done"');
        }
        catch {
            // The tables do not exist yet.
            return false;
        }
    }

    public async serve (url: string | null = null, timeout: number = 2): Promise<string>
    {
        // If no URL was provided, find an open port on localhost.
        if (url === null) {
            const port: number = await getPort({
                port: portNumbers(8888, 9999),
            });
            url = `http://localhost:${port}`;
        }
        this.url = url;

        logger.debug(`Giving the server ${timeout} seconds to start.`);
        // This needs to be returned as a promise so that, if we reach the timeout,
        // the exception will be caught by the calling code.
        return new Promise(async (resolve, reject): Promise<void> => {
            let child: ChildProcess | null = null;
            let started: boolean = false;
            let lastLine: string = '';

            // Ends a start attempt that failed, without leaving PHP behind.
            const fail = (message: string): void => {
                clearTimeout(timeoutId);
                child?.kill();
                reject(new Error(message));
            };
            const timeoutId = setTimeout(
                (): void => fail(i18next.t('serverTimeoutError', { timeout })),
                timeout * 1000,
            );

            const checkForServerStart = (line: string, _: any, server: ChildProcess): void => {
                lastLine = line;
                if (line.includes(`(${url}) started`)) {
                    started = true;
                    clearTimeout(timeoutId);
                    logger.debug(`Server started!`);

                    app.on('will-quit', () => this.stop());
                    this.server = server;

                    resolve(url);
                }
            };

            // A larger realpath cache saves many slow file lookups on Windows.
            // A cache ID of its own keeps OPcache apart from other PHP processes of
            // the same version (e.g. the original launcher). Without it, the server
            // can fail to start with "Opcode handlers are unusable due to ASLR".
            child = await new PhpCommand('-d', 'opcache.cache_id=dcgi', '-d', 'max_execution_time=600','-d', 'realpath_cache_size=64M', '-d', 'realpath_cache_ttl=3600', '-S', url.substring(7),
                // Also delivers files with spaces or umlauts in their names.
                join(app.isPackaged ? process.resourcesPath : app.getAppPath(), 'router.php'))
                .start({ cwd: this.webRoot() }, checkForServerStart);
            // If PHP gives up, there is no reason to wait for the timeout.
            child.on('close', (): void => {
                if (!started) {
                    fail(`${i18next.t('serverExitError')} ${lastLine}`);
                }
            });
        });
    }
}

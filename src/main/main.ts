import {
    app,
    BrowserWindow,
    dialog,
    ipcMain,
    Menu,
    MessageChannelMain,
    nativeTheme,
    shell,
} from 'electron';
import logger from 'electron-log';
import assert from 'node:assert';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { Drupal, type Archive } from './Drupal';
import yargs from 'yargs';
import { hideBin } from 'yargs/helpers';
import { PhpCommand } from './PhpCommand';
import { ComposerCommand } from './ComposerCommand';
import { fetchPackage, readTemplates, type Template } from './Templates';
import { warmUp } from './warmUp';
import i18next from "i18next";

const resourceDir = app.isPackaged ? process.resourcesPath : app.getAppPath();

// These are initialized by the app.whenReady() callback.
let argv: CommandLineOptions;
let drupal: Drupal;
let mainWindow: BrowserWindow | null = null;

// Only one window per user, two would work on the same website.
const isFirstInstance: boolean = app.requestSingleInstanceLock();
if (!isFirstInstance) {
    app.quit();
}
app.on('second-instance', (): void => {
    if (mainWindow?.isMinimized()) {
        mainWindow.restore();
    }
    mainWindow?.focus();
});

// The shape of our command-line options, to help the type checker deal with yargs.
interface CommandLineOptions
{
    root: string;
    log: string;
    composer: string;
    fixture?: string;
    url?: string;
    timeout: number;
    server: boolean;
    archive: string;
    templates: string;
    packages: string;
}

function templates (): Promise<Template[]>
{
    return readTemplates(argv.templates, argv.packages, app.getLocale().split('-')[0]);
}

// The templates to choose from, as long as there is no website yet.
ipcMain.handle('drupal:choices', async () => {
    if (!drupal.isFresh()) {
        return [];
    }
    try {
        return (await templates()).map(({ archive, source, ...template }) => template);
    }
    catch (e) {
        // A broken catalogue must not keep anybody from setting up a website.
        logger.error('The list of templates could not be read.', e);
        return [];
    }
});

ipcMain.handle('drupal:start', async ({ sender: win }, key?: string): Promise<string | null> => {
    // Open a channel to the renderer so we can send progress information in real time.
    const {
        port1: progress,
        port2: fromHere,
    } = new MessageChannelMain();

    progress.start();
    win.postMessage('port', null, [fromHere]);

    try {
        // The archive is also used again after the site was deleted. Falling back to
        // Composer then would download everything and take much longer; updates of
        // the archive come with updates of the app.
        let archive: Archive = argv.archive;
        if (key) {
            // The window only names a template, the path comes from the catalogue.
            const template = (await templates()).find((t) => t.key === key);
            assert(template, `There is no package for the template ${key}.`);
            archive = (signal: AbortSignal) => fetchPackage(
                template,
                (done: number, total: number) => progress.postMessage({ step: 'download', done, total }),
                signal,
            );
        }
        // A new website from a ready-made package is installed already, so its front
        // page can be prepared before the user opens it.
        const prepare: boolean = Boolean(key) && argv.server && drupal.isFresh();

        // The window lists the steps ahead, so that none looks like a standstill.
        if (drupal.isFresh()) {
            const ready: boolean = typeof archive === 'function' || existsSync(archive);
            const download: boolean = Boolean(key && (await templates()).find((t) => t.key === key)?.download);
            progress.postMessage({ steps: [
                ...(download ? ['download'] : []),
                ready ? 'unpack' : 'packages',
                'setup',
                ...(argv.server ? ['server'] : []),
                ...(prepare ? ['warm'] : []),
            ] });
        }
        await drupal.install(archive, progress);

        if (argv.server) {
            // Let the renderer know that we're going to start the server.
            progress.postMessage({ step: 'server' });

            const url: string = await drupal.serve(argv.url, argv.timeout);
            if (prepare && await drupal.isInstalled()) {
                progress.postMessage({ step: 'warm' });
                await warmUp(url, BrowserWindow.fromWebContents(win)!);
            }
            return url;
        }
        else {
            return null;
        }
    }
    catch (e: any) {
        // If the error was caused by a failed Composer command, it will have an additional
        // `stdout` property with Composer's output.
        throw new Error(e.stdout || e.toString());
    }
    finally {
        // We're not sending any more progress information.
        progress.close();

        // No update check here: updates come from the Microsoft Store.
        if ('CI' in process.env) {
            app.quit();
        }
    }
});

ipcMain.handle('drupal:clear-cache', async (): Promise<void> => {
    const cwd = join(drupal.webRoot(), 'core');
    try {
        // First, generate the token we need to invoke `rebuild.php` with.
        const { stdout: token } = await new PhpCommand(
            join(cwd, 'scripts', 'rebuild_token_calculator.sh'),
        ).run({ cwd });

        // Now invoke `rebuild.php`, first injecting the token into the $_GET superglobal.
        // The PHP code doesn't need to be quoted, because we're not executing it through
        // a shell.
        await new PhpCommand('-r', `parse_str("${token.trim()}", $_GET); require "rebuild.php";`)
            .run({ cwd });
    }
    catch (e: any) {
        // Log all relevant information to help debug it.
        logger.error(
            `Cache clear failed: ${e.toString()}`,
            e.stdout.toString(),
            e.stderr.toString(),
        );

        // Re-throw so that the UI can handle the error.
        throw e;
    }
});

ipcMain.handle('drupal:open', async (): Promise<void> => {
    await shell.openPath(drupal.root);
});

ipcMain.handle('drupal:login', async (): Promise<void> => {
    // If the UI is working correctly, it should never be possible to reach this point if
    // we don't have a URL.
    assert(typeof drupal.url === 'string');

    // Run Drush with our own PHP. "composer exec drush" starts vendor/bin/drush.bat,
    // which needs a shell and PHP from the system; a normal Windows computer has neither.
    const { stdout } = await new PhpCommand(
        join(drupal.root, 'vendor', 'drush', 'drush', 'drush.php'),
        'user:login',
        // Without a target, the link ends on the profile page with its password
        // fields, which is confusing right after installing.
        'admin/dashboard',
        '--name=admin',
        `--uri=${drupal.url}`,
        '--no-browser',
    ).run({ cwd: drupal.root });
    logger.debug('Generated one-time login link.');

    await shell.openExternal(stdout.toString().trim());
});

ipcMain.handle('drupal:visit', async (): Promise<void> => {
    // If the UI is working correctly, it should never be possible to reach this point if
    // we don't have a URL.
    assert(typeof drupal.url === 'string');

    await shell.openExternal(await drupal.startUrl());
});

ipcMain.handle('drupal:privacy', async (): Promise<void> => {
    await shell.openExternal('https://github.com/nodedropweb/drupal-cms-launcher-de/blob/deutsch/PRIVACY.md');
});

ipcMain.handle('drupal:destroy', async (): Promise<void> => {
    await drupal.destroy();
});

// Asked here rather than with confirm() in the window, whose buttons stay English.
ipcMain.handle('drupal:confirm-delete', async ({ sender }): Promise<boolean> => {
    const win = BrowserWindow.fromWebContents(sender)!;
    const { response } = await dialog.showMessageBox(win, {
        type: 'warning',
        title: win.getTitle(),
        message: i18next.t('delete.message'),
        detail: i18next.t('delete.detail'),
        buttons: [i18next.t('delete.cancel'), i18next.t('delete.confirm')],
        defaultId: 0,
        cancelId: 0,
        noLink: true,
    });
    return response === 1;
});

// What the window needs to know to offer the right next step.
ipcMain.handle('drupal:state', async () => ({
    exists: existsSync(drupal.root),
    installed: existsSync(drupal.root) && await drupal.isInstalled(),
    halfInstalled: existsSync(drupal.root) && await drupal.isHalfInstalled(),
    root: drupal.root,
}));

ipcMain.handle('drupal:log', async (): Promise<void> => {
    shell.showItemInFolder(argv.log);
});

/**
 * Asks before closing if that would interrupt an installation.
 */
async function confirmClose (win: BrowserWindow): Promise<void>
{
    const reason = drupal.installing
        ? 'installing'
        : drupal.url && await drupal.isHalfInstalled() ? 'setup' : null;

    if (reason) {
        const { response } = await dialog.showMessageBox(win, {
            type: 'question',
            title: win.getTitle(),
            message: i18next.t(`close.${reason}.message`),
            detail: i18next.t(`close.${reason}.detail`),
            buttons: [i18next.t('close.stay'), i18next.t('close.leave')],
            defaultId: 0,
            cancelId: 0,
            noLink: true,
        });
        if (response === 0) {
            return;
        }
    }
    drupal.abort();
    win.destroy();
}

// Quit the app when all windows are closed. Normally you'd keep keep the app
// running on macOS, even with no windows open, since that's the common pattern.
// But for a pure launcher like this one, it makes more sense to just quit.
app.on('window-all-closed', app.quit);

app.whenReady().then(async (): Promise<void> => {
    if (!isFirstInstance) {
        return;
    }
    // Set up internationalization.
    await i18next.init({
        resources: {
            de: {
                translation: {
                    menu: {
                        about: 'Über',
                        quit: 'Beenden',
                    },
                    serverTimeoutError: 'Der Webserver ist nach {{timeout}} Sekunden nicht gestartet.',
                    serverExitError: 'Der Webserver wurde beim Start beendet.',
                    delete: {
                        message: 'Website wirklich löschen?',
                        detail: 'Deine Website und alle Inhalte werden endgültig gelöscht. Das lässt sich nicht rückgängig machen.',
                        cancel: 'Abbrechen',
                        confirm: 'Website löschen',
                    },
                    close: {
                        installing: {
                            message: 'Die Einrichtung läuft noch.',
                            detail: 'Wenn du jetzt schließt, beginnt sie beim nächsten Start von vorn.',
                        },
                        setup: {
                            message: 'Deine Website ist noch nicht fertig eingerichtet.',
                            detail: 'Wenn du jetzt schließt, wird der Webserver beendet und der Installer im Browser bricht ab.',
                        },
                        stay: 'Offen lassen',
                        leave: 'Trotzdem schließen',
                    },
                },
            },
            en: {
                translation: {
                    // Command-line option descriptions.
                    options: {
                        root: "The absolute path to the Drupal project root.",
                        log: "Path of the log file.",
                        composer: "The path of the Composer PHP script. Don't set this unless you know what you're doing.",
                        url: "The URL of the Drupal site. Don't set this unless you know what you're doing.",
                        timeout: "How long to wait for the web server to start before timing out, in seconds.",
                        server: "Whether to automatically start the web server once Drupal is installed.",
                        archive: "The path of a .tar.gz archive that contains the pre-built Drupal code base.",
                        templates: "The directory with the list of templates and their pictures.",
                        packages: "The directory for the ready-made packages of the templates.",
                        fixture: "The name of a test fixture from which to create the Drupal project.",
                    },
                    // Menu items.
                    menu: {
                        about: "About",
                        quit: "Quit",
                    },
                    serverTimeoutError: "The web server did not start after {{timeout}} seconds.",
                    serverExitError: "The web server quit while starting.",
                    delete: {
                        message: "Delete the website?",
                        detail: "Your site and content will be permanently deleted. You can't undo this.",
                        cancel: "Cancel",
                        confirm: "Delete site",
                    },
                    close: {
                        installing: {
                            message: "The installation is still running.",
                            detail: "If you close now, it starts over next time.",
                        },
                        setup: {
                            message: "Your website is not set up yet.",
                            detail: "If you close now, the web server stops and the installer in the browser breaks off.",
                        },
                        stay: "Keep open",
                        leave: "Close anyway",
                    },
                },
            },
        },
        lng: app.getLocale(),
        fallbackLng: 'en',
    });

    // Define and parse command-line options. These are generally only needed for testing,
    // but there might be power users out there.
    const commandLine = yargs().options({
        root: {
            type: 'string',
            description: i18next.t('options.root'),
            // Outside of AppData: a Store package redirects AppData and removes
            // it on uninstall.
            default: join(app.getPath('home'), 'Drupal-CMS', 'website'),
        },
        log: {
            type: 'string',
            description: i18next.t('options.log'),
            // Explorer can't see what a Store package writes to AppData, so "show log"
            // needs a file outside of it.
            default: process.windowsStore
                ? join(app.getPath('home'), 'Drupal-CMS', 'launcher.log')
                : logger.transports.file.getFile().path,
        },
        composer: {
            type: 'string',
            description: i18next.t('options.composer'),
            default: join(resourceDir, 'bin', 'composer', 'bin', 'composer'),
        },
        url: {
            type: 'string',
            description: i18next.t('options.url'),
        },
        timeout: {
            type: 'number',
            description: i18next.t('options.timeout'),
            // Virus scanners can slow down the first start of PHP considerably.
            default: 60,
        },
        server: {
            type: 'boolean',
            description: i18next.t('options.server'),
            default: true,
        },
        archive: {
            type: 'string',
            description: i18next.t('options.archive'),
            default: join(resourceDir, 'prebuilt.tar.gz'),
        },
        templates: {
            type: 'string',
            description: i18next.t('options.templates'),
            default: join(resourceDir, 'templates'),
        },
        packages: {
            type: 'string',
            description: i18next.t('options.packages'),
            // Downloads go here. Like the website, outside of AppData.
            default: join(app.getPath('home'), 'Drupal-CMS', 'packages'),
        },
    });
    // The default menu is English and doesn't make sense for this app, so remove it,
    // in unpackaged test runs too. In development we want to allow the Drupal code
    // base to be spun up from a test fixture.
    Menu.setApplicationMenu(null);
    if (app.isPackaged) {
        // On macOS, create a minimalistic menu.
        if (process.platform === 'darwin') {
            const menu: Menu = Menu.buildFromTemplate([
                {
                    label: app.getName(),
                    submenu: [
                        {
                            label: i18next.t('menu.about'),
                            role: 'about',
                        },
                        {
                            label: i18next.t('menu.quit'),
                            accelerator: 'Command+Q',
                            click: app.quit,
                        },
                    ],
                }
            ]);
            Menu.setApplicationMenu(menu);
        }
    }
    else {
        commandLine.option('fixture', {
            type: 'string',
            description: i18next.t('options.fixture'),
        });
    }

    // Parse command-line options and configure the app accordingly.
    argv = await commandLine.parse(
        hideBin(process.argv),
    );
    logger.initialize();
    // Set the path of the log file. It's a little awkward that this needs to be done by setting
    // a function, but that's just how electron-log works.
    logger.transports.file.resolvePathFn = (): string => argv.log;
    // Set the path of the PHP interpreter. This can't be overridden because the PHP interpreter is
    // an absolute hard requirement of this app.
    PhpCommand.binary = join(resourceDir, 'bin', process.platform === 'win32' ? 'php.exe' : 'php');
    // Set the path to the Composer executable. We need to use an unpacked version of Composer
    // because the phar file has a shebang line that breaks us due to environment variables not
    // being inherited when this app is launched from the UI.
    ComposerCommand.binary = argv.composer;
    // Initialize the object that manages the Drupal site.
    drupal = new Drupal(
        argv.root,
        argv.fixture ? join(__dirname, '..', '..', 'tests', 'fixtures', argv.fixture) : null,
    );
    // We're all set; load the UI.
    const win = new BrowserWindow({
        width: 800,
        // Match the system theme before the page is painted.
        backgroundColor: nativeTheme.shouldUseDarkColors ? '#061538' : '#edf6fe',
        // Room for the whole page without a scrollbar.
        height: 610,
        // A packaged app takes its icon from the executable.
        icon: app.isPackaged ? undefined : join(app.getAppPath(), 'build', 'icon.png'),
        webPreferences: {
            preload: join(__dirname, '..', 'preload', 'preload.js'),
        },
    });
    win.loadFile(join(__dirname, '..', 'renderer', 'index.html'));

    mainWindow = win;
    win.on('close', (event): void => {
        event.preventDefault();
        void confirmClose(win);
    });

    // Without a menu there are no zoom shortcuts, so handle them here.
    win.webContents.on('before-input-event', (event, input): void => {
        if (input.type !== 'keyDown' || !(input.control || input.meta)) {
            return;
        }
        const step: number | undefined = ({ '+': .5, '=': .5, '-': -.5, '0': 0 } as Record<string, number>)[input.key];
        if (step !== undefined) {
            event.preventDefault();
            win.webContents.setZoomLevel(step ? win.webContents.getZoomLevel() + step : 0);
        }
    });
});

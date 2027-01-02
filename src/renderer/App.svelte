<script lang="ts">

    import { onMount } from 'svelte';
    import TrashIcon from '@phosphor-icons/core/regular/trash.svg?component';
    import ReinstallIcon from '@phosphor-icons/core/regular/arrow-clockwise.svg?component';
    import FolderIcon from '@phosphor-icons/core/regular/folder-open.svg?component';
    import CacheClearIcon from '@phosphor-icons/core/regular/arrows-clockwise.svg?component';
    import LoginIcon from '@phosphor-icons/core/regular/sign-in.svg?component';
    import MoreIcon from '@phosphor-icons/core/regular/dots-three.svg?component';
    import LogIcon from '@phosphor-icons/core/regular/file-text.svg?component';
    import HelpIcon from '@phosphor-icons/core/regular/question.svg?component';
    import RocketIcon from '@phosphor-icons/core/fill/rocket-launch-fill.svg?component';
    import CheckIcon from '@phosphor-icons/core/bold/check-bold.svg?component';
    // The Druplicon, GPL v2 or later (see build/icon-LICENSE.txt).
    import druplicon from '../../icon.svg?url';
    import Tips from './Tips.svelte';
    import i18next from "i18next";
    import { createI18nStore } from "svelte-i18next";

    i18next.init({
        resources: {
            de: {
                translation: {
                    appName: 'Drupal CMS ausprobieren',
                    trademark: 'Drupal ist eine eingetragene Marke von Dries Buytaert.',
                    title: {
                        starting: 'Einen Moment …',
                        choose: 'Womit willst du starten?',
                        installing: 'Installation läuft …',
                        server: 'Webserver startet …',
                        warm: 'Startseite wird vorbereitet …',
                        setup: 'Jetzt deine Website einrichten',
                        ready: 'Deine Website ist bereit',
                        installed: 'Installation abgeschlossen',
                        deleting: 'Website wird gelöscht …',
                        deleted: 'Website gelöscht',
                        error: 'Das hat nicht geklappt',
                    },
                    status: {
                        installing: 'Das kann ein paar Minuten dauern. Lass das Fenster offen.',
                        setup: 'Der Webserver läuft unter<br /><code>{{url}}</code>',
                        ready: 'Sie läuft unter<br /><code>{{url}}</code>',
                        deleted: 'Du kannst jederzeit neu beginnen.',
                    },
                    hint: {
                        setup: 'Im Browser wählst du eine Vorlage. Große Vorlagen können unter Windows bis zu einer Stunde brauchen.',
                        denied: 'Meldet der Browser „Access denied“? Dann gehört die angefangene Einrichtung zu einer anderen Browser-Sitzung.',
                        keepOpen: 'Lass dieses Fenster offen, solange du die Website nutzt. Minimieren geht.',
                    },
                    error: {
                        install: 'Die Einrichtung wurde abgebrochen. Versuche es noch einmal.',
                        server: 'Der Webserver ist nicht gestartet. Versuche es noch einmal. Hilft das nicht, starte den Computer neu.',
                        network: 'Es gibt keine Verbindung zum Internet. Prüfe sie und versuche es noch einmal.',
                        download: 'Die Vorlage ließ sich nicht herunterladen. Versuche es später noch einmal oder wähle eine andere.',
                        disk: 'Auf dem Laufwerk ist nicht genug Platz. Gib Speicher frei und versuche es noch einmal.',
                        access: 'Eine Datei ist gesperrt oder geschützt. Schließe Programme, die den Website-Ordner nutzen, und versuche es noch einmal.',
                        delete: 'Die Website ließ sich nicht löschen. Schließe den Website-Ordner und Programme, die darin Dateien geöffnet haben.',
                        details: 'Technische Details',
                    },
                    choose: {
                        intro: 'Jede Vorlage ist fertig eingerichtet und in wenigen Minuten da.',
                        empty: 'Leere Website',
                        download: '{{size}} MB zum Herunterladen',
                        own: 'Selbst einrichten',
                        ownText: 'Mit dem Drupal-Installer im Browser. Das dauert länger.',
                    },
                    tips: {
                        region: 'Tipps zu Drupal',
                        previous: 'Vorheriger Tipp',
                        next: 'Nächster Tipp',
                        pause: 'Tipps anhalten',
                        play: 'Tipps weiterlaufen lassen',
                        live: {
                            title: 'Windows ist zum Ausprobieren da',
                            text: 'Für den Live-Betrieb unterstützt Drupal Windows nicht: Seit Drupal 11.3 war das veraltet, mit Drupal 12 ist Schluss. Zum Entwickeln darfst du Windows weiter nutzen.',
                        },
                        why: {
                            title: 'Warum nicht Windows?',
                            text: 'Die Drupal-Entwickler können Windows nicht automatisch testen, und für Windows-Fehler finden sich schwer Prüfer. Außerdem wird immer seltener auf Windows gehostet.',
                        },
                        wsl: {
                            title: 'Unter Windows lieber mit WSL',
                            text: 'Das Windows-Subsystem für Linux bringt ein echtes Linux auf deinen Rechner. In unseren Tests war eine Installation dort vier- bis fünfmal so schnell.',
                        },
                        ddev: {
                            title: 'Für eigene Projekte: DDEV',
                            text: 'Dieses Programm ist zum Kennenlernen. Zum Arbeiten empfiehlt die Drupal-Community DDEV: Webserver, PHP und Datenbank passen zusammen, auf jedem Rechner im Team gleich.',
                        },
                        slow: {
                            title: 'Warum dauert das so lange?',
                            text: 'Drupal besteht aus sehr vielen Dateien. In unseren Messungen ging unter Windows der größte Teil der Rechenzeit dafür drauf, sie zu öffnen.',
                        },
                        canvas: {
                            title: 'Seiten bauen mit Canvas',
                            text: 'Mit Drupal Canvas ziehst du Bausteine auf die Seite und siehst sofort, wie sie aussieht. In Drupal CMS ist das der normale Weg, Seiten zu gestalten.',
                        },
                        recipes: {
                            title: 'Rezepte sparen Klickarbeit',
                            text: 'Ein Rezept installiert Module und stellt sie in einem Rutsch passend ein. Auch die Vorlagen in diesem Programm sind mit Rezepten gebaut.',
                        },
                        eca: {
                            title: 'Abläufe automatisieren',
                            text: 'Mit ECA legst du fest: Wenn dies passiert, tu das, zum Beispiel eine E-Mail schicken. Du klickst die Regel zusammen, statt zu programmieren.',
                        },
                        ai: {
                            title: 'KI ist freiwillig',
                            text: 'Auf Wunsch entwirft Drupal CMS mit KI Seiten aus einer Beschreibung und schlägt Bildbeschreibungen vor. Dafür brauchst du einen Zugang bei einem KI-Anbieter.',
                        },
                        check: {
                            title: 'KI prüfen, nicht blind vertrauen',
                            text: 'Lies nach, was die KI schreibt. Und was du ihr gibst, geht an den Anbieter: Kläre den Datenschutz, bevor du echte Daten verwendest.',
                        },
                        mcp: {
                            title: 'Assistenten von außen: MCP',
                            text: 'Über das Model Context Protocol können KI-Assistenten mit deiner Website arbeiten. Das Drupal-Modul dafür ist noch eine Beta, also erst einmal nur zum Ausprobieren.',
                        },
                        login: {
                            title: 'Anmelden ohne Passwort',
                            text: 'Ist alles fertig, klicke auf „Anmelden“. Du bist dann als Administrator angemeldet.',
                        },
                        update: {
                            title: 'Vor dem Start aktualisieren',
                            text: 'Deine Vorlage hat den Stand von dem Tag, an dem sie gepackt wurde. Bevor deine Website online geht, bring Drupal und die Module auf den neuesten Stand.',
                        },
                    },
                    progress: {
                        label: 'Schritte der Installation',
                        step: {
                            download: 'Vorlage herunterladen',
                            unpack: 'Dateien entpacken',
                            packages: 'Pakete installieren',
                            setup: 'Website einrichten',
                            server: 'Webserver starten',
                            warm: 'Startseite vorbereiten',
                        },
                        done: 'erledigt',
                        percent: '{{percent}} %',
                        setup: 'Drupal legt neue Schlüssel an und baut seine Zwischenspeicher auf. Das dauert oft am längsten.',
                        warm: 'Die Startseite wird schon einmal aufgebaut, damit sie nachher schnell erscheint.',
                        resolving: 'Pakete werden ermittelt …',
                        packages: 'Paket {{done}} von {{total}}',
                    },
                    button: {
                        setup: 'Website einrichten',
                        visit: 'Website öffnen',
                        opening: 'Wird geöffnet …',
                        retry: 'Erneut versuchen',
                        reinstall: 'Neu installieren',
                        login: 'Anmelden',
                        loggingIn: 'Meldet an …',
                        more: 'Mehr',
                        open: 'Website-Ordner',
                        clearCache: 'Cache leeren',
                        delete: 'Website löschen',
                        reset: 'Neu einrichten',
                        log: 'Protokoll zeigen',
                    },
                    tooltip: {
                        login: 'Meldet dich als Administrator an',
                        clearCache: 'Hilft, wenn Änderungen nicht erscheinen',
                    },
                    message: {
                        cacheCleared: 'Der Cache ist geleert.',
                        failed: {
                            visit: 'Die Website ließ sich nicht öffnen. Versuche es noch einmal.',
                            login: 'Die Anmeldung hat nicht geklappt. Versuche es noch einmal.',
                            open: 'Der Ordner ließ sich nicht öffnen.',
                            'clear-cache': 'Der Cache ließ sich nicht leeren. Versuche es noch einmal.',
                            log: 'Das Protokoll ließ sich nicht öffnen.',
                        },
                    },
                    help: {
                        title: 'Hilfe',
                        close: 'Schließen',
                        setupQ: 'Was passiert beim Einrichten?',
                        setupA: 'Im Browser führt dich der Drupal-Installer durch ein paar Fragen, und du wählst eine Vorlage. Lass dabei dieses Fenster und den Browser offen.',
                        closeQ: 'Darf ich das Fenster schließen?',
                        closeA: 'Minimieren ja. Schließt du es, ist deine Website erst wieder erreichbar, wenn du das Programm neu startest. Deine Inhalte bleiben erhalten.',
                        loginQ: 'Wie melde ich mich an?',
                        loginA: 'Klicke nach dem Einrichten auf „Anmelden“. Du brauchst dafür kein Passwort.',
                        folderQ: 'Wo liegt meine Website?',
                        folderA: 'In diesem Ordner:',
                        errorQ: 'Etwas klappt nicht. Was nun?',
                        errorA: 'Klicke auf „Erneut versuchen“. Bleibt der Fehler, steht die genaue Meldung im Protokoll.',
                        privacyQ: 'Was passiert mit meinen Daten?',
                        privacyA: 'Das Programm sammelt nichts über dich und schickt keine Fehlerberichte. Zum Einrichten lädt es Dateien aus dem Internet, etwa die Vorlage von GitHub.',
                        privacyOpen: 'Datenschutzerklärung öffnen',
                    },
                    notice: {
                        windows: 'Windows ist gut zum Ausprobieren.',
                        linux: 'Für den Live-Betrieb nimm bitte Linux.',
                    },
                },
            },
            en: {
                translation: {
                    appName: 'Try Drupal CMS',
                    trademark: 'Drupal is a registered trademark of Dries Buytaert.',
                    // Headings for the various situations.
                    title: {
                        starting: 'One moment...',
                        choose: 'What do you want to start with?',
                        installing: 'Installing...',
                        server: 'Starting web server...',
                        warm: 'Preparing the front page ...',
                        setup: 'Now set up your website',
                        ready: 'Your website is ready',
                        installed: 'Installation complete!',
                        deleting: 'Deleting site...',
                        deleted: 'Website deleted',
                        error: 'That did not work',
                    },
                    // Status messages, shown below the heading.
                    status: {
                        installing: 'This might take a few minutes. Keep this window open.',
                        setup: 'The web server is running at<br /><code>{{url}}</code>',
                        ready: 'It is running at<br /><code>{{url}}</code>',
                        deleted: 'You can start over at any time.',
                    },
                    hint: {
                        setup: 'In the browser you choose a template. Large templates can take up to an hour on Windows.',
                        denied: 'Does the browser say "Access denied"? Then the unfinished setup belongs to another browser session.',
                        keepOpen: 'Keep this window open while you use the website. Minimizing is fine.',
                    },
                    error: {
                        install: 'The installation was aborted. Please try again.',
                        server: 'The web server did not start. Please try again. If that does not help, restart the computer.',
                        network: 'There is no internet connection. Check it and try again.',
                        download: 'The template could not be downloaded. Try again later or choose another one.',
                        disk: 'There is not enough disk space. Free some and try again.',
                        access: 'A file is locked or protected. Close programs that use the website folder and try again.',
                        delete: 'The website could not be deleted. Close the website folder and programs that have files open in it.',
                        details: 'Technical details',
                    },
                    // Progress messages, shown during initial set-up.
                    choose: {
                        intro: 'Each template is set up already and ready within minutes.',
                        empty: 'Empty website',
                        download: '{{size}} MB to download',
                        own: 'Set it up yourself',
                        ownText: 'With the Drupal installer in the browser. This takes longer.',
                    },
                    tips: {
                        region: 'Tips about Drupal',
                        previous: 'Previous tip',
                        next: 'Next tip',
                        pause: 'Pause the tips',
                        play: 'Continue the tips',
                        live: {
                            title: 'Windows is for trying things out',
                            text: 'Drupal does not support Windows for live sites: deprecated since Drupal 11.3, and over with Drupal 12. You can keep developing on Windows.',
                        },
                        why: {
                            title: 'Why not Windows?',
                            text: 'The Drupal developers cannot test Windows automatically, and it is hard to find reviewers for Windows bugs. Also, fewer and fewer sites are hosted on Windows.',
                        },
                        wsl: {
                            title: 'On Windows, better use WSL',
                            text: 'The Windows Subsystem for Linux puts a real Linux on your computer. In our tests, an installation there was four to five times as fast.',
                        },
                        ddev: {
                            title: 'For your own projects: DDEV',
                            text: 'This program is for getting to know Drupal. For real work, the Drupal community recommends DDEV: web server, PHP and database fit together, the same on every computer in your team.',
                        },
                        slow: {
                            title: 'Why does this take so long?',
                            text: 'Drupal consists of a great many files. In our measurements on Windows, most of the computing time went into opening them.',
                        },
                        canvas: {
                            title: 'Build pages with Canvas',
                            text: 'With Drupal Canvas you drag components onto a page and see the result at once. In Drupal CMS this is the usual way to design pages.',
                        },
                        recipes: {
                            title: 'Recipes save clicking',
                            text: 'A recipe installs modules and configures them in one go. The templates in this program are built with recipes, too.',
                        },
                        eca: {
                            title: 'Automate your routines',
                            text: 'With ECA you say: when this happens, do that, for example send an email. You click the rule together instead of writing code.',
                        },
                        ai: {
                            title: 'AI is optional',
                            text: 'If you like, Drupal CMS uses AI to draft pages from a description and to suggest alt texts. You need an account with an AI provider for that.',
                        },
                        check: {
                            title: 'Check what AI writes',
                            text: 'Read what the AI writes before you use it. What you give it goes to the provider, so sort out data protection before using real data.',
                        },
                        mcp: {
                            title: 'Outside assistants: MCP',
                            text: 'Through the Model Context Protocol AI assistants can work with your website. The Drupal module for it is still a beta, so only try it out for now.',
                        },
                        login: {
                            title: 'Log in without a password',
                            text: 'When everything is ready, click “Log in”. You are then logged in as the administrator.',
                        },
                        update: {
                            title: 'Update before you go live',
                            text: 'Your template is as current as the day it was packed. Before your website goes online, update Drupal and the modules.',
                        },
                    },
                    progress: {
                        label: 'Steps of the installation',
                        step: {
                            download: 'Download the template',
                            unpack: 'Unpack the files',
                            packages: 'Install packages',
                            setup: 'Set up the website',
                            server: 'Start the web server',
                            warm: 'Prepare the front page',
                        },
                        done: 'done',
                        percent: '{{percent}}%',
                        setup: 'Drupal creates new keys and builds its caches. This often takes the longest.',
                        warm: 'The front page is built once now, so that it appears quickly afterwards.',
                        resolving: 'Resolving packages...',
                        packages: 'Package {{done}} of {{total}}',
                    },
                    button: {
                        setup: 'Set up website',
                        visit: 'Visit site',
                        opening: 'Opening...',
                        retry: 'Try again',
                        reinstall: 'Reinstall',
                        login: 'Log in',
                        loggingIn: 'Logging in...',
                        more: 'More',
                        open: 'Website folder',
                        clearCache: 'Clear cache',
                        delete: 'Delete site',
                        reset: 'Start over',
                        log: 'Show log',
                    },
                    tooltip: {
                        login: 'Logs you in as the administrator',
                        clearCache: 'Helps if changes do not show up',
                    },
                    message: {
                        cacheCleared: 'The cache has been cleared.',
                        failed: {
                            visit: 'The website could not be opened. Please try again.',
                            login: 'Logging in did not work. Please try again.',
                            open: 'The folder could not be opened.',
                            'clear-cache': 'The cache could not be cleared. Please try again.',
                            log: 'The log could not be opened.',
                        },
                    },
                    help: {
                        title: 'Help',
                        close: 'Close',
                        setupQ: 'What happens during setup?',
                        setupA: 'In the browser, the Drupal installer asks a few questions and you choose a template. Keep this window and the browser open.',
                        closeQ: 'May I close this window?',
                        closeA: 'You can minimize it. If you close it, your website is only reachable again once you restart the program. Your content is kept.',
                        loginQ: 'How do I log in?',
                        loginA: 'After setup, click “Log in”. You do not need a password.',
                        folderQ: 'Where is my website?',
                        folderA: 'In this folder:',
                        errorQ: 'Something does not work. What now?',
                        errorA: 'Click “Try again”. If the error stays, the log has the exact message.',
                        privacyQ: 'What happens to my data?',
                        privacyA: 'The program collects nothing about you and sends no error reports. To set things up it downloads files from the internet, for example the template from GitHub.',
                        privacyOpen: 'Open the privacy statement',
                    },
                    notice: {
                        windows: 'Windows is fine for trying things out.',
                        linux: 'Please use Linux for a live site.',
                    },
                },
            },
        },
        lng: navigator.language,
        fallbackLng: 'en',
    });
    const i18n = createI18nStore(i18next);

    // The window title and the document language follow the language too.
    $: document.title = $i18n.t('appName');
    $: document.documentElement.lang = $i18n.resolvedLanguage ?? 'en';

    type Template = { key: string; name: string; description: string; image: string | null; download: number };
    type Phase = 'starting' | 'choose' | 'installing' | 'server' | 'running' | 'done' | 'deleting' | 'deleted' | 'error';
    type Command = 'visit' | 'login' | 'open' | 'clear-cache' | 'log';

    let phase: Phase = 'starting';
    let url: string | null = null;
    // Whether the Drupal installer has finished.
    let installed: boolean = false;
    // Whether the installer has been used, but has not finished.
    let halfInstalled: boolean = false;
    let root: string = '';
    let siteExists: boolean = false;
    type Step = 'download' | 'unpack' | 'packages' | 'setup' | 'server' | 'warm';
    // The steps of the setup, the running one, and when each one started.
    let steps: Step[] = [];
    let current: number = 0;
    let started: number[] = [];
    let now: number = 0;
    let progress: [number, number] | null = null;
    let errorKind: string = '';
    let errorText: string = '';
    // The command which is running right now.
    let busy: Command | '' = '';
    // A short confirmation or complaint about the last command.
    let message: string = '';
    let messageFailed: boolean = false;
    let messageTimer: number | undefined;
    let showMore: boolean = false;
    let templates: Template[] = [];

    $: heading = phase === 'running' ? (installed ? 'ready' : 'setup')
        : phase === 'done' ? 'installed'
        : phase === 'server' && steps[current] === 'warm' ? 'warm'
        : phase;
    $: isWorking = ['starting', 'installing', 'server', 'deleting'].includes(phase);
    // Tips fill the waiting time while the steps of a setup are shown.
    $: showTips = isWorking && steps.length > 0;
    $: tips = ['live', 'why', 'wsl', 'ddev', 'slow', 'canvas', 'recipes', 'eca', 'ai', 'check', 'mcp', 'login', 'update'].map((key) => ({
        key,
        title: $i18n.t(`tips.${key}.title`),
        text: $i18n.t(`tips.${key}.text`),
    }));

    // Event handler when we receive progress information from the main process.
    function onProgress (event: any): void
    {
        // Messages can arrive after the operation has already ended.
        if (!['starting', 'installing', 'server'].includes(phase)) {
            return;
        }
        const data = event.data;

        if (data.steps) {
            steps = data.steps;
            current = 0;
            started = [now = Date.now()];
            phase = 'installing';
            return;
        }
        // Drupal is installed and we're going to start the web server.
        phase = ['server', 'warm'].includes(data.step) ? 'server' : 'installing';
        const index = steps.indexOf(data.step);
        if (index > current) {
            current = index;
            started[index] = now = Date.now();
            progress = null;
        }
        // Composer's own output is English, so only its progress is shown.
        if (data.total) {
            progress = [data.done, data.total];
        }
    }

    // Minutes and seconds, from the start of a step to the start of the next one.
    function duration (from: number | undefined, to: number): string
    {
        // A step which was skipped has no start of its own.
        const seconds = from === undefined ? 0 : Math.max(0, Math.round((to - from) / 1000));
        return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
    }
    window.addEventListener('message', (event): void => {
        if (event.source === window && event.data === 'port') {
            event.ports[0].onmessage = onProgress;
        }
    });

    function reset (next: Phase): void
    {
        phase = next;
        url = null;
        message = errorText = '';
        if (next !== 'server') {
            steps = [];
        }
        progress = null;
        showMore = false;
    }

    // Guess what went wrong, to suggest what to do about it.
    function classify (text: string): string
    {
        if (/ENOSPC|No space left/i.test(text)) {
            return 'disk';
        }
        if (/Failed to download .*(HTTP [0-9]|not the expected|only https)/.test(text)) {
            return 'download';
        }
        if (/net::ERR_|curl error|Could not resolve|ENOTFOUND|ETIMEDOUT|Failed to download/i.test(text)) {
            return 'network';
        }
        if (/EPERM|EACCES|EBUSY|Permission denied|Access is denied/i.test(text)) {
            return 'access';
        }
        return 'install';
    }

    async function handleError (e: any, kind?: string): Promise<void>
    {
        const text = String(e?.message ?? e).replace(/^Error invoking remote method '[^']+': (Error: )?/, '');
        try {
            ({ exists: siteExists, root } = await drupal('state'));
        }
        catch {
            siteExists = false;
        }
        reset('error');
        errorText = text.trim();
        errorKind = kind ?? classify(text);
    }

    // Without a template, a new website is offered as a choice first. An empty
    // string stands for setting it up with the installer in the browser.
    async function startDrupal (template?: string): Promise<void>
    {
        reset('starting');
        drupal('state').then((state: any) => root = state.root);

        try {
            if (template === undefined) {
                templates = await drupal('choices');
                if (templates.length) {
                    reset('choose');
                    return;
                }
            }
            const address: string | null = await drupal('start', template);
            if (address) {
                ({ installed, halfInstalled, root } = await drupal('state'));
                reset('running');
                url = address;
            }
            else {
                reset('done');
            }
        }
        catch (e: any) {
            await handleError(e, (phase as Phase) === 'server' ? 'server' : undefined);
        }
    }

    // Deletes the website. Returns whether it is gone.
    async function destroySite (): Promise<boolean>
    {
        if (!await drupal('confirm-delete')) {
            return false;
        }
        reset('deleting');
        try {
            await drupal('destroy');
            return true;
        }
        catch (e: any) {
            await handleError(e, 'delete');
            return false;
        }
    }

    async function deleteSite (): Promise<void>
    {
        if (await destroySite()) {
            reset('deleted');
        }
    }

    async function startOver (): Promise<void>
    {
        if (await destroySite()) {
            await startDrupal();
        }
    }

    async function run (command: Command): Promise<void>
    {
        // The buttons stay focusable while busy, so ignore further clicks here.
        if (busy) {
            return;
        }
        busy = command;
        message = '';
        clearTimeout(messageTimer);

        try {
            await drupal(command);
            if (command === 'clear-cache') {
                message = $i18n.t('message.cacheCleared');
                messageFailed = false;
                messageTimer = window.setTimeout(() => message = '', 6000);
            }
        }
        catch {
            message = $i18n.t(`message.failed.${command}`);
            messageFailed = true;
        }
        finally {
            busy = '';
        }
    }

    // While the installer runs in the browser, check whether it has finished.
    async function refreshState (): Promise<void>
    {
        if (phase === 'running' && !installed) {
            ({ installed, halfInstalled } = await drupal('state'));
        }
    }

    onMount(() => {
        startDrupal();
        const timer = setInterval(refreshState, 15000);
        const clock = setInterval(() => now = Date.now(), 1000);
        window.addEventListener('focus', refreshState);
        return () => {
            clearInterval(timer);
            clearInterval(clock);
            window.removeEventListener('focus', refreshState);
        };
    });

</script>

<div class="cms-installer" class:has-error={phase === 'error'} class:choosing={phase === 'choose'} class:tipping={showTips}>
  <button class="help-button" type="button" popovertarget="help">
    <HelpIcon width="20" height="20" aria-hidden="true" />
    {$i18n.t('help.title')}
  </button>
  <div id="help" popover>
    <h2>{$i18n.t('help.title')}</h2>
    <dl>
      {#each ['setup', 'close', 'login', 'folder', 'error', 'privacy'] as topic}
        <dt>{$i18n.t(`help.${topic}Q`)}</dt>
        <dd>
          {$i18n.t(`help.${topic}A`)}
          {#if topic === 'folder'}<code>{root}</code>{/if}
          {#if topic === 'privacy'}
            <button class="plain" type="button" onclick={() => drupal('privacy')}>{$i18n.t('help.privacyOpen')}</button>
          {/if}
        </dd>
      {/each}
    </dl>
    <button class="plain" type="button" popovertarget="help" popovertargetaction="hide">{$i18n.t('help.close')}</button>
  </div>

  <header>
    <!-- The rings turn while something is going on. -->
    <span class="core" class:busy={isWorking}>
      <img src={druplicon} alt="" width="54" height="59" />
    </span>
    <h1>{$i18n.t('appName')}</h1>
  </header>

  <main>
    <div role="status">
      <h2>{$i18n.t(`title.${heading}`)}</h2>
      {#if phase === 'choose'}
        <p id="status">{$i18n.t('choose.intro')}</p>
      {:else if phase === 'installing'}
        <p id="status">{$i18n.t('status.installing')}</p>
      {:else if phase === 'running'}
        <p id="status">{@html $i18n.t(`status.${heading}`, { url })}</p>
      {:else if phase === 'deleted'}
        <p id="status">{$i18n.t('status.deleted')}</p>
      {/if}
    </div>
    {#if phase === 'error'}
      <p id="status" role="alert">{$i18n.t(`error.${errorKind}`)}</p>
    {/if}
    <!-- The list of steps takes over once it is known what will happen. -->
    {#if isWorking && !steps.length}
      <div id="loader" aria-hidden="true"></div>
    {/if}

    {#if phase === 'choose'}
      <ul class="templates">
        {#each templates as template (template.key)}
          <li>
            <button type="button" aria-labelledby="name-{template.key}" aria-describedby="about-{template.key}" onclick={() => startDrupal(template.key)}>
              {#if template.image}
                <img src={template.image} alt="" />
              {:else}
                <span class="no-picture">{$i18n.t('choose.empty')}</span>
              {/if}
              <strong id="name-{template.key}">{template.name}</strong>
              <span id="about-{template.key}" class="about">{template.description}</span>
              {#if template.download}
                <span class="size">{$i18n.t('choose.download', { size: Math.round(template.download / 1048576) })}</span>
              {/if}
            </button>
          </li>
        {/each}
        <li>
          <button type="button" aria-labelledby="name-own" aria-describedby="about-own" onclick={() => startDrupal('')}>
            <span class="no-picture"><RocketIcon width="32" height="32" aria-hidden="true" /></span>
            <strong id="name-own">{$i18n.t('choose.own')}</strong>
            <span id="about-own" class="about">{$i18n.t('choose.ownText')}</span>
          </button>
        </li>
      </ul>
    {:else if phase === 'running'}
      <button class="visit" type="button" aria-disabled={busy === 'visit'} onclick={() => run('visit')}>
        <RocketIcon width="26" height="26" aria-hidden="true" />
        {busy === 'visit' ? $i18n.t('button.opening') : $i18n.t(installed ? 'button.visit' : 'button.setup')}
      </button>
      {#if !installed && halfInstalled}
        <!-- Drupal lets only the browser session which started the installer continue it. -->
        <p class="hint">
          {$i18n.t('hint.denied')}
          <button class="link" type="button" onclick={startOver}>{$i18n.t('button.reset')}</button>
        </p>
      {:else if !installed}
        <p class="hint">{$i18n.t('hint.setup')}</p>
      {/if}
      <p class="hint">{$i18n.t('hint.keepOpen')}</p>
    {:else if phase === 'deleted'}
      <button class="visit" type="button" onclick={() => startDrupal()}>
        <ReinstallIcon width="24" height="24" aria-hidden="true" />
        {$i18n.t('button.reinstall')}
      </button>
    {:else if phase === 'error'}
      <button class="visit" type="button" onclick={() => errorKind === 'delete' ? deleteSite() : startDrupal()}>
        <ReinstallIcon width="24" height="24" aria-hidden="true" />
        {$i18n.t('button.retry')}
      </button>
    {/if}

    {#if showTips}
      <div class="waiting">
      <ol class="steps" aria-label={$i18n.t('progress.label')}>
        {#each steps as step, i (step)}
          <li class:done={i < current} class:current={i === current} aria-current={i === current ? 'step' : undefined}>
            <span class="mark" aria-hidden="true">
              {#if i < current}<CheckIcon width="14" height="14" />{/if}
            </span>
            <span class="label">
              {$i18n.t(`progress.step.${step}`)}
              {#if i < current}<span class="hidden">({$i18n.t('progress.done')})</span>{/if}
            </span>
            {#if i <= current}
              <span class="time">{duration(started[i], i < current ? started[i + 1] ?? started[current] : now)}</span>
            {/if}
            {#if i === current}
              <div class="running">
                {#if progress}
                  <progress aria-label={$i18n.t(`progress.step.${step}`)} value={progress[0]} max={progress[1]}></progress>
                {:else}
                  <progress aria-label={$i18n.t(`progress.step.${step}`)}></progress>
                {/if}
                {#if step === 'setup'}
                  <span>{$i18n.t('progress.setup')}</span>
                {:else if step === 'warm'}
                  <span>{$i18n.t('progress.warm')}</span>
                {:else if step === 'packages'}
                  <span>{progress ? $i18n.t('progress.packages', { done: progress[0], total: progress[1] }) : $i18n.t('progress.resolving')}</span>
                {:else if progress}
                  <span>{$i18n.t('progress.percent', { percent: Math.round((progress[0] / progress[1]) * 100) })}</span>
                {/if}
              </div>
            {/if}
          </li>
        {/each}
      </ol>
      <Tips {tips} labels={{
          region: $i18n.t('tips.region'),
          previous: $i18n.t('tips.previous'),
          next: $i18n.t('tips.next'),
          pause: $i18n.t('tips.pause'),
          play: $i18n.t('tips.play'),
      }} />
      </div>
    {/if}

    {#if phase === 'error'}
      <details>
        <summary>{$i18n.t('error.details')}</summary>
        <pre class="error">{errorText}</pre>
      </details>
    {/if}

    <nav class="tools">
      {#if phase === 'running'}
        {#if installed}
          <button type="button" title={$i18n.t('tooltip.login')} aria-disabled={busy === 'login'} onclick={() => run('login')}>
            <span class="circle"><LoginIcon width="26" aria-hidden="true" /></span>
            {busy === 'login' ? $i18n.t('button.loggingIn') : $i18n.t('button.login')}
          </button>
          <button type="button" aria-expanded={showMore} onclick={() => showMore = !showMore}>
            <span class="circle"><MoreIcon width="26" aria-hidden="true" /></span>
            {$i18n.t('button.more')}
          </button>
        {/if}
        {#if showMore || !installed}
          <button type="button" onclick={() => run('open')}>
            <span class="circle"><FolderIcon width="26" aria-hidden="true" /></span>
            {$i18n.t('button.open')}
          </button>
        {/if}
        {#if showMore && installed}
          <button type="button" class:spinning={busy === 'clear-cache'} title={$i18n.t('tooltip.clearCache')} aria-disabled={busy === 'clear-cache'} onclick={() => run('clear-cache')}>
            <span class="circle"><CacheClearIcon width="26" aria-hidden="true" /></span>
            {$i18n.t('button.clearCache')}
          </button>
        {/if}
        <button class="delete" type="button" onclick={deleteSite}>
          <span class="circle"><TrashIcon width="26" aria-hidden="true" /></span>
          {$i18n.t('button.delete')}
        </button>
      {:else if phase === 'error'}
        <button type="button" onclick={() => run('log')}>
          <span class="circle"><LogIcon width="26" aria-hidden="true" /></span>
          {$i18n.t('button.log')}
        </button>
        {#if siteExists}
          <button class="delete" type="button" onclick={startOver}>
            <span class="circle"><TrashIcon width="26" aria-hidden="true" /></span>
            {$i18n.t('button.reset')}
          </button>
        {/if}
      {/if}
    </nav>
    <p id="message" role="status" class:failed={messageFailed}>{message}</p>
  </main>

  <footer>
    <aside id="notice">
      <!-- A penguin of our own, not the original Tux drawing. -->
      <span class="ring">
      <svg width="30" height="37" viewBox="0 0 92 112" aria-hidden="true">
        <ellipse cx="30" cy="104" rx="18" ry="7" fill="#ffb000"/>
        <ellipse cx="62" cy="104" rx="18" ry="7" fill="#ffb000"/>
        <path d="M46 4C25 4 19 21 19 36c0 10-15 24-15 42 0 8 6 8 13-2 2 18 13 28 29 28s27-10 29-28c7 10 13 10 13 2 0-18-15-32-15-42C73 21 67 4 46 4z" fill="#14181f" stroke="#fff" stroke-width="3" stroke-linejoin="round"/>
        <path d="M46 46c-14 0-21 17-21 31s9 22 21 22 21-8 21-22-7-31-21-31z" fill="#fff"/>
        <ellipse cx="37" cy="28" rx="7" ry="9" fill="#fff"/>
        <ellipse cx="55" cy="28" rx="7" ry="9" fill="#fff"/>
        <circle cx="39" cy="30" r="3.5" fill="#14181f"/>
        <circle cx="53" cy="30" r="3.5" fill="#14181f"/>
        <path d="M34 41c4-6 20-6 24 0-4 8-20 8-24 0z" fill="#ffb000"/>
      </svg>
      </span>
      <p><span>{$i18n.t('notice.windows')}</span><strong>{$i18n.t('notice.linux')}</strong></p>
    </aside>
    <p id="trademark">{$i18n.t('trademark')}</p>
  </footer>
</div>

<style>
  :global {
    :root {
      --background:
        radial-gradient(60rem 28rem at 50% -10rem, rgba(0, 160, 240, .22), transparent 70%),
        radial-gradient(40rem 24rem at 105% 105%, rgba(110, 80, 255, .14), transparent 70%),
        linear-gradient(170deg, #ffffff 0%, #edf6fe 55%, #d5e9fb 100%);
      --background-base: #edf6fe;
      --line: rgba(18, 40, 95, .16);
      --grid: rgba(6, 120, 190, .2);
      --glow: rgba(0, 140, 220, .35);
      /* A narrow technical face which Windows ships, with fallbacks elsewhere. */
      --display: Bahnschrift, "DIN Alternate", system-ui, sans-serif;
      --panel: #ffffff;
      --text: #12285f;
      --surface: rgba(18, 40, 95, .07);
      --surface-hover: rgba(18, 40, 95, .14);
      --accent: #0678be;
      --button-background: linear-gradient(135deg, #0080c4 0%, #0052cc 100%);
      --button-text: #ffffff;
      --button-glow: rgba(0, 82, 204, .35);
      --error: #b00020;
    }

    /* Follow the dark mode setting of the operating system. */
    @media (prefers-color-scheme: dark) {
      :root {
        color-scheme: dark;
        --background:
          radial-gradient(60rem 28rem at 50% -10rem, rgba(0, 170, 255, .34), transparent 70%),
          radial-gradient(40rem 24rem at 105% 105%, rgba(140, 90, 255, .24), transparent 70%),
          linear-gradient(170deg, #0b2a66 0%, #061538 50%, #02061a 100%);
        --background-base: #061538;
        --line: rgba(150, 205, 255, .22);
        --grid: rgba(95, 208, 255, .17);
        --glow: rgba(95, 208, 255, .6);
        --panel: #0e2a63;
        --text: #ffffff;
        --surface: rgba(255, 255, 255, .1);
        --surface-hover: rgba(255, 255, 255, .2);
        --accent: #5fd0ff;
        --button-background: linear-gradient(135deg, #ffffff 0%, #d6f1ff 100%);
        --button-text: #0b2455;
        --button-glow: rgba(95, 208, 255, .45);
        --error: #ffb4ab;
      }
    }

    html {
      min-height: 100%;
      background-color: var(--background-base);
      background-image: var(--background);
      background-attachment: fixed;
    }

    body {
      font-family: system-ui, "Segoe UI", sans-serif;
      font-size: 100%;
      line-height: 1.5;
      margin: 0;
      color: var(--text);
    }

    @keyframes spin {
      to {
        transform: rotate(360deg);
      }
    }
  }

  .cms-installer {
    box-sizing: border-box;
    min-block-size: 100vh;
    padding: 1rem 1.5rem .5rem;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
  }

  /* The floor under everything: a grid running to the horizon. */
  .cms-installer::before {
    content: '';
    position: fixed;
    inset-inline: -40%;
    inset-block-end: 0;
    block-size: 55vh;
    z-index: -1;
    pointer-events: none;
    background-image:
      linear-gradient(var(--grid) 1px, transparent 1px),
      linear-gradient(90deg, var(--grid) 1px, transparent 1px);
    background-size: 3rem 3rem;
    transform: perspective(20rem) rotateX(58deg);
    transform-origin: bottom;
    mask-image: linear-gradient(transparent, #000 80%);
  }

  .core {
    position: relative;
    display: grid;
    place-items: center;
    inline-size: 5.5rem;
    block-size: 5.5rem;
    margin-inline: auto;
  }

  .core::before,
  .core::after {
    content: '';
    position: absolute;
    border-radius: 50%;
  }

  .core::before {
    inset: 0;
    border: 2px solid transparent;
    border-block-color: var(--accent);
    filter: drop-shadow(0 0 6px var(--glow));
  }

  .core::after {
    inset: .4rem;
    border: 1px dashed var(--line);
  }

  .core.busy::before {
    animation: spin 4s linear infinite;
  }

  .core.busy::after {
    animation: spin 14s linear infinite reverse;
  }

  header img {
    display: block;
    filter: drop-shadow(0 0 12px var(--glow));
  }

  /* With steps and tips to show, the header needs less room. */
  .tipping header {
    display: flex;
    align-items: center;
    gap: .75rem;

    .core {
      inline-size: 3.75rem;
      block-size: 3.75rem;
    }

    img {
      inline-size: 32px;
      block-size: 35px;
    }

    h1 {
      margin: 0;
    }
  }

  h1 {
    margin-block: .25rem 0;
    font-family: var(--display);
    font-size: 1.25rem;
    font-weight: 600;
    letter-spacing: .05em;
    line-height: 1.25;
  }

  /* The list of templates scrolls by itself, heading and notice stay in view. */
  .choosing {
    block-size: 100vh;

    header .core {
      display: none;
    }

    main {
      display: flex;
      flex-direction: column;
      flex: 1;
      min-block-size: 0;
      /* A larger window shows more templates side by side. */
      max-inline-size: none;
    }

    h2 {
      font-size: 1.375rem;
    }

    #message,
    .tools,
    #trademark {
      display: none;
    }

    footer {
      max-inline-size: none;
    }

    #notice {
      padding-block: .125rem;

      p span,
      p strong {
        display: inline;
        font-size: .875rem;
        margin-inline-end: .25rem;
      }

      .ring {
        inline-size: 2rem;
        block-size: 2rem;
      }

      svg {
        inline-size: 18px;
        block-size: 22px;
      }
    }
  }

  .templates {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(13rem, 1fr));
    align-content: start;
    gap: .75rem;
    flex: 1;
    min-block-size: 0;
    overflow-y: auto;
    scrollbar-width: thin;
    scrollbar-color: var(--line) transparent;
    margin: .75rem 0 0;
    padding: .25rem;
    list-style: none;
    text-align: start;

    li {
      display: grid;
    }

    button {
      display: flex;
      flex-direction: column;
      gap: .25rem;
      padding: .375rem .375rem .625rem;
      border: 1px solid var(--line);
      border-radius: .75rem;
      background: var(--surface);
      font: inherit;
      color: inherit;
      text-align: start;
      cursor: pointer;

      &:hover {
        background: var(--surface-hover);
        border-color: var(--accent);
        box-shadow: 0 0 1.25rem var(--glow);
      }
    }

    img,
    .no-picture {
      display: grid;
      place-items: center;
      inline-size: 100%;
      aspect-ratio: 16 / 10;
      border-radius: .5rem;
      object-fit: cover;
      object-position: top;
    }

    .no-picture {
      background: var(--surface);
      font-size: .875rem;
    }

    strong {
      padding-inline: .25rem;
    }

    .size {
      margin-block-start: auto;
      padding-inline: .25rem;
      font-size: .75rem;
      color: var(--accent);
    }

    .about {
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 3;
      line-clamp: 3;
      overflow: hidden;
      padding-inline: .25rem;
      font-size: .8125rem;
      line-height: 1.4;
    }
  }

  main {
    inline-size: 100%;
    max-inline-size: 780px;
    padding-block-start: .75rem;
  }

  h2 {
    font-family: var(--display);
    font-size: 1.875rem;
    font-weight: 700;
    letter-spacing: .01em;
    text-shadow: 0 0 1.25rem var(--glow);
    margin-block: 0 .25rem;
    line-height: 1.25;
    text-wrap: balance;
  }

  p {
    margin-block: 0;
  }

  #status {
    font-size: 1.0625rem;
    max-inline-size: 36rem;
    margin-inline: auto;

    :global(code) {
      font-size: .9375rem;
      user-select: all;
    }
  }

  .hint {
    max-inline-size: 34rem;
    margin: .5rem auto 0;
    font-size: .875rem;
    text-wrap: balance;
  }

  #loader {
    inline-size: 2.5rem;
    block-size: 2.5rem;
    margin: .75rem auto;
    border: 4px solid var(--surface-hover);
    border-block-start-color: var(--accent);
    border-radius: 50%;
    animation: spin .9s linear infinite;
  }

  .visit {
    display: inline-flex;
    align-items: center;
    gap: .75rem;
    margin-block-start: .75rem;
    padding: .75rem 2.25rem;
    border: 2px solid transparent;
    border-radius: 3rem;
    font: inherit;
    font-size: 1.25rem;
    font-weight: 700;
    color: var(--button-text);
    background: var(--button-background) border-box;
    box-shadow: 0 8px 28px var(--button-glow);
    cursor: pointer;
    transition: transform .15s, box-shadow .15s;

    &:hover {
      transform: translateY(-2px);
      box-shadow: 0 12px 36px var(--button-glow);
    }

    &:active {
      transform: translateY(0);
    }
  }

  button[aria-disabled="true"] {
    cursor: progress;
    opacity: .7;
  }

  button:focus-visible,
  summary:focus-visible {
    outline: 3px solid var(--accent);
    outline-offset: 3px;
  }

  /* The steps and the tips stand side by side if the window is wide enough. */
  .waiting {
    display: grid;
    grid-template-columns: minmax(0, 17rem) minmax(0, 1fr);
    align-items: start;
    gap: 1rem;
    margin-block-start: .75rem;
    text-align: start;
  }

  .waiting :global(.tips) {
    text-align: center;
  }

  @media (max-width: 640px) {
    .waiting {
      grid-template-columns: minmax(0, 1fr);
    }
  }

  .steps {
    margin: 0;
    padding: 0;
    list-style: none;
    text-align: start;

    li {
      position: relative;
      border: 1px solid transparent;
      display: grid;
      grid-template-columns: 1.5rem 1fr auto;
      align-items: center;
      column-gap: .75rem;
      padding: .25rem .75rem;
      border-radius: .75rem;
    }

    li:not(.done, .current) .label {
      opacity: .65;
    }

    /* A line of light joins the steps and shows how far it has come. */
    li:not(:last-child)::after {
      content: '';
      position: absolute;
      inset-inline-start: calc(1.5rem - 1px);
      inset-block: 1.875rem -.125rem;
      inline-size: 2px;
      background: var(--line);
    }

    li.current:not(:last-child)::after {
      inset-block-start: 2.125rem;
    }

    li.done::after {
      background: var(--accent);
      box-shadow: 0 0 8px var(--glow);
    }

    .current {
      border-color: var(--line) !important;
      background: var(--surface);
      box-shadow: inset 0 1px 0 var(--line), 0 0 1.5rem rgba(0, 0, 0, .18);
      padding-block: .5rem;
      font-weight: 700;
    }

    .mark {
      box-sizing: border-box;
      display: grid;
      place-items: center;
      inline-size: 1.5rem;
      block-size: 1.5rem;
      border: 2px solid var(--surface-hover);
      border-radius: 50%;
    }

    .done .mark {
      border-color: var(--accent);
      background: var(--accent);
      color: var(--background-base);
      box-shadow: 0 0 10px var(--glow);
    }

    .current .mark {
      border-width: 3px;
      border-block-start-color: var(--accent);
      border-inline-end-color: var(--accent);
      animation: spin .9s linear infinite;
      box-shadow: 0 0 10px var(--glow);
    }

    .time {
      font-family: var(--display);
      font-size: .875rem;
      font-variant-numeric: tabular-nums;
    }

    .running {
      grid-column: 2 / -1;
      font-variant-numeric: tabular-nums;
      font-size: .8125rem;
      font-weight: 400;
    }

    progress {
      display: block;
      appearance: none;
      inline-size: 100%;
      block-size: .5rem;
      margin-block: .375rem .25rem;
      border: 0;
      border-radius: 1rem;
      overflow: hidden;
      background: var(--surface-hover);
      box-shadow: 0 0 10px var(--glow);
    }

    progress::-webkit-progress-bar {
      background: var(--surface-hover);
    }

    /* Moving stripes: even a full or slow bar shows that work goes on. */
    progress::-webkit-progress-value {
      border-radius: 1rem;
      background: repeating-linear-gradient(115deg, var(--accent) 0 .625rem, color-mix(in srgb, var(--accent) 55%, transparent) .625rem 1.25rem);
      background-size: 200% 100%;
      animation: stripes 1.2s linear infinite;
    }

    progress:indeterminate {
      background: repeating-linear-gradient(115deg, var(--accent) 0 .625rem, var(--surface-hover) .625rem 1.25rem);
      background-size: 200% 100%;
      animation: stripes 1.2s linear infinite;
    }

    progress:indeterminate::-webkit-progress-bar {
      background: transparent;
    }
  }

  .hidden {
    position: absolute;
    inline-size: 1px;
    block-size: 1px;
    overflow: hidden;
    clip-path: inset(50%);
  }

  /* One stripe pair is 1.25rem wide, measured along the slant. */
  @keyframes -global-stripes {
    to {
      background-position: -1.379rem 0;
    }
  }

  details {
    max-inline-size: 36rem;
    margin: .5rem auto 0;
    font-size: .875rem;

    summary {
      cursor: pointer;
    }

    pre {
      max-block-size: 4.25rem;
      overflow: auto;
      margin: .5rem 0 0;
      padding: .5rem .75rem;
      border-radius: .5rem;
      background: var(--surface);
      white-space: pre-wrap;
      overflow-wrap: anywhere;
      text-align: start;
      user-select: text;
    }
  }

  .error {
    color: var(--error);
  }

  .tools {
    display: flex;
    justify-content: center;
    align-items: flex-start;
    gap: .75rem;
    margin-block-start: .875rem;

    button {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: .25rem;
      min-inline-size: 6rem;
      padding: 0;
      border: 2px solid transparent;
      border-radius: .75rem;
      background: none;
      font: inherit;
      font-size: .8125rem;
      color: inherit;
      cursor: pointer;
    }

    /* The destructive action stands apart. */
    .delete {
      margin-inline-start: 1.5rem;
    }

    .delete:hover .circle {
      background: #c4342d;
      color: #ffffff;
    }
  }

  .circle {
    display: grid;
    place-items: center;
    inline-size: 2.75rem;
    block-size: 2.75rem;
    border-radius: 50%;
    background: var(--surface);
    transition: background .2s;
  }

  .tools button:hover .circle,
  .tools button[aria-expanded="true"] .circle {
    background: var(--surface-hover);
  }

  .tools .spinning .circle {
    animation: spin 600ms linear infinite;
  }

  #message {
    margin-block-start: .25rem;
    font-size: .875rem;

    &.failed {
      color: var(--error);
    }
  }

  .help-button {
    position: absolute;
    inset-block-start: .75rem;
    inset-inline-end: .75rem;
    display: inline-flex;
    align-items: center;
    gap: .375rem;
    padding: .375rem .875rem;
    border: 2px solid transparent;
    border-radius: 2rem;
    background: var(--surface);
    font: inherit;
    font-size: .875rem;
    color: inherit;
    cursor: pointer;

    &:hover {
      background: var(--surface-hover);
    }
  }

  #help {
    box-sizing: border-box;
    inline-size: min(36rem, calc(100vw - 2rem));
    max-block-size: calc(100vh - 2rem);
    padding: 1rem 1.5rem;
    border: 1px solid var(--surface-hover);
    border-radius: 1rem;
    background: var(--panel);
    color: var(--text);
    text-align: start;
    box-shadow: 0 16px 48px rgba(0, 0, 0, .4);

    &::backdrop {
      background: rgba(5, 13, 36, .55);
    }

    h2 {
      font-size: 1.25rem;
    }

    dl {
      margin: 0 0 .75rem;
      font-size: .875rem;
    }

    dt {
      margin-block-start: .625rem;
      font-weight: 700;
    }

    dd {
      margin: 0;
    }

    code {
      display: block;
      overflow-wrap: anywhere;
      user-select: all;
    }
  }

  .link {
    padding: 0;
    border: 0;
    background: none;
    font: inherit;
    font-weight: 700;
    color: inherit;
    text-decoration: underline;
    text-underline-offset: 3px;
    cursor: pointer;
  }

  .plain {
    padding: .375rem 1rem;
    border: 2px solid transparent;
    border-radius: 2rem;
    background: var(--surface);
    font: inherit;
    color: inherit;
    cursor: pointer;
  }

  footer {
    inline-size: 100%;
    max-inline-size: 780px;
    margin-block-start: auto;
    padding-block-start: .5rem;
  }

  /* A panel like the others, in amber so that nobody overlooks it. */
  #notice {
    --amber: #ffb000;
    position: relative;
    display: flex;
    justify-content: center;
    align-items: center;
    gap: 1rem;
    padding: .375rem 1.25rem;
    border: 1px solid var(--line);
    border-radius: 1rem;
    background: linear-gradient(90deg, rgba(255, 176, 0, .18), var(--surface) 38%, var(--surface) 62%, rgba(255, 176, 0, .18));
    box-shadow: inset 0 1px 0 var(--line);
    backdrop-filter: blur(12px);
    text-align: start;

    &::before,
    &::after {
      content: '';
      position: absolute;
      inline-size: 1.5rem;
      block-size: 1.5rem;
      border: 0 solid var(--amber);
      filter: drop-shadow(0 0 5px rgba(255, 176, 0, .7));
      pointer-events: none;
    }

    &::before {
      inset-block-start: -1px;
      inset-inline-start: -1px;
      border-block-start-width: 2px;
      border-inline-start-width: 2px;
      border-start-start-radius: 1rem;
    }

    &::after {
      inset-block-end: -1px;
      inset-inline-end: -1px;
      border-block-end-width: 2px;
      border-inline-end-width: 2px;
      border-end-end-radius: 1rem;
    }

    .ring {
      position: relative;
      display: grid;
      place-items: center;
      inline-size: 3.25rem;
      block-size: 3.25rem;

      &::before {
        content: '';
        position: absolute;
        inset: 0;
        border: 2px solid transparent;
        border-block-color: var(--amber);
        border-radius: 50%;
        filter: drop-shadow(0 0 6px rgba(255, 176, 0, .7));
      }
    }

    p span,
    p strong {
      display: block;
    }

    p span {
      font-size: .875rem;
    }

    p strong {
      font-family: var(--display);
      font-size: 1.1875rem;
      letter-spacing: .02em;
      text-shadow: 0 0 1rem rgba(255, 176, 0, .55);
    }
  }

  /* Below an error, the frame must not look like its cause. */
  .has-error #notice {
    background: var(--surface);

    &::before,
    &::after {
      border-color: var(--line);
      filter: none;
    }

    .ring::before {
      border-block-color: var(--line);
      filter: none;
    }
  }

  #trademark {
    font-size: .75rem;
    margin-block-start: .25rem;
  }

  @media (prefers-reduced-motion: reduce) {
    #loader,
    .core.busy::before,
    .core.busy::after,
    .tools .spinning .circle,
    .steps .current .mark,
    .steps progress:indeterminate {
      animation: none;
    }

    .steps progress::-webkit-progress-value {
      animation: none;
    }

    .visit,
    .visit:hover {
      transform: none;
      transition: none;
    }
  }
</style>

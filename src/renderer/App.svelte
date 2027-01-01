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
    // The Druplicon, GPL v2 or later (see build/icon-LICENSE.txt).
    import druplicon from '../../icon.svg?url';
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
                    progress: {
                        label: 'Fortschritt der Installation',
                        init: 'Wird vorbereitet …',
                        extracting: 'Dateien werden entpackt ({{percent}} %)',
                        downloading: 'Vorlage wird heruntergeladen ({{percent}} %)',
                        resolving: 'Pakete werden ermittelt …',
                        packages: 'Pakete werden installiert ({{done}} von {{total}})',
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
                    progress: {
                        label: 'Installation progress',
                        init: 'Initializing...',
                        extracting: 'Extracting archive ({{percent}}% done)',
                        downloading: 'Downloading the template ({{percent}}% done)',
                        resolving: 'Resolving packages...',
                        packages: 'Installing packages ({{done}} of {{total}})',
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
    let detail: string = '';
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
        : phase;
    $: isWorking = ['starting', 'installing', 'server', 'deleting'].includes(phase);

    // Event handler when we receive progress information from the main process.
    function onProgress (event: any): void
    {
        // Messages can arrive after the operation has already ended.
        if (!['starting', 'installing', 'server'].includes(phase)) {
            return;
        }
        const data = event.data;

        // Drupal is installed and we're going to start the web server.
        if (data.server) {
            phase = 'server';
            detail = '';
            progress = null;
        }
        else {
            phase = 'installing';
            const { done, total } = data;
            progress = [done, total];

            // Composer's own output is English, so only its progress is shown. If the
            // detail is the name of an archive, show how much of it we've extracted.
            if (data.download) {
                detail = $i18n.t('progress.downloading', { percent: Math.round((done / total) * 100) });
            }
            else if (data.composer) {
                detail = total
                    ? $i18n.t('progress.packages', { done, total })
                    : $i18n.t('progress.resolving');
            }
            else if (data.detail?.endsWith('.tar.gz')) {
                detail = $i18n.t('progress.extracting', { percent: Math.round((done / total) * 100) });
            }
            else {
                detail = $i18n.t('progress.init');
            }
        }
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
        detail = message = errorText = '';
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
        window.addEventListener('focus', refreshState);
        return () => {
            clearInterval(timer);
            window.removeEventListener('focus', refreshState);
        };
    });

</script>

<div class="cms-installer" class:has-error={phase === 'error'} class:choosing={phase === 'choose'}>
  <button class="help-button" type="button" popovertarget="help">
    <HelpIcon width="20" height="20" aria-hidden="true" />
    {$i18n.t('help.title')}
  </button>
  <div id="help" popover>
    <h2>{$i18n.t('help.title')}</h2>
    <dl>
      {#each ['setup', 'close', 'login', 'folder', 'error'] as topic}
        <dt>{$i18n.t(`help.${topic}Q`)}</dt>
        <dd>
          {$i18n.t(`help.${topic}A`)}
          {#if topic === 'folder'}<code>{root}</code>{/if}
        </dd>
      {/each}
    </dl>
    <button class="plain" type="button" popovertarget="help" popovertargetaction="hide">{$i18n.t('help.close')}</button>
  </div>

  <header>
    <img src={druplicon} alt="" width="54" height="59" />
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
    <!-- The progress bar takes over once there is progress to show. -->
    {#if isWorking && !progress}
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

    {#if progress}
      <div>
        {#if progress[1]}
          <progress aria-label={$i18n.t('progress.label')} value={progress[0]} max={progress[1]}></progress>
        {:else}
          <progress aria-label={$i18n.t('progress.label')}></progress>
        {/if}
      </div>
    {/if}
    <div id="cli-output">{detail}</div>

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
      <svg width="40" height="49" viewBox="0 0 92 112" aria-hidden="true">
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
      <p><span>{$i18n.t('notice.windows')}</span><strong>{$i18n.t('notice.linux')}</strong></p>
    </aside>
    <p id="trademark">{$i18n.t('trademark')}</p>
  </footer>
</div>

<style>
  :global {
    :root {
      --background: linear-gradient(165deg, #ffffff 0%, #eaf5fd 55%, #cfe6fa 100%);
      --background-base: #eaf5fd;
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
        --background: linear-gradient(165deg, #16418a 0%, #0b2455 45%, #050d24 100%);
        --background-base: #0b2455;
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
      background: var(--background-base) var(--background) fixed;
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

  header img {
    display: block;
    margin-inline: auto;
    filter: drop-shadow(0 6px 14px rgba(0, 0, 0, .35));
  }

  h1 {
    margin-block: .25rem 0;
    font-size: 1.25rem;
    font-weight: 600;
    line-height: 1.25;
  }

  /* The list of templates scrolls by itself, heading and notice stay in view. */
  .choosing {
    block-size: 100vh;

    header img {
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
    #cli-output,
    .tools,
    #trademark {
      display: none;
    }

    #notice {
      padding-block: .125rem;

      span, strong {
        display: inline;
        font-size: .875rem;
        margin-inline-end: .25rem;
      }

      svg {
        inline-size: 24px;
        block-size: 29px;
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
      border: 2px solid transparent;
      border-radius: .75rem;
      background: var(--surface);
      font: inherit;
      color: inherit;
      text-align: start;
      cursor: pointer;

      &:hover {
        background: var(--surface-hover);
        border-color: var(--accent);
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
    font-size: 1.75rem;
    font-weight: 700;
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

  #cli-output {
    font-size: .875rem;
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

  progress {
    inline-size: 60%;
    margin-block-start: .5rem;
    accent-color: var(--accent);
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
    margin-block-start: auto;
    padding-block-start: .5rem;
  }

  #notice {
    display: inline-flex;
    align-items: center;
    gap: 1rem;
    padding: .375rem 1.5rem .375rem 1.25rem;
    border: 2px solid #ffb000;
    border-radius: 1rem;
    background: rgba(255, 176, 0, .14);
    text-align: start;

    span, strong {
      display: block;
    }

    span {
      font-size: .875rem;
    }

    strong {
      font-size: 1.0625rem;
    }
  }

  /* Below an error, the frame must not look like its cause. */
  .has-error #notice {
    border-color: var(--surface-hover);
    background: var(--surface);
  }

  #trademark {
    font-size: .75rem;
    margin-block-start: .25rem;
  }

  @media (prefers-reduced-motion: reduce) {
    #loader,
    .tools .spinning .circle {
      animation: none;
    }

    .visit,
    .visit:hover {
      transform: none;
      transition: none;
    }
  }
</style>

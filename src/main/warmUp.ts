import { BrowserWindow, screen } from 'electron';
import logger from 'electron-log';

/**
 * Visits the front page once in a window nobody sees, before the user does.
 *
 * Drupal builds a page, its style sheets, scripts and image sizes only when they
 * are first asked for, which takes a while, especially on Windows.
 *
 * @param url
 *   The address of the website.
 * @param owner
 *   The window of the program. If it closes, so does the hidden one.
 * @param timeout
 *   When to give up, in milliseconds. The website works without the warm-up.
 */
export async function warmUp (url: string, owner: BrowserWindow, timeout: number = 90_000): Promise<void>
{
    const started: number = Date.now();
    // As large as the user's screen, so that the same image sizes are asked for.
    const { width, height } = screen.getPrimaryDisplay().workAreaSize;
    const win = new BrowserWindow({
        show: false,
        width,
        height,
        webPreferences: {
            // Kept in memory only, and apart from the program's own cookies.
            partition: 'warm-up',
            backgroundThrottling: false,
        },
    });
    const stop = (): void => {
        if (!win.isDestroyed()) {
            win.destroy();
        }
    };
    owner.once('closed', stop);

    let timer: NodeJS.Timeout | undefined;
    try {
        win.webContents.setAudioMuted(true);
        win.webContents.setWindowOpenHandler(() => ({ action: 'deny' }));
        await win.webContents.session.clearCache();
        await Promise.race([
            visit(win, url),
            new Promise<void>((resolve) => timer = setTimeout(resolve, timeout)),
            new Promise<void>((resolve) => win.once('closed', resolve)),
        ]);
        logger.info(`Prepared the front page in ${Math.round((Date.now() - started) / 1000)} s.`);
    }
    catch (e) {
        logger.warn(`Could not prepare the front page: ${e}`);
    }
    finally {
        clearTimeout(timer);
        owner.off('closed', stop);
        stop();
    }
}

async function visit (win: BrowserWindow, url: string): Promise<void>
{
    // Keep track of what is still loading, style sheets and images alike.
    const pending = new Set<number>();
    let last: number = Date.now();
    const done = ({ id }: { id: number }): void => {
        pending.delete(id);
        last = Date.now();
    };
    const requests = win.webContents.session.webRequest;
    requests.onBeforeRequest((details, callback): void => {
        // A video may go on loading for as long as it plays.
        if (details.resourceType !== 'media') {
            pending.add(details.id);
            last = Date.now();
        }
        callback({});
    });
    requests.onCompleted(done);
    requests.onErrorOccurred(done);

    await win.loadURL(url);
    // Images further down load only when someone scrolls to them, which a hidden
    // window does not do reliably. So ask for all of them, in the size they have
    // on the page: "auto" sizes stop working once an image is no longer lazy.
    await win.webContents.executeJavaScript(`for (const image of document.querySelectorAll('img[loading="lazy"]')) {
        const { width } = image.getBoundingClientRect();
        if (width && image.sizes.startsWith('auto')) {
            image.sizes = Math.ceil(width) + 'px';
        }
        image.loading = 'eager';
    }`);
    while (!win.isDestroyed() && (pending.size || Date.now() - last < 1000)) {
        await new Promise((resolve) => setTimeout(resolve, 200));
    }
}

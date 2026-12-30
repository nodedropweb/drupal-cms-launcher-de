import { net } from 'electron';
import { createHash } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, rename, rm } from 'node:fs/promises';
import { dirname } from 'node:path';
import { Readable, Transform } from 'node:stream';
import { pipeline } from 'node:stream/promises';

export async function sha256 (file: string): Promise<string>
{
    const hash = createHash('sha256');
    await pipeline(createReadStream(file), hash);
    return hash.digest('hex');
}

/**
 * Downloads a package, and keeps it only if it is exactly the expected one.
 *
 * @param url An https address. Plain http is only accepted for this computer.
 * @param file Where to put the package. It only appears there once it is checked.
 * @param size The expected size in bytes.
 * @param checksum The expected SHA-256 sum.
 * @param progress Called with the number of bytes received so far.
 */
export async function download (url: string, file: string, size: number, checksum: string, progress: (done: number) => void, signal: AbortSignal): Promise<void>
{
    const { protocol, hostname } = new URL(url);
    if (protocol !== 'https:' && !(protocol === 'http:' && ['localhost', '127.0.0.1'].includes(hostname))) {
        throw new Error(`Failed to download ${url}: only https is allowed.`);
    }
    const response = await net.fetch(url, { signal });
    if (!response.ok || !response.body) {
        throw new Error(`Failed to download ${url}: HTTP ${response.status}`);
    }

    const partial: string = `${file}.part`;
    const hash = createHash('sha256');
    let done: number = 0;
    const check = new Transform({
        transform (chunk: Buffer, _, next): void {
            done += chunk.length;
            // Never write more than expected to the disk.
            if (done > size) {
                return next(new Error(`Failed to download ${url}: the package is not the expected one.`));
            }
            hash.update(chunk);
            progress(done);
            next(null, chunk);
        },
    });
    await mkdir(dirname(file), { recursive: true });
    try {
        await pipeline(Readable.fromWeb(response.body as any), check, createWriteStream(partial), { signal });
        if (hash.digest('hex') !== checksum) {
            throw new Error(`Failed to download ${url}: the package is not the expected one.`);
        }
        await rename(partial, file);
    }
    finally {
        await rm(partial, { force: true });
    }
}

import { existsSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { download, sha256 } from './Download';

/**
 * A site template which can be offered, because its ready-made package is here
 * or can be downloaded.
 */
export interface Template
{
    key: string;
    name: string;
    description: string;
    // A small picture of the front page, as a data URL.
    image: string | null;
    // Where the package with the installed website is, or will be.
    archive: string;
    // Set if the package can be downloaded.
    source: Source | null;
    // The size of the download still needed, in bytes, or 0.
    download: number;
}

interface Source
{
    url: string;
    size: number;
    sha256: string;
}

interface Entry extends Partial<Source>
{
    key: string;
    name: string;
    // By language, with English as the fallback.
    description: Record<string, string>;
}

/**
 * Lists the templates which have a package, here or to download.
 *
 * The catalogue (templates.json and the pictures) comes with the app, the
 * packages lie in a directory of their own, because they are large.
 *
 * @param catalogue The directory of templates.json.
 * @param packages The directory with one <key>.tar.gz per template.
 * @param language The language code, for the descriptions.
 */
export async function readTemplates (catalogue: string, packages: string, language: string): Promise<Template[]>
{
    const file: string = join(catalogue, 'templates.json');
    if (!existsSync(file)) {
        return [];
    }
    const entries: Entry[] = JSON.parse(await readFile(file, 'utf8'));
    const templates: Template[] = [];
    for (const { key, name, description, url, size, sha256: checksum } of entries) {
        const archive: string = join(packages, `${key}.tar.gz`);
        const source: Source | null = url && size && checksum ? { url, size, sha256: checksum } : null;
        const here: boolean = existsSync(archive) && (!source || statSync(archive).size === source.size);
        if (!here && !source) {
            continue;
        }
        const picture: string = join(catalogue, `${key}.jpg`);
        templates.push({
            key,
            name,
            description: description[language] ?? description.en ?? '',
            image: existsSync(picture)
                ? `data:image/jpeg;base64,${(await readFile(picture)).toString('base64')}`
                : null,
            archive,
            source,
            download: here ? 0 : source!.size,
        });
    }
    return templates;
}

/**
 * Makes sure that the package of a template is here, and returns its path.
 *
 * A downloaded package is kept for the next time. It is downloaded again if the
 * catalogue of a newer app version expects another one.
 */
export async function fetchPackage ({ archive, source }: Template, progress: (done: number, total: number) => void, signal: AbortSignal): Promise<string>
{
    if (source && !(existsSync(archive) && await sha256(archive) === source.sha256)) {
        let reported: number = 0;
        await download(source.url, archive, source.size, source.sha256, (done: number): void => {
            // Not for every chunk, the window only needs to see it move.
            if (Date.now() - reported > 250 || done === source.size) {
                reported = Date.now();
                progress(done, source.size);
            }
        }, signal);
    }
    return archive;
}

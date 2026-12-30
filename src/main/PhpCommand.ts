import logger from 'electron-log';
import { type ChildProcess, execFile, type ExecFileOptions, type PromiseWithChild } from 'node:child_process';
import { access, realpath } from 'node:fs/promises';
import { delimiter, dirname, join } from 'node:path';
import { createInterface as readFrom } from 'node:readline';
import { promisify as toPromise } from 'node:util';

export enum OutputType {
    Output = 'out',
    Error = 'err',
}

export type OutputHandler = (line: string, type: OutputType, process: ChildProcess) => void;

const execFileAsPromise = toPromise(execFile);

/**
 * An abstraction layer for invoking the PHP interpreter in a consistent way.
 */
export class PhpCommand
{
    protected arguments: string[] = [];

    public static binary: string;

    constructor (...options: string[])
    {
        this.arguments = options;
    }

    private async getCommandLine (): Promise<[string, string[]]>
    {
        const phpBin = await realpath(PhpCommand.binary);

        // Give PHP a higher memory limit than the default (128M), because Drupal
        // can be pretty heavy!
        // @see https://www.php.net/manual/en/ini.core.php#ini.sect.resource-limits
        this.arguments.unshift('-d', 'memory_limit=1G');

        // Our PHP runs without a php.ini, which leaves assertions on. Drupal then
        // checks its components strictly, and some themes answer with an error.
        // This is the setting PHP recommends for live sites. A later -d wins.
        this.arguments.unshift('-d', 'zend.assertions=-1');

        // Always provide the cURL CA bundle so that HTTPS requests from Composer
        // and Drupal have a better chance of succeeding (especially on Windows).
        const caFile = join(dirname(phpBin), 'cacert.pem');
        try {
            await access(caFile);
            this.arguments.unshift('-d', `curl.cainfo="${caFile}"`);
        }
        catch {
            logger.warn(`CA bundle not found: ${caFile}`);
        }

        // For forensic purposes, log the full command line.
        logger.debug(`${phpBin} ${this.arguments.join(' ')}`);

        return [phpBin, this.arguments];
    }

    /**
     * Puts the folder of our PHP first on the search path.
     *
     * Composer scripts and the .bat files in vendor/bin call plain "php". A normal
     * Windows computer has none, so installing a site template would fail.
     */
    private async environment (env: NodeJS.ProcessEnv = process.env): Promise<NodeJS.ProcessEnv>
    {
        const folder = dirname(await realpath(PhpCommand.binary));
        // Windows calls the variable "Path", and a copy of the environment is
        // case-sensitive.
        const key = Object.keys(env).find((name) => name.toUpperCase() === 'PATH') ?? 'PATH';

        return { ...env, [key]: [folder, env[key]].filter(Boolean).join(delimiter) };
    }

    private setOutputHandler (process: ChildProcess, callback: OutputHandler): void
    {
        if (process.stdout) {
            readFrom(process.stdout).on('line', (line: string): void => {
                callback(line, OutputType.Output, process);
            });
        }
        if (process.stderr) {
            readFrom(process.stderr).on('line', (line: string): void => {
                callback(line, OutputType.Error, process);
            });
        }
    }

    async start (options: ExecFileOptions = {}, callback?: OutputHandler): Promise<ChildProcess>
    {
        const child = execFile(...await this.getCommandLine(), {
            ...options,
            env: await this.environment(options.env),
        });

        if (callback) {
            this.setOutputHandler(child, callback);
        }
        return child;
    }

    async run (options: ExecFileOptions = {}, callback?: OutputHandler): Promise<any>
    {
        const p = execFileAsPromise(...await this.getCommandLine(), {
            ...options,
            env: await this.environment(options.env),
        }) as PromiseWithChild<any>;

        if (callback) {
            this.setOutputHandler(p.child, callback);
        }
        return p;
    }
}

import type { Session } from './session.js';

export class ServerWrapper {
    readonly session: Session;
    /** Default read cursor for `toHaveReceivedMessage` when no `since` is given — the log index
     *  at construction time, so a fresh test only sees lines from its own start. Non-destructive
     *  replacement for the old `session.consoleLog.clear()`: the log itself is never wiped, so
     *  concurrent tests reading it don't race. */
    startIndex: number;

    constructor(session: Session) {
        this.session = session;
        this.startIndex = session.consoleLog.length;
    }

    /** Moves the default read cursor to "now". Used by a `describe.serial` block between its
     *  tests, which share one `ServerWrapper` — the block-level equivalent of a fresh one. */
    resetCursor(): void {
        this.startIndex = this.session.consoleLog.length;
    }

    /** Executes a console command and resolves with the server's response. Note: when running under `concurrency: N`,
     *  console output is shared across all concurrent tests. Prefer player actions or qualify
     *  commands with `player.username`. */
    execute(cmd: string, timeoutMs?: number): Promise<string> {
        if (!this.session.console) {
            throw new Error('No server console available for this environment');
        }
        return this.session.console.execute(cmd, timeoutMs);
    }

    /** The server's directory on this machine, for reading or editing its files; `null` when
     *  the environment does not own one (`external`). */
    get directory(): string | null {
        return this.session.env.directory?.() ?? null;
    }

    /**
     * Stops the server and starts it again, for testing what survives a restart. Every bot is
     * disconnected first; call `player.rejoin()` afterwards to bring a player back.
     *
     * With `keepPlayers` the bots stay on until the server itself disconnects them, as players
     * are on a real `/stop`: it disables its plugins first, so they see a stop with players
     * online rather than players leaving. The bots are still gone afterwards and need `rejoin()`.
     *
     * `whileStopped` runs while the server is down: the place to edit its files. Needs
     * `{ requires: { restart: true } }` (only `local` offers it).
     */
    async restart(options: { keepPlayers?: boolean; whileStopped?: () => Promise<void> } = {}): Promise<void> {
        const env = this.session.env;
        if (!env.capabilities.restart || !env.restart) {
            throw new Error(`Environment "${env.id}" cannot restart its server`);
        }
        if (!options.keepPlayers) {
            await Promise.all(this.session.bots.map(bot => this.session.disconnectBot(bot, bot.username ?? 'bot')));
        }
        await env.restart(options.whileStopped);
        this.session.refreshConsole();
    }
}

import type { Session } from './session.js';
export declare class ServerWrapper {
    readonly session: Session;
    /** Default read cursor for `toHaveReceivedMessage` when no `since` is given — the log index
     *  at construction time, so a fresh test only sees lines from its own start. Non-destructive
     *  replacement for the old `session.consoleLog.clear()`: the log itself is never wiped, so
     *  concurrent tests reading it don't race. */
    startIndex: number;
    constructor(session: Session);
    /** Moves the default read cursor to "now". Used by a `describe.serial` block between its
     *  tests, which share one `ServerWrapper` — the block-level equivalent of a fresh one. */
    resetCursor(): void;
    /** Executes a console command and resolves with the server's response. Note: when running under `concurrency: N`,
     *  console output is shared across all concurrent tests. Prefer player actions or qualify
     *  commands with `player.username`. */
    execute(cmd: string, timeoutMs?: number): Promise<string>;
    /** The server's directory on this machine, for reading or editing its files; `null` when
     *  the environment does not own one (`external`). */
    get directory(): string | null;
    /**
     * Stops the server and starts it again, for testing what survives a restart. Every bot is
     * disconnected first; call `player.rejoin()` afterwards to bring a player back.
     * `whileStopped` runs while the server is down: the place to edit its files. Needs
     * `{ requires: { restart: true } }` (only `local` offers it).
     */
    restart(options?: {
        whileStopped?: () => Promise<void>;
    }): Promise<void>;
}
//# sourceMappingURL=server.d.ts.map
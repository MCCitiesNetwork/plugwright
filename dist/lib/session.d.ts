import { Bot } from 'mineflayer';
import type { Environment, BotConnectionOptions } from './environment.js';
import type { ServerConsole } from './console.js';
import type { PlayerWrapper } from './player.js';
import type { Account } from './account.js';
/**
 * Maps a server version to one the mineflayer fork has protocol data for. Year-style versions
 * (26.1, 26.3, …) ship hotfixes as `26.N.x` that mineflayer may not list, so `26.1.2` falls back
 * to `26.1` when only that is tested. Only year-style versions get this: under the old scheme a
 * patch can change the protocol (1.19 and 1.19.1 differ), so `1.x.y` is passed through as-is.
 */
export declare function clientVersionFor(version: string): string;
/**
 * Append-only line buffer. Replaces the old module-level `string[]` singletons
 * (`messageBuffer`, `serverConsoleBuffer`) that a session's buffers used to be.
 */
export declare class MessageBuffer {
    private lines;
    push(line: string): void;
    get length(): number;
    clear(): void;
    slice(start?: number, end?: number): string[];
    find(predicate: (line: string) => boolean): string | undefined;
    some(predicate: (line: string) => boolean): boolean;
}
/**
 * Everything scoped to one test run against one environment: active bots, the
 * message/console-log buffers matchers poll, and the console channel. Replaces
 * the module-level singletons that made it impossible to run two environments
 * in one process.
 *
 * `testRegistry`/`scopeStack` (test-registry.ts) stay module-level with a
 * per-file reset — correct only as long as one process runs one environment
 * and files run sequentially. Don't reach for this class to parallelize spec
 * files without revisiting that too.
 */
export declare class Session {
    readonly env: Environment;
    console: ServerConsole | null;
    readonly bots: Bot[];
    readonly consoleLog: MessageBuffer;
    /** Set once by the runner after loading plugins. Fired by `PlayerWrapper.join()` on
     *  every connection (initial join and every `rejoin()`), not called directly by
     *  `Session` itself. */
    onPlayerCreate: ((player: PlayerWrapper, ctx: {
        account: Account;
        env: Environment;
    }) => Promise<void> | void) | null;
    constructor(env: Environment);
    /** Pulls the console channel from the environment. Called once `env.setup()` has produced one. */
    refreshConsole(): void;
    createBot(options: BotConnectionOptions & {
        username: string;
    }): Bot;
    removeBot(bot: Bot): void;
    /**
     * Disconnects a bot, waiting for the `end` event or a timeout.
     * Skips the wait entirely if the client is already ended.
     *
     * Every exit path removes the bot's listeners: a disconnected client isn't reused, so
     * nothing should still be reacting to its events (mineflayer keeps the client object
     * alive briefly after `end`, and a stale listener firing during that window is how a
     * message meant for a torn-down player used to reach the wrong place).
     */
    disconnectBot(bot: Bot, label: string, timeoutMs?: number): Promise<void>;
    /** Disconnects every bot except those in `keep`. Called with no argument, this is a full
     *  teardown, which is what the end of a test does.
     *
     *  Each bot goes through `disconnectBot`, which is also what strips its listeners: a kept
     *  bot is still connected and still listening, so tearing the others down must not be a
     *  second implementation that forgets to.
     *
     *  Snapshots which bots to disconnect before the `await`, then removes exactly those from
     *  `this.bots` afterward — not "whatever isn't in `keep`" recomputed after the fact. A
     *  concurrent caller can push a new bot onto `this.bots` while this call is awaiting; that
     *  bot is in neither snapshot, so it survives here untouched instead of being silently
     *  dropped from tracking without ever being disconnected. */
    disconnectAllBots(keep?: Bot[]): Promise<void>;
    private _remainder;
    /** Feeds raw environment output (e.g. Minecraft server stdout/stderr) into the console log buffer. */
    writeConsoleOutput(data: Buffer): void;
}
//# sourceMappingURL=session.d.ts.map
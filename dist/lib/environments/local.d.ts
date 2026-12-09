import type { Environment, EnvironmentCapabilities, BotConnectionOptions } from '../environment.js';
import type { ServerConsole } from '../console.js';
import type { LocalEnvironmentConfig } from '../config.js';
import type { Session } from '../session.js';
/**
 * The mode that's been here all along: download Paper, patch configs (Gradle side),
 * spawn it, tear it down.
 *
 * Commands are sent over RCON (the same protocol external mode uses) for reliable
 * command-response correlation. The full server log is still captured via stdout/stderr
 * so `expect(server).toHaveReceivedMessage(...)` keeps working — that's what
 * `consoleOutput: 'full'` means.
 */
export declare class LocalEnvironment implements Environment {
    readonly id = "local";
    readonly capabilities: EnvironmentCapabilities;
    private readonly config;
    private serverProcess;
    private session;
    private cleanupStarted;
    private _rconConsole;
    constructor(config: LocalEnvironmentConfig);
    setup(session: Session): Promise<void>;
    directory(): string | null;
    restart(whileStopped?: () => Promise<void>): Promise<void>;
    private _start;
    /**
     * Connects to the local server via RCON.
     */
    private _connectRcon;
    connection(): BotConnectionOptions;
    console(): ServerConsole | null;
    teardown(): Promise<void>;
    private _waitForServerStart;
    /**
     * Installed once per run, not per start: they act on whichever server process is current,
     * so a restart neither stacks handlers nor leaves the new process unguarded.
     *
     * Kills the Paper process tree if our own process dies unexpectedly — Gradle task
     * cancelled from the IDE, SIGKILL from upstream, etc. Otherwise java.exe keeps
     * running and holds run/logs/latest.log open, breaking the next clean on Windows.
     */
    private _installProcessGuards;
}
//# sourceMappingURL=local.d.ts.map
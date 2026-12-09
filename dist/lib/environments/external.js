import pc from 'picocolors';
import { resolveSecret } from '../config.js';
import { AccountPool } from '../account.js';
import { sleep } from '../utils.js';
import { rconConsole } from '../rcon/index.js';
const BASE_CAPABILITIES = {
    console: false,
    consoleOutput: 'none',
    // Never assumed true: nothing here proves the leased accounts actually have op rights
    // on the stand. A mode that can prove it would override this after setup().
    op: false,
};
/**
 * Attaches bots to a server this mode does not own: no spawn, no patch, no shutdown. What it
 * does provide — a console channel (probed in declaration order), a merged account pool, and
 * join throttling — exists because a shared, already-running stand can't offer the guarantees
 * `local` gets for free from owning the whole process.
 */
class ExternalEnvironment {
    constructor(config) {
        this.id = 'external';
        this._capabilities = BASE_CAPABILITIES;
        this._console = null;
        this.lastJoinAt = 0;
        this.config = config;
        this.accountPool = new AccountPool(config.accounts);
    }
    get capabilities() {
        return this._capabilities;
    }
    accounts() {
        return this.accountPool;
    }
    async setup(_session) {
        for (const channel of this.config.console ?? []) {
            const candidate = await this.buildChannel(channel);
            if (!candidate)
                continue;
            try {
                if (await candidate.probe()) {
                    this._console = candidate;
                    break;
                }
                console.log(pc.yellow(`[external] console channel "${channel.kind}" did not respond to probe()`));
            }
            catch (error) {
                console.log(pc.yellow(`[external] console channel "${channel.kind}" failed to connect: ${error.message}`));
            }
        }
        this._capabilities = {
            ...BASE_CAPABILITIES,
            console: this._console !== null,
            consoleOutput: this._console?.output ?? 'none',
            // A reachable console is the ability to run `op`, which is what this capability
            // claims. Without one there is no way to grant it, hence the false in the base.
            op: this._console !== null,
        };
        console.log(this._console
            ? pc.green(`[external] console channel reachable (output=${this._console.output})`)
            : pc.dim('[external] no console channel reachable, running without one'));
    }
    async buildChannel(channel) {
        if (channel.kind === 'rcon') {
            return rconConsole({
                host: this.config.host,
                port: channel.port ?? 25575,
                password: channel.password ? resolveSecret(channel.password) : '',
            });
        }
        return null;
    }
    connection() {
        return {
            host: this.config.host,
            port: this.config.port,
            version: this.config.minecraftVersion ?? undefined,
            // Per-bot auth is decided by the leased Account, not here — test-runner.ts
            // overrides this default when the account is `microsoft`.
            auth: 'offline',
        };
    }
    console() {
        return this._console;
    }
    async beforeJoin() {
        const throttle = this.config.joinThrottleMs ?? 0;
        if (throttle <= 0)
            return;
        const wait = this.lastJoinAt + throttle - Date.now();
        if (wait > 0)
            await sleep(wait);
        this.lastJoinAt = Date.now();
    }
    async teardown() {
        // No lifecycle: the tested server isn't ours to stop.
        if (this._console?.close) {
            await this._console.close();
        }
    }
}
export function externalEnvironment(config) {
    return new ExternalEnvironment(config);
}
//# sourceMappingURL=external.js.map
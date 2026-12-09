import type { SecretRef } from './config.js';
/**
 * A bot's login identity as seen by an environment and its auth plugin.
 */
export interface Account {
    username: string;
    password?: string;
    auth: 'offline' | 'microsoft';
    /** Set for `microsoft` accounts: where mineflayer should cache the device-code token. */
    microsoftCacheDir?: string;
}
/**
 * Stand-in used when an environment has no [AccountPool] of its own — a `local` bot is a
 * fresh offline-mode connection under a name the server has never seen.
 *
 * [password] is for the other case: a bot the test names itself. That bypasses the pool, so
 * nothing else knows a password for it, and the test has to bring one for the authentication
 * plugin to use.
 */
export declare function syntheticAccount(username: string, password?: string): Account;
/** A short random identity suffix. Four hex digits: long enough that two names in a run
 *  colliding is not a realistic worry, short enough to leave room under Minecraft's 16-character
 *  username limit for whatever prefix the pattern puts in front of it. */
export declare function randomSuffix(): string;
export interface AccountsConfig {
    pool?: Array<{
        username: string;
        password: SecretRef;
    }>;
    autoRegister?: {
        usernamePattern: string;
        password: SecretRef;
        max: number;
    } | null;
    microsoft?: {
        accounts: string[];
        cacheDir?: string | null;
    } | null;
}
/**
 * Leasable accounts for `external`, merged from three sources: a fixed `pool`, generated
 * `autoRegister` names, and `microsoft` accounts for an online-mode server. Accounts are leased
 * per test and returned in `finally` — see `test-runner.ts`.
 *
 * `autoRegister` has two shapes, told apart by the pattern. A numbered one (`pw_%04d`) is a
 * fixed set of slots: a name comes back to the pool when the test that held it is done, and the
 * next test gets that same account, already registered. A `%s` pattern generates a name per
 * lease and never hands it out again, so a test starts on an account the server has never seen —
 * at the price of a registration the server keeps.
 *
 * Exhausted when every pool/microsoft slot is checked out and `autoRegister` (if any) has
 * reached its `max`: `lease()` then throws rather than silently handing out an identity two
 * concurrently-connected bots would fight over.
 */
export declare class AccountPool {
    /** Queue entries keep the secret *reference*: a run that never connects a bot — a
     *  cleanup pass, a console-only ping — must not demand that the passwords be set. They
     *  are resolved in [lease], where an unset variable is a real problem. */
    private readonly queue;
    private autoRegisterIssued;
    private readonly autoRegister;
    /** Names handed out by a `%s` pattern and still checked out. Kept so [release] can tell a
     *  one-shot identity from a numbered slot without a flag on [Account] itself. */
    private readonly uniqueOut;
    /** Every declared `pool`/`microsoft` name, free or not — so a request for one by name can
     *  say whether it is taken or was never configured at all. */
    private readonly declaredNames;
    constructor(config: AccountsConfig | null | undefined);
    /** Total slots that can be checked out at once: pool + microsoft + `autoRegister`'s max.
     *  Not the number currently free. */
    capacity(): number;
    /** Leases the next free account, or the one named by [username] — a `describe.serial` block
     *  that has to run as one specific account. A name that is taken, or was never declared,
     *  throws: quietly substituting another account is how a test ends up asserting against
     *  state that belongs to somebody else. */
    lease(username?: string): Promise<Account>;
    private leaseNamed;
    /** Returns a leased account, `finally`-style. A `%s` account is dropped instead: its name is
     *  spent, and what comes back is only the slot it occupied. */
    release(account: Account): void;
}
//# sourceMappingURL=account.d.ts.map
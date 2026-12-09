import type { TestContext } from './types.js';
export type Hook = (context: TestContext) => Promise<void> | void;
type TestFn = (context: TestContext) => Promise<void>;
import type { EnvironmentCapabilities } from './environment.js';
/**
 * Filters usable from a spec file, independent of environment names.
 *
 * `requires` checks capability flags on `env.capabilities` (e.g. `console: true`, `op: true`) —
 * a value of `false` or `'none'` fails the check. `environments` checks the running
 * environment's name directly, for cases that aren't about capability but about the
 * content of a specific stand.
 */
export type RequiresMap = Partial<EnvironmentCapabilities>;
export interface TestOptions {
    requires?: RequiresMap;
    environments?: string[];
    /** Runs this many independent instances of the test concurrently, each with its own bot
     *  leased from the account pool, to exercise races between players hitting the same feature
     *  at once. One failing instance fails the whole test. Defaults to 1 (sequential, no pool
     *  requirement). Validated against the pool's capacity before any test runs. */
    concurrency?: number;
    /** This test's time limit in milliseconds, instead of the run's (`TEST_TIMEOUT`, else 30 s).
     *  For a test that legitimately takes longer, such as one that restarts the server. */
    timeout?: number;
}
interface DescribeScope {
    label: string;
    beforeHooks: Hook[];
    afterHooks: Hook[];
}
export interface TestCase {
    name: string;
    fn: TestFn;
    /** Spec-level `beforeEach` hooks in run order (outermost `describe` first). */
    beforeHooks: Hook[];
    /** Spec-level `afterEach` hooks in run order (innermost `describe` first) — already
     *  reversed at registration time, see `registerTest`. */
    afterHooks: Hook[];
    requires: RequiresMap;
    environments: string[] | null;
    concurrency: number;
    /** `options.timeout`, or null for the run's limit. */
    timeoutMs: number | null;
}
/** What a `describe.serial` block accepts beyond the usual filters. */
export interface SerialOptions extends TestOptions {
    /** Run the whole block on this pool account instead of whichever one is free. For a stand
     *  where one specific account is the one carrying the state a test needs — a permission
     *  group, a starting balance. Fails the block on an environment with no account pool. */
    account?: string;
}
/** A `describe.serial` block: its tests run in declaration order, on one player, and the block
 *  is what the runner schedules and filters — not the tests inside it. */
export interface SerialBlock {
    name: string;
    account: string | null;
    tests: TestCase[];
    requires: RequiresMap;
    environments: string[] | null;
    concurrency: number;
    /** Registered via `afterAll()`, run once per instance of this block — after its last
     *  executed test, whatever became of the rest. See `afterAll` below. */
    afterAllHooks: Hook[];
}
export type RegistryItem = {
    kind: 'test';
    testCase: TestCase;
} | {
    kind: 'serial';
    block: SerialBlock;
};
export declare const testRegistry: RegistryItem[];
export declare const scopeStack: DescribeScope[];
/** Discards whatever a previously-imported spec file registered, ready for the next one.
 *  `testRegistry`/`scopeStack` stay module-level with this per-file reset — correct only
 *  as long as one process runs one environment and files run sequentially. */
export declare function resetRegistry(): void;
export declare function test(name: string, fn: TestFn): void;
export declare function test(name: string, options: TestOptions, fn: TestFn): void;
interface DescribeApi {
    (label: string, fn: () => void): void;
    serial(label: string, fn: () => void): void;
    serial(label: string, options: SerialOptions, fn: () => void): void;
}
export declare const describe: DescribeApi;
export declare function beforeEach(hook: Hook): void;
export declare function afterEach(hook: Hook): void;
/** Registers a hook that runs exactly once per instance of the enclosing `describe.serial`
 *  block, after its last executed test — whether the block finished all its tests, stopped
 *  early on a failure/timeout/`invalidatePlayer`, or a test in it was skipped. Unlike
 *  `afterEach`, it is not called at all if the block never got its player (the initial connect
 *  failed) — nothing ran, so there is nothing to clean up.
 *
 *  Only valid inside `describe.serial`: a plain `describe`/`test` has no single
 *  block-completion moment to hang this on, since every test there gets its own bot and runs
 *  independently. A throwing hook is logged, never fatal — it must not flip an otherwise
 *  passing block into a failure. */
export declare function afterAll(hook: Hook): void;
export {};
//# sourceMappingURL=test-registry.d.ts.map
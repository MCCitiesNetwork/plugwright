export const testRegistry = [];
export const scopeStack = [{ label: '', beforeHooks: [], afterHooks: [] }];
/** The `describe.serial` block being registered, if any. Tests declared while it is set go
 *  into it instead of straight into `testRegistry`. */
let currentBlock = null;
/** Discards whatever a previously-imported spec file registered, ready for the next one.
 *  `testRegistry`/`scopeStack` stay module-level with this per-file reset — correct only
 *  as long as one process runs one environment and files run sequentially. */
export function resetRegistry() {
    testRegistry.length = 0;
    scopeStack.length = 0;
    scopeStack.push({ label: '', beforeHooks: [], afterHooks: [] });
    currentBlock = null;
}
/** Everything a registered test needs from the current `describe` scope. */
function scopedEntry(name, options) {
    const labels = scopeStack.map(s => s.label).filter(l => l);
    return {
        name: [...labels, name].join(' > '),
        beforeHooks: scopeStack.flatMap(s => s.beforeHooks),
        afterHooks: [...scopeStack].reverse().flatMap(s => s.afterHooks),
        requires: options.requires ?? {},
        environments: options.environments ?? null,
        concurrency: normalizeConcurrency(options.concurrency),
        timeoutMs: normalizeTimeout(options.timeout),
    };
}
/** A timeout must be a positive number of milliseconds; checked at registration like `concurrency`. */
function normalizeTimeout(timeout) {
    if (timeout === undefined)
        return null;
    if (!Number.isFinite(timeout) || timeout <= 0) {
        throw new Error(`Test "timeout" must be a positive number of milliseconds, got ${timeout}`);
    }
    return timeout;
}
/** `concurrency` must be a whole number of at least 1 — anything else can't be turned into a
 *  bot count. Checked at registration time so a typo fails on import, not mid-run. */
function normalizeConcurrency(concurrency) {
    if (concurrency === undefined)
        return 1;
    if (!Number.isInteger(concurrency) || concurrency < 1) {
        throw new Error(`concurrency must be a whole number >= 1, got ${concurrency}`);
    }
    return concurrency;
}
function registerTest(name, options, fn) {
    const testCase = { ...scopedEntry(name, options), fn };
    if (currentBlock) {
        // A serial block always runs its tests one after another on the same player — fanning
        // one of them out into concurrent instances makes no sense and would otherwise be
        // silently ignored (the block runner never reads a per-test concurrency), leaving
        // whoever set it wondering why nothing ran concurrently.
        if (testCase.concurrency > 1) {
            throw new Error(`test "${name}": concurrency is not supported on tests inside describe.serial ` +
                `(block "${currentBlock.name}") — set concurrency on the describe.serial block itself instead.`);
        }
        currentBlock.tests.push(testCase);
    }
    else {
        testRegistry.push({ kind: 'test', testCase });
    }
}
export function test(name, fnOrOptions, maybeFn) {
    if (typeof fnOrOptions === 'function') {
        registerTest(name, {}, fnOrOptions);
    }
    else {
        registerTest(name, fnOrOptions, maybeFn);
    }
}
function describeImpl(label, fn) {
    scopeStack.push({ label, beforeHooks: [], afterHooks: [] });
    try {
        fn();
    }
    finally {
        scopeStack.pop();
    }
}
/**
 * Registers a block whose tests run in the order they are declared, against one player that
 * stays connected for the whole block — the shape a scenario needs when one step only means
 * something after the one before it ("claim a kit, see it on cooldown, see the cooldown
 * expire"). Everything outside such a block is still an independent test with its own bot.
 *
 * The block, not the test, is what filters apply to: `requires`, `environments` and the run's
 * name filters are checked against every test in it, and one exclusion skips the whole block
 * rather than leaving a broken chain behind. A failing test skips the rest of its block for the
 * same reason — the tests after it were written to run on what it was supposed to leave.
 *
 * Plugin `beforeEach`/`afterEach` run once around the block, not around each test in it: a
 * plugin that resets an account between tests would undo exactly what the block is built on.
 * `beforeEach`/`afterEach` declared in the spec still run for every test. `afterAll()` also
 * runs once, after the block's last executed test — including when the block stopped early
 * and skipped the rest — so it is the right place for cleanup that must happen once no matter
 * how the block ended. See `afterAll` below.
 */
function serialImpl(label, optionsOrFn, maybeFn) {
    const options = typeof optionsOrFn === 'function' ? {} : optionsOrFn;
    const fn = typeof optionsOrFn === 'function' ? optionsOrFn : maybeFn;
    if (currentBlock) {
        throw new Error(`describe.serial: "${label}" is nested inside serial block "${currentBlock.name}" — a block cannot contain another`);
    }
    const labels = scopeStack.map(s => s.label).filter(l => l);
    const block = {
        name: [...labels, label].join(' > '),
        account: options.account ?? null,
        tests: [],
        requires: options.requires ?? {},
        environments: options.environments ?? null,
        concurrency: normalizeConcurrency(options.concurrency),
        afterAllHooks: [],
    };
    currentBlock = block;
    scopeStack.push({ label, beforeHooks: [], afterHooks: [] });
    try {
        fn();
    }
    finally {
        scopeStack.pop();
        currentBlock = null;
    }
    testRegistry.push({ kind: 'serial', block });
}
export const describe = Object.assign(describeImpl, { serial: serialImpl });
export function beforeEach(hook) {
    scopeStack[scopeStack.length - 1].beforeHooks.push(hook);
}
export function afterEach(hook) {
    scopeStack[scopeStack.length - 1].afterHooks.push(hook);
}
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
export function afterAll(hook) {
    if (!currentBlock) {
        throw new Error('afterAll: only valid inside describe.serial — a plain describe/test has no single block-completion event to run it on');
    }
    currentBlock.afterAllHooks.push(hook);
}
//# sourceMappingURL=test-registry.js.map
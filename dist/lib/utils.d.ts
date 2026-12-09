export declare const sleep: (ms: number, signal?: AbortSignal) => Promise<void>;
/**
 * Polls `fn` until it returns a non-undefined value, or throws on timeout.
 *
 * The deadline is checked *after* `fn` runs, never instead of it: the last thing this does
 * before giving up is look one more time. Checking the clock first discards whatever landed
 * during the final sleep, and that window is not the 50ms it looks like — a bot loading
 * chunks stalls the event loop for seconds, and when it comes back the value that would have
 * passed the poll is already there while the clock is past the deadline. That failure reads
 * as "the message arrived and the wait timed out anyway", which is exactly as confusing as
 * it sounds.
 */
export declare function poll<T>(fn: () => T | undefined | Promise<T | undefined>, options?: {
    timeout?: number;
    interval?: number;
    message?: string | (() => string);
    signal?: AbortSignal;
}): Promise<T>;
/**
 * Polls `fn` until it resolves without throwing, or the timeout elapses.
 * Useful for assertions that may not be immediately true.
 */
export declare function waitForAssertion(fn: () => Promise<void>, { timeout, interval, signal }?: {
    timeout?: number;
    interval?: number;
    signal?: AbortSignal;
}): Promise<void>;
/**
 * Polls `predicate` until it returns `true`, or the timeout elapses.
 * Useful for waiting on a condition that may not be immediately true.
 *
 * @throws {Error} if the condition is not met within the timeout.
 */
export declare function waitUntil(predicate: () => boolean | Promise<boolean>, { timeout, interval, message, signal }?: {
    timeout?: number;
    interval?: number;
    message?: string;
    signal?: AbortSignal;
}): Promise<void>;
/**
 * Asserts that `predicate` remains truthy continuously for the entire `duration`,
 * checking every `interval` ms. Fails immediately if the condition is ever false,
 * or if it never becomes true within `timeout`.
 *
 * @throws {Error} if the condition is false at any point during the stable window.
 */
export declare function waitForStable(predicate: () => boolean | Promise<boolean>, { duration, interval, timeout, message, signal }?: {
    duration?: number;
    interval?: number;
    timeout?: number;
    message?: string;
    signal?: AbortSignal;
}): Promise<void>;
/**
 * Imports a package that isn't a dependency of this one — an optional console package, a
 * third-party mode, a plugin. A plain `import()` resolves from this file, which finds
 * nothing when the runner itself is a linked checkout rather than an entry under the test
 * project's `node_modules`; the fallback resolves from the test project instead, which is
 * where the Gradle plugin installs these packages and is the runner's working directory.
 */
export declare function importOptionalPackage(name: string): Promise<any>;
//# sourceMappingURL=utils.d.ts.map
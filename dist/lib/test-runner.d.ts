import type { Session } from './session.js';
import type { PluginHost } from './plugin-host.js';
import type { BotConnectionOptions } from './environment.js';
import type { SerialBlock, TestCase } from './test-registry.js';
import type { TestResult } from './types.js';
/** Which of a `concurrency > 1` run's N instances this is, for console log labeling — without
 *  it, several instances logging the same test name at the same time is unreadable. */
export interface InstanceTag {
    index: number;
    total: number;
}
export interface RunTestCaseParams {
    file: string;
    testCase: TestCase;
    session: Session;
    plugins: PluginHost;
    connOpts: BotConnectionOptions;
    timeoutMs: number;
    /** Set when this test came from a plugin's inherited `tests`, for report labeling. */
    pluginName?: string | null;
    /** Set by `runConcurrentTestCase` on each fanned-out instance, for console log labeling. */
    instance?: InstanceTag;
}
export interface RunSerialBlockParams {
    file: string;
    block: SerialBlock;
    session: Session;
    plugins: PluginHost;
    connOpts: BotConnectionOptions;
    timeoutMs: number;
    pluginName?: string | null;
    /** Set by `runConcurrentSerialBlock` on each fanned-out instance, for console log labeling. */
    instance?: InstanceTag;
}
/**
 * Runs one standalone test case end to end: connects its own bot, builds `TestContext`, runs the
 * body, and disconnects everything it created on the way out.
 */
export declare function runTestCase(params: RunTestCaseParams): Promise<TestResult>;
/**
 * Runs `concurrency` independent instances of a test at once, each with its own bot, for the
 * race conditions a single bot can never trigger. One failing instance fails the whole result;
 * the aggregate `TestResult` carries every instance's own outcome in `instances`.
 */
export declare function runConcurrentTestCase(params: RunTestCaseParams & {
    concurrency: number;
}): Promise<TestResult>;
/**
 * Runs a `describe.serial` block: one player, one connection, its tests in declaration order.
 *
 * The block stops at the first test that fails, times out, or calls `invalidatePlayer` — every
 * test after it is reported skipped rather than failed, because what they were written against
 * is a state the block never reached. Plugin `beforeEach`/`afterEach` wrap the block, not each
 * test: a plugin that resets an account between tests would undo what the block is built on.
 * The block's own `afterAll` hooks run once after the last executed test, before the plugins'
 * `afterEach` and before the bot disconnects — but only if a test actually ran; a block that
 * never got its player has nothing to clean up.
 */
export declare function runSerialBlock(params: RunSerialBlockParams): Promise<TestResult[]>;
/**
 * Runs `concurrency` independent instances of a `describe.serial` block at once, each with its
 * own player. Each block instance still runs its own tests in order and stops on the same
 * failure/timeout/`invalidatePlayer` rules as a solo block; the N instances' results are then
 * aggregated per test position, so the report still has one row per test in the block.
 */
export declare function runConcurrentSerialBlock(params: RunSerialBlockParams & {
    concurrency: number;
}): Promise<TestResult[]>;
//# sourceMappingURL=test-runner.d.ts.map
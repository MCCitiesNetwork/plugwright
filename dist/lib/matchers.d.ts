import { Matchers } from './expect.js';
import { PlayerWrapper } from './player.js';
import { ServerWrapper } from './server.js';
import { GuiItemLocator } from './wrappers.js';
export declare class RunnerMatchers<T = unknown> extends Matchers<T> {
    constructor(actual: T, isNot?: boolean);
    /**
     * Unwraps a rejected Promise so subsequent matchers run against the error.
     */
    get rejects(): {
        toThrow: (expected?: string | RegExp) => Promise<void>;
    };
    protected pollAssertion(condition: () => boolean, passMessage: () => string, failMessage: () => string, options?: {
        timeout?: number;
        pollingRate?: number;
    }): Promise<void>;
    /**
     * Waits for the player or server console to receive a message matching the expected text or pattern.
     *
     * ### Concurrency & Isolation Guidance:
     * - **`expect(player)`**: Checks `player.messageBuffer`, which is strictly isolated per bot.
     *   Always prefer `expect(player)` when asserting on chat, notifications, or feedback addressed to a player.
     *   It is completely safe from race conditions in concurrent tests (`concurrency: N`).
     * - **`expect(server)`**: Reads `session.consoleLog`, which is a single shared stream for the entire server.
     *   In concurrent test execution (`concurrency: N`), lines from other bots appear in this log simultaneously.
     *   When asserting on server logs under concurrency, always qualify patterns with `${player.username}`
     *   (e.g. `new RegExp(`Gave 100 to ${player.username}`)`) or narrow the search window with `options.since`.
     *   For global assertions without a player identifier (e.g. `[Plugin] Reload complete`), run the test without
     *   the `concurrency` option as a standard, single-runner test.
     */
    toHaveReceivedMessage(this: RunnerMatchers<PlayerWrapper | ServerWrapper>, expectedMessage: string | RegExp, options?: {
        strict?: boolean;
        timeout?: number;
        pollingRate?: number;
        since?: number;
    }): Promise<void>;
    toContainItem(this: RunnerMatchers<PlayerWrapper>, itemName: string, options?: {
        count?: number;
        timeout?: number;
        pollingRate?: number;
    }): Promise<void>;
    toHaveLore(this: RunnerMatchers<GuiItemLocator>, expectedLore: string, options?: {
        timeout?: number;
        pollingRate?: number;
    }): Promise<void>;
    toBeNear(this: RunnerMatchers<PlayerWrapper>, x: number, y: number | undefined, z: number, options?: {
        tolerance?: number;
        timeout?: number;
    }): Promise<void>;
    toBeNearXZ(this: RunnerMatchers<PlayerWrapper>, x: number, z: number, options?: {
        tolerance?: number;
        timeout?: number;
    }): Promise<void>;
}
interface PollOptions {
    timeout?: number;
    interval?: number;
    message?: string;
}
export declare class PollMatchers<T> {
    private readonly fn;
    private readonly options;
    private readonly isNot;
    constructor(fn: () => T | Promise<T>, options?: PollOptions, isNot?: boolean);
    get not(): PollMatchers<T>;
    private pollUntilPass;
    toBe(expected: any): Promise<void>;
    toEqual(expected: any): Promise<void>;
    toBeTruthy(): Promise<void>;
    toBeFalsy(): Promise<void>;
    toBeNull(): Promise<void>;
    toBeUndefined(): Promise<void>;
    toBeDefined(): Promise<void>;
    toBeNaN(): Promise<void>;
    toBeGreaterThan(expected: number): Promise<void>;
    toBeGreaterThanOrEqual(expected: number): Promise<void>;
    toBeLessThan(expected: number): Promise<void>;
    toBeLessThanOrEqual(expected: number): Promise<void>;
    toBeCloseTo(expected: number, precision?: number): Promise<void>;
    toContain(item: any): Promise<void>;
    toContainEqual(item: any): Promise<void>;
    toHaveLength(expected: number): Promise<void>;
    toHaveProperty(keyPath: string | string[], value?: any): Promise<void>;
    toMatch(expected: string | RegExp): Promise<void>;
    toMatchObject(expected: any): Promise<void>;
    toBeInstanceOf(expected: Function): Promise<void>;
    toThrow(expected?: string | RegExp | Function): Promise<void>;
    toThrowAsync(expected?: string | RegExp | Function): Promise<void>;
}
interface PollOptionsForExpect {
    timeout?: number;
    interval?: number;
    message?: string;
}
interface ExpectFunction {
    <T>(target: T): RunnerMatchers<T>;
    poll: <T>(fn: () => T | Promise<T>, options?: PollOptionsForExpect) => PollMatchers<T>;
}
export declare const expect: ExpectFunction;
export {};
//# sourceMappingURL=matchers.d.ts.map
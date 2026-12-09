export declare class Matchers<T = unknown> {
    protected actual: T;
    protected isNot: boolean;
    constructor(actual: T, isNot?: boolean);
    get not(): this;
    protected _assert(condition: boolean, passMessage: string, failMessage: string): void;
    toBe(expected: any): void;
    toEqual(expected: any): void;
    toBeTruthy(): void;
    toBeFalsy(): void;
    toBeNull(): void;
    toBeUndefined(): void;
    toBeDefined(): void;
    toBeNaN(): void;
    toBeGreaterThan(this: Matchers<number>, expected: number): void;
    toBeGreaterThanOrEqual(this: Matchers<number>, expected: number): void;
    toBeLessThan(this: Matchers<number>, expected: number): void;
    toBeLessThanOrEqual(this: Matchers<number>, expected: number): void;
    toBeCloseTo(this: Matchers<number>, expected: number, precision?: number): void;
    toContain(item: any): void;
    toContainEqual(item: any): void;
    toHaveLength(expected: number): void;
    toHaveProperty(keyPath: string | string[], value?: any): void;
    toMatch(expected: string | RegExp): void;
    toMatchObject(expected: any): void;
    private _checkThrow;
    toThrow(expected?: string | RegExp | Function): void;
    toThrowAsync(expected?: string | RegExp | Function): Promise<void>;
    toBeInstanceOf(expected: Function): void;
    protected _deepEqual(a: any, b: any): boolean;
    protected _contains(container: any, item: any): boolean;
    protected _hasProperty(obj: any, keyPath: string | string[]): boolean;
    protected _getProperty(obj: any, keyPath: string | string[]): any;
    protected _matchObject(actual: any, expected: any): boolean;
}
export declare function expect<T>(actual: T): Matchers<T>;
//# sourceMappingURL=expect.d.ts.map
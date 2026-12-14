class AssertionError extends Error {
    constructor(message) {
        super(message);
        this.name = 'AssertionError';
    }
}
export class Matchers {
    constructor(actual, isNot = false) {
        this.actual = actual;
        this.isNot = isNot;
    }
    get not() {
        return new this.constructor(this.actual, !this.isNot);
    }
    _assert(condition, passMessage, failMessage) {
        const shouldPass = this.isNot ? !condition : condition;
        if (!shouldPass) {
            throw new AssertionError(this.isNot ? passMessage : failMessage);
        }
    }
    toBe(expected) {
        const pass = Object.is(this.actual, expected);
        this._assert(pass, `Expected value not to be ${expected}, but it was`, `Expected ${this.actual} to be ${expected}`);
    }
    toEqual(expected) {
        const pass = this._deepEqual(this.actual, expected);
        this._assert(pass, `Expected value not to equal ${JSON.stringify(expected)}, but it did`, `Expected ${JSON.stringify(this.actual)} to equal ${JSON.stringify(expected)}`);
    }
    toBeTruthy() {
        this._assert(!!this.actual, `Expected value not to be truthy, but it was ${this.actual}`, `Expected ${this.actual} to be truthy`);
    }
    toBeFalsy() {
        this._assert(!this.actual, `Expected value not to be falsy, but it was ${this.actual}`, `Expected ${this.actual} to be falsy`);
    }
    toBeNull() {
        this._assert(this.actual === null, `Expected value not to be null, but it was`, `Expected ${this.actual} to be null`);
    }
    toBeUndefined() {
        this._assert(this.actual === undefined, `Expected value not to be undefined, but it was`, `Expected ${this.actual} to be undefined`);
    }
    toBeDefined() {
        this._assert(this.actual !== undefined, `Expected value to be undefined, but it was ${this.actual}`, `Expected value to be defined`);
    }
    toBeNaN() {
        this._assert(Number.isNaN(this.actual), `Expected value not to be NaN, but it was`, `Expected ${this.actual} to be NaN`);
    }
    toBeGreaterThan(expected) {
        this._assert(this.actual > expected, `Expected ${this.actual} not to be greater than ${expected}`, `Expected ${this.actual} to be greater than ${expected}`);
    }
    toBeGreaterThanOrEqual(expected) {
        this._assert(this.actual >= expected, `Expected ${this.actual} not to be greater than or equal to ${expected}`, `Expected ${this.actual} to be greater than or equal to ${expected}`);
    }
    toBeLessThan(expected) {
        this._assert(this.actual < expected, `Expected ${this.actual} not to be less than ${expected}`, `Expected ${this.actual} to be less than ${expected}`);
    }
    toBeLessThanOrEqual(expected) {
        this._assert(this.actual <= expected, `Expected ${this.actual} not to be less than or equal to ${expected}`, `Expected ${this.actual} to be less than or equal to ${expected}`);
    }
    toBeCloseTo(expected, precision = 2) {
        const pass = Math.abs(this.actual - expected) < Math.pow(10, -precision) / 2;
        this._assert(pass, `Expected ${this.actual} not to be close to ${expected}`, `Expected ${this.actual} to be close to ${expected}`);
    }
    toContain(item) {
        const pass = this._contains(this.actual, item);
        this._assert(pass, `Expected ${JSON.stringify(this.actual)} not to contain ${JSON.stringify(item)}`, `Expected ${JSON.stringify(this.actual)} to contain ${JSON.stringify(item)}`);
    }
    toContainEqual(item) {
        if (Array.isArray(this.actual)) {
            const pass = this.actual.some((element) => this._deepEqual(element, item));
            this._assert(pass, `Expected array not to contain equal value ${JSON.stringify(item)}`, `Expected array to contain equal value ${JSON.stringify(item)}`);
        }
        else {
            this.toContain(item);
        }
    }
    toHaveLength(expected) {
        const actualLength = this.actual?.length;
        this._assert(actualLength === expected, `Expected length not to be ${expected}, but it was`, `Expected length to be ${expected}, but got ${actualLength}`);
    }
    toHaveProperty(keyPath, value) {
        const hasProperty = this._hasProperty(this.actual, keyPath);
        if (value !== undefined) {
            const actualValue = this._getProperty(this.actual, keyPath);
            const pass = hasProperty && this._deepEqual(actualValue, value);
            this._assert(pass, `Expected not to have property ${keyPath} with value ${JSON.stringify(value)}`, `Expected to have property ${keyPath} with value ${JSON.stringify(value)}, but got ${JSON.stringify(actualValue)}`);
        }
        else {
            this._assert(hasProperty, `Expected not to have property ${keyPath}`, `Expected to have property ${keyPath}`);
        }
    }
    toMatch(expected) {
        const regex = expected instanceof RegExp ? expected : new RegExp(expected);
        this._assert(regex.test(this.actual), `Expected "${this.actual}" not to match ${regex}`, `Expected "${this.actual}" to match ${regex}`);
    }
    toMatchObject(expected) {
        const pass = this._matchObject(this.actual, expected);
        this._assert(pass, `Expected object not to match ${JSON.stringify(expected)}`, `Expected ${JSON.stringify(this.actual)} to match object ${JSON.stringify(expected)}`);
    }
    _checkThrow(didThrow, thrownError, expected, isAsync) {
        const typeStr = isAsync ? 'async function' : 'function';
        if (!didThrow) {
            this._assert(false, '', `Expected ${typeStr} to throw an error, but it did not`);
            return;
        }
        if (expected === undefined) {
            this._assert(didThrow, `Expected ${typeStr} not to throw`, '');
        }
        else {
            const message = (thrownError && typeof thrownError === 'object' && 'message' in thrownError)
                ? String(thrownError.message)
                : String(thrownError);
            if (typeof expected === 'string') {
                this._assert(message.includes(expected), `Expected error not to include "${expected}"`, `Expected error to include "${expected}", but got "${message}"`);
            }
            else if (expected instanceof RegExp) {
                this._assert(expected.test(message), `Expected error not to match ${expected}`, `Expected error to match ${expected}, but got "${message}"`);
            }
            else if (typeof expected === 'function') {
                this._assert(thrownError instanceof expected, `Expected error not to be instance of ${expected.name}`, `Expected error to be instance of ${expected.name}`);
            }
        }
    }
    toThrow(expected) {
        if (typeof this.actual !== 'function') {
            throw new AssertionError('Expected value to be a function');
        }
        let didThrow = false;
        let thrownError;
        try {
            this.actual();
        }
        catch (error) {
            didThrow = true;
            thrownError = error;
        }
        this._checkThrow(didThrow, thrownError, expected, false);
    }
    async toThrowAsync(expected) {
        if (typeof this.actual !== 'function') {
            throw new AssertionError('Expected value to be a function');
        }
        let didThrow = false;
        let thrownError;
        try {
            await this.actual();
        }
        catch (error) {
            didThrow = true;
            thrownError = error;
        }
        this._checkThrow(didThrow, thrownError, expected, true);
    }
    toBeInstanceOf(expected) {
        this._assert(this.actual instanceof expected, `Expected value not to be instance of ${expected.name}`, `Expected value to be instance of ${expected.name}`);
    }
    _deepEqual(a, b) {
        if (a === b)
            return true;
        if (a == null || b == null)
            return false;
        if (a.constructor !== b.constructor)
            return false;
        if (a instanceof Date)
            return a.getTime() === b.getTime();
        if (a instanceof RegExp)
            return a.toString() === b.toString();
        if (Array.isArray(a)) {
            if (a.length !== b.length)
                return false;
            return a.every((val, idx) => this._deepEqual(val, b[idx]));
        }
        if (typeof a === 'object') {
            const keysA = Object.keys(a);
            const keysB = Object.keys(b);
            if (keysA.length !== keysB.length)
                return false;
            return keysA.every(key => this._deepEqual(a[key], b[key]));
        }
        return false;
    }
    _contains(container, item) {
        if (typeof container === 'string') {
            return container.includes(item);
        }
        if (Array.isArray(container)) {
            return container.includes(item);
        }
        if (container instanceof Set || container instanceof Map) {
            return container.has(item);
        }
        if (typeof container === 'object' && container !== null) {
            return item in container;
        }
        return false;
    }
    _hasProperty(obj, keyPath) {
        const keys = Array.isArray(keyPath) ? keyPath : keyPath.split('.');
        let current = obj;
        for (const key of keys) {
            if (current == null || !(key in current)) {
                return false;
            }
            current = current[key];
        }
        return true;
    }
    _getProperty(obj, keyPath) {
        const keys = Array.isArray(keyPath) ? keyPath : keyPath.split('.');
        let current = obj;
        for (const key of keys) {
            if (current == null)
                return undefined;
            current = current[key];
        }
        return current;
    }
    _matchObject(actual, expected) {
        if (expected == null || typeof expected !== 'object') {
            return this._deepEqual(actual, expected);
        }
        if (actual == null || typeof actual !== 'object') {
            return false;
        }
        for (const key in expected) {
            if (!this._matchObject(actual[key], expected[key])) {
                return false;
            }
        }
        return true;
    }
}
export function expect(actual) {
    return new Matchers(actual);
}
//# sourceMappingURL=expect.js.map
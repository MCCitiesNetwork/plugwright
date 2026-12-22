import assert from 'node:assert/strict';
import { test } from 'node:test';
import { expect } from '../lib/matchers.js';
import { PlayerWrapper } from '../lib/player.js';
import { ServerWrapper } from '../lib/server.js';
import { MessageBuffer } from '../lib/session.js';
import type { GuiItemLocator } from '../lib/wrappers.js';

/** How long an assertion under test watches, and when the late change lands inside that. */
const WATCH = 400;
const LATE = 100;
/** A timer may fire a millisecond before Date.now() agrees that it is due. */
const TIMER_SLACK = 5;

/** A real PlayerWrapper around the few parts of a bot the matchers read. */
function fakePlayer() {
    const items: { name: string; count: number }[] = [];
    const position = { x: 100, y: 64, z: 100 };
    const bot = { username: 'tester', inventory: { items: () => items }, entity: { position }, on() {}, once() {} };
    const player = new PlayerWrapper(bot as any, {} as any, {} as any);
    return { player, items, position };
}

function fakeServer() {
    const consoleLog = new MessageBuffer();
    const session = { consoleLog, env: { id: 'fake', capabilities: { consoleOutput: 'full' } } };
    return { server: new ServerWrapper(session as any), consoleLog };
}

function fakeLocator() {
    const state = { lore: '' };
    return { locator: { loreText: () => state.lore } as unknown as GuiItemLocator, state };
}

async function elapsed(run: () => Promise<void>): Promise<number> {
    const start = Date.now();
    await run();
    return Date.now() - start;
}

interface Case {
    name: string;
    /** Returns the negated assertion, and the change that makes its condition true. */
    setUp(): { check: (options?: { timeout?: number }) => Promise<void>; happen: () => void; undo: () => void };
    failure: RegExp;
}

const cases: Case[] = [
    {
        name: 'toHaveReceivedMessage on a player',
        setUp() {
            const { player } = fakePlayer();
            return {
                check: options => expect(player).not.toHaveReceivedMessage('late', options),
                happen: () => player.messageBuffer.push('a late line'),
                undo: () => player.clearMessages(),
            };
        },
        failure: /NOT to receive message matching "late", but received: "a late line"/,
    },
    {
        name: 'toHaveReceivedMessage on the server',
        setUp() {
            const { server, consoleLog } = fakeServer();
            return {
                check: options => expect(server).not.toHaveReceivedMessage(/late/, options),
                happen: () => consoleLog.push('a late line'),
                undo: () => consoleLog.clear(),
            };
        },
        failure: /NOT to receive message matching "\/late\/", but received: "a late line"/,
    },
    {
        name: 'toContainItem',
        setUp() {
            const { player, items } = fakePlayer();
            return {
                check: options => expect(player).not.toContainItem('diamond', options),
                happen: () => { items.push({ name: 'diamond', count: 1 }); },
                undo: () => { items.length = 0; },
            };
        },
        failure: /NOT to contain "diamond"/,
    },
    {
        name: 'toHaveLore',
        setUp() {
            const { locator, state } = fakeLocator();
            return {
                check: options => expect(locator).not.toHaveLore('late', options),
                happen: () => { state.lore = 'late lore'; },
                undo: () => { state.lore = ''; },
            };
        },
        failure: /NOT to have lore containing "late"/,
    },
    {
        name: 'toBeNear',
        setUp() {
            const { player, position } = fakePlayer();
            return {
                check: options => expect(player).not.toBeNear(0, 64, 0, options),
                happen: () => { position.x = 0; position.z = 0; },
                undo: () => { position.x = 100; position.z = 100; },
            };
        },
        failure: /NOT to be near \(0, 64, 0\)/,
    },
    {
        name: 'toBeNearXZ',
        setUp() {
            const { player, position } = fakePlayer();
            return {
                check: options => expect(player).not.toBeNearXZ(0, 0, options),
                happen: () => { position.x = 0; position.z = 0; },
                undo: () => { position.x = 100; position.z = 100; },
            };
        },
        failure: /NOT to be near \(0, \*, 0\)/,
    },
];

for (const { name, setUp, failure } of cases) {
    test(`not.${name} with a timeout fails as soon as the condition becomes true`, async () => {
        const { check, happen } = setUp();
        setTimeout(happen, LATE);
        // Far longer than the test should take, so waiting it out is told apart from failing at once.
        const took = await elapsed(() => assert.rejects(check({ timeout: 5000 }), failure));
        assert.ok(took < 2500, `failed only after ${took}ms`);
    });

    test(`not.${name} with a timeout passes once the whole of it has gone by`, async () => {
        const { check } = setUp();
        const took = await elapsed(() => check({ timeout: WATCH }));
        assert.ok(took >= WATCH - TIMER_SLACK, `passed after only ${took}ms`);
    });

    test(`not.${name} with a timeout of 0 looks once`, async () => {
        const { check, happen } = setUp();
        await check({ timeout: 0 });
        happen();
        await assert.rejects(check({ timeout: 0 }), failure);
    });

    test(`not.${name} without a timeout passes at once when the condition is false`, async () => {
        const { check } = setUp();
        const took = await elapsed(() => check());
        assert.ok(took < WATCH, `passed only after ${took}ms`);
    });

    test(`not.${name} without a timeout waits for a true condition to clear`, async () => {
        const { check, happen, undo } = setUp();
        happen();
        setTimeout(undo, LATE);
        await check();
    });
}

test('a change during the final wait still fails a negated assertion', async () => {
    const { player } = fakePlayer();
    setTimeout(() => player.messageBuffer.push('late'), LATE);
    await assert.rejects(expect(player).not.toHaveReceivedMessage('late', { timeout: WATCH, pollingRate: 10_000 }));
});

test('a negated assertion does not outlast its timeout by a long polling rate', async () => {
    const { player } = fakePlayer();
    const took = await elapsed(() =>
        expect(player).not.toHaveReceivedMessage('late', { timeout: LATE, pollingRate: 2000 }));
    assert.ok(took < 1000, `took ${took}ms`);
});

test('a plain assertion still passes as soon as the message arrives', async () => {
    const { player } = fakePlayer();
    setTimeout(() => player.messageBuffer.push('late'), LATE);
    const took = await elapsed(() => expect(player).toHaveReceivedMessage('late', { timeout: 5000 }));
    assert.ok(took < 2500, `passed only after ${took}ms`);
});

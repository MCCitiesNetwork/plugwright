import assert from 'node:assert/strict';
import { EventEmitter } from 'node:events';
import { test } from 'node:test';
import type { Environment } from '../lib/environment.js';
import { ServerWrapper } from '../lib/server.js';
import { Session } from '../lib/session.js';

/** A session with one connected bot, recording the order of what happens to bot and server. */
function restartable() {
    const events: string[] = [];
    const env = {
        id: 'fake',
        capabilities: { console: true, consoleOutput: 'full', op: true, restart: true },
        console: () => null,
        async restart(whileStopped?: () => Promise<void>) {
            events.push('server stopped');
            await whileStopped?.();
            events.push('server started');
        },
    } as unknown as Environment;
    const session = new Session(env);
    const bot = Object.assign(new EventEmitter(), {
        username: 'tester',
        quit() {
            events.push('bot quit');
            bot.emit('end', 'quit');
        },
    });
    session.bots.push(bot as any);
    return { server: new ServerWrapper(session), events };
}

test('restart disconnects the bots before it stops the server', async () => {
    const { server, events } = restartable();
    await server.restart();
    assert.deepEqual(events, ['bot quit', 'server stopped', 'server started']);
});

test('restart with keepPlayers leaves disconnecting the bots to the server', async () => {
    const { server, events } = restartable();
    await server.restart({ keepPlayers: true, whileStopped: async () => { events.push('while stopped'); } });
    assert.deepEqual(events, ['server stopped', 'while stopped', 'server started']);
});

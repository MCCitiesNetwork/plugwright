import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import type { AddressInfo } from 'node:net';
import { join } from 'node:path';
import { test } from 'node:test';
import { LocalEnvironment } from '../lib/environments/local.js';
import { Session } from '../lib/session.js';

// npm runs scripts in the package's directory; tsc does not copy the fixture beside this file.
const FAKE_SERVER = join(process.cwd(), 'test', 'fixtures', 'fake-server.mjs');

function freePort(): Promise<number> {
    return new Promise(resolve => {
        const probe = createServer().listen(0, '127.0.0.1', () => {
            const { port } = probe.address() as AddressInfo;
            probe.close(() => resolve(port));
        });
    });
}

/** A local environment whose "java" is node running the fake server. */
async function fakeLocal(fakeEnv: Record<string, string>) {
    const rconPort = await freePort();
    process.env.FAKE_RCON_PORT = String(rconPort);
    delete process.env.FAKE_TICK_AFTER;
    Object.assign(process.env, fakeEnv);
    const environment = new LocalEnvironment({
        javaPath: process.execPath, jvmArgs: [FAKE_SERVER], serverJar: 'server.jar', serverDir: process.cwd(),
        host: '127.0.0.1', rconPort,
    } as any);
    // They end this process when its stdin closes, which is right for a run and wrong for a test.
    (environment as any)._installProcessGuards = () => {};
    return { environment, session: new Session(environment) };
}

test('setup waits until the server answers a command, and no longer', async () => {
    const { environment, session } = await fakeLocal({ FAKE_TICK_AFTER: '700' });
    try {
        const start = Date.now();
        await environment.setup(session);
        const took = Date.now() - start;
        assert.ok(session.consoleLog.some(line => line.includes('answered a command')), 'no command was answered');
        assert.ok(took < 2500, `took ${took}ms`);
    } finally {
        await environment.teardown();
    }
});

test('setup fails at once when the server exits before it is ready', async () => {
    const { environment, session } = await fakeLocal({});
    const start = Date.now();
    await assert.rejects(environment.setup(session), /exited with code 1 before becoming ready/);
    assert.ok(Date.now() - start < 2500);
});

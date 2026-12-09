import type { PluginTestRef } from './plugin.js';
import type { Session } from './session.js';
import type { PlayerWrapper } from './player.js';
import type { Environment } from './environment.js';
import type { Account } from './account.js';
import type { TestContext } from './types.js';
import type { PluginConfig } from './config.js';
/**
 * Owns every loaded `PlugwrightPlugin`: hooks fired around each test, matchers merged into
 * `RunnerMatchers`, fixtures merged into `TestContext`, and inherited test files. One
 * instance per session.
 */
export declare class PluginHost {
    private readonly plugins;
    load(configs: PluginConfig[]): Promise<void>;
    get names(): string[];
    /** Merges declared matchers into the shared `RunnerMatchers` prototype. Must run before
     *  the first spec file is imported — `expect(x).foo()` looks the matcher up on the
     *  prototype at call time, not at registration time. */
    registerMatchers(): void;
    setup(session: Session): Promise<void>;
    onPlayerCreate(player: PlayerWrapper, ctx: {
        account: Account;
        env: Environment;
    }): Promise<void>;
    beforeEach(ctx: TestContext): Promise<void>;
    /** Runs in reverse plugin order, mirroring the LIFO shape of afterEach hooks elsewhere.
     *  Errors are logged, not thrown — a plugin's own afterEach hiccup shouldn't flip an
     *  otherwise-passing test's result. */
    afterEach(ctx: TestContext): Promise<void>;
    extendContext(ctx: TestContext): void;
    /** Inherited test files for the given mode, across every plugin with `inheritTests`
     *  enabled. `findSpecFiles` never sees these — it skips `node_modules` — so this is the
     *  only way a plugin's own tests run. */
    testFiles(mode: PluginTestRef['mode']): {
        file: string;
        pluginName: string;
    }[];
    runCleanup(session: Session): Promise<void>;
    teardown(): Promise<void>;
}
//# sourceMappingURL=plugin-host.d.ts.map
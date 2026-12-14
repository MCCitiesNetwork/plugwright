import { ItemWrapper, LiveGuiHandle, GuiItemLocator } from './lib/wrappers.js';
import { externalEnvironment } from './lib/environments/external.js';
import { PlayerWrapper } from './lib/player.js';
import type { RunnerConfig } from './lib/config.js';
export { ItemWrapper, LiveGuiHandle, GuiItemLocator };
export { PlayerWrapper };
export { ServerWrapper } from './lib/server.js';
export { test, describe, beforeEach, afterEach, afterAll } from './lib/test-registry.js';
export type { TestOptions, TestCase, SerialOptions, SerialBlock, RequiresMap } from './lib/test-registry.js';
export { expect } from './lib/matchers.js';
export { loadRunnerConfig, resolveSecret, isSecretRef } from './lib/config.js';
export type { RunnerConfig, EnvironmentConfig, TestsConfig, LocalEnvironmentConfig, SecretRef, PluginConfig } from './lib/config.js';
export type { TestContext, TestResult } from './lib/types.js';
export type { Environment, EnvironmentCapabilities, BotConnectionOptions } from './lib/environment.js';
export type { ServerConsole } from './lib/console.js';
export { Session } from './lib/session.js';
export { PluginHost } from './lib/plugin-host.js';
export { definePlugin, PLUGIN_API_VERSION } from './lib/plugin.js';
export type { PlugwrightPlugin, SessionContext, CleanupContext, PluginTestRef, MatcherFn } from './lib/plugin.js';
export { AccountPool } from './lib/account.js';
export type { Account, AccountsConfig } from './lib/account.js';
export { externalEnvironment };
export type { ExternalEnvironmentConfig, ExternalConsoleChannelConfig } from './lib/environments/external.js';
export { rconConsole, RconConnection } from './lib/rcon/index.js';
export type { RconConsoleConfig } from './lib/rcon/index.js';
export declare function runTestSession(config?: RunnerConfig): Promise<void>;
export { sleep, poll, waitForAssertion, waitUntil, waitForStable } from './lib/utils.js';
/**
 * `--ping`: connects to the environment, probes its declared console channel(s), and — if the
 * environment has an account pool — leases one account and checks that it authenticates. No
 * spec files run. Exits non-zero (after a readable diagnosis) on any problem, so it's safe to
 * gate a build on.
 */
export declare function runPingSession(config?: RunnerConfig): Promise<void>;
//# sourceMappingURL=runner.d.ts.map
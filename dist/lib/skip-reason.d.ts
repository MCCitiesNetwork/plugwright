import type { Environment } from './environment.js';
import type { RequiresMap } from './test-registry.js';
/** Capability keys from a `requires` map that `env` does not actually satisfy. A value of
 *  `false`, `'none'`, or an absent key all count as unmet.
 *
 *  `{ consoleOutput: 'full' }` demands one specific value instead — for a test that
 *  reads the server log, which a console answering only its own commands cannot provide even
 *  though it satisfies plain `console: true`. */
export declare function missingCapabilities(env: Environment, required: RequiresMap): string[];
/** The two `TestOptions` fields a test itself declares — `environments` and `requires` —
 *  checked against the running environment. Name filters (`tests.names`/`exclude`) stay local
 *  to `runFile`: they're a run-level concern, not part of what a test declares. */
export declare function skipReasonForOptions(env: Environment, environmentName: string, requires: RequiresMap, environments: string[] | null): string | null;
//# sourceMappingURL=skip-reason.d.ts.map
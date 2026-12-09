/** Config layouts this runner understands. */
export declare const SUPPORTED_CONFIG_VERSION = 1;
/** Default file consulted when no --config flag is given. */
export declare const DEFAULT_CONFIG_FILENAME = "plugwright.config.json";
/** A secret is transported as a pointer; the value is read here, at run time. */
export type SecretRef = {
    from: 'env';
    name: string;
} | {
    from: 'file';
    path: string;
} | {
    from: 'systemProperty';
    name: string;
};
export interface RuntimeRef {
    /** npm package exporting the environment factory. */
    package: string;
    /** Named export holding the factory; the default export when omitted. */
    export?: string;
}
export interface EnvironmentConfig {
    /** Environment name, used in logs and report file names. */
    name: string;
    /** Mode id: `local`, `external`, or one contributed by a third-party module. */
    mode: string;
    /** Where to load a non-built-in environment implementation from. */
    runtime?: RuntimeRef | null;
    /** Mode-specific settings; interpreted by the environment implementation. */
    config: Record<string, unknown>;
}
export interface TestsConfig {
    /** Directory scanned for compiled spec files. Defaults to the working directory. */
    dir?: string | null;
    /** Only run spec files matching these substrings. */
    include?: string[] | null;
    /** Skip spec files matching these substrings. */
    exclude?: string[] | null;
    /** Only run tests whose name contains one of these substrings. */
    names?: string[] | null;
    /** Per-test timeout; falls back to TEST_TIMEOUT and then to 30s. */
    timeoutMs?: number | null;
}
export interface ReportsConfig {
    /** Path to write the machine-readable JSON report to. Omitted means "don't write one". */
    json?: string | null;
    /** Path to write the JUnit XML report to. Omitted means "don't write one". */
    junit?: string | null;
}
export interface PluginConfig {
    /** npm package name, or a resolvable path to a local plugin module. The default export
     *  must implement `PlugwrightPlugin`. */
    specifier: string;
    options?: Record<string, unknown>;
    /** Set false to load the plugin's hooks/matchers without pulling in its `tests`. */
    inheritTests?: boolean;
}
export interface RunnerConfig {
    version: number;
    environment: EnvironmentConfig;
    tests: TestsConfig;
    reports?: ReportsConfig | null;
    plugins?: PluginConfig[] | null;
}
/** Settings of the built-in `local` mode, which spawns its own Paper server. */
export interface LocalEnvironmentConfig {
    serverJar: string;
    serverDir: string;
    javaPath: string;
    jvmArgs: string[];
    minecraftVersion?: string | null;
    host?: string | null;
    port?: number | null;
    rconPort?: number | null;
    rconPassword?: string | null;
}
/**
 * Resolves the configuration for this run.
 *
 * Order: `--config <file>`, then `plugwright.config.json` in the working directory,
 * then the legacy environment variables.
 */
export declare function loadRunnerConfig(argv?: string[]): RunnerConfig;
/** True when [value] is a secret pointer rather than a plain value. */
export declare function isSecretRef(value: unknown): value is SecretRef;
/**
 * Reads the value a [SecretRef] points at. Config files carry references, so a password
 * never ends up in the Gradle configuration cache or in a build artifact.
 */
export declare function resolveSecret(ref: SecretRef): string;
//# sourceMappingURL=config.d.ts.map
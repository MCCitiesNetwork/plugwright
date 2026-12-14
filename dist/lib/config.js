import { readFileSync } from 'fs';
import { isAbsolute, resolve } from 'path';
/** Config layouts this runner understands. */
export const SUPPORTED_CONFIG_VERSION = 1;
/** Default file consulted when no --config flag is given. */
export const DEFAULT_CONFIG_FILENAME = 'plugwright.config.json';
/**
 * Reads `--config <path>` / `--config=<path>` from the given arguments.
 */
function readConfigFlag(argv) {
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === '--config') {
            const value = argv[i + 1];
            if (!value || value.startsWith('-')) {
                throw new Error('--config requires a path to a configuration file');
            }
            return value;
        }
        if (arg.startsWith('--config=')) {
            return arg.slice('--config='.length);
        }
    }
    return null;
}
function readConfigFile(path) {
    let raw;
    try {
        raw = readFileSync(path, 'utf8');
    }
    catch (error) {
        throw new Error(`Cannot read plugwright config at ${path}: ${error.message}`);
    }
    let parsed;
    try {
        parsed = JSON.parse(raw);
    }
    catch (error) {
        throw new Error(`Invalid JSON in plugwright config at ${path}: ${error.message}`);
    }
    if (typeof parsed.version !== 'number') {
        throw new Error(`Plugwright config at ${path} has no "version" field`);
    }
    if (parsed.version > SUPPORTED_CONFIG_VERSION) {
        throw new Error(`Plugwright config at ${path} is version ${parsed.version}, this runner supports up to ` +
            `${SUPPORTED_CONFIG_VERSION}. Update @plugwright/runner in your test project.`);
    }
    if (!parsed.environment || typeof parsed.environment.mode !== 'string') {
        throw new Error(`Plugwright config at ${path} has no "environment.mode"`);
    }
    parsed.tests = parsed.tests ?? {};
    parsed.reports = parsed.reports ?? {};
    parsed.plugins = parsed.plugins ?? [];
    return parsed;
}
function splitFilter(value) {
    if (!value)
        return null;
    const parts = value.split(',').map(part => part.trim()).filter(part => part !== '');
    return parts.length > 0 ? parts : null;
}
/**
 * Pre-3.0 transport: five flat environment variables set by the Gradle plugin.
 * Kept so an older plugin keeps working with a newer runner.
 */
function configFromEnvironment() {
    const { SERVER_JAR, SERVER_DIR, JAVA_PATH, JVM_ARGS, MC_VERSION } = process.env;
    if (!SERVER_JAR || !SERVER_DIR || !JAVA_PATH) {
        throw new Error('No configuration found. Pass --config <file>, or set SERVER_JAR, SERVER_DIR and JAVA_PATH.');
    }
    return {
        version: SUPPORTED_CONFIG_VERSION,
        environment: {
            name: 'local',
            mode: 'local',
            config: {
                serverJar: SERVER_JAR,
                serverDir: SERVER_DIR,
                javaPath: JAVA_PATH,
                jvmArgs: (JVM_ARGS ?? '').split(' ').filter(arg => arg.trim() !== ''),
                minecraftVersion: MC_VERSION ?? null,
                host: 'localhost',
                port: 25565,
            },
        },
        tests: {
            dir: null,
            include: splitFilter(process.env.TEST_FILES),
            names: splitFilter(process.env.TEST_NAMES),
            exclude: null,
            timeoutMs: null,
        },
    };
}
/**
 * Resolves the configuration for this run.
 *
 * Order: `--config <file>`, then `plugwright.config.json` in the working directory,
 * then the legacy environment variables.
 */
export function loadRunnerConfig(argv = process.argv.slice(2)) {
    const flagPath = readConfigFlag(argv);
    return flagPath
        ? readConfigFile(isAbsolute(flagPath) ? flagPath : resolve(process.cwd(), flagPath))
        : loadDefaultOrLegacyConfig();
}
function loadDefaultOrLegacyConfig() {
    const defaultPath = resolve(process.cwd(), DEFAULT_CONFIG_FILENAME);
    try {
        readFileSync(defaultPath);
        return readConfigFile(defaultPath);
    }
    catch {
        return configFromEnvironment();
    }
}
/** True when [value] is a secret pointer rather than a plain value. */
export function isSecretRef(value) {
    return typeof value === 'object' && value !== null && typeof value.from === 'string';
}
/**
 * Reads the value a [SecretRef] points at. Config files carry references, so a password
 * never ends up in the Gradle configuration cache or in a build artifact.
 */
export function resolveSecret(ref) {
    switch (ref.from) {
        case 'env': {
            const value = process.env[ref.name];
            if (value === undefined) {
                throw new Error(`Secret unavailable: environment variable ${ref.name} is not set`);
            }
            return value;
        }
        case 'file': {
            try {
                return readFileSync(ref.path, 'utf8').split(/\r?\n/)[0];
            }
            catch (error) {
                throw new Error(`Secret unavailable: cannot read ${ref.path}: ${error.message}`);
            }
        }
        case 'systemProperty':
            throw new Error(`Secret unavailable: "${ref.name}" is a JVM system property, which the runner cannot read. ` +
                'Use an environment variable or a file instead.');
        default:
            throw new Error(`Unknown secret source: ${JSON.stringify(ref)}`);
    }
}
//# sourceMappingURL=config.js.map
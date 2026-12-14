import type { ServerConsole } from '../console.js';
import { RconConnection } from './connection.js';
export interface RconConsoleConfig {
    host: string;
    port: number;
    password: string;
}
/**
 * `ServerConsole` over RCON.
 */
export declare function rconConsole(config: RconConsoleConfig): ServerConsole;
export { RconConnection };
//# sourceMappingURL=index.d.ts.map
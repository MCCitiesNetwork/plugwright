import type { Environment } from '../environment.js';
import type { SecretRef } from '../config.js';
import type { AccountsConfig } from '../account.js';
export interface ExternalConsoleChannelConfig {
    kind: 'rcon';
    port?: number;
    password?: SecretRef;
}
export interface ExternalEnvironmentConfig {
    host: string;
    port: number;
    minecraftVersion?: string | null;
    joinThrottleMs?: number | null;
    console?: ExternalConsoleChannelConfig[] | null;
    accounts?: AccountsConfig | null;
}
export declare function externalEnvironment(config: ExternalEnvironmentConfig): Environment;
//# sourceMappingURL=external.d.ts.map
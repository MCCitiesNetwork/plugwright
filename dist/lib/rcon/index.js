import { RconConnection } from './connection.js';
/**
 * `ServerConsole` over RCON.
 */
export function rconConsole(config) {
    const connection = new RconConnection(config.host, config.port, config.password);
    return {
        output: 'responses',
        async probe() {
            try {
                await connection.ensureConnected();
                return true;
            }
            catch (err) {
                throw err;
            }
        },
        async execute(cmd, timeoutMs = 5000) {
            return connection.executeAndWait(cmd, timeoutMs);
        },
        close() {
            connection.disconnect();
        }
    };
}
export { RconConnection };
//# sourceMappingURL=index.js.map
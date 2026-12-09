/**
 * One authenticated RCON connection: connects and authenticates lazily on first use,
 * reassembles the length-prefixed packet stream, and matches responses back to callers by
 * request id. Reconnects on the next call after the socket closes — an RCON server dropping
 * an idle connection is normal, not a hard failure.
 */
export declare class RconConnection {
    private readonly host;
    private readonly port;
    private readonly password;
    private socket;
    private connectPromise;
    private inbound;
    private nextId;
    private pendingAuth;
    private readonly pending;
    constructor(host: string, port: number, password: string);
    ensureConnected(): Promise<void>;
    private onData;
    private handlePacket;
    private _commandQueue;
    executeAndWait(cmd: string, timeoutMs: number): Promise<string>;
    execute(cmd: string, timeoutMs?: number): Promise<string>;
    disconnect(): void;
}
//# sourceMappingURL=connection.d.ts.map
import { Bot } from 'mineflayer';
import { LiveGuiHandle } from './wrappers.js';
import { ServerWrapper } from './server.js';
import type { Session } from './session.js';
import { MessageBuffer } from './session.js';
import type { BotConnectionOptions } from './environment.js';
import type { Account } from './account.js';
export declare class PlayerWrapper {
    bot: Bot;
    readonly session: Session;
    /** This player's own received-chat log. Kept per player, not per session, so one bot's
     *  chat can't satisfy — or pollute — an assertion made against another bot in the same
     *  test run. */
    readonly messageBuffer: MessageBuffer;
    get inventory(): import("prismarine-windows").Window<import("mineflayer").StorageEvents>;
    get username(): string;
    gui: (options: {
        title: string | RegExp;
        timeout?: number;
    }) => Promise<LiveGuiHandle>;
    private readonly serverWrapper;
    private _botOptions?;
    private _spawnPromise;
    private _listenersBot;
    private _account?;
    constructor(bot: Bot, session: Session, serverWrapper: ServerWrapper);
    private _bindExtensions;
    /** @internal */
    _captureSpawnPromise(timeout?: number): void;
    join(options?: {
        timeout?: number;
    }): Promise<void>;
    /** Resolves once the client is in the play state, where chat works and the server's login
     *  prompt has been delivered. Never rejects on its own — it is raced against the spawn
     *  promise, which already fails on a kick, an error or a timeout. */
    private _waitForLogin;
    /** @internal */
    _setAccount(account: Account): void;
    /** The account this player connected with. Set for every player the runner creates
     *  (`createPlayer` always calls `_setAccount`); undefined only if constructed by hand. */
    get account(): Account | undefined;
    private _registerPersistentListeners;
    /**
     * Sends a chat message as this bot.
     *
     * `options.secrets` lists values that must not appear in the line this call logs — a
     * password, a token, anything the caller already holds and knows is sensitive. Each
     * occurrence of a listed value is replaced in the *logged* copy of `message`; what goes
     * to the server is untouched.
     *
     * The list is the caller's to supply, and an empty one redacts nothing. Guessing which
     * argument of an arbitrary command is a password would mean this method knowing every
     * plugin's command shapes, and a guess that misses fails open — it prints the secret. The
     * caller is the only one who knows, so the caller says so.
     */
    chat(message: string, options?: {
        secrets?: string[];
    }): void;
    /**
     * Clears the received message history for this player.
     */
    clearMessages(): void;
    getMessageBufferIndex(): number;
    nextMessage(options?: {
        timeout?: number;
    }): Promise<string>;
    makeOp(): Promise<void>;
    deOp(): Promise<void>;
    setGameMode(mode: 'survival' | 'creative' | 'adventure' | 'spectator'): Promise<void>;
    teleport(x: number, y: number, z: number): Promise<void>;
    /** @internal */
    _setBotOptions(opts: BotConnectionOptions): void;
    rejoin(options?: {
        timeout?: number;
        clearMessages?: boolean;
    }): Promise<void>;
    giveItem(item: string, count?: number): Promise<void>;
    /**
     * Clears the player's inventory using `minecraft:clear` and waits until the
     * bot's client-side inventory reflects the empty state.
     *
     * If `item` is provided, clears only items matching that name.
     */
    clearInventory(itemOrOptions?: string | {
        timeout?: number;
    }, options?: {
        timeout?: number;
    }): Promise<void>;
}
//# sourceMappingURL=player.d.ts.map
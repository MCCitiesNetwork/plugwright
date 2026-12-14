import type { Bot } from 'mineflayer';
interface RawItem {
    name: string;
    displayName: string;
    slot: number;
    count: number;
    nbt?: {
        value?: {
            display?: {
                value?: {
                    Name?: {
                        value: string;
                    };
                    Lore?: {
                        value: {
                            value: string[];
                        };
                    };
                };
            };
        };
    };
}
export interface Window {
    title: string;
    type: string | number;
    slots: (RawItem | null)[];
}
/**
 * A locator for GUI items.
 * Does NOT resolve the item immediately - it's a query that will be re-evaluated each time it's used.
 */
export declare class GuiItemLocator {
    private readonly gui;
    private readonly predicate;
    constructor(gui: LiveGuiHandle, predicate: (item: ItemWrapper) => boolean);
    /**
     * Gets the display name of the located item.
     * Re-queries the GUI each time it's called.
     */
    displayName(): string;
    /**
     * Alias for `displayName()`.
     */
    getDisplayName(): string;
    /**
     * Gets the lore lines of the located item.
     * Re-queries the GUI each time it's called.
     */
    lore(): string[];
    /**
     * Alias for `lore()`.
     */
    getLore(): string[];
    /**
     * Gets the lore text of the located item (joined by space).
     * Re-queries the GUI each time it's called.
     */
    loreText(): string;
    /**
     * Clicks the located item.
     * Retries until the item exists or times out.
     */
    click(options?: {
        timeout?: number;
        rightClick?: boolean;
        shift?: boolean;
    }): Promise<void>;
    _formatItemTable(): string;
    /**
     * Internal method used by matchers to get the predicate.
     */
    _getPredicate(): (item: ItemWrapper) => boolean;
    /**
     * Internal method used by matchers to get the GUI handle.
     */
    _getGuiHandle(): LiveGuiHandle;
    /**
     * Attempts to find the item in the current GUI state.
     * Returns undefined if not found.
     */
    private _tryFind;
}
/**
 * A live handle to the player's GUI.
 * This is NOT a snapshot - it always reflects the player's CURRENT open GUI.
 */
export declare class LiveGuiHandle {
    private readonly bot;
    private readonly titleMatcher;
    constructor(bot: Bot, titleMatcher: (title: string) => boolean);
    /**
     * Gets the current GUI title, or undefined if no GUI is open or doesn't match.
     */
    get title(): string | undefined;
    /**
     * Creates a locator for items matching the predicate.
     * The locator does NOT resolve immediately - it's a query that will be re-evaluated each time it's used.
     */
    locator(predicate: (item: ItemWrapper) => boolean): GuiItemLocator;
    /**
     * Internal method to get a snapshot of the current GUI state.
     * Returns undefined if no GUI is open or if it doesn't match the title matcher.
     */
    _getCurrentGuiSnapshot(): GuiWrapper | undefined;
    /**
     * Internal method to get the bot instance.
     */
    _getBot(): Bot;
}
export declare class ItemWrapper {
    raw: RawItem;
    name: string;
    slot: number;
    count: number;
    constructor(rawItem: RawItem);
    static parseChat(raw: any): string;
    get displayName(): string;
    get lore(): string[];
    getDisplayName(): string;
    getLore(): string[];
    hasLore(text: string): boolean;
}
declare class GuiWrapper {
    bot: Bot;
    window: Window;
    title: string;
    items: ItemWrapper[];
    constructor(bot: Bot, window: Window);
    /** @internal */
    _findItemInternal(predicate: (item: ItemWrapper) => boolean): ItemWrapper | undefined;
    /** @internal */
    _findAllItemsInternal(predicate: (item: ItemWrapper) => boolean): ItemWrapper[];
    /** @internal */
    _hasItemInternal(predicate: (item: ItemWrapper) => boolean): boolean;
    /** @internal */
    _clickItemInternal(predicate: (item: ItemWrapper) => boolean, mouseButton?: number, mode?: number): Promise<void>;
}
export declare function createPlayerExtensions(bot: Bot): {
    /**
     * Get a live handle to a GUI matching the title.
     * It waits ONLY until a GUI with matching title exists.
     * It does NOT wait for items, slots, or lore.
     *
     * The returned handle is LIVE - it always reflects the player's CURRENT open GUI.
     *
     * @param options.title - String or RegExp to match against GUI title
     * @param options.timeout - Maximum time to wait for GUI to appear (default: 5000ms)
     */
    gui(options: {
        title: string | RegExp;
        timeout?: number;
    }): Promise<LiveGuiHandle>;
};
export {};
//# sourceMappingURL=wrappers.d.ts.map
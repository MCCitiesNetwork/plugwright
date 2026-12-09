/**
 * A locator for GUI items.
 * Does NOT resolve the item immediately - it's a query that will be re-evaluated each time it's used.
 */
export class GuiItemLocator {
    constructor(gui, predicate) {
        this.gui = gui;
        this.predicate = predicate;
    }
    /**
     * Gets the display name of the located item.
     * Re-queries the GUI each time it's called.
     */
    displayName() {
        const item = this._tryFind();
        if (!item)
            return '';
        return item.displayName;
    }
    /**
     * Alias for `displayName()`.
     */
    getDisplayName() {
        return this.displayName();
    }
    /**
     * Gets the lore lines of the located item.
     * Re-queries the GUI each time it's called.
     */
    lore() {
        const item = this._tryFind();
        if (!item)
            return [];
        return item.lore;
    }
    /**
     * Alias for `lore()`.
     */
    getLore() {
        return this.lore();
    }
    /**
     * Gets the lore text of the located item (joined by space).
     * Re-queries the GUI each time it's called.
     */
    loreText() {
        const item = this._tryFind();
        if (!item)
            return '';
        return item.lore.join(' ');
    }
    /**
     * Clicks the located item.
     * Retries until the item exists or times out.
     */
    async click(options = {}) {
        const { timeout = 5000, rightClick = false, shift = false } = options;
        const mouseButton = rightClick ? 1 : 0;
        const mode = shift ? 1 : 0;
        const startTime = Date.now();
        for (;;) {
            const currentGui = this.gui._getCurrentGuiSnapshot();
            if (currentGui) {
                const item = currentGui._findItemInternal(this.predicate);
                if (item) {
                    await currentGui._clickItemInternal(this.predicate, mouseButton, mode);
                    return;
                }
            }
            if (Date.now() - startTime >= timeout)
                break;
            await new Promise(resolve => setTimeout(resolve, 100));
        }
        throw new Error(`[GuiItemLocator] Timeout waiting for item to exist (${timeout}ms)\n` +
            `Gui items snapshot (may differ from what was checked during polling):\n` +
            `${this._formatItemTable()}\n`);
    }
    _formatItemTable() {
        const items = this.gui._getCurrentGuiSnapshot()?.items ?? [];
        const rows = items.map(item => ({
            slot: item.slot,
            name: item.name,
            displayName: item.displayName,
            lore: item.lore.join(' | ')
        }));
        if (rows.length === 0) {
            return '(no items)';
        }
        const headers = ['Slot', 'Name', 'DisplayName', 'Lore'];
        const widths = [
            Math.max(4, ...rows.map(r => String(r.slot).length)),
            Math.max(4, ...rows.map(r => r.name.length)),
            Math.max(11, ...rows.map(r => r.displayName.length)),
            Math.max(4, ...rows.map(r => r.lore.length)),
        ];
        const header = headers.map((h, i) => h.padEnd(widths[i])).join(' | ');
        const separator = widths.map(w => '-'.repeat(w)).join('-+-');
        const body = rows.map(r => `${String(r.slot).padEnd(widths[0])} | ${r.name.padEnd(widths[1])} | ${r.displayName.padEnd(widths[2])} | ${r.lore}`).join('\n');
        return [header, separator, body].join('\n');
    }
    /**
     * Internal method used by matchers to get the predicate.
     */
    _getPredicate() {
        return this.predicate;
    }
    /**
     * Internal method used by matchers to get the GUI handle.
     */
    _getGuiHandle() {
        return this.gui;
    }
    /**
     * Attempts to find the item in the current GUI state.
     * Returns undefined if not found.
     */
    _tryFind() {
        const currentGui = this.gui._getCurrentGuiSnapshot();
        if (!currentGui)
            return undefined;
        return currentGui._findItemInternal(this.predicate);
    }
}
/**
 * A live handle to the player's GUI.
 * This is NOT a snapshot - it always reflects the player's CURRENT open GUI.
 */
export class LiveGuiHandle {
    constructor(bot, titleMatcher) {
        this.bot = bot;
        this.titleMatcher = titleMatcher;
    }
    /**
     * Gets the current GUI title, or undefined if no GUI is open or doesn't match.
     */
    get title() {
        const gui = this._getCurrentGuiSnapshot();
        return gui?.title;
    }
    /**
     * Creates a locator for items matching the predicate.
     * The locator does NOT resolve immediately - it's a query that will be re-evaluated each time it's used.
     */
    locator(predicate) {
        return new GuiItemLocator(this, predicate);
    }
    /**
     * Internal method to get a snapshot of the current GUI state.
     * Returns undefined if no GUI is open or if it doesn't match the title matcher.
     */
    _getCurrentGuiSnapshot() {
        if (!this.bot.currentWindow)
            return undefined;
        const gui = new GuiWrapper(this.bot, this.bot.currentWindow);
        return this.titleMatcher(gui.title) ? gui : undefined;
    }
    /**
     * Internal method to get the bot instance.
     */
    _getBot() {
        return this.bot;
    }
}
export class ItemWrapper {
    constructor(rawItem) {
        this.raw = rawItem;
        this.name = rawItem.name;
        this.slot = rawItem.slot;
        this.count = rawItem.count;
    }
    static parseChat(raw) {
        if (raw == null)
            return '';
        if (typeof raw === 'string') {
            try {
                raw = JSON.parse(raw);
            }
            catch (e) {
                return raw;
            }
        }
        if (typeof raw === 'object' && raw !== null) {
            const unwrapNbt = (tag) => {
                if (tag === null || typeof tag !== 'object')
                    return tag;
                if (typeof tag.type === 'string' && 'value' in tag) {
                    if (tag.type === 'compound') {
                        const unwrapped = {};
                        for (const key in tag.value) {
                            unwrapped[key] = unwrapNbt(tag.value[key]);
                        }
                        return unwrapped;
                    }
                    else if (tag.type === 'list') {
                        const listData = tag.value;
                        if (listData && listData.type && Array.isArray(listData.value)) {
                            return listData.value.map((v) => unwrapNbt({ type: listData.type, value: v }));
                        }
                        else if (Array.isArray(listData)) {
                            return listData.map(unwrapNbt);
                        }
                        return [];
                    }
                    else {
                        return tag.value;
                    }
                }
                if (Array.isArray(tag)) {
                    return tag.map(unwrapNbt);
                }
                const unwrapped = {};
                for (const key in tag) {
                    unwrapped[key] = unwrapNbt(tag[key]);
                }
                return unwrapped;
            };
            const unwrappedRaw = unwrapNbt(raw);
            // If it unwrapped to a string, it might be a JSON string of a chat component.
            if (typeof unwrappedRaw === 'string') {
                try {
                    const parsed = JSON.parse(unwrappedRaw);
                    if (typeof parsed === 'object') {
                        return ItemWrapper.parseChat(parsed);
                    }
                }
                catch (e) { }
                return unwrappedRaw;
            }
            const extractText = (obj) => {
                if (typeof obj === 'string')
                    return obj;
                if (!obj || typeof obj !== 'object')
                    return '';
                let result = obj.text || obj.translate || '';
                if (Array.isArray(obj.with)) {
                    result += obj.with.map(extractText).join(' ');
                }
                if (Array.isArray(obj.extra)) {
                    result += obj.extra.map(extractText).join('');
                }
                return result;
            };
            return extractText(unwrappedRaw);
        }
        return String(raw);
    }
    get displayName() {
        return this.getDisplayName();
    }
    get lore() {
        return this.getLore();
    }
    getDisplayName() {
        const components = this.raw.components;
        if (Array.isArray(components)) {
            const customNameComp = components.find(c => c.type === 'custom_name');
            if (customNameComp && customNameComp.data) {
                return ItemWrapper.parseChat(customNameComp.data);
            }
        }
        const customName = this.raw.customName;
        if (customName) {
            return ItemWrapper.parseChat(customName);
        }
        const nbtName = this.raw.nbt?.value?.display?.value?.Name?.value;
        if (nbtName) {
            return ItemWrapper.parseChat(nbtName);
        }
        return this.raw.displayName || this.name;
    }
    getLore() {
        const components = this.raw.components;
        if (Array.isArray(components)) {
            const loreComp = components.find(c => c.type === 'lore');
            // lore data might be an array of lines, e.g. { type: 'lore', data: [...] }
            if (loreComp && Array.isArray(loreComp.data)) {
                return loreComp.data.map((line) => ItemWrapper.parseChat(line));
            }
        }
        const customLore = this.raw.customLore;
        if (customLore && Array.isArray(customLore)) {
            return customLore.map((line) => ItemWrapper.parseChat(line));
        }
        const nbtLore = this.raw.nbt?.value?.display?.value?.Lore?.value?.value;
        if (!nbtLore || !Array.isArray(nbtLore))
            return [];
        return nbtLore.map(line => ItemWrapper.parseChat(line));
    }
    hasLore(text) {
        return this.getLore().some(line => line.toLowerCase().includes(text.toLowerCase()));
    }
}
class GuiWrapper {
    constructor(bot, window) {
        this.bot = bot;
        this.window = window;
        this.title = ItemWrapper.parseChat(window.title);
        this.items = window.slots
            .filter((item) => item != null)
            .map(item => new ItemWrapper(item));
    }
    // -----------------------------------------------------------------------
    // Internal methods — no deprecation warnings.
    // Used by GuiItemLocator and other internal code.
    // -----------------------------------------------------------------------
    /** @internal */
    _findItemInternal(predicate) {
        return this.items.find(predicate);
    }
    /** @internal */
    _findAllItemsInternal(predicate) {
        return this.items.filter(predicate);
    }
    /** @internal */
    _hasItemInternal(predicate) {
        return this.items.some(predicate);
    }
    /** @internal */
    async _clickItemInternal(predicate, mouseButton = 0, mode = 0) {
        const item = this._findItemInternal(predicate);
        if (!item) {
            throw new Error(`[GUI] Failed to click: Item not found matching criteria in "${this.title}"`);
        }
        const lore = item.lore;
        const clickType = `${mode === 1 ? 'Shift-' : ''}${mouseButton === 1 ? 'Right' : 'Left'} Click`;
        console.log(`[GUI] Clicking item: ${item.displayName}`);
        console.log(`  Action: ${clickType}`);
        console.log(`  Material: ${item.name}`);
        console.log(`  Slot: ${item.slot}`);
        if (lore.length > 0) {
            console.log(`  Lore: ${lore.join(' | ')}`);
        }
        await this.bot.clickWindow(item.slot, mouseButton, mode);
    }
}
export function createPlayerExtensions(bot) {
    return {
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
        async gui(options) {
            const { title, timeout = 5000 } = options;
            // Create title matcher function
            const titleMatcher = typeof title === 'string'
                ? (guiTitle) => guiTitle.includes(title)
                : (guiTitle) => title.test(guiTitle);
            return new Promise((resolve, reject) => {
                let settled = false;
                const tryMatch = () => {
                    if (!bot.currentWindow)
                        return false;
                    const gui = new GuiWrapper(bot, bot.currentWindow);
                    return titleMatcher(gui.title);
                };
                const settle = () => {
                    if (settled)
                        return;
                    settled = true;
                    cleanup();
                    const handle = new LiveGuiHandle(bot, titleMatcher);
                    console.log(`[Player] GUI matched: "${handle.title}"`);
                    resolve(handle);
                };
                const attempt = () => {
                    if (settled)
                        return;
                    if (tryMatch())
                        settle();
                };
                const deadline = setTimeout(() => {
                    if (settled)
                        return;
                    settled = true;
                    cleanup();
                    reject(new Error(`[Player] Timeout waiting for GUI with title matching pattern (${timeout}ms)`));
                }, timeout);
                const onWindowOpen = () => {
                    setImmediate(attempt);
                };
                const cleanup = () => {
                    clearTimeout(deadline);
                    bot.removeListener('windowOpen', onWindowOpen);
                };
                bot.on('windowOpen', onWindowOpen);
                setImmediate(attempt);
            });
        }
    };
}
//# sourceMappingURL=wrappers.js.map
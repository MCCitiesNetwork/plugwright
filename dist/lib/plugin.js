/** Bumped when a breaking change lands in the plugin contract. Checked against a loaded
 *  plugin's own `apiVersion` so a stale plugin fails with a clear message instead of a
 *  confusing runtime error. */
export const PLUGIN_API_VERSION = 1;
/** Identity function — exists for type inference at the plugin's definition site, the same
 *  role `defineConfig()` plays in other tools. */
export function definePlugin(plugin) {
    return plugin;
}
//# sourceMappingURL=plugin.js.map
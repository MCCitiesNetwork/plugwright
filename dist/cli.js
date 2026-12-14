#!/usr/bin/env node
import { runTestSession, runPingSession } from './runner.js';
const argv = process.argv.slice(2);
async function main() {
    if (argv.includes('--ping')) {
        await runPingSession();
        return;
    }
    await runTestSession();
}
main().catch((error) => {
    console.error('\nTest run failed:', error);
    process.exit(1);
});
//# sourceMappingURL=cli.js.map
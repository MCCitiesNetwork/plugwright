import type { TestResult } from './types.js';
export declare function formatDuration(ms: number): string;
export declare function printTestSummary(testResults: TestResult[]): number;
/** Writes the machine-readable report a matrix run aggregates across environments. */
export declare function writeJsonReport(path: string, environmentName: string, testResults: TestResult[]): void;
/** Writes a JUnit XML report: `testsuite name="plugwright.<env>"`, one `testcase` per test,
 *  spec file as `classname`, full `describe`-chain name as `name`. */
export declare function writeJUnitReport(path: string, environmentName: string, testResults: TestResult[]): void;
//# sourceMappingURL=reporter.d.ts.map
package me.drownek.plugwright

import org.gradle.testkit.runner.BuildResult
import org.gradle.testkit.runner.GradleRunner
import org.junit.jupiter.api.Assertions.assertFalse
import org.junit.jupiter.api.Assertions.assertTrue
import org.junit.jupiter.api.BeforeEach
import org.junit.jupiter.api.Test
import org.junit.jupiter.api.io.TempDir
import java.io.File

/**
 * Runs `plugwrightTest` in a real Gradle build, because the parallel failure only exists where
 * Gradle tracks build operations. A stub takes the place of the runner's `cli.js`, so no Paper
 * server starts and nothing is installed from npm. Needs Node.js on the PATH.
 */
class PlugwrightMatrixTaskTest {

    @TempDir
    lateinit var projectDir: File

    private val workspace get() = File(projectDir, "src/test/e2e")
    private val reportsDir get() = File(projectDir, "build/reports/plugwright")

    @BeforeEach
    fun createProject() {
        File(projectDir, "settings.gradle.kts").writeText("rootProject.name = \"matrix-fixture\"\n")
        writeBuildScript()
        File(workspace, "tests").mkdirs()
    }

    @Test
    fun `parallel matrix runs two local environments at the same time`() {
        writeRunner(WAIT_FOR_BOTH_THEN_REPORT)

        val output = runMatrix().build().output

        assertTrue(summaryOf("alpha", output).contains("3 passed, 0 failed, 1 skipped"), output)
        assertTrue(summaryOf("beta", output).contains("3 passed, 0 failed, 1 skipped"), output)
        listOf("alpha", "beta").forEach { name ->
            val config = File(projectDir, "build/tmp/plugwright/$name.json").readText()
            assertTrue(config.contains("\"javaPath\""), config)
        }
    }

    @Test
    fun `runner that fails to start reports an error, not the previous counts`() {
        writeRunner("process.exit(1)")
        val staleReports = listOf("alpha", "beta").flatMap { writeStaleReports(it) }

        val output = runMatrix().buildAndFail().output

        assertTrue(summaryOf("alpha", output).contains("ERROR: "), output)
        assertTrue(summaryOf("beta", output).contains("ERROR: "), output)
        assertFalse(output.contains("41 passed"), output)
        staleReports.forEach { assertFalse(it.exists(), "$it is left over from the previous run") }
    }

    @Test
    fun `environment whose config cannot be resolved does not stop the other one`() {
        writeRunner("$DEFINE_REPORT report();")
        writeBuildScript(alphaExtra = "jvmArgs.set(provider { error(\"no config for alpha\") })")
        writeStaleReports("alpha")

        val output = runMatrix().buildAndFail().output

        assertTrue(summaryOf("alpha", output).contains("ERROR: "), output)
        assertTrue(summaryOf("beta", output).contains("3 passed"), output)
        assertTrue(output.contains("plugwrightTest matrix failed: alpha."), output)
    }

    private fun runMatrix(): GradleRunner = GradleRunner.create()
        .withProjectDir(projectDir)
        .withPluginClasspath()
        // The version the parallel failure was reported on.
        .withGradleVersion("9.4.0")
        .withArguments(
            "plugwrightTest", "--stacktrace",
            // Provisioning downloads Paper, which the stub runner never starts.
            "-x", "plugwrightProvisionAlpha", "-x", "plugwrightProvisionBeta",
        )

    /** The environment's line in the table printed after the run. */
    private fun summaryOf(environment: String, output: String): String =
        output.substringAfter("Environment summaries:", "").lines()
            .firstOrNull { it.trim().startsWith("$environment ") }
            ?: ""

    private fun writeBuildScript(alphaExtra: String = "") {
        // The java plugin is what makes LocalMode look up a toolchain launcher.
        File(projectDir, "build.gradle.kts").writeText(
            """
            import me.drownek.plugwright.local.LocalMode

            plugins {
                java
                id("io.github.drownek.plugwright")
            }

            java.toolchain.languageVersion.set(JavaLanguageVersion.of(${Runtime.version().feature()}))

            plugwright {
                testsDir.set(file("src/test/e2e"))
                downloadNode.set(false)
                primaryEnvironment.set("alpha")
                matrix {
                    parallel.set(true)
                    maxParallel.set(2)
                }
                environments {
                    create("alpha", LocalMode) {
                        minecraftVersion.set("1.21.8")
                        $alphaExtra
                    }
                    create("beta", LocalMode) {
                        minecraftVersion.set("1.21.8")
                        port.set(25665)
                        rconPort.set(25675)
                    }
                }
            }
            """.trimIndent()
        )
    }

    private fun writeRunner(body: String) {
        val runner = File(workspace, "node_modules/@plugwright/runner")
        File(runner, "dist").mkdirs()
        File(runner, "package.json").writeText("""{"name": "@plugwright/runner", "type": "commonjs"}""")
        File(runner, "dist/cli.js").writeText(body)
    }

    private fun writeStaleReports(environment: String): List<File> {
        val json = File(reportsDir, "$environment.json")
        val junit = File(reportsDir, "junit/$environment.xml")
        junit.parentFile.mkdirs()
        json.writeText("""{"summary": {"total": 41, "passed": 41, "failed": 0, "skipped": 0, "durationMs": 1000}}""")
        junit.writeText("<testsuites/>")
        return listOf(json, junit)
    }

    private companion object {
        const val DEFINE_REPORT = """
            const fs = require('fs');
            const path = require('path');
            const config = JSON.parse(fs.readFileSync(process.argv[process.argv.indexOf('--config') + 1], 'utf8'));
            function report() {
                fs.mkdirSync(path.dirname(config.reports.json), { recursive: true });
                fs.writeFileSync(config.reports.json, JSON.stringify({
                    summary: { total: 4, passed: 3, failed: 0, skipped: 1, durationMs: 1000 }
                }));
            }
        """

        /** Reports only once the other environment's runner is up, which never happens if the
         *  environments run one after the other. */
        const val WAIT_FOR_BOTH_THEN_REPORT = """
            $DEFINE_REPORT
            fs.writeFileSync(path.join(process.cwd(), config.environment.name + '.started'), '');
            const deadline = Date.now() + 30000;
            (function poll() {
                if (['alpha', 'beta'].every(name => fs.existsSync(path.join(process.cwd(), name + '.started')))) return report();
                if (Date.now() > deadline) process.exit(1);
                setTimeout(poll, 50);
            })();
        """
    }
}

import { createSnapshot } from "../repository/snapshot.js";
import { parseJUnitReport } from "./junitParser.js";
import path from "node:path";
import fs from "node:fs/promises";
import { runDocker } from "../docker/dockerRunner.js";


export const runRepositoryTests = async (sourcePath) => {
    // 1. Create snapshot
    const snapshotPath = await createSnapshot(sourcePath);
    console.log("Snapshot created at:", snapshotPath);
    try {
        // 2. Install dependencies
        const installResult = await runDocker(
            [
                "-v", //mounts the snapshot into the container
                `${snapshotPath}:/workspace`,
                "-w",  //sets /workspace as the working directory
                "/workspace",
                "node:24-alpine",
                "npm",
                "ci"
            ]
        );

        if (installResult.status !== "completed") {
            const error = new Error("Dependency installation failed");

            error.stage = "dependency_installation";
            error.execution = installResult; // storing it helps us diagnose the failure instead of losing the evidence.

            throw error;
        }

        // 3. Run tests
        const result = await runDocker(
            [
                "--network=none",
                "-v", //mounts the snapshot into the container
                `${snapshotPath}:/workspace`,
                "-w",  //sets /workspace as the working directory
                "/workspace",
                "node:24-alpine",
                "npm",
                "test",
                "--",
                "--test-reporter=junit",
                "--test-reporter-destination=test-results.xml"
            ]
        );
        // 4. Read JUnit XML
        if (result.status === "timed_out") {
            const error = new Error("Test execution timed out");

            error.stage = "test_execution";
            error.execution = result; // storing it helps us diagnose the failure instead of losing the evidence.

            throw error;
        }

        const reportPath = path.join(snapshotPath, "test-results.xml");

        let xmlContent;
        try {
            xmlContent = await fs.readFile(reportPath, "utf8");
        } catch (cause) {
            const error = new Error(
                "JUnit report could not be generated or read",
                { cause }
            );
            error.stage = "report_generation";
            error.execution = result;

            throw error;
        }



        // 5. Parse report
        const parsed = parseJUnitReport(xmlContent);

        // 6. Return structured result
        return {
            execution: result,
            report: parsed
        };
    } finally {
        // Clean up the snapshot directory
        await fs.rm(snapshotPath, { recursive: true, force: true });
    }
};








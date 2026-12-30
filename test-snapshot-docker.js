import {createSnapshot}  from "./src/repository/snapshot.js";
import {runDocker} from  "./src/docker/dockerRunner.js";

const snapshotPath = await createSnapshot(
    "C:/PROJECTS/BuildSherlock/fixtures/sample-js-project"
);

console.log("Snapshot location:", snapshotPath);

const result = await runDocker(
    [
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
    ],
   
);
console.log(result);
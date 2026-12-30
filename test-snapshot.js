import {createSnapshot}  from "./src/repository/snapshot.js";


const snapshotPath = await createSnapshot(
    "C:/PROJECTS/BuildSherlock/fixtures/sample-js-project"
);

console.log(snapshotPath);
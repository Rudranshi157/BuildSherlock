import { createSnapshot } from "./src/repository/snapshot.js";
import { parseJUnitReport } from "./src/evaluation/junitParser.js";
import path from "node:path";
import fs from "node:fs/promises";

let sourcePath = "C:/PROJECTS/BuildSherlock/fixtures/sample-js-project";

const snapshotPath = await createSnapshot(sourcePath);
const reportPath = path.join(snapshotPath, "test-results.xml");
const xmlContent = await fs.readFile(reportPath, "utf8");

const parsed = parseJUnitReport(xmlContent);

console.dir(parsed, { depth: null });
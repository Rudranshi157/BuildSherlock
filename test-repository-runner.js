import { runRepositoryTests } from "./src/evaluation/repositoryTestRunner.js";

const result = await runRepositoryTests(
    "C:/PROJECTS/BuildSherlock/fixtures/sample-js-project"
);

console.dir(result, { depth: null });
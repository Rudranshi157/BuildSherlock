import { runDocker, createContainer, startContainer } from "./src/docker/dockerRunner.js";
const result = await runDocker(
    [
        "--network=none",
        "node:24-alpine",
        "node",
        "-e",
        "console.log('Success')"
    ],
    {
        timeoutMs: 3000,
        containerName: `buildsherlock-${Date.now()}`
    }
);

console.log(result);
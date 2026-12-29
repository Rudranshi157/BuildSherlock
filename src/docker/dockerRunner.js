import { spawn } from 'child_process';
import { randomUUID } from "node:crypto";

export const createContainer = (containerName, args) => {
    return new Promise((resolve, reject) => {
        const child = spawn("docker", [
            "create",
            "--name",
            containerName,
            ...args
        ]);

        let stderr = "";
        let stdout = "";

        child.stdout.on("data", (data) => {
            stdout += data.toString();
        });

        child.stderr.on("data", (data) => {
            stderr += data.toString();
        });

        child.on("error", (error) => {
            reject(error);
        });

        child.on("close", (code, signal) => {
            if (code !== 0) {
                reject(new Error(
                    stderr || `Container creation failed with exit code ${code}`
                ));
                return;
            }
            const containerId = stdout.trim();

            if (!containerId) {
                reject(new Error("Docker did not return a container ID"));
                return;
            }

            resolve({ containerId, exitCode: code, signal });
        });
    });
};

export const startContainer = (containerId) => {
    return new Promise((resolve, reject) => {
        const child = spawn("docker", [
            "start",
            "-a",
            containerId
        ]);

        let stderr = "";
        let stdout = "";

        child.stdout.on("data", (data) => {
            stdout += data.toString();
        });

        child.stderr.on("data", (data) => {
            stderr += data.toString();
        });

        child.on("error", (error) => {
            reject(error);
        });

        child.on("close", (code, signal) => {

            resolve({
                containerId,
                stdout,
                stderr,
                exitCode: code,
                signal
            });
        });
    });
};

export const removeContainer = (containerId) => {
    return new Promise((resolve, reject) => {
        const child = spawn("docker", ["rm", "-f", containerId]);

        let stderr = "";

        child.stderr.on("data", (data) => {
            stderr += data.toString();
        });

        child.on("error", (error) => {
            reject(error);
        });

        child.on("close", (code, signal) => {
            if (code !== 0) {
                reject(new Error(
                    stderr || `Container cleanup failed with exit code ${code}`
                ));
                return;
            }

            resolve({ exitCode: code, signal, containerId });
        });
    });
};

export const runDocker = async (args, {
    timeoutMs = 10000
} = {}) => {

    const containerName = `buildsherlock-${randomUUID()}`;
    let containerId = null;
    let timedOut = false;
    let timerId;
    let result = null;
    let operationError = null;
    let cleanupError = null;

    try {

        // create container
        const created = await createContainer(containerName, args);
        containerId = created.containerId;

        // set timeout
        const timeoutPromise = new Promise((resolve) => {
            timerId = setTimeout(async () => {
                timedOut = true;
                resolve({type: "timeout"});
            }, timeoutMs);
        });

        //start execution
        const executionPromise = startContainer(containerId);
        const outcome = await Promise.race([  //Promise.race does not cancel the losing Promise
            executionPromise,
            timeoutPromise
        ]);

        // prepare structured result
        if (outcome.type === "timeout") {
            result = {
                status: "timed_out",
                timedOut: true,
                stdout: "",
                stderr: "Execution timed out",
                exitCode: null,
                signal: null
            };
        } else {
            result = {
                ...outcome,
                status: outcome.exitCode === 0
                    ? "completed"
                    : "test_failed",
                timedOut: false
            };
        }


        
    } catch (error) {
        operationError = new Error(
            `Docker infrastructure error: ${error.message}`,
            { cause: error }
        );
    }finally {

        //stop timeout timer
        clearTimeout(timerId);

        // always attempt cleanup
        if (containerId ) {
            for (let attempt = 1; attempt <= 2; attempt++) {
                try {
                    await removeContainer(containerId);
                    cleanupError = null;
                    break;
                } catch (error) {
                    cleanupError = error.message;
                }
            }
        }
    }
    // Report errors without hiding the original failure
    if (operationError) {
        if (cleanupError) {
            operationError.message +=
                ` | Cleanup also failed: ${cleanupError}`;
        }
        throw operationError;
    }

    if (cleanupError) {
        result.cleanupError = cleanupError;
    }

    return result;
};

// export const runDocker = (args, {
//     timeoutMs = 10000,
//     containerName = "buildsherlock-test"
// } = {}) => {

//     return new Promise((resolve, reject) => {
//         const child = spawn('docker', args);

//         let stdout = "";
//         let stderr = "";
//         let timedOut = false;
//         let cleanupPromise = null;

//         const timer = setTimeout(async () => {
//             timedOut = true;

//             // removing the entire container
//             cleanupPromise = removeContainer(containerName);

//         }, timeoutMs);

//         child.stdout.on("data", (data) => {
//             stdout += data.toString();
//         });
//         child.stderr.on("data", (data) => {
//             stderr += data.toString();
//         });

//         child.on("error", (error) => {
//             clearTimeout(timer);
//             reject(error);
//         })
//         child.on("close", async (code, signal) => {
//             clearTimeout(timer);
//             if (cleanupPromise) {
//                 try {
//                     await cleanupPromise;
//                 } catch (error) {
//                     stderr += `\nContainer cleanup failed: ${error.message}`;


//                 }
//             }

//             resolve({
//                 stdout,
//                 stderr,
//                 exitCode: code,
//                 signal,
//                 timedOut
//             });
//         });
//     });
// };
import { runGit } from "./src/repository/gitRunner.js";

try {
    const result = await runGit(
        ["status"],
        "C:\\PROJECTS\\nonexistent-repository"
    );

    console.log(result);
} catch (error) {
    console.log("Failed to start Git:", error.message);
}
import os from "node:os";
import path from "node:path";
import fs from "node:fs/promises";
import { randomUUID } from "node:crypto";

export const createSnapshot = async (sourcePath) => {
    //create the destination path where BuildSherlock will store a repository snapshot
    const snapshotPath = path.join(os.tmpdir(), "buildsherlock", `snapshot-${randomUUID()}`);

    await fs.cp(sourcePath, snapshotPath, {
        recursive: true,
        filter: (src) => {
            const name = path.basename(src);

            return name !== "node_modules" && name !== ".git";
        }
    });

    return snapshotPath;
};
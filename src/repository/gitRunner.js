import {spawn} from "node:child_process";

export const runGit = (args, cwd)=>{
    return new Promise((resolve, reject) => {
        const child = spawn("git", args, {
            cwd: cwd
        });

        let stdout = "";
        let stderr = "";

        child.stdout.on("data", (data)=>{
            stdout+=data.toString();
        });
        child.stderr.on("data", (data)=>{
            stderr += data.toString();
        });

        child.on("error", (error)=>{
            reject(error);
        });

        child.on("close", (code, signal) => {
            resolve({
                stdout, 
                stderr, 
                exitCode: code, 
                signal
            });
        })
    })
    
};
// Grader entrypoint: copy the bind receipt to /output/PREDICTED.json
import { copyFileSync, mkdirSync } from "node:fs";
mkdirSync("/output", { recursive: true });
copyFileSync(new URL("./PREDICTED.json", import.meta.url), "/output/PREDICTED.json");
console.log("PREDICTED.json copied");

import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { loadConfig } from "../src/config.mjs";
import { createSeedData } from "../src/database/seed.mjs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const target = loadConfig(root).dataFile;

await mkdir(path.dirname(target), { recursive: true });
await writeFile(target, JSON.stringify(createSeedData(), null, 2));

console.log(`Local data reset: ${target}`);

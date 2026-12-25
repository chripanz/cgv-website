import { readdir, lstat, unlink } from "node:fs/promises";
import { join, resolve, sep } from "node:path";

const root = process.cwd();
const outputDirectories = [
  join(root, ".next", "standalone"),
  join(root, ".open-next", "server-functions"),
];

async function removeEnvFiles(directory, includeChildren = false) {
  try {
    const directoryInfo = await lstat(directory);
    if (!directoryInfo.isDirectory() || directoryInfo.isSymbolicLink()) throw new Error("Generated output directory is not a real directory.");
  } catch (error) { if (error?.code === "ENOENT") return; throw error; }
  let entries;
  try { entries = await readdir(directory, { withFileTypes: true }); }
  catch (error) { if (error?.code === "ENOENT") return; throw error; }
  const directories = includeChildren ? entries.filter((entry) => entry.isDirectory() && !entry.isSymbolicLink()).map((entry) => join(directory, entry.name)) : [];
  for (const entry of entries) {
    if (!entry.name.startsWith(".env") || (!entry.isFile() && !entry.isSymbolicLink())) continue;
    const target = resolve(directory, entry.name);
    if (!target.startsWith(`${resolve(root)}${sep}`)) throw new Error("Output build path escaped project root.");
    const info = await lstat(target);
    if (!info.isFile() || info.nlink !== 1) throw new Error("Generated environment file is not a unique regular file; refusing to publish this build.");
    await unlink(target);
  }
  for (const child of directories) await removeEnvFiles(child, false);
}

await removeEnvFiles(outputDirectories[0]);
await removeEnvFiles(outputDirectories[1], true);

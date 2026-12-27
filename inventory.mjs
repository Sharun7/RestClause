import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";

const files = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
  .split("\0").filter(file => file && file !== "inventory.json");
if (!files.includes("package.json")) throw Error("Stage release files first");
const entries = files.map(file => [file, createHash("sha256").update(readFileSync(file)).digest("hex")]);
writeFileSync("inventory.json", JSON.stringify(Object.fromEntries(entries), null, 2) + "\n");

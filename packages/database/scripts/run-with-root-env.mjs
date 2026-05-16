import { readFileSync, existsSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const CURRENT_DIR = dirname(fileURLToPath(import.meta.url));
const ROOT_ENV_PATH = resolve(CURRENT_DIR, "../../../.env");

function parseEnvFile(filepath) {
  const raw = readFileSync(filepath, "utf8");
  const entries = {};

  for (const line of raw.split(/\r?\n/)) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith("#")) {
      continue;
    }

    const separatorIndex = trimmed.indexOf("=");

    if (separatorIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, separatorIndex).trim();
    const value = trimmed.slice(separatorIndex + 1).trim();

    if (!key || process.env[key] !== undefined) {
      continue;
    }

    entries[key] = value;
  }

  return entries;
}

const command = process.argv[2];
const args = process.argv.slice(3);

if (!command) {
  console.error("Missing command to run.");
  process.exit(1);
}

const extraEnv = existsSync(ROOT_ENV_PATH) ? parseEnvFile(ROOT_ENV_PATH) : {};

const child = spawn(command, args, {
  stdio: "inherit",
  shell: process.platform === "win32",
  env: {
    ...process.env,
    ...extraEnv,
  },
});

child.on("exit", (code, signal) => {
  if (signal) {
    process.kill(process.pid, signal);
    return;
  }

  process.exit(code ?? 1);
});

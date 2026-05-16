const fs = require("node:fs");
const Module = require("node:module");
const path = require("node:path");

const distRoot = path.resolve(__dirname, "..", "dist");
const apiEntrypoint = path.join(distRoot, "apps", "api", "src", "main.js");
const repoRoot = path.resolve(__dirname, "..", "..", "..");
const distNodeModules = path.join(distRoot, "node_modules");
const distAppScope = path.join(distNodeModules, "@app");

const sharedPackageTargets = {
  auth: path.join(distRoot, "packages", "auth", "src"),
  config: path.join(distRoot, "packages", "config", "src"),
  contracts: path.join(distRoot, "packages", "contracts", "src"),
  database: path.join(distRoot, "packages", "database", "src"),
  logger: path.join(distRoot, "packages", "logger", "src"),
  media: path.join(distRoot, "packages", "media", "src"),
};

const dependencyRoots = [
  distNodeModules,
  path.join(repoRoot, "node_modules"),
  path.join(repoRoot, "apps", "api", "node_modules"),
  path.join(repoRoot, "packages", "auth", "node_modules"),
  path.join(repoRoot, "packages", "config", "node_modules"),
  path.join(repoRoot, "packages", "contracts", "node_modules"),
  path.join(repoRoot, "packages", "database", "node_modules"),
  path.join(repoRoot, "packages", "logger", "node_modules"),
  path.join(repoRoot, "packages", "media", "node_modules"),
];

function ensureSymlink(targetPath, linkPath) {
  fs.mkdirSync(path.dirname(linkPath), { recursive: true });

  try {
    const existing = fs.readlinkSync(linkPath);

    if (existing === targetPath) {
      return;
    }

    fs.rmSync(linkPath, { recursive: true, force: true });
  } catch (error) {
    if (!error || error.code !== "EINVAL") {
      fs.rmSync(linkPath, { recursive: true, force: true });
    }
  }

  fs.symlinkSync(targetPath, linkPath, "dir");
}

for (const [packageName, targetPath] of Object.entries(sharedPackageTargets)) {
  ensureSymlink(targetPath, path.join(distAppScope, packageName));
}

process.env.NODE_PATH = [process.env.NODE_PATH, ...dependencyRoots]
  .filter(Boolean)
  .join(path.delimiter);

Module._initPaths();

require(apiEntrypoint);

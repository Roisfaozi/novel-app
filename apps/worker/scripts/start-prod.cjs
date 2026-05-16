const fs = require("node:fs");
const path = require("node:path");
const { pathToFileURL } = require("node:url");

const distRoot = path.resolve(__dirname, "..", "dist");
const workerEntrypoint = path.join(distRoot, "apps", "worker", "src", "main.js");
const distNodeModules = path.join(distRoot, "node_modules");
const distAppScope = path.join(distNodeModules, "@app");
const distExternalPrismaScope = path.join(distNodeModules, "@prisma");

const sharedPackageTargets = {
  config: path.join(distRoot, "packages", "config", "src"),
  contracts: path.join(distRoot, "packages", "contracts", "src"),
  database: path.join(distRoot, "packages", "database", "src"),
  logger: path.join(distRoot, "packages", "logger", "src"),
};

const externalDependencyTargets = {
  zod: path.resolve(__dirname, "..", "..", "..", "node_modules", ".pnpm", "node_modules", "zod"),
  pino: path.resolve(__dirname, "..", "..", "..", "node_modules", ".pnpm", "node_modules", "pino"),
  "pino-pretty": path.resolve(
    __dirname,
    "..",
    "..",
    "..",
    "node_modules",
    ".pnpm",
    "node_modules",
    "pino-pretty",
  ),
};

const externalScopedDependencyTargets = {
  client: path.resolve(
    __dirname,
    "..",
    "..",
    "..",
    "packages",
    "database",
    "node_modules",
    "@prisma",
    "client",
  ),
};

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

function ensureFileAlias(targetPath, linkPath) {
  fs.mkdirSync(path.dirname(linkPath), { recursive: true });

  try {
    const existing = fs.readlinkSync(linkPath);

    if (existing === targetPath) {
      return;
    }

    fs.rmSync(linkPath, { force: true });
  } catch (error) {
    if (!error || error.code !== "EINVAL") {
      fs.rmSync(linkPath, { force: true });
    }
  }

  fs.symlinkSync(targetPath, linkPath);
}

function ensureExtensionlessAliases(directoryPath) {
  for (const entry of fs.readdirSync(directoryPath, { withFileTypes: true })) {
    const absolutePath = path.join(directoryPath, entry.name);

    if (entry.isDirectory()) {
      ensureExtensionlessAliases(absolutePath);
      continue;
    }

    if (!entry.isFile() || !entry.name.endsWith(".js")) {
      continue;
    }

    const aliasPath = absolutePath.slice(0, -3);
    ensureFileAlias(absolutePath, aliasPath);
  }
}

for (const [packageName, targetPath] of Object.entries(sharedPackageTargets)) {
  ensureSymlink(targetPath, path.join(distAppScope, packageName));
}

for (const [packageName, targetPath] of Object.entries(externalDependencyTargets)) {
  ensureSymlink(targetPath, path.join(distNodeModules, packageName));
}

for (const [packageName, targetPath] of Object.entries(externalScopedDependencyTargets)) {
  ensureSymlink(targetPath, path.join(distExternalPrismaScope, packageName));
}

ensureExtensionlessAliases(path.join(distRoot, "apps", "worker", "src"));
ensureExtensionlessAliases(path.join(distRoot, "packages", "config", "src"));
ensureExtensionlessAliases(path.join(distRoot, "packages", "database", "src"));
ensureExtensionlessAliases(path.join(distRoot, "packages", "logger", "src"));

void import(pathToFileURL(workerEntrypoint).href);

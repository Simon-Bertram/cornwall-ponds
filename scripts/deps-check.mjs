#!/usr/bin/env node
/**
 * Fails if skew-sensitive packages are pinned with literal versions
 * instead of "catalog:" / "catalog:default".
 */
import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");

const REQUIRED_CATALOG = new Set([
  "react",
  "react-dom",
  "@types/react",
  "@types/react-dom",
  "typescript",
]);

const DEP_FIELDS = [
  "dependencies",
  "devDependencies",
  "optionalDependencies",
  "peerDependencies",
];

function isCatalogSpecifier(value) {
  return value === "catalog:" || value === "catalog:default";
}

async function collectPackageJsonPaths() {
  const paths = [path.join(root, "package.json")];

  for (const dir of ["apps", "packages"]) {
    const abs = path.join(root, dir);
    let entries;
    try {
      entries = await readdir(abs, { withFileTypes: true });
    } catch {
      continue;
    }
    for (const entry of entries) {
      if (!entry.isDirectory()) continue;
      paths.push(path.join(abs, entry.name, "package.json"));
    }
  }

  return paths;
}

const offenders = [];

for (const pkgPath of await collectPackageJsonPaths()) {
  let raw;
  try {
    raw = await readFile(pkgPath, "utf8");
  } catch {
    continue;
  }

  let pkg;
  try {
    pkg = JSON.parse(raw);
  } catch (err) {
    console.error(`Failed to parse ${path.relative(root, pkgPath)}: ${err.message}`);
    process.exit(1);
  }

  const rel = path.relative(root, pkgPath);

  for (const field of DEP_FIELDS) {
    const deps = pkg[field];
    if (!deps || typeof deps !== "object") continue;

    for (const [name, version] of Object.entries(deps)) {
      if (!REQUIRED_CATALOG.has(name)) continue;
      if (isCatalogSpecifier(version)) continue;
      offenders.push({ file: rel, field, name, version });
    }
  }
}

if (offenders.length > 0) {
  console.error(
    "deps:check failed — these packages must use \"catalog:\" (or \"catalog:default\"):\n",
  );
  for (const o of offenders) {
    console.error(`  ${o.file} [${o.field}] ${o.name}: ${JSON.stringify(o.version)}`);
  }
  console.error(
    "\nUpdate the version in pnpm-workspace.yaml catalog, set the package.json entry to \"catalog:\", then run pnpm deps:sync.",
  );
  process.exit(1);
}

console.log(
  "deps:check passed — react, react-dom, @types/react, @types/react-dom, and typescript use catalog:.",
);

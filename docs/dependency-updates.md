# Updating dependencies

This monorepo keeps **one lockfile** and **aligned versions** for shared libraries. Use **pnpm only** (root `preinstall` runs `only-allow pnpm`). Run almost every command from the **repository root**.

Read in order: concepts → decide a path → run a recipe → check pitfalls → read install warnings.

---

## Core concepts

Three ideas explain every command in this guide.

### 1. Workspace root = where you run commands

The workspace root is the folder with [`pnpm-workspace.yaml`](../pnpm-workspace.yaml) and the root [`pnpm-lock.yaml`](../pnpm-lock.yaml). pnpm treats the whole tree (`apps/*`, `packages/*`) as one workspace.

Stay in that directory. Do not make `cd apps/web` your default habit for installs and updates.

### 2. Catalog = shared version constants

[`pnpm-workspace.yaml`](../pnpm-workspace.yaml) has a `catalog:` block. Each entry is the **single version range** for that package across the repo.

Consumers do not repeat the number. They write:

```json
"zod": "catalog:",
"astro": "catalog:"
```

**In the catalog today:** shared or skew-sensitive families such as `zod`, `react` / `react-dom` / `@types/react*`, `hono`, `@orpc/*`, `better-auth`, `alchemy`, `drizzle-orm` / `drizzle-kit`, `typescript`, and the **Astro family** (`astro`, `@astrojs/react`, `@astrojs/node`, `@astrojs/cloudflare`, `@astrojs/check`).

**Usually literal (not cataloged):** true app-only libs such as `daisyui`, `motion`, `shadcn`, `wrangler` — whatever still has a `"^…"` version only in one package’s `package.json`.

`catalogMode: prefer` means `pnpm add` reuses a catalog version when it satisfies the request; otherwise it writes a normal literal. Soft guard, not a hard wall.

### 3. Filter = which project’s manifest

`--filter` names a workspace project by its `package.json` `"name"` field — not by folder path:

| Folder | `"name"` | Filter |
|--------|----------|--------|
| `apps/web` | `web` | `--filter web` |
| `apps/server` | `server` | `--filter server` |
| `packages/db` | `@cornwall-ponds/db` | `--filter @cornwall-ponds/db` |

You stay at the root; pnpm edits the right manifest and keeps the workspace lockfile in view.

---

## Why `--filter` instead of `cd`

`cd` is not forbidden. It is a **weaker habit**: it trains you to think “this folder” while the repo actually works as one workspace.

| | `cd apps/web && pnpm …` | From root: `pnpm --filter web …` |
|--|-------------------------|----------------------------------|
| Mental model | Folder-local app | Project inside a workspace |
| Catalog habit | Easy to leave literal versions and skip sync/check | Same cwd as catalog, lockfile, Turbo, and `deps:*` scripts |
| Scripts / CI / agents | Divergent cwd every time | One cwd; filter name is stable |
| Multi-package | Awkward | Same pattern for every package |

`--filter` does not magically change tools like `@astrojs/upgrade`. It keeps **you** oriented so after the tool runs you still reconcile the catalog and lockfile.

```bash
# from repo root — prefer this
pnpm --filter web dlx @astrojs/upgrade
pnpm --filter web exec astro check
```

---

## Decide: which path?

Ask: **where does the version number live?**

```mermaid
flowchart TD
  start["Want to bump a package?"] --> listed{"Listed in pnpm-workspace.yaml catalog?"}
  listed -->|"yes"| catalogPath["Edit version in pnpm-workspace.yaml only"]
  listed -->|"no"| appPath["Bump via pnpm --filter app"]
  catalogPath --> sync["pnpm deps:sync"]
  appPath --> sync
  sync --> check["pnpm deps:check"]
  batch["Many in-range bumps at once?"] --> interactive["pnpm deps:update from root"]
  interactive --> check
```

### Path A — Catalog package

Consumer `package.json` already says `"catalog:"`. There is **no version to edit** under `apps/web`.

1. Edit the range in `pnpm-workspace.yaml` `catalog:`.
2. `pnpm deps:sync`
3. `pnpm deps:check`

### Path B — App-only literal

Only one package uses it; it is **not** in the catalog.

```bash
pnpm --filter web update daisyui@latest
pnpm deps:sync
```

Do not catalog a package just because you updated it once.

### Path C — Interactive batch (in-range)

```bash
pnpm deps:outdated
pnpm deps:update    # pnpm update -i -r
pnpm deps:check
```

For majors or lockstep families (`@orpc/*`, react + types, Astro + `@astrojs/*`), prefer Path A so the diff is reviewable in the catalog.

| Goal | Where the version lives | What to do |
|------|-------------------------|------------|
| Bump `zod` everywhere | catalog | Path A |
| Bump `react` + types | catalog | Path A (together) |
| Bump Astro / `@astrojs/*` | catalog | Path A, or official upgrade CLI then reconcile (see below) |
| Bump `daisyui` (web only) | `apps/web/package.json` | Path B |
| Survey / sweep | — | Path C |

---

## Recipes

Use **Node v24**. Filter names are package `"name"` values.

### Root scripts

| Script | Purpose |
|--------|---------|
| `pnpm deps:outdated` | What’s stale (`pnpm outdated -r`) |
| `pnpm deps:update` | Interactive in-range updates |
| `pnpm deps:sync` | Refresh lockfile from manifests + catalog |
| `pnpm deps:check` | Fail if `react` / `react-dom` / `@types/react` / `@types/react-dom` / `typescript` use literals instead of `"catalog:"` |

### Add or remove

```bash
pnpm add -w -D <package>                 # root tooling only
pnpm --filter web add <package>
pnpm --filter web add -D <package>
pnpm --filter server remove <package>
pnpm --filter @cornwall-ponds/db add -D <package>
```

Internal monorepo packages always use `"workspace:*"`, never a semver pin.

### After any change

1. `pnpm deps:sync`
2. `pnpm deps:check`
3. `pnpm check-types` / `pnpm build` (or targeted `turbo -F <pkg> <task>`)

### Overrides = force the whole graph

Security / force pins live under `overrides:` in [`pnpm-workspace.yaml`](../pnpm-workspace.yaml) (pnpm v11). Do not put npm-style `overrides` in root `package.json` — pnpm ignores them there.

Overrides rewrite **every** matching dependency edge (direct and transitive). Values are either:

| Value | Meaning | Example |
|-------|---------|---------|
| A literal version | Pin that exact (or range) version everywhere | `devalue: 5.8.1` |
| The catalog protocol | Reuse the version already defined under `catalog:` | `hono: "catalog:"` |

**Why some lines end with `:`** — `catalog:` is a **pnpm protocol**, same family as `workspace:` and `npm:`. The trailing colon is part of the protocol name, not YAML nesting. In `package.json` it looks like `"hono": "catalog:"`. In the workspace YAML it must be **quoted** (`"catalog:"`), because bare `catalog:` is invalid YAML (the parser treats the final `:` as starting a nested mapping).

Use `"catalog:"` in `overrides` when the package is already listed in `catalog:` (for example `hono`, `drizzle-orm`, `@types/node`). That keeps **one** version to edit: bump the catalog entry and the override follows. A second literal range in `overrides` **wins over** the catalog and will silently freeze you on the old version (that is how a catalog bump of `hono` can still install an older release).

Use a literal override only for leaves that are **not** cataloged — typical security pins such as `devalue`, `esbuild`, `ws`, or `yaml`.

---

## Worked example: Astro major with `@astrojs/upgrade`

Official upgrade CLIs are **allowed**. They are an exception to “only edit the catalog by hand,” because they also apply framework migrations. The rule that still holds: **reconcile the catalog afterward.**

**Wrong habit:** `cd apps/web && pnpm dlx @astrojs/upgrade` then stop — easy to leave literals, forget sync/check, and lose track of shared pins.

**Preferred sequence (from repo root):**

1. `pnpm --filter web dlx @astrojs/upgrade` (let the tool update Astro + related integrations and run its migrations).
2. Open `apps/web/package.json`. If Astro packages show literal versions (`"^7.…"`, etc.), copy those ranges into `pnpm-workspace.yaml` `catalog:` and set the web entries back to `"catalog:"`.
3. `pnpm deps:sync`
4. `pnpm deps:check`
5. Fix Astro breaking changes; run `pnpm --filter web exec astro check`, then `pnpm build` / `pnpm check-types`.

In this repo the Astro family **belongs in the catalog** so adapters and `astro` stay lockstep. Do not treat Astro as a forever-literal web-only dep.

---

## Common mistakes

| Mistake | Why it hurts | Do this instead |
|---------|--------------|-----------------|
| Blanket `pnpm update --filter web` (no package name) | Mixes catalog + web-only bumps in one opaque lockfile change | Path A for shared; Path B for one literal; Path C for interactive sweep |
| Editing `"catalog:"` into a literal in `apps/web` | Breaks single source of truth; `deps:check` fails for guarded packages | Edit `pnpm-workspace.yaml` catalog only |
| `cd apps/web` for every install/update | Folder-local mindset; skip catalog reconcile | `--filter web` from root |
| Skipping `deps:check` after upgrades | Literal react/typescript pins sneak back | Always `pnpm deps:check` |
| Downgrading Astro to silence Alchemy `0.93` peers | Alchemy peers lag your stack; downgrade fights the app | Accept/document — see [Reading install warnings](#reading-install-warnings) |
| `overrides` in root `package.json` | Ignored by pnpm v11 | `overrides:` in `pnpm-workspace.yaml` |
| Literal override for a cataloged package (e.g. `hono: ^4.12.21` while catalog says `^4.13.22`) | Override wins; catalog bump appears to do nothing | `hono: "catalog:"` in overrides (quoted) |
| Unquoted `catalog:` in YAML overrides | YAML parse error (`bad indentation of a mapping entry`) | Always write `"catalog:"` with quotes |

---

## Reading install warnings

After `pnpm update`, `pnpm deps:sync`, or `pnpm peers check`, the terminal often prints noise that is **not** a failed install. Ask first: *which warning class is this?*

```mermaid
flowchart TD
  warn["Install or peers check warning"] --> kind{"Warning class?"}
  kind -->|"deprecated subdependency"| whyDep["pnpm why package"]
  whyDep --> owner{"Can we bump the direct owner?"}
  owner -->|"yes"| pathAB["Path A or B for that owner"]
  owner -->|"no / brittle"| waitUp["Document and wait on upstream"]
  kind -->|"unmet peer"| peerQ{"Optional Alchemy lag or Lucide Astro 7?"}
  peerQ -->|"yes"| accept["Accept; do not downgrade app stack"]
  peerQ -->|"other"| align["Treat as real alignment work"]
```

Two classes, two meanings:

| Class | What it means | Typical action |
|-------|---------------|----------------|
| Deprecated **sub**dependency | A *transitive* package (you did not declare it) carries an upstream deprecation notice | Find the owner with `pnpm why`; bump that owner when you can; avoid leaf overrides unless you retest |
| Unmet **peer** | A package expects *your* project to provide a version in a declared range, and the installed version is outside that range (or missing) | Decide whether the peer metadata is lagging, optional, or a real alignment task — see below |

Peers and deprecations are **advisory** relative to `pnpm deps:check`, `astro check`, and build. Clearing a warning with a leaf override is not a substitute for Path A/B on the package that owns the dependency.

### Deprecated subdependencies

A deprecation notice names the leaf. The leaf is almost never something you listed in `apps/web` or the catalog. pnpm still prints it because something in your tree depends on it.

**Teach yourself the chain first:**

```bash
pnpm why @aws-sdk/core
pnpm why @smithy/core
pnpm why @esbuild-kit/core-utils
pnpm why @esbuild-kit/esm-loader
pnpm why glob
pnpm why node-domexception
```

**Known cases (as of this writing)** — the six packages that commonly appear after installs in this monorepo:

| Package | Pulled in by (approx.) | Why it shows | Stance |
|---------|------------------------|--------------|--------|
| `@aws-sdk/core` (e.g. `3.974.x`) | `alchemy` → `@aws-sdk/credential-providers` | Upstream AWS SDK deprecation / bug notice | Wait for Alchemy to bump its AWS graph |
| `@smithy/core` (e.g. `3.24.x`) | Same Alchemy → AWS / Smithy chain | Same family as `@aws-sdk/core` | Wait with that AWS bump |
| `@esbuild-kit/core-utils` | `drizzle-kit` | Merged into `tsx`; kit is legacy | Wait for `drizzle-kit` to drop it |
| `@esbuild-kit/esm-loader` | `drizzle-kit` → `@esbuild-kit/*` | Same legacy kit | Wait with `drizzle-kit` |
| `glob@10.x` | Direct dependency of `alchemy` | Old `glob` line deprecated | Wait for Alchemy; do not casually override `glob` without retesting |
| `node-domexception` | `wrangler` → `cloudflare` → formdata path, and `shadcn` → `node-fetch` → fetch-blob path | Prefer native `DOMException` on modern Node | Harmless on Node 18+; wait on those owners |

**Already mitigated locally:** [`pnpm-workspace.yaml`](../pnpm-workspace.yaml) has `"@esbuild-kit/core-utils>esbuild": 0.25.12` so the deprecated kit does not drag an ancient nested `esbuild`. That override does **not** remove `@esbuild-kit/*` itself.

**Do:** bump `alchemy`, `drizzle-kit`, `wrangler` / `@astrojs/cloudflare`, or `shadcn` when you are ready (Path A for cataloged owners, Path B for literals). **Don’t:** add overrides for every deprecated leaf just to silence the banner.

### Peer dependency issues

A **peer dependency** is a contract: “I need this library in *your* project; I will not ship my own copy.”

| Role | Meaning |
|------|---------|
| Declared peer | Range in the *depender’s* `package.json` |
| Installed version | What this workspace actually resolved |
| Unmet peer | Installed version is outside that range (or missing) |

Important nuances here:

1. **Unmet peer ≠ install failure.** The lockfile can resolve fine; `pnpm peers check` is reporting metadata skew.
2. **Optional peers still appear.** Alchemy marks `astro`, `@astrojs/cloudflare`, and `@libsql/client` optional, but `pnpm peers check` still flags them when they are present and out of range.
3. **Wrong fix:** Downgrade the app stack to match a lagging peer range. **Right fix:** Align when the *owning* package catches up, or migrate that owner deliberately (e.g. Alchemy major).

#### Known accepted skew

Run `pnpm peers check` from the repo root. Expect noise like the following while Alchemy stays on `0.93` and Astro stays on 7.

| Report (typical) | Who wants it | Why it mismatches | Stance |
|------------------|--------------|-------------------|--------|
| `@libsql/client` installed `0.18.x`, Alchemy wants `^0.15.12` | `alchemy@0.93` (optional) | Caret on `0.15` does not include `0.18`; db package intentionally runs newer libsql | **Ignore** for Alchemy. Do not downgrade libsql to clear the warning |
| `astro` installed `7.x`, Alchemy wants `^5.13.2` | `alchemy@0.93` (optional) | Alchemy peer metadata frozen around Astro 5 | **Ignore.** Never downgrade Astro for Alchemy |
| `@astrojs/cloudflare` installed `14.x`, Alchemy wants `^12.6.4` | `alchemy@0.93` (optional) | Adapter 14 is the Astro 7 line; Alchemy still declares adapter 12 | **Ignore.** Same rule as Astro |
| `astro` `7.x` vs `@lucide/astro` wanting `"^4 \|\| ^5 \|\| ^6"` | `@lucide/astro` (direct in web) | Lucide peer range not yet listing Astro 7 | Smoke-test icons + `astro check`; wait for a Lucide release that declares Astro 7 |

Tailwind typography peer noise against Tailwind 4 is often a false positive on complex OR ranges — same “read the range, don’t panic” habit.

`@cloudflare/workers-types` is on the **v5** catalog line (matches Wrangler’s `^5` peer). Dated entrypoints (`…/2022-11-30`, etc.) are gone; import the package root or `/experimental`, or prefer `wrangler types` for app-local runtime types.

#### Decision rubric

1. Optional Alchemy `0.93` peer wanting older Astro / `@astrojs/cloudflare` / `@libsql/client`? → **Accept.** Document. Do not downgrade.
2. `@lucide/astro` vs Astro 7? → Verify icons and `astro check`; prefer waiting for Lucide over downgrading Astro.
3. Anything else? → Treat as real alignment (Path A catalog or Path B app-only), then `pnpm deps:sync` and verify.

Long-term clears for the Alchemy rows: a deliberate Alchemy migration (or any Alchemy release that widens those peers). Until then, the Common mistakes table already forbids fighting the app stack to silence peers.

---

## Reference

### Update cadence (manual only)

No Renovate/Dependabot. Batch by risk:

1. Catalog / lockfile hygiene
2. Safe minors/patches within current majors
3. Coupled families together (`@orpc/*`, better-auth + CLI, react types, Astro + `@astrojs/*`)
4. Majors (Alchemy v2, TypeScript majors, etc.) in separate deliberate PRs

### Held majors (do not chase `pnpm outdated`)

| Package | Pin / stance | Why |
|---------|--------------|-----|
| `@types/node` | Stay on **24.x** (catalog exact) | Match Node **24** runtime (devcontainer, CI). Do **not** bump to 25 (EOL, never LTS) or 26 until the runtime moves. |
| `alchemy` | Stay on **`^0.93.9`** | `2.0.0-beta.*` is an Effect/`Alchemy.Stack` rewrite + adopt deploy — schedule as an infra migration, prefer non-beta when available. |
| Node runtime | Stay on **24** | Node 26 Active LTS is a separate Dockerfile / CI / engines migration; bump `@types/node` to 26 in that same PR. |

### Peers

See [Reading install warnings](#reading-install-warnings) for peer vs deprecation teaching, known Alchemy / Lucide skew, and the decision rubric. Do not downgrade the Astro family to silence Alchemy `0.93`.

### Turbo

Turbo runs tasks; it does not install packages. After big upgrades, caches may look stale — use `turbo build --force` only when debugging cache issues.

### Quick inspect

```bash
pnpm deps:outdated
pnpm why <package-name>    # who pulls a deprecated leaf?
pnpm list <package-name> -r
pnpm peers check           # unmet peers (often advisory)
```

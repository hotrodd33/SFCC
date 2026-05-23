# Copilot / AI Agent Instructions — WD.SFCC

Purpose: give an AI coding agent the concise, actionable context needed to be productive in this Salesforce Commerce Cloud (SFCC) multi‑cartridge repository.

- **Quick Repo Map:**
  - Root files: `package.json`, `cli.js`, `dw.json`, `sfraBuilderConfig.js`, `azure-pipelines.yml` — project scripts, build config, and CI.
  - `cartridges/`: application cartridges (controllers, ISML templates, client JS/SCSS, static assets).
  - `dependencies/`: local packages, SFRA base, `sfra-webpack-builder`, and bundled tools (often added via git subtree).
  - `dependencies_overrides/`: pinned or patched dependency folders to override upstream packages.
  - `migrations/`: code & content migration scripts used by `b2c-tools`.
  - `scripts/`: helper scripts (SVG sprite, static cleanup, other build helpers).
  - `data/`: sample data generators and lists (inventory, pricebook, SKU/style lists).
  - `.vscode/mcp.json`: MCP server config used to launch the local MCP bridge (see MCP section).
  - `Sandbox - FileSystem/`, `Static/`, `Impex/`, `Logs/`: local snapshots and sandbox artifacts useful when debugging uploads or server-side issues.

- **Project shape (big picture):** This repo is an SFCC multi‑cartridge storefront. Application code lives under `cartridges/` (e.g. `app_rws`, `app_redwing`). Shared platform libraries and third‑party plugins live in `dependencies/` and are often added as git subtrees. The repo bundles an SFRA base under `dependencies/storefront-reference-architecture` and a webpack/SRFABuilder in `dependencies/sfra-webpack-builder`.

- **Build / dev / deploy workflows:** Primary scripts are in `package.json`:
  - install: `npm install` (repo uses npm)
  - dev watch: `npm run start` (runs sprite build + `build:watch`)
  - build (dev): `npm run build` or `npm run build:dev` (uses `rspack` with `dependencies/sfra-webpack-builder/rspack.config.js`)
  - production build: `npm run build:prod`
  - package zip for deployment: `npm run build:zip` (via `cli.js package`)
  - deploy to sandbox: `npm run deploy` (wraps `b2c-tools code deploy`)
  - migrations: `npm run migrate` (uses `migrations` folder)

- **Sandbox sync & debugging:** Uses `b2c-tools` and optional `dw.json` for credentials. Common commands from README:
  - `npm install && dwre sync -d && npm run start`
  - `dwre migrate apply` (run only on integration/develop branches)
  - Prophet debugger / VS Code requires a `dw.json` file (see README examples).

- **MCP / local dev server:**
  - This repo includes an MCP server entry used by VS Code and local tooling at `.vscode/mcp.json`. The file configures an `sfcc-dev` server that runs `npx sfcc-dev-mcp --dw-json dw.json`.
  - Purpose: run a local MCP bridge using the project's `dw.json` credentials so tools and debuggers (Prophet, MCP-based extensions) can interact with the sandbox without global install steps.
  - To run directly from the repo (requires `dw.json` in project root):

    ```bash
    npx sfcc-dev-mcp --dw-json dw.json
    ```

  - Or use the VS Code MCP server configuration: the `.vscode/mcp.json` entry `sfcc-dev` runs `npx` with `sfcc-dev-mcp` and will pass the `dw.json` flag. Confirm `dw.json` contains the correct hostname/credentials before starting.
  - Notes:
    - `dw.json` is required for the MCP server to authenticate; avoid committing real credentials to git.
    - The MCP server process is useful for local debugging and tooling that expects an MCP endpoint; stop it when not needed to free ports.

- **Conventions & patterns to follow (specific):**
  - Cartridge layout: each cartridge has `cartridge/controllers`, `templates`, `client`, `static`. Match existing controllers (e.g. `cartridges/app_rws/cartridge/controllers/Account.js`) when adding server‑side code.
  - ISML linting and fixes: `npm run lint:isml` / `npm run fix:isml` (project uses `isml-linter` and runs an ISML build task `build:isml`).
  - JS lint: `npm run lint` → runs `eslint .` using the project lint config. Follow Airbnb base + project overrides.
  - JavaScript language levels: Files under `cartridges/**/cartridge/client/default/js` are authored as ES6 (modern syntax, modules, arrow functions, let/const). These are bundled/transpiled by `dependencies/sfra-webpack-builder`/`rspack` and may use Babel settings. All other repository JavaScript that runs on the SFCC server (controllers, server-side scripts, ISML inline scripts) must be ES5-compatible because they run on the Rhino environment—avoid `import`/`export`, arrow functions, and modern-only globals in those files. Example: `cartridges/app_rws/cartridge/client/default/js/components/foo.js` => ES6; `cartridges/app_rws/cartridge/controllers/Account.js` => ES5.
  - Repository ES level by directory: As a simple rule-of-thumb, source files and folders located at the repository root (and any folders that are not `cartridges/`, `dependencies/`, or `dependencies_overrides/`) are authored as ES6. This covers build tooling, CLI scripts, `scripts/`, `data/`, config files (e.g. `cli.js`, `sfraBuilderConfig.js`, `webpack.config.js`), and other developer utilities which can use modern Node/ES features.
    - Keep cartridge server-side code (anything under `cartridges/*/cartridge/controllers`, server-side scripts, and ISML inline scripts) ES5 for Rhino compatibility.
    - Keep cartridge client code (e.g. `cartridges/**/cartridge/client/**`) ES6 — it is bundled and transpiled by the build pipeline.
    - When in doubt, prefer ES6 for root-level tooling and packages under `dependencies/` that are intended to be built/bundled; prefer ES5 for code that runs on the SFCC server runtime.
  - SVG sprite: project uses `scripts/compileSvgSprite.js` and package.json `tasks` entry to build `symbols.svg` into cartridge static assets. When adding SVGs, update that task pattern.
  - Webpack / bundle config lives in `dependencies/sfra-webpack-builder`. To change build outputs or dev server flags, edit `rspack.config.js` there and invoke `npm run build:dev` or `npm run start`.
  - Local package references: many dependencies are local file refs in `package.json` (e.g. `gtm`, `plugin_productcompare`, `sfra`). Expect local-file linking when developing.

  - Directory roles / where to work:
    - `root/cartridges`: the primary working environment for website changes — author new controllers, templates, and client code here.
    - `root/dependencies`: downloaded or upstream cartridges (often added as git subtrees). Treat these as upstream/unchanged; prefer adding fixes via overrides rather than editing these directly.
    - `root/dependencies_overrides`: direct overrides to `dependencies` used for targeted patches and bugfixes. These should contain minimal fixes only — avoid adding RW-specific business logic here.

- **Code & data flows (where to look):**
  - Server controllers: `cartridges/*/cartridge/controllers` — entry points for requests.
  - Client assets: `cartridges/*/cartridge/client` for source JS/SCSS, and `cartridges/*/cartridge/static` for built assets.
  - Build orchestration: root `cli.js`, `sfraBuilderConfig.js`, and `package.json` scripts.
  - Migration/content: `migrations/` directory; managed by `b2c-tools` commands.

- **Integration & external dependencies:**
  - SFCC APIs (OCAPI/SCAPI) and `sfra` base under `dependencies/storefront-reference-architecture`.
  - Deployment and instance management through `@SalesforceCommerceCloud/b2c-tools` (bundled under `dependencies/b2c-tools`).
  - CI uses workflows in submodules; top‑level CI uses `azure-pipelines.yml`.

- **Repository rules / notable gotchas:**
  - Node engine: Node >= 18 (see `package.json` `engines`). Some commands set `NODE_OPTIONS=--openssl-legacy-provider` in README to avoid OpenSSL mismatch with older deps.
  - Many packages are pinned and provided via `dependencies/`. Do not attempt to update without verifying downstream compatibility (esp. SFRA and webpack builder).
  - Use git subtrees for third‑party plugins; there are examples in README for adding/updating subtrees.

- **What to change and how to verify:**
  - Small controller/template change: run `npm run start`, make change, verify in sandbox via `dwre sync -d` or via local dev upload.
  - Build changes to bundle: run `npm run build:dev` or `npm run build:prod` and inspect `cartridges/*/cartridge/static` outputs.
  - Migration/content changes: `npm run migrate`.

- **Files to inspect first when triaging a bug:**
  - `package.json` (scripts, paths)
  - `sfraBuilderConfig.js` and `dependencies/sfra-webpack-builder/rspack.config.js`
  - Cartridge with the problem (e.g. `cartridges/app_rws/cartridge/controllers/Account.js`)
  - `migrations/`

- **Storefront controller paths:**
  - Site cartridge lookup order is declared in each site's `site.xml` under `migrations/base_migration/sites/**/site.xml` in the `<custom-cartridges>` element. This colon-separated list defines the cartridge search order used to resolve controllers, templates and static assets for that site. Example: `/migrations/base_migration/sites/RedWing/site.xml`.
  - Controllers live at `cartridges/<cartridge>/cartridge/controllers/*.js`. When multiple cartridges define the same controller path, the cartridge listed earlier in `<custom-cartridges>` wins. Example controller: `cartridges/app_rws/cartridge/controllers/Account.js`.
  - To find which cartridges are active for a site, grep the migrations folder for `<custom-cartridges>`:

    ```bash
    # list sites and their cartridge order
    grep -R "<custom-cartridges" migrations/base_migration/sites -n
    # show only the cartridge list for one site
    sed -n '1,40p' migrations/base_migration/sites/RedWing/site.xml
    ```

  - When adding a new controller, ensure the target cartridge appears in the site's `<custom-cartridges>` list and its ordering is appropriate (earlier = higher priority). If you change cartridge ordering, test routing/updater behavior in a sandbox.

If anything above is ambiguous or you want examples for a specific cartridge, tell me which controller/template or workflow you want documented and I will expand these instructions.

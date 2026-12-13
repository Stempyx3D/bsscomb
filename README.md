# bsscomb

bsscomb is a local Bee Swarm Simulator hive editor in development. Open the editor without an account, plan a hive and keep backups on your device.

**Try the [Alpha 0.13 design](materials/designs/alpha%20design%200.13/README.md)** for the interactive experience. The production workspace currently contains the readiness screen, catalog and hive core. See the [design handoff](docs/milestones/M2.md) and [implementation status](docs/PROGRESS.md).

With Node.js 24.12.0 and its bundled Corepack, run the following from the repository root.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open the local URL printed by Vite. See [development](docs/DEVELOPMENT.md) for browser setup and checks, [release gates](docs/ROADMAP.md) for planned features and [materials](materials/README.md) for the standalone prototype.

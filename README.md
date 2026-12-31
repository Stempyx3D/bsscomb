# bsscomb

[Open bsscomb](https://bsscomb.pages.dev/) – [Hive planner guide](https://bsscomb.pages.dev/about/)

bsscomb is a local Bee Swarm Simulator hive editor. [Alpha 0.1.0](docs/milestones/alpha-0.1.0.md) is a release candidate. Open the editor without an account, plan a hive and keep backups on your device.

Drag the background to move your hive. On a phone, drag with two fingers anywhere on the hive to pan with any tool. Pinch to zoom. Export a .bssc project or JSON backup before switching browsers or moving to a new address.

The React editor includes local projects, combo placement and image export. See the [editor walkthrough](docs/milestones/editor.md), [design reference](docs/milestones/M2.md) and [implementation status](docs/PROGRESS.md).

With Node.js 24.12.0 and its bundled Corepack, run the following from the repository root.

```sh
corepack pnpm install --frozen-lockfile
corepack pnpm dev
```

Open the local URL printed by Vite. See [development](docs/DEVELOPMENT.md) for browser setup and checks, [release gates](docs/ROADMAP.md) for planned features and [materials](materials/README.md) for the standalone prototype.

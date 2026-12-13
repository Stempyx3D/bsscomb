# Confirmed planning decisions

> Historical record. The [local editor decision](decisions/2026-12-13-local-editor.md) overrides conflicting recommendations.

Baseline approved December 12, 2026. These are commitments about intended behavior, not evidence that features already ship. Keep IDs stable. Record superseding decisions, affected IDs, alternatives, consequences and approval in a dated decision record. See the [audit](AUDIT.md) for implementation boundaries.

## U1 Product

| ID | Choice | Confirmed scope |
|---|---|---|
| Q1 | C | Responsive installable offline PWA |
| Q2 | C | Public planner with optimization and assistant |
| Q3 | C | All hive types in editor, specialized recommendations phased |
| Q4 | B | Rebuild with asset review, data and import compatibility |
| Q5 | B | Detailed progression by equipment and hive attributes |
| Q6 | B | Free core, limited hosted AI, optional personal keys |
| Q7 | B | English first, localization ready |
| Q8 | bsscomb | bsscomb for product and repository |

## U2 Editor

| ID | Choice | Confirmed scope |
|---|---|---|
| Q9 | C | Three resizable collapsible panes and fullscreen |
| Q10 | C | Dark BSS theme with honey accents and full hex faces |
| Q11 | C | Touch, keyboard, drag, click and bulk editing |
| Q12 | C | Multiple configurable combo overlay modes |
| Q13 | B | Searchable advanced catalog, favorites and recent bees |
| Q14 | B | Unlocked slot count and future planning |
| Q15 | B | Multiple open build tabs |
| Q16 | C | Detailed two-hive comparison |
| Q17 | C | Undo, redo, snapshots and named versions |
| Q18 | C | JSON, PNG, SVG, links, later screenshot recognition |
| Q19 | B | Dedicated mobile editor |
| Q20 | B | Adjust scale, colors, labels and density |

## U3 Game model

| ID | Choice | Confirmed scope |
|---|---|---|
| Q21 | B | Optional advanced attributes and bulk edits |
| Q22 | B | Independent position, replacement, attribute and full locks |
| Q23 | C | Detailed reusable beequip inventory |
| Q24 | C | Optional comprehensive equipment profiles |
| Q25 | B | Versioned data-driven pattern catalog |
| Q26 | B | Explain activation and feasibility states |
| Q27 | B | Evidence-based stacking and overlap rules |
| Q28 | B | Advanced stats, later simulation |
| Q29 | C | Standard and Sandbox |
| Q30 | C | Inferred progression with corrections |
| Q31 | B | Resource budgets and probabilistic costs |
| Q32 | C | Reviewed, versioned game updates and confidence labels |

## U4 Optimization

| ID | Choice | Confirmed scope |
|---|---|---|
| Q33 | C | Mathematical solver with AI assistance |
| Q34 | C | Presets and custom objectives |
| Q35 | C | Seven priority levels including forbidden |
| Q36 | C | Explain substitutions and require consent |
| Q37 | C | Configurable objective ordering |
| Q38 | C | Adjustable diverse results |
| Q39 | C | Conflict explanations and alternatives |
| Q40 | C | Progressive timed search |
| Q41 | C | Local first with optional remote help |
| Q42 | C | Step-by-step rearrangement guide |
| Q43 | C | Evidence-based region preferences |
| Q44 | C | Selective preview, revalidation and backup |

## U5 Assistant

| ID | Choice | Confirmed scope |
|---|---|---|
| Q45 | C | Chat plus three structured modes |
| Q46 | C | Curated retrieval and controlled research |
| Q47 | C | Flexible versioned classical templates |
| Q48 | C | Actionable recommendation cards |
| Q49 | C | Ask only relevant missing context |
| Q50 | C | Editable per-profile memory separate from history |
| Q51 | C | Controlled editor functions |
| Q52 | C | Selectable communication styles |
| Q53 | C | Evidence, uncertainty and independent validation |
| Q54 | C | Replaceable providers, personal keys and future local models |
| Q55 | C | Local processing, caching and quotas |
| Q56 | C | Automated discovery with reviewed publication |
| Q57 | C | Tracked progression roadmap |
| Q58 | C | Weighted objectives |

## U6 Persistence

| ID | Choice | Confirmed scope |
|---|---|---|
| Q59 | C | Guest core and optional registration |
| Q60 | C | Google, Discord and email |
| Q61 | C | Offline-first database and optional sync |
| Q62 | C | Independent player profiles and copies |
| Q63 | C | Selective profile and build sync |
| Q64 | C | Preserve both conflicting versions |
| Q65 | C | Selective guest migration |
| Q66 | C | Sign-out options and pending-change warning |
| Q67 | C | Files, links and QR sharing |
| Q68 | C | Snapshots and owner-published live links |
| Q69 | C | Curated templates and later moderated community library |
| Q70 | D | View and duplicate first, defer collaboration |
| Q71 | C | Local backups, cloud recovery and trash |
| Q72 | C | Configurable privacy and minimal data |
| Q73 | C | Offline queue and cached functionality |
| Q74 | B | Local capacity limits and configurable cloud quotas |

## U7 Stack

| ID | Choice | Confirmed scope |
|---|---|---|
| Q75 | A | React, TypeScript and Vite |
| Q76 | B | Tailwind, shadcn/ui, Radix and custom components |
| Q77 | B | SVG board |
| Q78 | C | Zustand, Immer and TanStack Query |
| Q79 | B | Dexie on IndexedDB |
| Q80 | C | Hono on Workers, optional Python later |
| Q81 | A | Supabase Postgres and Auth |
| Q82 | B | Revision-based sync |
| Q83 | D | TypeScript workers, optional Rust WASM and OR-Tools |
| Q84 | B | Provider adapters, Workers AI first candidate |
| Q85 | C | Structured search then semantic retrieval |
| Q86 | C | Validated versioned files and distribution bundles |
| Q87 | B | Cloudflare hosting |
| Q88 | C | pnpm workspace monorepo |
| Q89 | B | Workbox with controlled updates |
| Q90 | B | Strict automated development toolchain |

## U8 Delivery

| ID | Choice | Confirmed scope |
|---|---|---|
| Q91 | C | Incremental usable milestones |
| Q92 | B | Editor and local solver MVP |
| Q93 | A | M0 through M16 in roadmap order |
| Q94 | C | Compare interactive designs and approve before production UI |
| Q95 | C | Initial and ongoing game data audit |
| Q96 | B | Module coverage targets |
| Q97 | C | Random, invariant, exhaustive and independent solver checks |
| Q98 | B | Measurable performance budgets |
| Q99 | C | PR, scheduled and release CI |
| Q100 | C | Small topic branches |
| Q101 | C | Verified autonomous squash merges to dev within authorized scope |
| Q102 | C | Local, preview, development and production environments |
| Q103 | B | Semantic releases and separate data versions |
| Q104 | C | Structured docs, decisions and implementation tracking |
| Q105 | C | Optional sanitized telemetry |
| Q106 | C | Structured audit before coding |

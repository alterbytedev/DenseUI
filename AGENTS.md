# Instructions for coding agents

To **use** the kit in an app, read `llms-full.txt`. The rest of this file is for changing the kit.

`CONTRIBUTING.md` has the setup, the component rules and how to add a component. Read it first.

## Every change to the kit gets a version

The kit is `registry/` and `registry.json`. After a fix or a new feature there:

1. Write it under `## [Unreleased]` in `CHANGELOG.md`, under `### Added`, `### Changed`, `### Fixed` or `### Removed`. Put the heading `## [Unreleased]` above the newest version if it is not there.
2. Run `npm run release`. Only fixes raise the patch number (0.5.1 to 0.5.2), anything else raises the minor number (0.5.1 to 0.6.0). Do not edit the version by hand.
3. Run `npm run build:registry`, `npm run build:api` and `npm run build:llms`, `git add` the results, then run `npm run check`.
4. When asked to commit: commit, then `git tag -a vX.Y.Z -m "vX.Y.Z"`. Do not skip the tag: the version test compares with the last one.

## Screens stay tidy

- Boxes beside each other end on the same line, pages share the same edges, no control wraps on its own, nothing spills out of its box, no half-empty screen.
- Look at screenshots at phone (390 px), 1366 and 1920 px before saying a screen is done.
- When you find a new kind of mess, fix it and add a test for it to `tests/e2e/tidy.spec.ts`.

The look is a very dense operations console; `demo/console/` is the reference.

# Contributing

Thanks for helping. The project is MIT licensed, and what you send in is under the same license.
Only free material belongs here: no paid templates, assets or fonts, and no code you may not give away.

## Set up

Needs Node 22.12 or newer.

```bash
npm install
npx playwright install chromium   # once
npm run dev                       # demo console and screens
npm run docs                      # docs site
```

## Rules for a component

- Sizes and colors come from tokens in `registry/alterbyte/alterbyte.css`. No pixel heights, font sizes or colors in component rules.
- Rows you can click use `--ab-row`. Read-only rows use `--ab-data-row`.
- Click targets are at least 24 by 24 px.
- Screens are tidy: boxes beside each other end on the same line, a page is centred or starts on the same edge as the others, a row of controls does not wrap one item on its own, and nothing spills out of its box. `tests/e2e/tidy.spec.ts` checks this; add to it when you find a new kind of mess.
- Check it on a phone (360 px wide) and a tablet. A screen that cannot work there uses `DesktopOnly`.
- Everything works with the keyboard, in all three densities and both themes.
- A new color needs a dark value and a line in the contrast test.
- A new dependency needs an MIT-compatible license. Run `npm run licenses -- --write` and commit `THIRD_PARTY.md`.
- Check the library's current documentation before using an API.

## Adding a component

1. Write it in `registry/alterbyte/` and add its item to `registry.json`, also to `all`.
2. Add `docs/examples/<name>.tsx` and an entry in `docs/pages.ts`.
3. Add unit tests in `tests/unit/` and browser tests in `tests/e2e/`. Component tests run on the docs example.
4. Add a line under `## [Unreleased]` in `CHANGELOG.md`.

## Before you send a change

```bash
npm run build:registry   # after changing registry/
npm run build:api        # after changing a component's props
npm run check            # types, unit tests, licenses, generated files, browser and accessibility tests
npm run test:install     # installs the kit into a fresh Next.js app; needs network
```

`npm run check` compares `public/r/` and `docs/api.json` with what is staged, so `git add` them first.

## Versions

Semantic versioning. Because the kit is copied into apps with the shadcn CLI, these count as breaking: removing or renaming an export, a prop, a token, a class name or a registry item, or changing what a density measures.

Before 1.0.0 a breaking change raises the minor number (0.1.0 to 0.2.0). From 1.0.0 it raises the major number.

Changes collect under `## [Unreleased]` at the top of `CHANGELOG.md`, in `### Added`, `### Changed`, `### Fixed` or `### Removed`.

To release:

1. `npm run release` dates those changes and raises the number in `package.json` and the lock file: the patch number when there are only fixes, the minor number otherwise. `npm run release -- 1.0.0` asks for a new major number.
2. Run `npm run check` and `npm run test:install`.
3. Commit, then tag: `git tag -a v0.6.0 -m "v0.6.0"`.

The unit tests fail while `registry/` or `registry.json` differ from the last tag and the number has not been raised.

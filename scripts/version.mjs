// How a release number follows from the changelog. Used by release.mjs and the version test.

/** Releases in the changelog, newest first, with the headings (Added, Fixed...) each one has. */
export const releases = (log) =>
  log.split(/^## /m).slice(1).flatMap((block) => {
    const version = /^\[(\d+\.\d+\.\d+)\]/.exec(block)?.[1];
    return version ? [{ version, kinds: [...block.matchAll(/^### (\w+)/gm)].map((m) => m[1]) }] : [];
  });

/** Only fixes raise the patch number; anything else raises the minor number. */
export const nextVersion = (current, kinds) => {
  const [major, minor, patch] = current.split(".").map(Number);
  return kinds.every((kind) => kind === "Fixed") ? `${major}.${minor}.${patch + 1}` : `${major}.${minor + 1}.0`;
};

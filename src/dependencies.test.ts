import { describe, expect, it } from "vitest";
import manifest from "../package.json?raw";
import lockfile from "../package-lock.json?raw";

const pkg = JSON.parse(manifest);
const locked = JSON.parse(lockfile).packages;

describe.each(["dependencies", "devDependencies"])("%s", (group) => {
  // An unpinned dependency already broke one service at startup.
  it("are pinned to the version of the lockfile", () => {
    for (const [name, version] of Object.entries(pkg[group]))
      expect(`${name}@${version}`).toBe(
        `${name}@${locked[`node_modules/${name}`].version}`,
      );
  });
});

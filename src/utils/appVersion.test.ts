import { describe, expect, it } from "vitest";
import { resolveAppVersion } from "./appVersion";

describe("resolveAppVersion", () => {
  it("uses the release version from the build", () => {
    expect(resolveAppVersion("1.3.0", "1.5.1")).toBe("1.3.0");
  });

  it("accepts the git tag form with a leading v", () => {
    expect(resolveAppVersion("v1.3.0", "1.5.1")).toBe("1.3.0");
    expect(resolveAppVersion(" v2.0.0-rc.1 ", "1.5.1")).toBe("2.0.0-rc.1");
  });

  it("falls back to package.json when nothing usable is passed", () => {
    expect(resolveAppVersion(undefined, "1.3.0")).toBe("1.3.0");
    expect(resolveAppVersion("", "1.3.0")).toBe("1.3.0");
    expect(resolveAppVersion("dev", "1.3.0")).toBe("1.3.0");
    expect(resolveAppVersion("latest", "1.3.0")).toBe("1.3.0");
  });
});

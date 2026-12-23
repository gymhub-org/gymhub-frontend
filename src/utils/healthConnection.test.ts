import { describe, expect, it } from "vitest";
import { getHealthConnectionState } from "./healthConnection";

describe("getHealthConnectionState", () => {
  it("is connected when Google Health is linked", () => {
    expect(
      getHealthConnectionState({
        health_connected: true,
        health_reconnect_required: false,
      }),
    ).toBe("connected");
  });

  it("is not connected when nothing is linked", () => {
    expect(
      getHealthConnectionState({
        health_connected: false,
        health_reconnect_required: false,
      }),
    ).toBe("not_connected");
    expect(getHealthConnectionState(null)).toBe("not_connected");
  });

  it("asks for reconnection for users with legacy tokens only", () => {
    expect(
      getHealthConnectionState({
        health_connected: false,
        health_reconnect_required: true,
      }),
    ).toBe("reconnect_required");
  });
});

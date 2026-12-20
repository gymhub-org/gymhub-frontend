import { beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("./api", () => ({
  default: { get: vi.fn(), delete: vi.fn() },
}));

import api from "./api";
import { healthConnectionService } from "./healthConnection";

describe("healthConnectionService", () => {
  beforeEach(() => vi.clearAllMocks());

  it("reads the connection status from /auth/health/status", async () => {
    const status = {
      provider: "google",
      connected: true,
      reconnect_required: false,
      has_location_scope: false,
      missing_scopes: [],
    };
    vi.mocked(api.get).mockResolvedValue({ data: status });
    await expect(healthConnectionService.getStatus()).resolves.toEqual(status);
    expect(api.get).toHaveBeenCalledWith("/auth/health/status");
  });

  it("requests the consent URL from /auth/health", async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { url: "https://x" } });
    await expect(healthConnectionService.getAuthUrl()).resolves.toEqual({
      url: "https://x",
    });
    expect(api.get).toHaveBeenCalledWith("/auth/health");
  });

  it("disconnects with DELETE /auth/health", async () => {
    vi.mocked(api.delete).mockResolvedValue({ data: { message: "ok" } });
    await healthConnectionService.disconnect();
    expect(api.delete).toHaveBeenCalledWith("/auth/health");
  });
});

import { describe, expect, it } from "vitest";
import { resolveConfig } from "./config";

describe("resolveConfig", () => {
  it("falls back to local defaults when nothing is configured", () => {
    expect(resolveConfig({}, {})).toEqual({
      apiUrl: "http://localhost:8000",
      aiUrl: "http://localhost:8001",
      googleClientId: "",
    });
  });

  it("uses Vite build-time variables when runtime values are empty", () => {
    const cfg = resolveConfig(
      { API_URL: "" },
      { VITE_API_URL: "http://api.dev", VITE_GOOGLE_CLIENT_ID: "dev-id" },
    );
    expect(cfg.apiUrl).toBe("http://api.dev");
    expect(cfg.googleClientId).toBe("dev-id");
  });

  it("prefers runtime values and strips trailing slashes", () => {
    const cfg = resolveConfig(
      { API_URL: "https://api.example.com/", AI_URL: "https://ai.example.com" },
      { VITE_API_URL: "http://api.dev", VITE_AI_URL: "http://ai.dev" },
    );
    expect(cfg.apiUrl).toBe("https://api.example.com");
    expect(cfg.aiUrl).toBe("https://ai.example.com");
  });
});

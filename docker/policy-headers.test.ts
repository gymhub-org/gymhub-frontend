// @vitest-environment node
import { execFileSync } from "node:child_process";
import { describe, expect, it } from "vitest";

/** Runs the script the entrypoint uses and returns the headers it would configure. */
const render = (env: Record<string, string> = {}) => {
  const output = execFileSync("sh", ["docker/policy-headers.sh"], {
    env: { PATH: process.env.PATH, ...env },
    encoding: "utf-8",
    stdio: ["ignore", "pipe", "ignore"],
  });
  const headers: Record<string, string> = {};
  for (const [, name, value] of output.matchAll(
    /^add_header (\S+) "([^"]*)" always;$/gm,
  ))
    headers[name] = value;
  return { output, headers };
};

const directives = (policy: string) =>
  Object.fromEntries(
    policy.split(";").map((part) => {
      const [name, ...sources] = part.trim().split(" ");
      return [name, sources];
    }),
  );

const PRODUCTION = {
  BACKEND_URL: "https://api.gymhub.example/",
  AI_URL: "https://ai.gymhub.example:8443/v1",
};

describe("policy-headers.sh", () => {
  it("enforces the policy, with framing rules, by default", () => {
    const { headers } = render(PRODUCTION);
    expect(headers["Content-Security-Policy"]).toContain(
      "frame-ancestors 'self'",
    );
    expect(headers["Content-Security-Policy-Report-Only"]).toBeUndefined();
  });

  it("only reports the same policy when CSP_MODE=report-only", () => {
    const enforced = render(PRODUCTION).headers;
    const report = render({ ...PRODUCTION, CSP_MODE: "report-only" }).headers;
    expect(report["Content-Security-Policy"]).toBeUndefined();
    expect(enforced["Content-Security-Policy"]).toBe(
      `${report["Content-Security-Policy-Report-Only"]}; frame-ancestors 'self'`,
    );
  });

  it("stays enforced when CSP_MODE is not a known value", () => {
    const { headers } = render({ ...PRODUCTION, CSP_MODE: "off" });
    expect(headers["Content-Security-Policy"]).toBeDefined();
  });

  it("allows connections to the origins of the configured API and AI hosts", () => {
    const policy = render(PRODUCTION).headers["Content-Security-Policy"];
    expect(directives(policy)["connect-src"]).toEqual([
      "'self'",
      "https://api.gymhub.example",
      "https://ai.gymhub.example:8443",
      "https://accounts.google.com/gsi/",
    ]);
  });

  it("reads API_URL when BACKEND_URL is empty, like env.js", () => {
    const policy = render({ API_URL: "https://old.example" }).headers[
      "Content-Security-Policy"
    ];
    expect(directives(policy)["connect-src"]).toContain("https://old.example");
  });

  it("falls back to the app's default hosts when none is configured", () => {
    const policy = render().headers["Content-Security-Policy"];
    expect(directives(policy)["connect-src"]).toEqual(
      expect.arrayContaining([
        "http://localhost:8000",
        "http://localhost:8001",
      ]),
    );
  });

  it("never allows eval or inline scripts", () => {
    const policy = render(PRODUCTION).headers["Content-Security-Policy"];
    expect(policy).not.toContain("unsafe-eval");
    expect(directives(policy)["script-src"]).toEqual([
      "'self'",
      "https://accounts.google.com/gsi/client",
    ]);
  });

  it("does not let a configured URL inject into the nginx configuration", () => {
    const { output, headers } = render({
      BACKEND_URL: 'https://evil.example"; return 200 "pwned',
      AI_URL: "https://$host",
    });
    expect(output).not.toContain("pwned");
    expect(output).not.toContain("$host");
    expect(Object.keys(headers)).toHaveLength(2);
  });

  it("sends a short HSTS that can be raised or turned off", () => {
    const hsts = (env: Record<string, string>) =>
      render(env).headers["Strict-Transport-Security"];
    expect(hsts({})).toBe("max-age=300");
    expect(hsts({ HSTS_MAX_AGE: "31536000" })).toBe("max-age=31536000");
    expect(hsts({ HSTS_MAX_AGE: "0" })).toBeUndefined();
    expect(hsts({ HSTS_MAX_AGE: '1"; x' })).toBe("max-age=300");
  });
});

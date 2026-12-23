import { afterEach, describe, expect, it } from "vitest";
import { healthService } from "./health";
import { feedbackService } from "./feedbackService";
import { installFakeHttp } from "../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

// gymhub-backend declares these collection routes with a trailing slash
// (`@router.post("/")` under prefix /weight and /feedback). Calling the bare
// path makes FastAPI answer 307 and the browser repeats the request (and, behind
// a TLS-terminating proxy, can downgrade the redirect to http://).
describe("collection endpoints use the canonical backend path", () => {
  it.each([
    [
      "weight list",
      () => healthService.getWeightLogs(30),
      "get",
      "/weight/?days=30",
    ],
    [
      "weight create",
      () => healthService.logWeight({ date: "2026-12-01", weight_kg: 80 }),
      "post",
      "/weight/",
    ],
    ["feedback list", () => feedbackService.getAll(), "get", "/feedback/"],
    [
      "feedback submit",
      () => feedbackService.submit({ message: "Muy buena app" }),
      "post",
      "/feedback/",
    ],
  ])("%s", async (_name, call, method, url) => {
    const http = installFakeHttp(() => ({ status: 200, data: [] }));
    restore = http.restore;
    await call();
    expect(http.requests.map((r) => [r.method, r.url])).toEqual([
      [method, url],
    ]);
  });
});

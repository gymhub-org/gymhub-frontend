import { describe, expect, it } from "vitest";
import { safeHttpsUrl, safeImageUrl, youtubeEmbedId } from "./url";

describe("safeImageUrl", () => {
  it.each([
    [
      "https URL",
      "https://cdn.example.com/a.png",
      "https://cdn.example.com/a.png",
    ],
    ["scheme boundary: exactly https://", "https://", "https://"],
  ])("accepts %s", (_name, input, expected) => {
    expect(safeImageUrl(input)).toBe(expected);
  });

  it.each([
    ["http", "http://cdn.example.com/a.png"],
    ["javascript scheme", "javascript:alert(1)"],
    ["data scheme", "data:image/png;base64,AAAA"],
    ["protocol-relative", "//cdn.example.com/a.png"],
    ["single slash boundary", "https:/cdn.example.com/a.png"],
    ["uppercase scheme (strict rule)", "HTTPS://cdn.example.com/a.png"],
    ["leading whitespace", " https://cdn.example.com/a.png"],
    ["relative path", "/a.png"],
    ["empty string", ""],
  ])("rejects %s", (_name, input) => {
    expect(safeImageUrl(input)).toBeUndefined();
  });

  it("rejects null and undefined", () => {
    expect(safeImageUrl(null)).toBeUndefined();
    expect(safeImageUrl(undefined)).toBeUndefined();
  });
});

describe("safeHttpsUrl", () => {
  it("shares the https-only rule", () => {
    expect(safeHttpsUrl("https://youtu.be/x")).toBe("https://youtu.be/x");
    expect(safeHttpsUrl("javascript:alert(1)")).toBeUndefined();
  });
});

describe("youtubeEmbedId", () => {
  const ID = "dQw4w9WgXcQ";

  it.each([
    ["watch URL", `https://www.youtube.com/watch?v=${ID}`],
    [
      "watch URL with extra params after",
      `https://www.youtube.com/watch?v=${ID}&t=1`,
    ],
    ["watch URL with v not first", `https://www.youtube.com/watch?t=1&v=${ID}`],
    ["mobile host", `https://m.youtube.com/watch?v=${ID}`],
    ["short link", `https://youtu.be/${ID}`],
    ["short link with query", `https://youtu.be/${ID}?t=10`],
    ["embed path", `https://www.youtube.com/embed/${ID}`],
  ])("extracts the id from a %s", (_name, url) => {
    expect(youtubeEmbedId(url)).toBe(ID);
  });

  it.each([
    ["missing v param", "https://www.youtube.com/watch"],
    ["empty v param", "https://www.youtube.com/watch?v="],
    ["id too short", "https://www.youtube.com/watch?v=abc"],
    ["id with slash", "https://www.youtube.com/watch?v=abc/../../evil"],
    ["id with question mark", "https://youtu.be/abc?evil=1x"],
    ["id with encoded slash", "https://www.youtube.com/watch?v=aaaa%2Fbbbbbb"],
    ["foreign host", `https://evil.example.com/watch?v=${ID}`],
    ["lookalike host", `https://youtube.com.evil.example/watch?v=${ID}`],
    ["http scheme", `http://www.youtube.com/watch?v=${ID}`],
    ["javascript scheme", "javascript:alert(1)"],
    ["not a URL", "not a url"],
    ["empty", ""],
  ])("returns null for %s", (_name, url) => {
    expect(youtubeEmbedId(url)).toBeNull();
  });

  it("returns null for null and undefined", () => {
    expect(youtubeEmbedId(null)).toBeNull();
    expect(youtubeEmbedId(undefined)).toBeNull();
  });
});

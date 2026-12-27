import { describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import Login from "./pages/Login";
import html from "../index.html?raw";
import googleLogo from "../public/google-g.svg?raw";

vi.mock("./context/AuthContext", () => ({
  useAuth: () => ({ login: () => {} }),
}));

// Every external resource hands the visitor's IP to a third party before they sign in.
describe("first paint loads nothing from third parties", () => {
  it("index.html references no external stylesheet, script or preconnect", () => {
    const urls = [...html.matchAll(/<(?:link|script)\b[^>]*>/g)].flatMap(
      (tag) => tag[0].match(/(?:href|src)="(?:https?:)?\/\/[^"]+"/g) ?? [],
    );
    expect(urls).toEqual([]);
  });

  it("the sign-in page does not load Google's script by itself", () => {
    render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );
    expect(document.querySelector("script[src*='google']")).toBeNull();
  });

  it("the sign-in page serves its images from this origin", () => {
    const { container } = render(
      <MemoryRouter>
        <Login />
      </MemoryRouter>,
    );
    const sources = [...container.querySelectorAll("img")].map((img) =>
      img.getAttribute("src"),
    );
    expect(sources).toEqual(["/google-g.svg"]);
    // The served file must exist.
    expect(googleLogo).toContain("<svg");
  });
});

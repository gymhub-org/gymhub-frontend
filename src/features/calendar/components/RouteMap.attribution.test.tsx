import { afterEach, describe, expect, it, vi } from "vitest";
import { render } from "@testing-library/react";
import RouteMap from "./RouteMap";
import { installFakeHttp } from "../../../test/fakeHttp";

// Uses the real Leaflet: what matters is the credit that ends up on screen.
let restore = () => {};
afterEach(() => restore());

describe("RouteMap attribution", () => {
  it("credits OpenStreetMap with a link to its licence", async () => {
    const http = installFakeHttp(() => ({
      status: 200,
      data: [
        { lat: 40.0, lon: -3.0, ele: 650 },
        { lat: 40.001, lon: -3.001, ele: 652 },
      ],
    }));
    restore = http.restore;
    const { container } = render(<RouteMap workoutId="w1" />);

    const link = await vi.waitFor(() => {
      const found = container.querySelector<HTMLAnchorElement>(
        ".leaflet-control-attribution a[href='https://www.openstreetmap.org/copyright']",
      );
      expect(found).toBeTruthy();
      return found!;
    });
    expect(link.parentElement?.textContent).toContain(
      "© OpenStreetMap contributors",
    );
    expect(link.target).toBe("_blank");
    expect(link.rel).toContain("noopener");
  });
});

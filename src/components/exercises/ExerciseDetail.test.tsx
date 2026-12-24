import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ExerciseDetailView from "./ExerciseDetail";
import { installFakeHttp, type RecordedRequest } from "../../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

const full = {
  id: "e1",
  slug: "bench-press",
  name: "Bench press",
  display_name: "Press de banca",
  tracking_type: "weight_reps",
  description: "A compound chest press done lying on a bench.",
  muscles: [
    { slug: "chest", display_name: "Pecho", role: "primary" },
    { slug: "triceps", display_name: "Tríceps", role: "secondary" },
    { slug: "shoulders", display_name: "Hombros", role: "secondary" },
  ],
  info: {
    level: "intermediate",
    equipment: "barbell",
    mechanic: "compound",
    force: "push",
    category: "strength",
  },
  instructions: ["Lie on the bench.", "Lower the bar.", "Press up."],
  instructions_locale: "en",
};

const legacy = {
  id: "e2",
  slug: null,
  name: "custom move",
  display_name: "custom move",
  tracking_type: "weight_reps",
  muscles: [{ slug: "chest", display_name: "Pecho", role: "primary" }],
  info: {
    level: null,
    equipment: null,
    mechanic: null,
    force: null,
    category: null,
  },
  instructions: [],
  instructions_locale: "en",
};

function setup(handler: (req: RecordedRequest) => unknown, id = "e1") {
  const http = installFakeHttp(handler as never);
  restore = http.restore;
  render(<ExerciseDetailView exerciseId={id} />);
  return http;
}

describe("ExerciseDetail", () => {
  it("shows a loading skeleton while the detail is requested", () => {
    setup(() => new Promise(() => {}));
    expect(screen.getByTestId("exercise-detail-loading")).toBeTruthy();
  });

  it("renders muscles, info and numbered instructions on success", async () => {
    const http = setup(() => ({ status: 200, data: full }));
    await screen.findByText("Instructions");

    expect(http.requests[0].url).toBe("/exercises/e1");
    // Figure roles come from muscles[].role, with the translated names.
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Primary: Pecho. Secondary: Tríceps, Hombros.",
    );
    // Info list with English enum labels.
    expect(screen.getByText("Intermediate")).toBeTruthy();
    expect(screen.getByText("Barbell")).toBeTruthy();
    expect(screen.getByText("Compound")).toBeTruthy();
    expect(screen.getByText("Push")).toBeTruthy();
    expect(screen.getByText("Strength")).toBeTruthy();
    // Instructions are an ordered list in API order.
    const steps = screen
      .getAllByRole("listitem")
      .map((li) => li.lastElementChild?.textContent);
    expect(steps).toEqual(["Lie on the bench.", "Lower the bar.", "Press up."]);
    expect(screen.getByRole("list").tagName).toBe("OL");
  });

  it("shows the name, a coloured primary chip, muted secondary chips and the tracking type", async () => {
    setup(() => ({ status: 200, data: full }));
    await screen.findByRole("heading", { name: "Press de banca" });
    const chips = (role: string) =>
      Array.from(document.querySelectorAll(`[data-role="${role}"]`)).map(
        (c) => c.textContent,
      );
    expect(chips("primary")).toEqual(["Pecho"]);
    expect(chips("secondary")).toEqual(["Tríceps", "Hombros"]);
    expect(screen.getByText("Weight × reps")).toBeTruthy();
  });

  it("renders the description when the API sends one", async () => {
    setup(() => ({ status: 200, data: full }));
    await screen.findByText("A compound chest press done lying on a bench.");
  });

  it.each([null, "", "   "])(
    "renders no description paragraph for %j",
    async (description) => {
      setup(() => ({ status: 200, data: { ...full, description } }));
      await screen.findByText("Instructions");
      expect(
        screen.queryByText("A compound chest press done lying on a bench."),
      ).toBeNull();
      expect(document.querySelector("p.leading-relaxed")).toBeNull();
    },
  );

  it("shows the muscles and a short message for a legacy exercise, not an error", async () => {
    setup(() => ({ status: 200, data: legacy }), "e2");
    await screen.findByText("No extra information for this exercise yet.");
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Primary: Pecho.",
    );
    expect(screen.queryByText("Instructions")).toBeNull();
    expect(screen.queryByText(/Could not load/)).toBeNull();
  });

  it("falls back to a humanised code for an unknown enum value", async () => {
    setup(() => ({
      status: 200,
      data: { ...legacy, info: { ...legacy.info, equipment: "rope-machine" } },
    }));
    await screen.findByText("Rope machine");
  });

  it("shows an error with a working retry, distinct from empty", async () => {
    let failing = true;
    const http = setup(() =>
      failing ? { status: 500 } : { status: 200, data: full },
    );
    await screen.findByText("Could not load the exercise details");
    expect(screen.queryByText(/No extra information/)).toBeNull();

    failing = false;
    fireEvent.click(screen.getByText("Retry"));
    await screen.findByText("Instructions");
    expect(http.requests.filter((r) => r.url === "/exercises/e1")).toHaveLength(
      2,
    );
    expect(
      screen.queryByText("Could not load the exercise details"),
    ).toBeNull();
  });
});

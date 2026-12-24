import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import ExerciseDetailView from "./ExerciseDetail";
import { PRIMARY_STYLE, SECONDARY_STYLE } from "../muscle/muscleFigureMap";
import { StaticI18nProvider } from "../../i18n/I18nContext";
import { installFakeHttp, type RecordedRequest } from "../../test/fakeHttp";

let restore = () => {};
afterEach(() => restore());

const full = {
  id: "e1",
  slug: "bench-press",
  name: "Bench press",
  display_name: "Press de banca",
  tracking_type: "weight_reps",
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
    await screen.findByText("Instrucciones");

    expect(http.requests[0].url).toBe("/exercises/e1");
    // Figure roles come from muscles[].role, with the translated names.
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Principal: Pecho. Secundario: Tríceps, Hombros.",
    );
    // Info list with English enum labels.
    expect(screen.getByText("Intermedio")).toBeTruthy();
    expect(screen.getByText("Barra")).toBeTruthy();
    expect(screen.getByText("Compuesto")).toBeTruthy();
    expect(screen.getByText("Empuje")).toBeTruthy();
    expect(screen.getAllByText("Fuerza")).toHaveLength(2); // field label + category
    // Instructions are an ordered list in API order.
    const steps = screen
      .getAllByRole("listitem")
      .map((li) => li.lastElementChild?.textContent);
    expect(steps).toEqual(["Lie on the bench.", "Lower the bar.", "Press up."]);
    expect(screen.getByRole("list").tagName).toBe("OL");
  });

  it("shows the name, a coloured primary chip, muted secondary chips and the tracking type", async () => {
    setup(() => ({ status: 200, data: full }));
    await screen.findByText("Instrucciones");
    // The modal header owns the title: the detail must not repeat it.
    expect(
      screen.queryByRole("heading", { name: "Press de banca" }),
    ).toBeNull();
    expect(screen.queryByText("Press de banca")).toBeNull();
    const chips = (role: string) =>
      Array.from(document.querySelectorAll(`[data-role="${role}"]`)).map(
        (c) => c.textContent,
      );
    expect(chips("primary")).toEqual(["Pecho"]);
    expect(chips("secondary")).toEqual(["Tríceps", "Hombros"]);
    expect(screen.getByText("Peso × reps")).toBeTruthy();
  });

  it("draws primary and secondary muscles of the API payload with different fills", async () => {
    const payload = {
      ...full,
      muscles: [
        { slug: "chest", role: "primary" },
        { slug: "shoulders", role: "secondary" },
        { slug: "triceps", role: "secondary" },
      ],
    };
    setup(() => ({ status: 200, data: payload }));
    await screen.findByText("Instrucciones");
    const fillOf = (id: string) =>
      document.querySelector(`path#${id}`)?.getAttribute("fill");

    // Front view: chest (primary) and deltoids (shoulders, secondary).
    expect(fillOf("chest")).toBe(PRIMARY_STYLE.fill);
    expect(fillOf("deltoids")).toBe(SECONDARY_STYLE.fill);
    // Back view: triceps (secondary).
    fireEvent.click(screen.getByText("Espalda"));
    expect(fillOf("triceps")).toBe(SECONDARY_STYLE.fill);
    expect(SECONDARY_STYLE.fill).not.toBe(PRIMARY_STYLE.fill);
  });

  it("puts the figure and info badges above the instruction steps", async () => {
    setup(() => ({ status: 200, data: full }));
    await screen.findByText("Instrucciones");
    const figure = screen.getByTestId("muscle-figure");
    const steps = screen.getByRole("list");
    expect(
      figure.compareDocumentPosition(steps) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
  });

  it("shows the muscles and a short message for a legacy exercise, not an error", async () => {
    setup(() => ({ status: 200, data: legacy }), "e2");
    await screen.findByText("Este ejercicio aún no tiene instrucciones.");
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Principal: Pecho.",
    );
    expect(screen.queryByText("Instrucciones")).toBeNull();
    expect(screen.queryByText(/No se pudo cargar/)).toBeNull();
  });

  it("capitalises muscle names and never shows a raw slug", async () => {
    setup(() => ({
      status: 200,
      data: {
        ...legacy,
        muscles: [
          { slug: "abs", display_name: "abdomen", role: "primary" },
          { slug: "chest", role: "secondary" },
        ],
      },
    }));
    await screen.findByText("Abdomen", { selector: "[data-role=primary]" });
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Principal: Abdomen. Secundario: Pecho.",
    );
    expect(screen.queryByText(/\babs\b|\bchest\b/i)).toBeNull();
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
    await screen.findByText("No se pudo cargar el detalle del ejercicio");
    expect(screen.queryByText(/aún no tiene instrucciones/)).toBeNull();

    failing = false;
    fireEvent.click(screen.getByText("Reintentar"));
    await screen.findByText("Instrucciones");
    expect(http.requests.filter((r) => r.url === "/exercises/e1")).toHaveLength(
      2,
    );
    expect(
      screen.queryByText("No se pudo cargar el detalle del ejercicio"),
    ).toBeNull();
  });

  it("renders in English when the locale is English", async () => {
    const http = installFakeHttp((() => ({
      status: 200,
      data: full,
    })) as never);
    restore = http.restore;
    render(
      <StaticI18nProvider locale="en">
        <ExerciseDetailView exerciseId="e1" />
      </StaticI18nProvider>,
    );
    await screen.findByText("Instructions");
    expect(screen.getByText("Intermediate")).toBeTruthy();
    expect(screen.getByText("Weight × reps")).toBeTruthy();
    expect(screen.getByRole("img").getAttribute("aria-label")).toBe(
      "Primary: Pecho. Secondary: Tríceps, Hombros.",
    );
  });
});

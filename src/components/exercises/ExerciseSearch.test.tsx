import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import ExerciseSearch from "./ExerciseSearch";
import { StaticI18nProvider } from "../../i18n/I18nContext";
import { installFakeHttp, type RecordedRequest } from "../../test/fakeHttp";
import type { ExerciseSearchHit } from "../../services/exercise";

let restore = () => {};
afterEach(() => restore());

const muscles = [
  { id: "m1", name: "pecho", slug: "chest", display_name: "Pecho" },
  { id: "m2", name: "espalda", slug: "back", display_name: "Espalda" },
  { id: "m3", name: "pierna", slug: "legs", display_name: "Piernas" },
];

const squat: ExerciseSearchHit = {
  id: "e1",
  name: "Squat",
  slug: "squat",
  display_name: "Sentadilla",
  muscle_id: "m3",
  muscle: { id: "m3", name: "pierna" },
  tracking_type: "weight_reps",
  equipment: "barbell",
  matched_name: "Squat",
  status: "active",
};

const page = (items: ExerciseSearchHit[], total = items.length) => ({
  items,
  total,
  limit: 20,
  offset: 0,
});

type Reply = (req: RecordedRequest) => { status: number; data?: unknown };

const serve = (search: Reply) => {
  const http = installFakeHttp((req) =>
    req.url === "/muscles"
      ? { status: 200, data: muscles }
      : req.url === "/exercises/search"
        ? search(req)
        : { status: 404 },
  );
  restore = http.restore;
  return http;
};

const searches = (http: ReturnType<typeof installFakeHttp>) =>
  http.requests.filter((r) => r.url === "/exercises/search");

describe("ExerciseSearch", () => {
  it("browses the catalog on open, with the display name and the muscle filters", async () => {
    serve(() => ({ status: 200, data: page([squat]) }));
    render(<ExerciseSearch onSelect={() => {}} />);

    await screen.findByText("Sentadilla");
    // Once as a filter chip and once under the exercise name.
    expect(await screen.findAllByText("Piernas")).toHaveLength(2);
    expect(await screen.findByRole("button", { name: "Pecho" })).toBeTruthy();
    expect(screen.getByRole("button", { name: "Espalda" })).toBeTruthy();
  });

  it("finds an exercise by an alias in another language and says which name matched", async () => {
    const http = serve((req) => ({
      status: 200,
      data: page(req.params?.q === "squat" ? [squat] : []),
    }));
    render(<ExerciseSearch onSelect={() => {}} />);

    fireEvent.change(screen.getByLabelText("Buscar ejercicio"), {
      target: { value: "squat" },
    });

    await screen.findByText("Sentadilla");
    expect(screen.getByText("también «Squat»")).toBeTruthy();
    expect(searches(http).at(-1)?.params).toMatchObject({ q: "squat" });
  });

  it("shows the alias hint in English too", async () => {
    serve(() => ({ status: 200, data: page([squat]) }));
    render(
      <StaticI18nProvider locale="en">
        <ExerciseSearch onSelect={() => {}} />
      </StaticI18nProvider>,
    );
    await screen.findByText("also “Squat”");
  });

  it("falls back to the stored English name when the API sends no display name", async () => {
    const legacy = { ...squat, display_name: null, matched_name: null };
    serve(() => ({ status: 200, data: page([legacy]) }));
    render(<ExerciseSearch onSelect={() => {}} />);
    await screen.findByText("Squat");
    expect(screen.queryByText(/también/)).toBeNull();
  });

  it("filters by muscle and sends it with the query", async () => {
    const http = serve(() => ({ status: 200, data: page([squat]) }));
    render(<ExerciseSearch onSelect={() => {}} />);

    fireEvent.click(await screen.findByRole("button", { name: "Pecho" }));

    await waitFor(() =>
      expect(searches(http).at(-1)?.params).toMatchObject({ muscle: "m1" }),
    );
    expect(
      screen
        .getByRole("button", { name: "Pecho" })
        .getAttribute("aria-pressed"),
    ).toBe("true");

    fireEvent.click(screen.getByRole("button", { name: "Pecho" }));
    await waitFor(() =>
      expect(searches(http).at(-1)?.params?.muscle).toBeUndefined(),
    );
  });

  it("shows an empty state when nothing matches", async () => {
    serve(() => ({ status: 200, data: page([]) }));
    render(<ExerciseSearch onSelect={() => {}} />);
    await screen.findByText("Ningún ejercicio coincide con tu búsqueda");
    expect(screen.queryByText("Reintentar")).toBeNull();
  });

  it("shows an error with retry (not the empty state) and recovers", async () => {
    let failing = true;
    serve(() =>
      failing ? { status: 500 } : { status: 200, data: page([squat]) },
    );
    render(<ExerciseSearch onSelect={() => {}} />);

    await screen.findByText("No se pudo buscar en el catálogo");
    expect(
      screen.queryByText("Ningún ejercicio coincide con tu búsqueda"),
    ).toBeNull();

    failing = false;
    fireEvent.click(screen.getByText("Reintentar"));
    await screen.findByText("Sentadilla");
  });

  it("keeps working when the muscle filters cannot be loaded", async () => {
    const http = installFakeHttp((req) =>
      req.url === "/exercises/search"
        ? { status: 200, data: page([squat]) }
        : { status: 500 },
    );
    restore = http.restore;
    render(<ExerciseSearch onSelect={() => {}} />);
    await screen.findByText("Sentadilla");
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("never offers an exercise that is still pending approval, or one that is excluded", async () => {
    const pending = {
      ...squat,
      id: "e2",
      display_name: "Pendiente",
      status: "pending" as const,
    };
    const other = { ...squat, id: "e3", display_name: "Peso muerto" };
    serve(() => ({ status: 200, data: page([squat, pending, other]) }));
    render(<ExerciseSearch onSelect={() => {}} excludeIds={new Set(["e1"])} />);
    await screen.findByText("Peso muerto");
    expect(screen.queryByText("Pendiente")).toBeNull();
    expect(screen.queryByText("Sentadilla")).toBeNull();
  });

  it("returns the exercise the user picked", async () => {
    serve(() => ({ status: 200, data: page([squat]) }));
    const onSelect = vi.fn();
    render(<ExerciseSearch onSelect={onSelect} />);
    fireEvent.click(await screen.findByText("Sentadilla"));
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ id: "e1" }),
    );
  });

  it("loads the next page and appends it", async () => {
    const second = { ...squat, id: "e9", display_name: "Prensa" };
    const http = serve((req) =>
      req.params?.offset
        ? { status: 200, data: { ...page([second], 2), offset: 1 } }
        : { status: 200, data: page([squat], 2) },
    );
    render(<ExerciseSearch onSelect={() => {}} />);

    await screen.findByText("Sentadilla");
    expect(screen.getByText("1 de 2")).toBeTruthy();
    fireEvent.click(screen.getByText("Ver más"));

    await screen.findByText("Prensa");
    expect(screen.getByText("Sentadilla")).toBeTruthy();
    expect(searches(http).at(-1)?.params).toMatchObject({ offset: 1 });
    expect(screen.queryByText("Ver más")).toBeNull();
  });
});

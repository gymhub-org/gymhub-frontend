import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";
import { parseCard, parseCards, type CardKinds } from "./cardSchema";
import CardRenderer from "./CardRenderer";

const UUID = "6f1c0a52-0000-4000-8000-000000000001";
const raw = (over: Record<string, unknown> = {}) => ({
  id: UUID,
  kind: "demo",
  version: 1,
  data: { title: "Demo card" },
  ...over,
});

// One registered kind, to prove the registry contract before any real kind exists.
const kinds: CardKinds = {
  demo: {
    maxVersion: 1,
    guard: (d): d is { title: string } =>
      typeof (d as { title?: unknown })?.title === "string",
  },
};
const views = {
  demo: ({ card }: { card: { data: unknown } }) => (
    <p>{(card.data as { title: string }).title}</p>
  ),
};

const renderCard = (card: unknown) =>
  render(
    <>
      <CardRenderer
        card={parseCard(card, kinds)!}
        kinds={kinds}
        views={views}
      />
    </>,
  );

describe("parseCard", () => {
  it("accepts a registered kind whose data passes its guard", () => {
    expect(parseCard(raw(), kinds)?.kind).toBe("demo");
  });

  it("drops a registered kind whose data fails its guard", () => {
    expect(parseCard(raw({ data: { title: 3 } }), kinds)).toBeNull();
  });

  it("keeps an unknown kind or a newer version as an envelope", () => {
    expect(parseCard(raw({ kind: "hologram" }), kinds)).not.toBeNull();
    expect(parseCard(raw({ version: 2 }), kinds)).not.toBeNull();
  });

  it.each([
    ["not an object", "x"],
    ["no id", raw({ id: undefined })],
    ["id not a uuid", raw({ id: "nope" })],
    ["no kind", raw({ kind: undefined })],
    ["version 0", raw({ version: 0 })],
    ["version not an integer", raw({ version: 1.5 })],
    ["data not an object", raw({ data: "x" })],
  ])("drops an envelope with %s", (_n, value) => {
    expect(parseCard(value, kinds)).toBeNull();
  });

  it("parseCards keeps the valid ones and at most four", () => {
    const list = [raw(), { bad: true }, raw(), raw(), raw(), raw()];
    expect(parseCards(list, kinds)).toHaveLength(4);
    expect(parseCards("nope", kinds)).toEqual([]);
  });
});

describe("CardRenderer", () => {
  it("renders the view of a known kind and version", () => {
    renderCard(raw());
    expect(screen.getByText("Demo card")).toBeTruthy();
  });

  it("renders a neutral fallback for an unknown kind", () => {
    renderCard(raw({ kind: "hologram" }));
    expect(screen.getByRole("group")).toBeTruthy();
    expect(screen.getByText(/actualizar la app/i)).toBeTruthy();
  });

  it("renders the fallback for a newer version than supported", () => {
    renderCard(raw({ version: 2 }));
    expect(screen.queryByText("Demo card")).toBeNull();
    expect(screen.getByText(/actualizar la app/i)).toBeTruthy();
  });

  it("never renders card data as HTML", () => {
    renderCard(raw({ data: { title: "<img src=x onerror=alert(1)>" } }));
    expect(screen.getByText("<img src=x onerror=alert(1)>")).toBeTruthy();
    expect(document.querySelector("img")).toBeNull();
  });
});

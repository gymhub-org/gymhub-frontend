import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import RouteMap from "./RouteMap";
import { CardioBody } from "./WorkoutBodies";
import { installFakeHttp } from "../../../test/fakeHttp";
import type { Workout } from "../../../services/workout";

const leaflet = vi.hoisted(() => {
  const chain = {
    addTo: vi.fn().mockReturnThis(),
    getBounds: vi.fn(),
    fitBounds: vi.fn(),
    remove: vi.fn(),
  };
  return {
    chain,
    default: {
      map: vi.fn(() => chain),
      tileLayer: vi.fn(() => chain),
      polyline: vi.fn(() => chain),
      circleMarker: vi.fn(() => chain),
    },
  };
});
vi.mock("leaflet", () => ({ default: leaflet.default }));
vi.mock("leaflet/dist/leaflet.css", () => ({}));

let restore = () => {};
afterEach(() => {
  restore();
  vi.clearAllMocks();
});

const POINTS = [
  { lat: 40.0, lon: -3.0, ele: 650 },
  { lat: 40.001, lon: -3.001, ele: 652 },
];

describe("RouteMap states", () => {
  it("shows the loading state while the route is requested", () => {
    const http = installFakeHttp(() => new Promise(() => {}));
    restore = http.restore;
    render(<RouteMap workoutId="w1" />);
    expect(screen.getByText("Cargando ruta…")).toBeTruthy();
  });

  it("draws the map when the route has points", async () => {
    const http = installFakeHttp(() => ({ status: 200, data: POINTS }));
    restore = http.restore;
    render(<RouteMap workoutId="w1" />);
    await vi.waitFor(() => expect(leaflet.default.polyline).toHaveBeenCalled());
    await vi.waitFor(() =>
      expect(screen.queryByText("Cargando ruta…")).toBeNull(),
    );
    expect(screen.queryByText(/Sin ruta GPS/)).toBeNull();
    expect(screen.queryByText(/No se pudo cargar/)).toBeNull();
  });

  it("shows a no-route empty state, not an error, when the route is empty", async () => {
    const http = installFakeHttp(() => ({ status: 200, data: [] }));
    restore = http.restore;
    render(<RouteMap workoutId="w1" />);
    await screen.findByText("Sin ruta GPS para esta actividad");
    expect(screen.queryByText(/No se pudo cargar/)).toBeNull();
    expect(leaflet.default.map).not.toHaveBeenCalled();
  });

  it("shows an error with retry when the request fails, then recovers", async () => {
    let failing = true;
    const http = installFakeHttp(() =>
      failing ? { status: 500 } : { status: 200, data: POINTS },
    );
    restore = http.restore;
    render(<RouteMap workoutId="w1" />);
    await screen.findByText("No se pudo cargar la ruta");
    expect(screen.queryByText(/Sin ruta GPS/)).toBeNull();

    failing = false;
    fireEvent.click(screen.getByText("Reintentar"));
    await vi.waitFor(() => expect(leaflet.default.polyline).toHaveBeenCalled());
    expect(screen.queryByText("No se pudo cargar la ruta")).toBeNull();
  });
});

const cardio = (hasGps: boolean): Workout => ({
  id: "w1",
  user_id: "u1",
  start_time: "2026-12-01T10:00:00",
  end_time: "2026-12-01T11:00:00",
  title: "Run",
  exercise_sets: [],
  health_data: {
    health_log_id: "log1",
    calories: 300,
    heart_rate_avg: 140,
    duration_ms: 3600000,
    activity_name: "Run",
    azm_fat_burn: 10,
    azm_cardio: 10,
    azm_peak: 0,
    distance_km: 5,
    elevation_gain_m: 20,
    has_gps: hasGps,
  },
});

describe("CardioBody route gating", () => {
  it("does not request or draw a map for an activity without GPS", () => {
    const http = installFakeHttp(() => ({ status: 200, data: POINTS }));
    restore = http.restore;
    render(<CardioBody workout={cardio(false)} />);
    expect(screen.getByText("Sin ruta GPS para esta actividad")).toBeTruthy();
    expect(http.requests.some((r) => r.url.includes("/route"))).toBe(false);
  });

  it("renders the map for an activity with GPS", async () => {
    const http = installFakeHttp(() => ({ status: 200, data: POINTS }));
    restore = http.restore;
    render(<CardioBody workout={cardio(true)} />);
    await vi.waitFor(() => expect(leaflet.default.polyline).toHaveBeenCalled());
    expect(http.requests.some((r) => r.url.includes("/route"))).toBe(true);
  });
});

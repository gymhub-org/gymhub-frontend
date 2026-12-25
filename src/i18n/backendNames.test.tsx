import { translateEs } from "./index";
import { afterEach, describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { I18nProvider } from "./I18nContext";
import { AuthProvider } from "../context/AuthContext";
import { ToastProvider } from "../context/ToastContext";
import LanguageSection from "../components/settings/LanguageSection";
import Workouts from "../pages/Workouts";
import { MemoryRouter } from "react-router-dom";
import { installFakeHttp, type RecordedRequest } from "../test/fakeHttp";
import type { User } from "../services/auth";
import { displayName, localizedName } from "../services/exercise";
import { groupWorkoutSets } from "../features/calendar/domain/groupSets";
import {
  aggregateByExercise,
  aggregateByMuscle,
} from "../utils/frequencyAnalytics";
import type { ExerciseSet } from "../services/workout";

let restore = () => {};
afterEach(() => {
  restore();
  vi.unstubAllGlobals();
});

const user = (locale: string | null): User =>
  ({
    id: "u1",
    email: "ana@example.com",
    name: "Ana",
    is_root: 0,
    has_calendar: false,
    health_connected: false,
    health_reconnect_required: false,
    locale,
  }) as User;

const benchSet = (en: boolean): ExerciseSet =>
  ({
    exercise_id: "e1",
    value: "",
    measurement: "",
    is_completed: true,
    exercise: {
      id: "e1",
      name: "press banca",
      display_name: en ? "bench press" : "press banca",
      muscle: {
        id: "m1",
        name: "pecho",
        display_name: en ? "chest" : "pecho",
      },
    },
  }) as ExerciseSet;

describe("names from the backend", () => {
  it("shows the localized name with the first letter capitalized, else the stored one", () => {
    expect(displayName({ name: "pecho", display_name: "chest" })).toBe("Chest");
    expect(displayName({ name: "pecho", display_name: null })).toBe("Pecho");
    expect(displayName({ name: "pecho", display_name: "  " })).toBe("Pecho");
    expect(localizedName("press banca")).toBe("Press banca");
  });

  it("groups a workout's sets under the localized muscle and exercise names", () => {
    const [group] = groupWorkoutSets([benchSet(true)], translateEs);
    expect(group.name).toBe("Chest");
    expect(group.exercises[0].name).toBe("Bench press");
    const [fallback] = groupWorkoutSets(
      [
        { ...benchSet(true), exercise: { id: "e1", name: "dominadas" } },
      ] as ExerciseSet[],
      translateEs,
    );
    expect(fallback.name).toBe("Sin grupo");
    expect(fallback.exercises[0].name).toBe("Dominadas");
  });

  it("names the frequency analytics by the localized fields, with a fallback", () => {
    const rows = [
      {
        exercise_name: "press banca",
        exercise_display_name: "bench press",
        muscle_name: "pecho",
        muscle_display_name: "chest",
        count: 3,
      },
      { exercise_name: "remo", muscle_name: "espalda", count: 2 },
    ];
    expect(aggregateByMuscle(rows, translateEs)).toEqual([
      { name: "Chest", count: 3 },
      { name: "Espalda", count: 2 },
    ]);
    expect(aggregateByExercise(rows).map((r) => r.name)).toEqual([
      "Chest — Bench press",
      "Espalda — Remo",
    ]);
  });
});

describe("language and the API", () => {
  const setup = (initial: string | null) => {
    let stored = initial;
    const workoutsRequests: RecordedRequest[] = [];
    const http = installFakeHttp((req) => {
      if (req.url === "/auth/refresh")
        return {
          status: 200,
          data: {
            access_token: "t",
            token_type: "bearer",
            user: user(stored),
          },
        };
      if (req.url === "/auth/me") return { status: 200, data: user(stored) };
      if (req.url === "/users/me/locale") {
        stored = (req.body as { locale: string }).locale;
        return { status: 200, data: { locale: stored } };
      }
      if (req.url === "/workouts") {
        workoutsRequests.push(req);
        return { status: 200, data: [] };
      }
      return { status: 200, data: [] };
    });
    restore = http.restore;
    render(
      <MemoryRouter>
        <AuthProvider>
          <I18nProvider>
            <ToastProvider>
              <Workouts />
              <LanguageSection />
            </ToastProvider>
          </I18nProvider>
        </AuthProvider>
      </MemoryRouter>,
    );
    return { http, workoutsRequests };
  };

  it("sends the current language in Accept-Language, also before sign-in", async () => {
    vi.stubGlobal("navigator", { languages: ["es-ES"], language: "es-ES" });
    const { http } = setup("en");
    await waitFor(() => expect(http.requests.length).toBeGreaterThan(1));
    // The very first request (session refresh) has no profile yet: the
    // browser's language (Spanish here).
    expect(http.requests[0].acceptLanguage).toBe("es");
    await waitFor(() =>
      expect(
        http.requests.some(
          (r) => r.url === "/workouts" && r.acceptLanguage === "en",
        ),
      ).toBe(true),
    );
  });

  it("refetches the screens that carry names when the language changes", async () => {
    // A Spanish browser: before sign-in the page asks in es, like the profile.
    vi.stubGlobal("navigator", { languages: ["es-ES"], language: "es-ES" });
    const { workoutsRequests } = setup("es");
    const select = (await screen.findByLabelText(
      "Idioma",
    )) as HTMLSelectElement;
    await waitFor(() => expect(workoutsRequests.length).toBeGreaterThan(0));
    const before = workoutsRequests.length;

    fireEvent.change(select, { target: { value: "en" } });

    await waitFor(() =>
      expect(workoutsRequests.length).toBeGreaterThan(before),
    );
    expect(workoutsRequests.at(-1)?.acceptLanguage).toBe("en");
  });
});

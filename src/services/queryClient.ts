import { QueryClient } from "@tanstack/react-query";

/**
 * Server-state cache shared by the whole app. Hooks pass this client
 * explicitly, so they work without a provider (tests included).
 *
 * `api.ts` already retries transient failures, so queries never retry on their
 * own; focus/reconnect refetches are off because every write invalidates the
 * data it touches (see `invalidating`).
 */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 60_000,
      retry: false,
      refetchOnWindowFocus: false,
      refetchOnReconnect: false,
    },
  },
});

/** Cache key roots; the active locale is appended where names are localized. */
export const queryKeys = {
  exercises: "exercises",
  muscles: "muscles",
  maxLifts: "max-lifts",
  workouts: "workouts",
} as const;

/** How long data that rarely changes may be served from the cache. */
export const SLOW_STALE_TIME = 30 * 60_000;

type Root = (typeof queryKeys)[keyof typeof queryKeys];

/** Marks every cached query under these roots stale and refetches the mounted ones. */
export const invalidateQueries = (...roots: Root[]): void => {
  for (const root of roots) {
    void queryClient.invalidateQueries({ queryKey: [root] });
  }
};

/**
 * Wraps a write so that, once it succeeds, the cached reads it can change are
 * invalidated. A failed write leaves the cache alone.
 */
export function invalidating<Args extends unknown[], Result>(
  write: (...args: Args) => Promise<Result>,
  ...roots: Root[]
): (...args: Args) => Promise<Result> {
  return async (...args) => {
    const result = await write(...args);
    invalidateQueries(...roots);
    return result;
  };
}

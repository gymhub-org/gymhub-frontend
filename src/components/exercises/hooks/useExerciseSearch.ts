import { useCallback, useEffect, useRef, useState } from "react";
import {
  exerciseService,
  type ExerciseSearchHit,
} from "../../../services/exercise";

export const SEARCH_DEBOUNCE_MS = 250;
export const SEARCH_PAGE_SIZE = 20;

export type SearchState = "loading" | "success" | "empty" | "error";

export interface ExerciseSearchResult {
  items: ExerciseSearchHit[];
  total: number;
  state: SearchState;
  /** True while the next page is being appended. */
  loadingMore: boolean;
  hasMore: boolean;
  loadMore: () => void;
  retry: () => void;
}

/**
 * Searches the whole exercise catalog by name or alias (any language) with an
 * optional muscle filter. Typing is debounced, a newer request cancels the
 * previous one, and further pages are appended to the first.
 */
export function useExerciseSearch(
  query: string,
  muscleId: string | null,
  pageSize: number = SEARCH_PAGE_SIZE,
): ExerciseSearchResult {
  const [debounced, setDebounced] = useState(query);
  const [items, setItems] = useState<ExerciseSearchHit[]>([]);
  const [total, setTotal] = useState(0);
  const [state, setState] = useState<SearchState>("loading");
  const [loadingMore, setLoadingMore] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const controller = useRef<AbortController | null>(null);

  useEffect(() => {
    if (query === debounced) return;
    const timer = setTimeout(() => setDebounced(query), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(timer);
  }, [query, debounced]);

  useEffect(() => {
    controller.current?.abort();
    const ctrl = new AbortController();
    controller.current = ctrl;
    setState("loading");
    exerciseService
      .searchExercises(
        {
          q: debounced,
          muscle: muscleId ?? undefined,
          limit: pageSize,
          offset: 0,
        },
        ctrl.signal,
      )
      .then((page) => {
        if (ctrl.signal.aborted) return;
        setItems(page.items);
        setTotal(page.total);
        setState(page.items.length === 0 ? "empty" : "success");
      })
      .catch(() => {
        if (ctrl.signal.aborted) return;
        setState("error");
      });
    return () => ctrl.abort();
  }, [debounced, muscleId, pageSize, attempt]);

  const loadMore = useCallback(() => {
    if (loadingMore || state !== "success") return;
    const ctrl = new AbortController();
    controller.current = ctrl;
    setLoadingMore(true);
    exerciseService
      .searchExercises(
        {
          q: debounced,
          muscle: muscleId ?? undefined,
          limit: pageSize,
          offset: items.length,
        },
        ctrl.signal,
      )
      .then((page) => {
        if (ctrl.signal.aborted) return;
        setItems((prev) => [...prev, ...page.items]);
        setTotal(page.total);
      })
      .catch(() => {
        // The first page stays on screen; pressing "load more" again retries.
      })
      .finally(() => {
        if (!ctrl.signal.aborted) setLoadingMore(false);
      });
  }, [loadingMore, state, debounced, muscleId, pageSize, items.length]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return {
    items,
    total,
    state,
    loadingMore,
    hasMore: items.length < total,
    loadMore,
    retry,
  };
}

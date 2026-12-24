import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";
import { queryClient } from "../services/queryClient";

afterEach(() => {
  cleanup();
  // The query cache is a module singleton: never let one test feed the next.
  queryClient.clear();
});

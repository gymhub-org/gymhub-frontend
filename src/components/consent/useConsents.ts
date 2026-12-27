import { useCallback, useEffect, useState } from "react";
import {
  consentService,
  subscribeConsents,
  type Consent,
  type ConsentPurpose,
} from "../../services/consents";

type Load =
  | { state: "loading" }
  | { state: "error" }
  | { state: "ready"; consents: Consent[] };

/** Consents of the signed-in user, reloaded whenever one changes. */
export function useConsents(enabled = true) {
  const [load, setLoad] = useState<Load>({ state: "loading" });

  const fetchConsents = useCallback(async () => {
    try {
      setLoad({ state: "ready", consents: await consentService.list() });
    } catch {
      setLoad({ state: "error" });
    }
  }, []);

  useEffect(() => {
    if (!enabled) return;
    fetchConsents();
    return subscribeConsents(fetchConsents);
  }, [enabled, fetchConsents]);

  const reload = () => {
    setLoad({ state: "loading" });
    fetchConsents();
  };

  const isGranted = (purpose: ConsentPurpose) =>
    load.state === "ready" &&
    load.consents.some((c) => c.purpose === purpose && c.granted);

  return { load, isGranted, reload };
}

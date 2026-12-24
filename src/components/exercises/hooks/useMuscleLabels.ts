import { useMemo } from "react";
import { useT } from "../../../i18n/I18nContext";
import { displayName } from "../../../services/exercise";
import { useMusclesQuery } from "../../../hooks/useCachedQueries";
import { muscleLabel } from "../exerciseInfoLabels";

/**
 * Muscle names in the user's language, keyed by muscle id. The exercise lists
 * only embed the stored muscle name, so the localized one comes from
 * `GET /muscles` (cached). Until that answers (or when it fails) callers fall
 * back to the name they already have.
 */
export function useMuscleLabels(): Record<string, string> {
  const { t } = useT();
  const { data } = useMusclesQuery();

  return useMemo(
    () =>
      Object.fromEntries(
        (data ?? []).map((m) => [
          m.id,
          m.slug ? muscleLabel(t, m.slug, m.display_name) : displayName(m),
        ]),
      ),
    [data, t],
  );
}
